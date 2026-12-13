import {
  IpBlocked,
  NoTranscriptFound,
  RequestFailed,
  TranscriptsDisabled,
  VideoUnavailable,
  YouTubeTranscriptApi,
} from "youtube-transcript-ts";

import type { TranscriptResult, TranscriptSegment } from "./types.js";
import { withRateLimitRetry } from "../utils/retry.js";
import { TranscriptExtractionError, type TranscriptErrorCode } from "./errors.js";

export interface ExtractTranscriptOptions {
  videoId: string;
  lang?: string;
}

export interface TranscriptServiceConfig {
  invidiousInstances?: string[];
}

const DEFAULT_LANGUAGE_ORDER = [
  "en", "es", "fr", "de", "pt", "it", "ru", "ja", "ko", "zh",
  "hi", "ar", "tr", "nl", "pl", "id", "vi", "th", "sv", "uk",
];

let apiInstance: YouTubeTranscriptApi | undefined;
let explicitConfig: TranscriptServiceConfig = {};

export function configureTranscriptService(config: TranscriptServiceConfig): void {
  explicitConfig = { ...explicitConfig, ...config };
  apiInstance = undefined;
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
      invidious:
        instances.length > 0
          ? { enabled: true, instanceUrls: instances, timeout: 15_000 }
          : { enabled: false },
      cache: { enabled: true, maxAge: 60 * 60 * 1000 },
    });
  }
  return apiInstance;
}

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

export async function extractTranscript(
  options: ExtractTranscriptOptions,
): Promise<TranscriptResult> {
  const { videoId, lang } = options;
  const languages = lang ? [lang] : DEFAULT_LANGUAGE_ORDER;

  let response: Awaited<ReturnType<YouTubeTranscriptApi["fetchTranscript"]>>;
  try {
    response = await withRateLimitRetry(() => getApi().fetchTranscript(videoId, { languages }));
  } catch (error) {
    throw mapLibraryError(error, videoId, languages, lang !== undefined);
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
