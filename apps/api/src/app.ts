// Express application assembly. Exported without listening so tests/tools can
// mount it; server.ts is the actual entry point.

import cors from "cors";
import express from "express";
import { healthHandler } from "./controllers/healthController.js";
import {
  errorHandler,
  notFoundHandler,
} from "./middlewares/middlewares.js";
import { summariesRouter } from "./routes/summaries.js";

export function createApp(): express.Express {
  const app = express();

  app.disable("x-powered-by");
  app.use(cors());
  app.use(express.json({ limit: "100kb" }));

  // Liveness (no DB dependency in path; reports db status in body).
  app.get("/api/health", healthHandler);

  app.use("/api/summaries", summariesRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
