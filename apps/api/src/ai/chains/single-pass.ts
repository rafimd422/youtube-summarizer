import type { BaseMessage } from "@langchain/core/messages";

import { withRateLimitRetry } from "../../utils/retry.js";
import { SummarizationError } from "../errors.js";
import { getChatModel } from "../model.js";
import { summarizePrompt } from "../prompts.js";
import { videoSummarySchema } from "../schema.js";
import type { ChainInput, ChainRunResult, VideoSummary } from "../types.js";
import { extractUsage } from "../usage.js";

export async function runSinglePass(input: ChainInput): Promise<ChainRunResult> {
  const chain = summarizePrompt.pipe(
    getChatModel().withStructuredOutput(videoSummarySchema, {
      name: "video_summary",
      includeRaw: true,
    }),
  );

  let result: { raw: BaseMessage; parsed: VideoSummary | null };
  try {
    result = (await withRateLimitRetry(() =>
      chain.invoke({
        videoTitle: input.videoTitle,
        videoId: input.videoId,
        language: input.language,
        transcript: input.transcript,
      }),
    )) as { raw: BaseMessage; parsed: VideoSummary | null };
  } catch (error) {
    throw new SummarizationError(
      "MODEL_ERROR",
      `Summarization failed for video ${input.videoId}: ${
        error instanceof Error ? error.message : String(error)
      }`,
      { cause: error },
    );
  }

  if (!result.parsed) {
    throw new SummarizationError(
      "INVALID_OUTPUT",
      `Model returned an unparseable summary for video ${input.videoId}.`,
    );
  }

  const usage = extractUsage(result.raw);
  return { summary: result.parsed, usage: usage ? [usage] : [] };
}
