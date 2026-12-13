// API error type and error-code → HTTP status mapping.
//
// The @ytsum/ai package throws typed errors (TranscriptExtractionError with
// a TranscriptErrorCode, SummarizationError with a SummarizationErrorCode).
// This module is the single place where those codes become HTTP responses.

import {
  SummarizationError,
  TranscriptExtractionError,
} from "@ytsum/ai";
import type { ApiErrorCode } from "./types.js";
import { InvalidUrlError } from "./validators/youtubeUrl.js";

/** Error carrying an HTTP status through the Express error pipeline. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  /** Extra context returned to the client (e.g. availableLanguages). */
  readonly details?: Record<string, unknown>;

  constructor(
    status: number,
    code: ApiErrorCode,
    message: string,
    details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const STATUS_BY_TRANSCRIPT_CODE: Record<string, number> = {
  VIDEO_UNAVAILABLE: 404,
  NO_TRANSCRIPT: 404,
  EMPTY_TRANSCRIPT: 404,
  LANGUAGE_UNAVAILABLE: 422,
  RATE_LIMITED: 429,
  EXTRACTION_FAILED: 502,
};

const STATUS_BY_SUMMARIZATION_CODE: Record<string, number> = {
  MODEL_ERROR: 502,
  INVALID_OUTPUT: 502,
};

/**
 * Convert any thrown value into an ApiError.
 * - ApiError → passthrough
 * - TranscriptExtractionError → mapped status (404/422/429/502)
 * - SummarizationError → 502
 * - ZodError → 400
 * - anything else → 500 (message withheld from the client)
 */
export function toApiError(err: unknown): ApiError {
  if (err instanceof ApiError) return err;

  // URL validation errors from extractYoutubeVideoId → 400.
  if (err instanceof InvalidUrlError) {
    return new ApiError(400, "VALIDATION_ERROR", err.message, { field: "url" });
  }

  if (err instanceof TranscriptExtractionError) {
    return new ApiError(
      STATUS_BY_TRANSCRIPT_CODE[err.code] ?? 500,
      err.code,
      err.message,
      err.availableLanguages
        ? { availableLanguages: err.availableLanguages }
        : undefined,
    );
  }

  if (err instanceof SummarizationError) {
    return new ApiError(
      STATUS_BY_SUMMARIZATION_CODE[err.code] ?? 500,
      err.code,
      err.message,
    );
  }

  if (typeof err === "object" && err !== null && "name" in err && err.name === "ZodError") {
    const issues = (err as { issues?: Array<{ path: Array<string | number>; message: string }> }).issues ?? [];
    return new ApiError(400, "VALIDATION_ERROR", "Request validation failed", {
      issues: issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    });
  }

  return new ApiError(500, "INTERNAL_ERROR", "Internal server error");
}
