// Summarization orchestration service.
//
// Flow: validate URL → extract video ID → run the @ytsum/ai workflow
// (transcript + metadata + LangChain chain) → persist Video + Summary rows.
// This is the only layer that calls both the AI package and repositories.

import {
  extractVideoMetadata,
  summarizeVideo,
} from "@ytsum/ai";
import { findVideoByYoutubeId, createVideo, updateVideo } from "../repositories/videoRepository.js";
import { createSummary } from "../repositories/summaryRepository.js";
import type { SummaryDto } from "../types.js";
import { extractYoutubeVideoId } from "../validators/youtubeUrl.js";

export interface CreateSummaryRequest {
  url: string;
  language?: string;
}

/**
 * Run the full pipeline for a YouTube URL and persist the result.
 *
 * Deduplication: if the video was summarized before, its row is reused
 * (video.youtubeId is unique) and a new Summary row is added.
 */
export async function summarizeAndSave(
  input: CreateSummaryRequest,
): Promise<SummaryDto> {
  const youtubeId = extractYoutubeVideoId(input.url);

  // Run the AI workflow first — no DB writes if transcript/LLM fails.
  const result = await summarizeVideo({
    videoId: youtubeId,
    videoUrl: input.url,
  });

  // Upsert-style video row (unique on youtubeId).
  let video = await findVideoByYoutubeId(youtubeId);
  if (video) {
    video = await updateVideo(video.id, {
      title: result.video.title,
      thumbnailUrl: result.video.thumbnailUrl,
      transcript: result.transcript.text,
    });
  } else {
    video = await createVideo({
      youtubeId,
      url: input.url,
      title: result.video.title,
      thumbnailUrl: result.video.thumbnailUrl,
      transcript: result.transcript.text,
    });
  }

  return createSummary({
    videoId: video.id,
    summary: result.summary,
    langsmithTraceId: result.langsmithTraceId ?? null,
  });
}

/**
 * Fetch metadata for a URL without generating a summary (cheap preview).
 * Reuses the AI package's metadata extractor.
 */
export async function previewVideo(url: string): Promise<{
  youtubeId: string;
  title: string;
  thumbnailUrl: string;
  authorName?: string;
}> {
  const youtubeId = extractYoutubeVideoId(url);
  const meta = await extractVideoMetadata(youtubeId);
  return {
    youtubeId,
    title: meta.title,
    thumbnailUrl: meta.thumbnailUrl,
    ...(meta.authorName ? { authorName: meta.authorName } : {}),
  };
}
