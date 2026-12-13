// Express middlewares: request validation, error handling, 404.

import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { ApiError, toApiError } from "../errors.js";

/**
 * Validate req.body against a Zod schema; replaces body with the parsed
 * (typed) value on success, throws ApiError 400 on failure.
 */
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

/**
 * Validate req.query against a Zod schema (Express 5 keeps query as a getter,
 * so we pass the parsed value through res.locals.query instead of mutating).
 */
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

/** Terminal 404 handler for unknown routes. */
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: `Route ${req.method} ${req.path} not found`,
    },
  });
}

/**
 * Central error handler — converts any thrown value to an ApiError and
 * renders a consistent JSON envelope:
 *   { error: { code, message, details? } }
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const apiError = toApiError(err);

  if (apiError.status >= 500) {
    // Log server-side errors; client gets the generic message.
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
