// Eval dataset — 13 curated YouTube videos for evaluating the summarizer.
//
// This directory is intentionally OUTSIDE src/ (not compiled into dist):
// evals are a development tool, not production code.
//
// Selection criteria for these samples:
// - captions available (verified by probing extractTranscript on 2026-12-13)
// - mix of transcript lengths: short single-pass vs. long map-reduce
// - mix of content: music, TED talk, educational explainers, lectures
// - one non-English caption sample (Korean) to exercise language handling
//
// See ./README.md for documented limitations of this dataset.

export interface EvalCase {
  /** Stable ID used in CLI filters and result files. */
  id: string;
  videoId: string;
  /** Broad content category (for reporting breakdowns). */
  category: "music" | "talk" | "explainer" | "lecture" | "tutorial";
  /** Expected caption language (loose — auto-generated labels vary). */
  expectedLanguage?: string;
  /** Whether this transcript is expected to trigger map-reduce chunking. */
  expectChunked: boolean;
  /** Free-form notes shown in reports. */
  notes: string;
}

export const dataset: EvalCase[] = [
  // --- short single-pass samples ---
  {
    id: "music-never-gonna",
    videoId: "dQw4w9WgXcQ",
    category: "music",
    expectedLanguage: "English",
    expectChunked: false,
    notes: "Baseline short transcript; title verified via pipeline.",
  },
  {
    id: "music-gangnam",
    videoId: "9bZkp7q19f0",
    category: "music",
    expectedLanguage: "Korean",
    expectChunked: false,
    notes: "Non-English (auto-generated) captions — language diversity.",
  },
  {
    id: "music-hello",
    videoId: "YQHsXMglC9A",
    category: "music",
    expectedLanguage: "English",
    expectChunked: false,
    notes: "Auto-generated English captions (ASR errors expected).",
  },
  {
    id: "music-see-you-again",
    videoId: "RgKAFK5djSk",
    category: "music",
    expectedLanguage: "English",
    expectChunked: false,
    notes: "Short single-pass sample.",
  },
  {
    id: "music-roar",
    videoId: "CevxZvSJLk8",
    category: "music",
    expectedLanguage: "English",
    expectChunked: false,
    notes: "Very short transcript (1.6k chars).",
  },
  {
    id: "music-shape-of-you",
    videoId: "JGwWNGJdvx8",
    category: "music",
    expectedLanguage: "English",
    expectChunked: false,
    notes: "Short single-pass sample.",
  },
  {
    id: "music-bohemian",
    videoId: "fJ9rUzIMcZQ",
    category: "music",
    expectedLanguage: "English",
    expectChunked: false,
    notes: "Short single-pass sample.",
  },

  // --- medium single-pass samples ---
  {
    id: "talk-procrastinator",
    videoId: "arj7oStGLkU",
    category: "talk",
    expectedLanguage: "English",
    expectChunked: false,
    notes: "TED talk (~12.7k chars) — narrative structure, good summary target.",
  },
  {
    id: "explainer-neural-net",
    videoId: "aircAruvnKk",
    category: "explainer",
    expectedLanguage: "English",
    expectChunked: false,
    notes: "3Blue1Brown neural networks (~18.4k chars) — technical vocabulary.",
  },
  {
    id: "explainer-gradient-descent",
    videoId: "IHZwWFHWa-w",
    category: "explainer",
    expectedLanguage: "English",
    expectChunked: false,
    notes: "3Blue1Brown gradient descent (~20k chars) — technical vocabulary.",
  },

  // --- long map-reduce samples ---
  {
    id: "lecture-cs110",
    videoId: "zE0WWgLWGEw",
    category: "lecture",
    expectedLanguage: "English",
    expectChunked: true,
    notes: "CS110 lecture (~240k chars) — exercises map-reduce path.",
  },
  {
    id: "tutorial-react",
    videoId: "PkZNo7MFNFg",
    category: "tutorial",
    expectedLanguage: "English",
    expectChunked: true,
    notes: "freeCodeCamp tutorial (~155k chars) — map-reduce path.",
  },
  {
    id: "tutorial-python",
    videoId: "rfscVS0vtbw",
    category: "tutorial",
    expectedLanguage: "English",
    expectChunked: true,
    notes: "Python course (~259k chars) — longest sample, map-reduce path.",
  },
];

/** Cases that fit comfortably in one prompt (cheap to run). */
export const singlePassCases = dataset.filter((c) => !c.expectChunked);
/** Cases that trigger chunking (expensive: N map calls + 1 reduce). */
export const mapReduceCases = dataset.filter((c) => c.expectChunked);
