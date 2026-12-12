import { z } from "zod";

/**
 * Zod schema for the structured summary produced by the LLM.
 *
 * Design note on constraints: we intentionally do NOT use strict count
 * constraints such as `.length(5)` on questions. Structured-output JSON
 * schema conversion can drop or weaken array-count keywords, and when the
 * model is off by one a strict schema turns a usable answer into a hard
 * parse failure. Exact counts (5 questions, 5-10 takeaways) are enforced
 * in the prompt; the schema guarantees the shape stays non-empty and
 * renderable in React.
 */

export const quizQuestionSchema = z.object({
  question: z
    .string()
    .min(1)
    .describe("A quiz question based strictly on the transcript content"),
  answer: z
    .string()
    .min(1)
    .describe("The correct answer to the question"),
});

export const videoSummarySchema = z.object({
  summary: z
    .string()
    .min(1)
    .describe("Concise summary of the video in 1-2 paragraphs"),
  keyTakeaways: z
    .array(z.string().min(1))
    .min(1)
    .describe("5-10 key takeaways, one short sentence per item"),
  questions: z
    .array(quizQuestionSchema)
    .min(1)
    .describe("Exactly 5 quiz questions, each with an answer"),
  importantTopics: z
    .array(z.string().min(1))
    .min(1)
    .describe("Important topics discussed in the video"),
});

/** Inferred TS type of the structured summary (mirrors VideoSummary in types.ts). */
export type VideoSummaryOutput = z.infer<typeof videoSummarySchema>;
