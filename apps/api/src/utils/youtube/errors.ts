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

export class InvalidUrlError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidUrlError";
  }
}
