import {
  extractVideoMetadata,
  summarizeVideo,
} from "../../ai/index.js";
import { getPrisma } from "../../core/config/prisma.js";
import { createSummary } from "./summary.repository.js";
import type { SummaryDto } from "../../core/types.js";
import { extractYoutubeVideoId } from "../../utils/youtubeUrl.js";

export interface CreateSummaryRequest {
  url: string;
  language?: string;
}

export async function summarizeAndSave(
  input: CreateSummaryRequest,
): Promise<SummaryDto> {
  const youtubeId = extractYoutubeVideoId(input.url);

  const result = await summarizeVideo({
    videoId: youtubeId,
    videoUrl: input.url,
  });

  let video = await getPrisma().video.findUnique({ where: { youtubeId } });
  if (video) {
    video = await getPrisma().video.update({
      where: { id: video.id },
      data: {
        title: result.video.title,
        thumbnailUrl: result.video.thumbnailUrl,
        transcript: result.transcript.text,
      },
    });
  } else {
    video = await getPrisma().video.create({
      data: {
        youtubeId,
        url: input.url,
        title: result.video.title,
        thumbnailUrl: result.video.thumbnailUrl,
        transcript: result.transcript.text,
      },
    });
  }

  return createSummary({
    videoId: video.id,
    summary: result.summary,
    langsmithTraceId: result.langsmithTraceId ?? null,
  });
}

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
