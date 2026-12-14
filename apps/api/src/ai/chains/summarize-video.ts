import { withRootTrace } from "../../utils/trace.js";
import { extractVideoMetadata } from "../../utils/youtube/metadata.js";
import { extractTranscript } from "../../utils/youtube/transcript.js";
import { resolveModelName } from "../model.js";
import type { SummarizeInput, SummarizeResult } from "../types.js";
import { sumUsage } from "../usage.js";
import { runMapReduce } from "./map-reduce.js";
import { runSinglePass } from "./single-pass.js";

const SINGLE_PASS_MAX_CHARS = 48_000;

export async function summarizeVideo(input: SummarizeInput): Promise<SummarizeResult> {
  const { videoId, language } = input;

  const [video, transcript] = await Promise.all([
    extractVideoMetadata(videoId),
    extractTranscript({ videoId, lang: language }),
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
    usage: sumUsage(run.usage),
    model: resolveModelName(),
  };
}
