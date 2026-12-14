import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { SummarizationError, type SummarizationErrorCode } from "../../ai/errors.js";
import {
  InvalidUrlError,
  TranscriptExtractionError,
  type TranscriptErrorCode,
} from "../../utils/youtube/errors.js";
import { ApiError } from "./api-error.js";

const STATUS_BY_TRANSCRIPT_CODE: Record<TranscriptErrorCode, number> = {
  VIDEO_UNAVAILABLE: 404,
  NO_TRANSCRIPT: 404,
  EMPTY_TRANSCRIPT: 404,
  LANGUAGE_UNAVAILABLE: 422,
  RATE_LIMITED: 429,
  EXTRACTION_FAILED: 502,
};

const STATUS_BY_SUMMARIZATION_CODE: Record<SummarizationErrorCode, number> = {
  MODEL_ERROR: 502,
  INVALID_OUTPUT: 502,
};

/** express.json() rejects bad input with a 4xx error marked as safe to expose. */
function isBodyParserError(err: unknown): err is Error & { status: number } {
  return (
    err instanceof Error &&
    "type" in err &&
    "expose" in err &&
    err.expose === true &&
    "status" in err &&
    typeof err.status === "number" &&
    err.status >= 400 &&
    err.status < 500
  );
}

export function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err;

  if (err instanceof InvalidUrlError) {
    return new ApiError(400, "VALIDATION_ERROR", err.message, { field: "url" });
  }

  if (err instanceof TranscriptExtractionError) {
    return new ApiError(
      STATUS_BY_TRANSCRIPT_CODE[err.code],
      err.code,
      err.message,
      err.availableLanguages ? { availableLanguages: err.availableLanguages } : undefined,
    );
  }

  if (err instanceof SummarizationError) {
    return new ApiError(STATUS_BY_SUMMARIZATION_CODE[err.code], err.code, err.message);
  }

  if (err instanceof ZodError) {
    return new ApiError(400, "VALIDATION_ERROR", "Request validation failed", {
      issues: err.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    });
  }

  if (isBodyParserError(err)) {
    return new ApiError(err.status, "VALIDATION_ERROR", err.message);
  }

  return new ApiError(500, "INTERNAL_ERROR", "Internal server error");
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
      message: apiError.message,
      ...(apiError.details ? { details: apiError.details } : {}),
    },
  });
}
