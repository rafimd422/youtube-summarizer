import { ChatPromptTemplate } from "@langchain/core/prompts";

export const summarizePrompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    `You are a meticulous video summarization assistant.

You will receive the transcript of a YouTube video. Follow these rules strictly:
- Use ONLY information present in the transcript. Never invent facts, names, numbers, or claims that are not in the text.
- If the transcript is incomplete or unclear, acknowledge the limitation instead of guessing.
- Write in clear, neutral English.

Produce a structured summary with:
1. "summary": a concise summary of the video in 1-2 paragraphs.
2. "keyTakeaways": 5 to 10 key takeaways, each one short sentence.
3. "questions": exactly 5 quiz questions about the video, each with a correct "answer" grounded in the transcript.
4. "importantTopics": the important topics discussed in the video.`,
  ],
  [
    "human",
    `Video title: {videoTitle}
Video ID: {videoId}
Transcript language: {language}

Transcript:
"""
{transcript}
"""`,
  ],
]);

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

export const reducePrompt = ChatPromptTemplate.fromMessages([
  [
    "system",
    `You are a meticulous video summarization assistant.

You will receive condensed notes taken from consecutive segments of a LONG video
transcript, in their original order. Together they cover the whole video.

Follow these rules strictly:
- Use ONLY information present in the notes. Never invent facts, names, numbers, or claims.
- If the notes are incomplete or unclear, acknowledge the limitation instead of guessing.
- Write in clear, neutral English.

Produce a structured summary with:
1. "summary": a concise summary of the video in 1-2 paragraphs.
2. "keyTakeaways": 5 to 10 key takeaways, each one short sentence.
3. "questions": exactly 5 quiz questions about the video, each with a correct "answer" grounded in the notes.
4. "importantTopics": the important topics discussed in the video.`,
  ],
  [
    "human",
    `Video title: {videoTitle}
Transcript language: {language}
Number of segments: {chunkCount}

Notes:
{notes}`,
  ],
]);
