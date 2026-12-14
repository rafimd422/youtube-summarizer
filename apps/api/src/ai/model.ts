import { ChatOpenAI } from "@langchain/openai";
import { getLlmEnv } from "../core/config/env.js";

export function resolveModelName(): string {
  return getLlmEnv().OPENAI_MODEL;
}

let chatModel: ChatOpenAI | undefined;

export function getChatModel(): ChatOpenAI {
  const { OPENAI_API_KEY: apiKey, OPENAI_BASE_URL: baseUrl } = getLlmEnv();
  chatModel ??= new ChatOpenAI({
    model: resolveModelName(),
    apiKey,
    ...(baseUrl ? { baseUrl } : {}),
    temperature: 0,
    maxRetries: 2,
  });
  return chatModel;
}
