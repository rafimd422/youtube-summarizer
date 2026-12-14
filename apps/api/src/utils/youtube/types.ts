export interface VideoMetadata {
  videoId: string;
  title: string;
  thumbnailUrl: string;
  authorName?: string;
  embedUrl: string;
}

export interface TranscriptSegment {
  text: string;
  start: number;
  duration: number;
}

export interface TranscriptResult {
  videoId: string;
  language: string;
  languageCode: string;
  text: string;
  segments: TranscriptSegment[];
}
