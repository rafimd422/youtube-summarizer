// Route wiring. Controllers stay framework-logic-thin; routers only map
// HTTP verbs/paths → validated input → controller.

import { Router } from "express";
import {
  createSummaryHandler,
  deleteSummaryHandler,
  getSummaryHandler,
  listSummariesHandler,
} from "../controllers/summaryController.js";
import { validateBody, validateQuery } from "../middlewares/middlewares.js";
import {
  createSummarySchema,
  listSummariesQuerySchema,
} from "../validators/summaryValidators.js";

export const summariesRouter = Router();

// POST /api/summaries — create (run pipeline)
summariesRouter.post("/", validateBody(createSummarySchema), createSummaryHandler);

// GET /api/summaries — list with pagination
summariesRouter.get("/", validateQuery(listSummariesQuerySchema), listSummariesHandler);

// GET /api/summaries/:id — read one
summariesRouter.get("/:id", getSummaryHandler);

// DELETE /api/summaries/:id — delete one
summariesRouter.delete("/:id", deleteSummaryHandler);
