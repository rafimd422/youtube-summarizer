import { ChatOpenAI } from "@langchain/openai";

/** Default model used when OPENAI_MODEL is not set. */
export const DEFAULT_MODEL = "gpt-4o-mini";

/** Resolves the model name from configuration (single source of truth). */
export function resolveModelName(): string {
  return process.env.OPENAI_MODEL?.trim() || DEFAULT_MODEL;
}

/**
 * Creates the chat model used by the summarization workflow.
 *
 * - Works with any OpenAI-compatible endpoint via OPENAI_BASE_URL.
 * - temperature 0: summaries should be consistent and grounded, not creative.
 * - Fails fast with a clear message when the API key is missing.
 */
export function createChatModel(): ChatOpenAI {
  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "OPENAI_API_KEY is not set. Configure it in your environment (see .env.example).",
    );
  }

  const baseUrl = process.env.OPENAI_BASE_URL?.trim();

  return new ChatOpenAI({
    model: resolveModelName(),
    apiKey,
    ...(baseUrl ? { baseUrl } : {}),
    temperature: 0,
    maxRetries: 2,
  });
}

/** Reused across calls — one model instance, one connection pool. */
let defaultModel: ChatOpenAI | undefined;

export function getChatModel(): ChatOpenAI {
  defaultModel ??= createChatModel();
  return defaultModel;
}
