/** Error codes surfaced by the summarization workflow to the API layer. */
export type SummarizationErrorCode =
  /** The LLM call failed (network, auth, rate limit, provider outage). */
  | "MODEL_ERROR"
  /** The model responded but the output could not be parsed into the schema. */
  | "INVALID_OUTPUT";

/**
 * Typed error for summarization failures.
 *
 * API mapping: MODEL_ERROR -> 502, INVALID_OUTPUT -> 502.
 */
export class SummarizationError extends Error {
  readonly code: SummarizationErrorCode;

  constructor(code: SummarizationErrorCode, message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = "SummarizationError";
    this.code = code;
  }
}
