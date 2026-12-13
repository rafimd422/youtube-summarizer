import type { SummarizeInput, SummarizeResult, TokenUsage, VideoSummary } from "../types.js";
import { extractVideoMetadata } from "../metadata.js";
import { extractTranscript } from "../transcript.js";
import { resolveModelName } from "../chatModel.js";
import { SummarizationError } from "../errors.js";
import { withRateLimitRetry } from "../../utils/retry.js";
import { getSummarizeChain } from "./summarizeChain.js";
import { SINGLE_PASS_MAX_CHARS, runMapReduce } from "./mapReduceChain.js";
import { withRootTrace } from "../../utils/trace.js";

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

export async function summarizeVideo(input: SummarizeInput): Promise<SummarizeResult> {
  const { videoId } = input;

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
