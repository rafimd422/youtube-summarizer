import type { ChatOpenAI } from "@langchain/openai";

import { createChatModel } from "../models/chatModel.js";
import { summarizePrompt } from "../prompts/summarizePrompt.js";
import { videoSummarySchema, type VideoSummaryOutput } from "../schemas/summarySchema.js";

/** Input variables of the prompt (dynamic values filled at invoke time). */
export interface SummarizeChainInput {
  videoTitle: string;
  videoId: string;
  language: string;
  transcript: string;
}

/** What the chain returns: the parsed summary plus the raw message (for usage/trace). */
export interface SummarizeChainOutput {
  raw: { usage_metadata?: { input_tokens: number; output_tokens: number; total_tokens: number } };
  parsed: VideoSummaryOutput | null;
}

/**
 * Builds the summarization chain using LCEL (LangChain Expression Language):
 *
 *   prompt.pipe(model.withStructuredOutput(schema))
 *
 * - prompt: ChatPromptTemplate -> fills {videoTitle, videoId, language, {transcript}}
 * - .pipe(): composes runnables; input flows left to right
 * - withStructuredOutput(): binds a Zod schema so the model MUST return JSON
 *   matching our shape, and we get a typed object back — no manual JSON parsing
 * - includeRaw: true keeps the raw AI message so we can read token usage
 *
 * A single chain (not an agent) is enough: this app has no tools to choose.
 */
export function createSummarizeChain(model: ChatOpenAI = createChatModel()) {
  const modelWithSchema = model.withStructuredOutput(videoSummarySchema, {
    name: "video_summary",
    includeRaw: true,
  });

  return summarizePrompt.pipe(modelWithSchema);
}

export type SummarizeChain = ReturnType<typeof createSummarizeChain>;

/** Reused across requests — creating a model per request wastes connections. */
let defaultChain: SummarizeChain | undefined;

export function getSummarizeChain(): SummarizeChain {
  defaultChain ??= createSummarizeChain();
  return defaultChain;
}
