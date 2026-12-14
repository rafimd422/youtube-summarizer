import cors from "cors";
import express from "express";
import { getServerEnv } from "./core/config/env.js";
import { errorHandler, notFoundHandler } from "./core/http/error-handler.js";
import { healthRouter } from "./modules/health/index.js";
import { summariesRouter } from "./modules/summaries/index.js";

export function createApp(): express.Express {
  const app = express();

  app.disable("x-powered-by");
  app.use(cors({ origin: getServerEnv().CORS_ORIGINS }));
  app.use(express.json({ limit: "100kb" }));

  app.use("/api/health", healthRouter);
  app.use("/api/summaries", summariesRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
