import { Router } from "express";
import { healthHandler } from "./health.controller.js";

const healthRouter = Router();

healthRouter.get("/", healthHandler);

export { healthRouter };
