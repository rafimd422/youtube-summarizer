// Video persistence. All SQL (via Prisma) for Video lives here — controllers
// and services never touch the database directly.

import type { Video } from "../generated/prisma/client.js";
import { getPrisma } from "../config/prisma.js";

export interface CreateVideoInput {
  youtubeId: string;
  url: string;
  title: string;
  thumbnailUrl: string;
  transcript: string | null;
}

export interface UpdateVideoInput {
  title?: string;
  thumbnailUrl?: string;
  transcript?: string | null;
}

/**
 * Find a video by its 11-char YouTube ID.
 * @returns the row or null.
 */
export async function findVideoByYoutubeId(youtubeId: string): Promise<Video | null> {
  return getPrisma().video.findUnique({ where: { youtubeId } });
}

/** Find a video by primary key (cuid). */
export async function findVideoById(id: string): Promise<Video | null> {
  return getPrisma().video.findUnique({ where: { id } });
}

/** Insert a new video row. */
export async function createVideo(data: CreateVideoInput): Promise<Video> {
  return getPrisma().video.create({ data });
}

/** Update mutable metadata fields (e.g. on re-summarization). */
export async function updateVideo(
  id: string,
  data: UpdateVideoInput,
): Promise<Video> {
  return getPrisma().video.update({ where: { id }, data });
}

/** Delete a video (summaries cascade at the DB level). */
export async function deleteVideo(id: string): Promise<void> {
  await getPrisma().video.delete({ where: { id } });
}
