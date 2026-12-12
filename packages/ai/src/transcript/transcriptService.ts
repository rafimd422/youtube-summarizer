import {
  IpBlocked,
  NoTranscriptFound,
  RequestFailed,
  TranscriptsDisabled,
  VideoUnavailable,
  YouTubeTranscriptApi,
} from "youtube-transcript-ts";

import type { TranscriptResult, TranscriptSegment } from "../types.js";
import { TranscriptExtractionError, type TranscriptErrorCode } from "./errors.js";

export interface ExtractTranscriptOptions {
  /** YouTube video ID (already validated by the caller). */
  videoId: string;
  /**
   * Preferred caption language code, e.g. "en".
   * When omitted we try a broad list of common languages (English first),
   * so videos that only have non-English captions still work.
   */
  lang?: string;
}

export interface TranscriptServiceConfig {
  /**
   * Invidious instances used as a fallback when YouTube rate-limits or
   * blocks direct caption requests from this IP (common on datacenter IPs).
   * Tried in order until one succeeds.
   */
  invidiousInstances?: string[];
}

/**
 * Language preference order used when the caller does not request a specific
 * language. English first, then widely spoken languages. This is a pragmatic
 * fallback — we cannot enumerate a video's exact caption languages up front.
 */
const DEFAULT_LANGUAGE_ORDER = [
  "en", "es", "fr", "de", "pt", "it", "ru", "ja", "ko", "zh",
  "hi", "ar", "tr", "nl", "pl", "id", "vi", "th", "sv", "uk",
];

let apiInstance: YouTubeTranscriptApi | undefined;
let explicitConfig: TranscriptServiceConfig = {};

/**
 * Optional runtime configuration. The API calls this at startup with the
 * INVIDIOUS_INSTANCES env var; if never called we read the env var lazily.
 */
export function configureTranscriptService(config: TranscriptServiceConfig): void {
  explicitConfig = { ...explicitConfig, ...config };
  apiInstance = undefined; // rebuild on next use
}

function resolveInvidiousInstances(): string[] {
  if (explicitConfig.invidiousInstances !== undefined) {
    return explicitConfig.invidiousInstances;
  }
  return (process.env.INVIDIOUS_INSTANCES ?? "")
    .split(",")
    .map((instance) => instance.trim())
    .filter(Boolean);
}

function getApi(): YouTubeTranscriptApi {
  if (!apiInstance) {
    const instances = resolveInvidiousInstances();
    apiInstance = new YouTubeTranscriptApi({
      // Invidious is only used when instances are configured — it is a
      // fallback for blocked IPs, not the primary path.
      invidious:
        instances.length > 0
          ? { enabled: true, instanceUrls: instances, timeout: 15_000 }
          : { enabled: false },
      cache: { enabled: true, maxAge: 60 * 60 * 1000 },
    });
  }
  return apiInstance;
}

/** Maps youtube-transcript-ts typed errors to our stable error codes. */
function mapLibraryError(
  error: unknown,
  videoId: string,
  requestedLanguages: string[],
  langWasExplicit: boolean,
): TranscriptExtractionError {
  if (error instanceof NoTranscriptFound) {
    if (langWasExplicit) {
      return new TranscriptExtractionError(
        "LANGUAGE_UNAVAILABLE",
        `No transcript found for video ${videoId} in language "${requestedLanguages[0]}".`,
        videoId,
      );
    }
    return new TranscriptExtractionError(
      "NO_TRANSCRIPT",
      `No transcript is available for video ${videoId} (tried languages: ${requestedLanguages.join(", ")}).`,
      videoId,
    );
  }
  if (error instanceof VideoUnavailable) {
    return new TranscriptExtractionError(
      "VIDEO_UNAVAILABLE",
      `Video ${videoId} is unavailable (private, removed, or region-blocked).`,
      videoId,
    );
  }
  if (error instanceof TranscriptsDisabled) {
    return new TranscriptExtractionError(
      "NO_TRANSCRIPT",
      `Captions are disabled for video ${videoId}.`,
      videoId,
    );
  }
  if (error instanceof IpBlocked) {
    return new TranscriptExtractionError(
      "RATE_LIMITED",
      `YouTube blocked transcript requests from this server's IP for video ${videoId}.`,
      videoId,
    );
  }
  if (error instanceof RequestFailed) {
    // RequestFailed wraps timeouts, 429s, and 5xx responses. A 429 in the
    // message means rate limiting; anything else is a transient upstream error.
    const statusMatch = /status(?: code)?[:\s]+(\d{3})/i.exec(error.message);
    const code: TranscriptErrorCode =
      statusMatch?.[1] === "429" ? "RATE_LIMITED" : "EXTRACTION_FAILED";
    return new TranscriptExtractionError(
      code,
      `Transcript fetch failed for video ${videoId}: ${error.message}`,
      videoId,
    );
  }
  const message = error instanceof Error ? error.message : String(error);
  // The library surfaces malformed/absent videos as a plain error during
  // metadata parsing — treat that as "video does not exist".
  if (/no video details found|could not extract video metadata/i.test(message)) {
    return new TranscriptExtractionError(
      "VIDEO_UNAVAILABLE",
      `Video ${videoId} does not exist or could not be loaded.`,
      videoId,
    );
  }
  return new TranscriptExtractionError(
    "EXTRACTION_FAILED",
    `Transcript extraction failed for video ${videoId}: ${message}`,
    videoId,
  );
}

/** Sleep helper for retry backoff. */
function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const MAX_ATTEMPTS = 3;
const BASE_RETRY_DELAY_MS = 750;

/**
 * Extracts the available transcript for a YouTube video.
 *
 * - Does NOT download video/audio — captions only.
 * - Preserves original segment order and timing.
 * - Falls back to Invidious instances when YouTube blocks direct requests.
 * - Retries transient rate-limit failures with exponential backoff.
 * - Throws `TranscriptExtractionError` with a stable `code` for the caller.
 */
export async function extractTranscript(
  options: ExtractTranscriptOptions,
): Promise<TranscriptResult> {
  const { videoId, lang } = options;
  const languages = lang ? [lang] : DEFAULT_LANGUAGE_ORDER;

  let response: Awaited<ReturnType<YouTubeTranscriptApi["fetchTranscript"]>>;
  for (let attempt = 1; ; attempt += 1) {
    try {
      response = await getApi().fetchTranscript(videoId, { languages });
      break;
    } catch (error) {
      const mapped = mapLibraryError(error, videoId, languages, lang !== undefined);
      const retryable =
        (mapped.code === "RATE_LIMITED" || mapped.code === "EXTRACTION_FAILED") &&
        attempt < MAX_ATTEMPTS;
      if (!retryable) throw mapped;
      await sleep(BASE_RETRY_DELAY_MS * 2 ** (attempt - 1));
    }
  }

  const segments: TranscriptSegment[] = response.transcript.snippets
    .filter((snippet) => snippet.text.trim().length > 0)
    .map((snippet) => ({
      text: snippet.text.trim(),
      start: snippet.start,
      duration: snippet.duration,
    }));

  if (segments.length === 0) {
    throw new TranscriptExtractionError(
      "EMPTY_TRANSCRIPT",
      `Transcript for video ${videoId} is empty.`,
      videoId,
    );
  }

  return {
    videoId,
    language: response.transcript.language,
    languageCode: response.transcript.languageCode,
    text: segments.map((segment) => segment.text).join(" "),
    segments,
  };
}
