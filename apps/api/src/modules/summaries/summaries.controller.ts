import type { Request, Response } from "express";
import { ApiError } from "../../core/errors.js";
import {
  countSummariesByVideoId,
  deleteSummary,
  findSummaryById,
  listSummaries,
} from "./summary.repository.js";
import { summarizeAndSave } from "./summaries.service.js";
import { getPrisma } from "../../core/config/prisma.js";
import type { CreateSummaryBody, ListSummariesQuery } from "./summaries.validators.js";

export async function createSummaryHandler(
  req: Request<unknown, unknown, CreateSummaryBody>,
  res: Response,
): Promise<void> {
  const result = await summarizeAndSave(req.body);
  res.status(201).json({ data: result });
}

export async function listSummariesHandler(
  req: Request,
  res: Response,
): Promise<void> {
  const { page, pageSize } = res.locals.query as ListSummariesQuery;
  const result = await listSummaries(page, pageSize);
  res.json({ data: result.items, meta: { total: result.total, page, pageSize } });
}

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

export async function deleteSummaryHandler(
  req: Request<{ id: string }>,
  res: Response,
): Promise<void> {
  const summary = await findSummaryById(req.params.id);
  if (!summary) {
    throw new ApiError(404, "NOT_FOUND", "Summary not found");
  }

  await deleteSummary(summary.id);

  const remaining = await countSummariesByVideoId(summary.videoId);
  if (remaining === 0) {
    await getPrisma().video.delete({ where: { id: summary.videoId } });
  }

  res.status(204).send();
}
