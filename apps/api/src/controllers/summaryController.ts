// Summary controllers — thin HTTP adapters: parse request, call service,
// render response. No business logic here.

import type { Request, Response } from "express";
import { ApiError } from "../errors.js";
import {
  countSummariesByVideoId,
  deleteSummary,
  findSummaryById,
  listSummaries,
} from "../repositories/summaryRepository.js";
import { summarizeAndSave } from "../services/summaryService.js";
import { deleteVideo } from "../repositories/videoRepository.js";
import type { CreateSummaryBody, ListSummariesQuery } from "../validators/summaryValidators.js";

/** POST /api/summaries — validate URL, run pipeline, persist, return 201. */
export async function createSummaryHandler(
  req: Request<unknown, unknown, CreateSummaryBody>,
  res: Response,
): Promise<void> {
  const result = await summarizeAndSave(req.body);
  res.status(201).json({ data: result });
}

/** GET /api/summaries?page=&pageSize= — paginated history, newest first. */
export async function listSummariesHandler(
  req: Request,
  res: Response,
): Promise<void> {
  const { page, pageSize } = res.locals.query as ListSummariesQuery;
  const result = await listSummaries(page, pageSize);
  res.json({ data: result.items, meta: { total: result.total, page, pageSize } });
}

/** GET /api/summaries/:id — one summary with its video. */
export async function getSummaryHandler(
  req: Request<{ id: string }>,
  res: Response,
): Promise<void> {
  const summary = await findSummaryById(req.params.id);
  if (!summary) {
    throw new ApiError(404, "NOT_FOUND", "Summary not found");
  }
  res.json({ data: summary });
}

/**
 * DELETE /api/summaries/:id — delete summary; delete the video row too when
 * it has no remaining summaries (keeps the table free of orphans).
 */
export async function deleteSummaryHandler(
  req: Request<{ id: string }>,
  res: Response,
): Promise<void> {
  const summary = await findSummaryById(req.params.id);
  if (!summary) {
    throw new ApiError(404, "NOT_FOUND", "Summary not found");
  }

  await deleteSummary(summary.id);

  // Remove the video row if this was its last summary (cascade would only
  // cover the opposite direction: video → summaries).
  const remaining = await countSummariesByVideoId(summary.videoId);
  if (remaining === 0) {
    await deleteVideo(summary.videoId);
  }

  res.status(204).send();
}
