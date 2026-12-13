// Central environment configuration for the API.
//
// Design decision: load the monorepo ROOT .env (single source of truth, shared
// with the Prisma CLI and the AI package scripts) relative to this file, then
// validate the variables the API needs with Zod so a missing value fails fast
// with a readable message instead of at first request time.

import { config as loadEnv } from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
loadEnv({ path: resolve(rootDir, ".env") });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),

  // Database (Prisma reads DATABASE_URL itself; listed here for fail-fast).
  DATABASE_URL: z.string().url().startsWith("postgres", {
    message: "DATABASE_URL must be a postgresql:// connection string",
  }),

  // @ytsum/ai / LangChain — the AI package reads these directly, but the API
  // validates them so misconfiguration surfaces at boot.
  OPENAI_API_KEY: z.string().min(1),
  OPENAI_MODEL: z.string().min(1).default("gemini-3.5-flash-lite"),
  LANGSMITH_API_KEY: z.string().optional(),
  LANGSMITH_TRACING: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const issues = parsed.error.issues
    .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
    .join("\n");
  throw new Error(`Invalid environment configuration:\n${issues}`);
}

export const env = parsed.data;
