import { z } from "zod";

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

export type VideoSummaryOutput = z.infer<typeof videoSummarySchema>;
