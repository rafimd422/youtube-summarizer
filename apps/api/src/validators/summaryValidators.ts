// Zod schemas for API requests.

import { z } from "zod";

/** POST /api/summaries body. */
export const createSummarySchema = z.object({
  url: z
    .string()
    .trim()
    .min(1, "url is required")
    .max(500, "url is too long"),
  /** Optional caption language preference, e.g. "en". */
  language: z
    .string()
    .trim()
    .min(2)
    .max(10)
    .optional(),
});

/** GET /api/summaries query (pagination). */
export const listSummariesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
});

/** Route param :id (cuid). */
export const idParamSchema = z.string().min(1).max(64);

export type CreateSummaryBody = z.infer<typeof createSummarySchema>;
export type ListSummariesQuery = z.infer<typeof listSummariesQuerySchema>;
