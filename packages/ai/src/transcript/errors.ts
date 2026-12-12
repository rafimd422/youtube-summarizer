/**
 * Typed error for transcript extraction failures.
 *
 * The API layer maps `code` to HTTP status codes:
 * - VIDEO_UNAVAILABLE / NO_TRANSCRIPT / EMPTY_TRANSCRIPT -> 404
 * - LANGUAGE_UNAVAILABLE -> 422
 * - RATE_LIMITED -> 503
 * - EXTRACTION_FAILED -> 502
 */
export type TranscriptErrorCode =
  | "VIDEO_UNAVAILABLE"
  | "NO_TRANSCRIPT"
  | "EMPTY_TRANSCRIPT"
  | "LANGUAGE_UNAVAILABLE"
  | "RATE_LIMITED"
  | "EXTRACTION_FAILED";

export class TranscriptExtractionError extends Error {
  readonly code: TranscriptErrorCode;
  readonly videoId: string;
  /** Populated when YouTube reported the list of available caption languages. */
  readonly availableLanguages?: string[];

  constructor(
    code: TranscriptErrorCode,
    message: string,
    videoId: string,
    availableLanguages?: string[],
  ) {
    super(message);
    this.name = "TranscriptExtractionError";
    this.code = code;
    this.videoId = videoId;
    this.availableLanguages = availableLanguages;
  }
}
