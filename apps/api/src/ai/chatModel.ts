import { ChatOpenAI } from "@langchain/openai";

export const DEFAULT_MODEL = "gpt-4o-mini";

export function resolveModelName(): string {
  return process.env.OPENAI_MODEL?.trim() || DEFAULT_MODEL;
}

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

let defaultModel: ChatOpenAI | undefined;

export function getChatModel(): ChatOpenAI {
  defaultModel ??= createChatModel();
  return defaultModel;
}
