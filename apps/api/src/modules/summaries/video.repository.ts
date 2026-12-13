import type { Video } from "../../generated/prisma/client.js";
import { getPrisma } from "../../core/config/prisma.js";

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

export async function findVideoByYoutubeId(youtubeId: string): Promise<Video | null> {
  return getPrisma().video.findUnique({ where: { youtubeId } });
}

export async function findVideoById(id: string): Promise<Video | null> {
  return getPrisma().video.findUnique({ where: { id } });
}

export async function createVideo(data: CreateVideoInput): Promise<Video> {
  return getPrisma().video.create({ data });
}

export async function updateVideo(
  id: string,
  data: UpdateVideoInput,
): Promise<Video> {
  return getPrisma().video.update({ where: { id }, data });
}

export async function deleteVideo(id: string): Promise<void> {
  await getPrisma().video.delete({ where: { id } });
}
