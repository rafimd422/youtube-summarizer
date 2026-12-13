import type { ChatOpenAI } from "@langchain/openai";

import { createChatModel } from "../chatModel.js";
import { summarizePrompt } from "../prompts.js";
import { videoSummarySchema, type VideoSummaryOutput } from "../summarySchema.js";

export interface SummarizeChainInput {
  videoTitle: string;
  videoId: string;
  language: string;
  transcript: string;
}

export interface SummarizeChainOutput {
  raw: { usage_metadata?: { input_tokens: number; output_tokens: number; total_tokens: number } };
  parsed: VideoSummaryOutput | null;
}

export function createSummarizeChain(model: ChatOpenAI = createChatModel()) {
  const modelWithSchema = model.withStructuredOutput(videoSummarySchema, {
    name: "video_summary",
    includeRaw: true,
  });

  return summarizePrompt.pipe(modelWithSchema);
}

export type SummarizeChain = ReturnType<typeof createSummarizeChain>;

let defaultChain: SummarizeChain | undefined;

export function getSummarizeChain(): SummarizeChain {
  defaultChain ??= createSummarizeChain();
  return defaultChain;
}
