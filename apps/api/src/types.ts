export interface StructuredSummary {
  summary: string;
  keyTakeaways: string[];
  questions: Array<{ question: string; answer: string }>;
  importantTopics: string[];
}

export interface SummaryDto {
  id: string;
  videoId: string;
  content: string;
  keyTakeaways: string[];
  questions: Array<{ question: string; answer: string }>;
  importantTopics: string[];
  langsmithTraceId: string | null;
  createdAt: Date;
  video: VideoDto;
}

export interface VideoDto {
  id: string;
  youtubeId: string;
  url: string;
  title: string;
  thumbnailUrl: string;
  transcript: string | null;
  status: "PROCESSING" | "COMPLETED" | "FAILED";
  createdAt: Date;
  updatedAt: Date;
}

export interface Paginated<T> {
  items: T[];
  /** Total number of rows matching the query. */
  total: number;
  /** Page that was returned (1-based). */
  page: number;
  /** Page size used. */
  pageSize: number;
}

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "VIDEO_UNAVAILABLE"
  | "NO_TRANSCRIPT"
  | "EMPTY_TRANSCRIPT"
  | "LANGUAGE_UNAVAILABLE"
  | "RATE_LIMITED"
  | "EXTRACTION_FAILED"
  | "MODEL_ERROR"
  | "INVALID_OUTPUT"
  | "NOT_FOUND"
  | "INTERNAL_ERROR";
