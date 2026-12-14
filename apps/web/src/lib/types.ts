export interface VideoDto {
  id: string;
  youtubeId: string;
  url: string;
  title: string;
  thumbnailUrl: string;
  transcript: string | null;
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

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}
