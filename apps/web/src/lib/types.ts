// API response types — mirrors of the API's DTOs (apps/api/src/types.ts).

export interface VideoDto {
  id: string;
  youtubeId: string;
  url: string;
  title: string;
  thumbnailUrl: string;
  transcript: string | null;
  status: "PROCESSING" | "COMPLETED" | "FAILED";
  createdAt: string;
  updatedAt: string;
}

export interface QuizQuestionDto {
  question: string;
  answer: string;
}

export interface SummaryDto {
  id: string;
  videoId: string;
  content: string;
  keyTakeaways: string[];
  questions: QuizQuestionDto[];
  importantTopics: string[];
  langsmithTraceId: string | null;
  createdAt: string;
  video: VideoDto;
}

export interface ListMeta {
  total: number;
  page: number;
  pageSize: number;
}

/** Error envelope returned by the API: { error: { code, message, details? } } */
export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}
