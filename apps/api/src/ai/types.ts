export interface VideoMetadata {
  videoId: string;
  title: string;
  thumbnailUrl: string;
  authorName?: string;
  embedUrl: string;
}

export interface TranscriptSegment {
  text: string;
  start: number;
  duration: number;
}

export interface TranscriptResult {
  videoId: string;
  language: string;
  languageCode: string;
  text: string;
  segments: TranscriptSegment[];
}

export interface QuizQuestion {
  question: string;
  answer: string;
}

export interface VideoSummary {
  summary: string;
  keyTakeaways: string[];
  questions: QuizQuestion[];
  importantTopics: string[];
}

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface SummarizeInput {
  videoId: string;
  videoUrl?: string;
}

export interface SummarizeResult {
  video: VideoMetadata;
  transcript: {
    text: string;
    language: string;
    languageCode: string;
    segmentCount: number;
    wasChunked: boolean;
  };
  summary: VideoSummary;
  langsmithTraceId?: string;
  usage?: TokenUsage;
  model: string;
}
