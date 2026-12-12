import { ChatPromptTemplate } from "@langchain/core/prompts";

/**
 * MAP prompt: condenses one chunk of a long transcript into intermediate notes.
 * Runs once per chunk in the map-reduce strategy.
 */
export const mapPrompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    `You condense one segment of a longer video transcript into notes for later synthesis.

Rules:
- Use ONLY the segment text provided. Never invent facts.
- Preserve important names, numbers, claims, and conclusions verbatim where possible.
- Output 5-10 bullet points, one per line, each starting with "- ".
- Output only the bullets — no preamble, no closing remarks.`,
  ],
  [
    "human",
    `Video title: {videoTitle}
Transcript language: {language}
Segment {chunkIndex} of {chunkCount}:

"""
{chunk}
"""`,
  ],
]);
