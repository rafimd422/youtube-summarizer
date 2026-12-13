import type { SummarizeInput, SummarizeResult, TokenUsage, VideoSummary } from "../types.js";
import { extractVideoMetadata } from "../metadata/metadataService.js";
import { extractTranscript } from "../transcript/transcriptService.js";
import { resolveModelName } from "../models/chatModel.js";
import { SummarizationError } from "./errors.js";
import { withRateLimitRetry } from "../retry.js";
import { getSummarizeChain } from "./summarizeChain.js";
import { SINGLE_PASS_MAX_CHARS, runMapReduce } from "./mapReduceChain.js";
import { withRootTrace } from "./trace.js";

/** Reads token usage from the raw AI message when the provider reports it. */
function extractUsage(raw: unknown): TokenUsage | undefined {
  const usage =
    (raw as { usage_metadata?: Record<string, number> })?.usage_metadata ??
    (raw as { response_metadata?: { tokenUsage?: Record<string, number> } })?.response_metadata
      ?.tokenUsage;
  if (!usage) return undefined;

  const promptTokens = usage.input_tokens ?? usage.promptTokens ?? 0;
  const completionTokens = usage.output_tokens ?? usage.completionTokens ?? 0;
  const totalTokens = usage.total_tokens ?? promptTokens + completionTokens;
  return { promptTokens, completionTokens, totalTokens };
}

/** Single-pass path: one chain invocation for transcripts that fit comfortably. */
async function runSinglePass(params: {
  videoId: string;
  videoTitle: string;
  language: string;
  transcript: string;
}): Promise<{ summary: VideoSummary; usage: TokenUsage[] }> {
  const chain = getSummarizeChain();
  let result: { raw: unknown; parsed: VideoSummary | null };
  try {
    result = (await withRateLimitRetry(() =>
      chain.invoke({
        videoTitle: params.videoTitle,
        videoId: params.videoId,
        language: params.language,
        transcript: params.transcript,
      }),
    )) as { raw: unknown; parsed: VideoSummary | null };
  } catch (error) {
    throw new SummarizationError(
      "MODEL_ERROR",
      `Summarization failed for video ${params.videoId}: ${
        error instanceof Error ? error.message : String(error)
      }`,
      { cause: error },
    );
  }

  if (!result.parsed) {
    throw new SummarizationError(
      "INVALID_OUTPUT",
      `Model returned an unparseable summary for video ${params.videoId}.`,
    );
  }

  const usage = extractUsage(result.raw);
  return { summary: result.parsed, usage: usage ? [usage] : [] };
}

/**
 * End-to-end summarization workflow (the package's main entry point):
 *
 *   1. fetch video metadata (title, thumbnail) — never fails, has fallbacks
 *   2. extract the transcript — throws TranscriptExtractionError with a code
 *   3. run the LangChain workflow:
 *      - short transcript: single structured-output chain
 *      - long transcript:  chunk -> map (notes) -> reduce (structured summary)
 *   4. return a predictable, DB-friendly result
 *
 * The caller (API) validates the URL/video ID BEFORE calling this.
 */
export async function summarizeVideo(input: SummarizeInput): Promise<SummarizeResult> {
  const { videoId } = input;

  // Metadata and transcript are independent — fetch them concurrently.
  const [video, transcript] = await Promise.all([
    extractVideoMetadata(videoId),
    extractTranscript({ videoId }),
  ]);

  const context = {
    videoId,
    videoTitle: video.title,
    language: transcript.language,
  };

  const wasChunked = transcript.text.length > SINGLE_PASS_MAX_CHARS;

  // One LangSmith parent run for the whole LangChain workflow — all
  // single-pass / map / reduce runs nest under it (see trace.ts).
  const { result: run, traceId } = await withRootTrace(
    `summarizeVideo:${videoId}`,
    { videoId, model: resolveModelName(), chunked: wasChunked },
    () =>
      wasChunked
        ? runMapReduce({ ...context, transcript: transcript.text })
        : runSinglePass({ ...context, transcript: transcript.text }),
  );

  return {
    video,
    transcript: {
      text: transcript.text,
      language: transcript.language,
      languageCode: transcript.languageCode,
      segmentCount: transcript.segments.length,
      wasChunked,
    },
    summary: run.summary,
    langsmithTraceId: traceId,
    usage: run.usage.length > 0 ? run.usage.reduce(
      (total, single) => ({
        promptTokens: total.promptTokens + single.promptTokens,
        completionTokens: total.completionTokens + single.completionTokens,
        totalTokens: total.totalTokens + single.totalTokens,
      }),
      { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
    ) : undefined,
    model: resolveModelName(),
  };
}
