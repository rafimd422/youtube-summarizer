// Client-side YouTube URL helpers. This mirrors the API's stricter parser
// (apps/api/src/utils/youtube/url.ts) only well enough to give instant feedback
// in the form — the API remains the source of truth on submit.

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;
const HOSTS = new Set([
  "youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtu.be",
]);

/** Returns the 11-char video ID, or null if the string is not a YouTube video URL. */
export function parseYouTubeId(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  if (!HOSTS.has(host)) return null;

  let candidate: string | null = null;
  if (host === "youtu.be") {
    candidate = url.pathname.split("/").filter(Boolean)[0] ?? null;
  } else if (url.pathname === "/watch") {
    candidate = url.searchParams.get("v");
  } else {
    const [first, second] = url.pathname.split("/").filter(Boolean);
    if (first === "shorts" || first === "embed" || first === "live") {
      candidate = second ?? null;
    }
  }

  return candidate && VIDEO_ID.test(candidate) ? candidate : null;
}

export function isLikelyYouTubeUrl(raw: string): boolean {
  return parseYouTubeId(raw) !== null;
}

/** High-quality thumbnail for a video ID (used as a fallback when the API omits one). */
export function thumbnailUrl(videoId: string): string {
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}
