import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { ApiError, toApiError } from "../errors.js";


export function validateBody<T>(schema: ZodType<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      next(result.error);
      return;
    }
    req.body = result.data;
    next();
  };
}

export function validateQuery<T>(schema: ZodType<T>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      next(result.error);
      return;
    }
    res.locals.query = result.data;
    next();
  };
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: `Route ${req.method} ${req.path} not found`,
    },
  });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const apiError = toApiError(err);

  if (apiError.status >= 500) {
    console.error("[api] internal error:", err);
  }

  res.status(apiError.status).json({
    error: {
      code: apiError.code,
      message:
        apiError.status >= 500 && apiError.code === "INTERNAL_ERROR"
          ? "Internal server error"
          : apiError.message,
      ...(apiError.details ? { details: apiError.details } : {}),
    },
  });
}
