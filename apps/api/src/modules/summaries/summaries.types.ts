import type { VideoSummary } from "../../ai/types.js";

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

export interface SummaryDto {
  id: string;
  videoId: string;
  content: string;
  keyTakeaways: VideoSummary["keyTakeaways"];
  questions: VideoSummary["questions"];
  importantTopics: VideoSummary["importantTopics"];
  langsmithTraceId: string | null;
  createdAt: Date;
  video: VideoDto;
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
