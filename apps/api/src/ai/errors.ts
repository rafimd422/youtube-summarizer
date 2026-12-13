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

export type SummarizationErrorCode =
  | "MODEL_ERROR"
  | "INVALID_OUTPUT";

export class SummarizationError extends Error {
  readonly code: SummarizationErrorCode;

  constructor(code: SummarizationErrorCode, message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "SummarizationError";
    this.code = code;
  }
}
