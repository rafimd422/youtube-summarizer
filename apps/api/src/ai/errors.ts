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
