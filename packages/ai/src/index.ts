/**
 * @ytsum/ai — public API.
 *
 * The backend consumes only what is exported here; LangChain internals
 * stay private to this package.
 *
 * Exported functions are added incrementally:
 * - Step 5: map-reduce handling for long transcripts (internal to summarizeVideo)
 */

export { extractTranscript, configureTranscriptService } from "./transcript/transcriptService.js";
export type {
  ExtractTranscriptOptions,
  TranscriptServiceConfig,
} from "./transcript/transcriptService.js";
export {
  TranscriptExtractionError,
  type TranscriptErrorCode,
} from "./transcript/errors.js";
export { extractVideoMetadata } from "./metadata/metadataService.js";
export { summarizeVideo } from "./chains/summarizeVideo.js";
export {
  SummarizationError,
  type SummarizationErrorCode,
} from "./chains/errors.js";
export { videoSummarySchema, quizQuestionSchema } from "./schemas/summarySchema.js";
export type { VideoSummaryOutput } from "./schemas/summarySchema.js";

export type {
  VideoMetadata,
  TranscriptSegment,
  TranscriptResult,
  QuizQuestion,
  VideoSummary,
  TokenUsage,
  SummarizeInput,
  SummarizeResult,
} from "./types.js";
