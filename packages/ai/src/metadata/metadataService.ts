import type { VideoMetadata } from "../types.js";

interface OEmbedResponse {
  title?: string;
  author_name?: string;
  thumbnail_url?: string;
}

/**
 * Fetches basic video metadata (title, thumbnail, author) using YouTube's
 * public oEmbed endpoint — no API key required.
 *
 * Never throws: if metadata cannot be fetched (deleted/private video, network
 * issue), we fall back to deterministic values derived from the video ID so
 * the summarization workflow is not blocked by a nice-to-have feature.
 */
export async function extractVideoMetadata(videoId: string): Promise<VideoMetadata> {
  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const fallback: VideoMetadata = {
    videoId,
    title: "YouTube video",
    thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    embedUrl: `https://www.youtube.com/embed/${videoId}`,
  };

  try {
    const response = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`,
      { signal: AbortSignal.timeout(10_000) },
    );
    if (!response.ok) return fallback;

    const data = (await response.json()) as OEmbedResponse;
    return {
      videoId,
      title: data.title?.trim() || fallback.title,
      thumbnailUrl: data.thumbnail_url?.trim() || fallback.thumbnailUrl,
      authorName: data.author_name?.trim() || undefined,
      embedUrl: fallback.embedUrl,
    };
  } catch {
    return fallback;
  }
}
