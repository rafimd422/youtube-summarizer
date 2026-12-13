import type { Request, Response } from "express";
import { getPrisma } from "../../core/config/prisma.js";

const startedAt = Date.now();

export async function healthHandler(_req: Request, res: Response): Promise<void> {
  let database: "up" | "down" = "down";
  try {
    await getPrisma().$queryRaw`SELECT 1`;
    database = "up";
  } catch {
    database = "down";
  }

  const status = database === "up" ? 200 : 503;
  res.status(status).json({
    status: status === 200 ? "ok" : "degraded",
    uptimeSeconds: Math.round((Date.now() - startedAt) / 1000),
    database,
  });
}
