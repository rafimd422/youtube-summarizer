const VIDEO_ID_PATTERN = /^[A-Za-z0-9_-]{11}$/;

export class InvalidUrlError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidUrlError";
  }
}

/**
 * Validate a YouTube URL and extract the video ID.
 * @throws {InvalidUrlError} when the URL is not a supported YouTube URL.
 */
export function extractYoutubeVideoId(rawUrl: string): string {
  let url: URL;
  try {
    url = new URL(rawUrl.trim());
  } catch {
    throw new InvalidUrlError("Not a valid URL");
  }

  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new InvalidUrlError("Only http(s) URLs are supported");
  }

  const host = url.hostname.replace(/^www\./, "").toLowerCase();
  let candidate: string | null = null;

  if (host === "youtu.be") {
    candidate = url.pathname.split("/").filter(Boolean)[0] ?? null;
  } else if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
    const segments = url.pathname.split("/").filter(Boolean);
    if (url.pathname === "/watch") {
      candidate = url.searchParams.get("v");
    } else if (segments[0] === "shorts" || segments[0] === "embed" || segments[0] === "live") {
      candidate = segments[1] ?? null;
    }
  } else {
    throw new InvalidUrlError("Not a YouTube URL");
  }

  if (!candidate || !VIDEO_ID_PATTERN.test(candidate)) {
    throw new InvalidUrlError("URL does not contain a valid video ID");
  }
  return candidate;
}
