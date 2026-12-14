import { config as loadDotenv } from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../../");
loadDotenv({ path: resolve(repoRoot, ".env") });

const optionalString = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().optional(),
);

const commaList = z
  .string()
  .default("")
  .transform((value) => value.split(",").map((item) => item.trim()).filter(Boolean));

const port = z.coerce.number().int().positive().optional();

const serverSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    API_PORT: port,
    PORT: port,
    CORS_ORIGINS: commaList.transform((origins) =>
      origins.length > 0 ? origins : ["http://localhost:3000"],
    ),
  })
  .transform(({ API_PORT, PORT, ...rest }) => ({ ...rest, port: API_PORT ?? PORT ?? 4000 }));

const databaseSchema = z.object({
  DATABASE_URL: z.url().startsWith("postgres", {
    message: "DATABASE_URL must be a postgresql:// connection string",
  }),
});

const llmSchema = z.object({
  OPENAI_API_KEY: z.string().trim().min(1),
  OPENAI_MODEL: optionalString.transform((model) => model ?? "gpt-4o-mini"),
  OPENAI_BASE_URL: optionalString,
});

const youtubeSchema = z.object({
  INVIDIOUS_INSTANCES: commaList,
});

function lazyEnv<T>(schema: z.ZodType<T>): () => T {
  let cached: T | undefined;
  return () => {
    if (cached === undefined) {
      const parsed = schema.safeParse(process.env);
      if (!parsed.success) {
        const issues = parsed.error.issues
          .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
          .join("\n");
        throw new Error(`Invalid environment configuration (see .env.example):\n${issues}`);
      }
      cached = parsed.data;
    }
    return cached;
  };
}

export const getServerEnv = lazyEnv(serverSchema);
export const getDatabaseEnv = lazyEnv(databaseSchema);
export const getLlmEnv = lazyEnv(llmSchema);
export const getYoutubeEnv = lazyEnv(youtubeSchema);

export function assertEnv(): void {
  getServerEnv();
  getDatabaseEnv();
  getLlmEnv();
  getYoutubeEnv();
}
