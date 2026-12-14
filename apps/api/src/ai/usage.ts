import type { AIMessage, BaseMessage } from "@langchain/core/messages";
import type { TokenUsage } from "./types.js";

/** Reads token usage from either shape LangChain may return. */
export function extractUsage(message: BaseMessage): TokenUsage | undefined {
  const usage =
    (message as AIMessage).usage_metadata ??
    (message.response_metadata as { tokenUsage?: Record<string, number> } | undefined)?.tokenUsage;
  if (!usage) return undefined;

  const counts = usage as Record<string, number | undefined>;
  const promptTokens = counts.input_tokens ?? counts.promptTokens ?? 0;
  const completionTokens = counts.output_tokens ?? counts.completionTokens ?? 0;
  return {
    promptTokens,
    completionTokens,
    totalTokens: counts.total_tokens ?? counts.totalTokens ?? promptTokens + completionTokens,
  };
}

export function sumUsage(usage: TokenUsage[]): TokenUsage | undefined {
  if (usage.length === 0) return undefined;
  return usage.reduce((total, single) => ({
    promptTokens: total.promptTokens + single.promptTokens,
    completionTokens: total.completionTokens + single.completionTokens,
    totalTokens: total.totalTokens + single.totalTokens,
  }));
}
