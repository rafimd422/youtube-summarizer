import type { SummarizeInput, SummarizeResult, TokenUsage, VideoSummary } from "../types.js";
import { extractVideoMetadata } from "../metadata/metadataService.js";
import { extractTranscript } from "../transcript/transcriptService.js";
import { resolveModelName } from "../models/chatModel.js";
import { SummarizationError } from "./errors.js";
import { getSummarizeChain } from "./summarizeChain.js";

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

/**
 * End-to-end summarization workflow (the package's main entry point):
 *
 *   1. fetch video metadata (title, thumbnail) — never fails, has fallbacks
 *   2. extract the transcript — throws TranscriptExtractionError with a code
 *   3. run the LangChain chain — throws SummarizationError with a code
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

  const chain = getSummarizeChain();
  let raw: unknown;
  let parsed: VideoSummary | null;
  try {
    const result = await chain.invoke({
      videoTitle: video.title,
      videoId,
      language: transcript.language,
      transcript: transcript.text,
    });
    raw = result.raw;
    parsed = result.parsed;
  } catch (error) {
    throw new SummarizationError(
      "MODEL_ERROR",
      `Summarization failed for video ${videoId}: ${
        error instanceof Error ? error.message : String(error)
      }`,
      { cause: error },
    );
  }

  if (!parsed) {
    throw new SummarizationError(
      "INVALID_OUTPUT",
      `Model returned an unparseable summary for video ${videoId}.`,
    );
  }

  return {
    video,
    transcript: {
      text: transcript.text,
      language: transcript.language,
      languageCode: transcript.languageCode,
      segmentCount: transcript.segments.length,
      wasChunked: false, // set by the map-reduce workflow for long transcripts
    },
    summary: parsed,
    usage: extractUsage(raw),
    model: resolveModelName(),
  };
}
