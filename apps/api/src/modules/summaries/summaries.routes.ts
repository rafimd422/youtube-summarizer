import { Router } from "express";
import {
  createSummaryHandler,
  deleteSummaryHandler,
  getSummaryHandler,
  listSummariesHandler,
} from "./summaries.controller.js";
import { validateBody, validateQuery } from "../../core/middlewares/middlewares.js";
import {
  createSummarySchema,
  listSummariesQuerySchema,
} from "./summaries.validators.js";

export const summariesRouter = Router();

// POST /api/summaries — create (run pipeline)
summariesRouter.post("/", validateBody(createSummarySchema), createSummaryHandler);

// GET /api/summaries — list with pagination
summariesRouter.get("/", validateQuery(listSummariesQuerySchema), listSummariesHandler);

// GET /api/summaries/:id — read one
summariesRouter.get("/:id", getSummaryHandler);

// DELETE /api/summaries/:id — delete one
summariesRouter.delete("/:id", deleteSummaryHandler);
