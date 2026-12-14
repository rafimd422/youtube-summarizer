import type { z } from "zod";
import type { VideoMetadata } from "../utils/youtube/types.js";
import type { videoSummarySchema } from "./schema.js";

export type VideoSummary = z.infer<typeof videoSummarySchema>;

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

export interface ChainInput {
  videoId: string;
  videoTitle: string;
  language: string;
  transcript: string;
}

export interface ChainRunResult {
  summary: VideoSummary;
  usage: TokenUsage[];
}

export interface SummarizeInput {
  videoId: string;
  /** Caption language code; when omitted, common languages are tried in order. */
  language?: string;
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
