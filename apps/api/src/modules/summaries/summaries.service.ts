import { summarizeVideo } from "../../ai/index.js";
import { getPrisma } from "../../core/db/prisma.js";
import { extractYoutubeVideoId } from "../../utils/youtube/url.js";
import { createSummary, deleteSummary, findSummaryById } from "./summaries.repository.js";
import type { SummaryDto } from "./summaries.types.js";
import type { CreateSummaryBody } from "./summaries.validators.js";

export async function summarizeAndSave(input: CreateSummaryBody): Promise<SummaryDto> {
  const youtubeId = extractYoutubeVideoId(input.url);

  const result = await summarizeVideo({ videoId: youtubeId, language: input.language });

  const videoData = {
    title: result.video.title,
    thumbnailUrl: result.video.thumbnailUrl,
    transcript: result.transcript.text,
  };
  const video = await getPrisma().video.upsert({
    where: { youtubeId },
    update: videoData,
    create: { youtubeId, url: input.url, ...videoData },
  });

  return createSummary({
    videoId: video.id,
    summary: result.summary,
    langsmithTraceId: result.langsmithTraceId ?? null,
  });
}

/**
 * Deletes a summary, and its video once no summaries are left.
 * Returns false if the summary does not exist.
 */
export async function removeSummary(id: string): Promise<boolean> {
  const summary = await findSummaryById(id);
  if (!summary || !(await deleteSummary(summary.id))) return false;

  await getPrisma().video.deleteMany({
    where: { id: summary.videoId, summaries: { none: {} } },
  });
  return true;
}
