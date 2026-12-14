import type { SummarizationErrorCode } from "../../ai/errors.js";
import type { TranscriptErrorCode } from "../../utils/youtube/errors.js";

export type ApiErrorCode =
  | TranscriptErrorCode
  | SummarizationErrorCode
  | "VALIDATION_ERROR"
  | "NOT_FOUND"
  | "INTERNAL_ERROR";

export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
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
