/**
 * Public types of the @ytsum/ai package.
 *
 * These types form the contract between the AI workflow and the API backend.
 * The backend should only need these types (plus the exported functions)
 * to consume the package — no LangChain types leak through.
 */

/** Basic metadata about a YouTube video. */
export interface VideoMetadata {
  videoId: string;
  title: string;
  thumbnailUrl: string;
  /** Channel / author name when available. */
  authorName?: string;
  /** Embed URL, handy for building links in the UI. */
  embedUrl: string;
}

/** One timed caption segment as returned by the transcript extractor. */
export interface TranscriptSegment {
  text: string;
  /** Start time in seconds. */
  start: number;
  /** Duration in seconds. */
  duration: number;
}

/** Predictable transcript structure returned by the transcript service. */
export interface TranscriptResult {
  videoId: string;
  /** Human readable language, e.g. "English". */
  language: string;
  /** BCP-47-ish code, e.g. "en". */
  languageCode: string;
  /** Full transcript text (segments joined). */
  text: string;
  /** Ordered segments, preserved from the source captions. */
  segments: TranscriptSegment[];
}

/** A single quiz question generated from the transcript. */
export interface QuizQuestion {
  question: string;
  answer: string;
}

/** Structured summary produced by the LangChain workflow (mirrors the Zod schema). */
export interface VideoSummary {
  /** Concise summary of the video, 1-2 paragraphs. */
  summary: string;
  /** 5-10 key takeaways. */
  keyTakeaways: string[];
  /** 5 quiz questions with answers. */
  questions: QuizQuestion[];
  /** Important topics discussed in the video. */
  importantTopics: string[];
}

/** LLM token usage when the provider reports it. */
export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

/** Input accepted by `summarizeVideo`. */
export interface SummarizeInput {
  /**
   * Validated YouTube video ID (backend extracts and validates it —
   * URL validation deliberately lives in the API, not here).
   */
  videoId: string;
  /** Original URL, used for metadata fetching and stored alongside the result. */
  videoUrl?: string;
}

/** Result returned by `summarizeVideo`. */
export interface SummarizeResult {
  video: VideoMetadata;
  transcript: {
    text: string;
    language: string;
    languageCode: string;
    segmentCount: number;
    /** True when map-reduce chunking was used because the transcript was long. */
    wasChunked: boolean;
  };
  summary: VideoSummary;
  /** LangSmith root run/trace ID when tracing was enabled. */
  langsmithTraceId?: string;
  /** Token usage across all model invocations, when reported. */
  usage?: TokenUsage;
  /** Model that produced the summary. */
  model: string;
}
