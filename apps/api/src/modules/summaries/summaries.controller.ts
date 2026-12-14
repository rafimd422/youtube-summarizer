import type { Request, Response } from "express";
import { ApiError } from "../../core/http/api-error.js";
import { findSummaryById, listSummaries } from "./summaries.repository.js";
import { removeSummary, summarizeAndSave } from "./summaries.service.js";
import type { CreateSummaryBody, ListSummariesQuery } from "./summaries.validators.js";

const summaryNotFound = () => new ApiError(404, "NOT_FOUND", "Summary not found");

export async function createSummaryHandler(
  req: Request<unknown, unknown, CreateSummaryBody>,
  res: Response,
): Promise<void> {
  const result = await summarizeAndSave(req.body);
  res.status(201).json({ data: result });
}

export async function listSummariesHandler(
  _req: Request,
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
  if (!summary) throw summaryNotFound();
  res.json({ data: summary });
}

export async function deleteSummaryHandler(
  req: Request<{ id: string }>,
  res: Response,
): Promise<void> {
  if (!(await removeSummary(req.params.id))) throw summaryNotFound();
  res.status(204).send();
}
