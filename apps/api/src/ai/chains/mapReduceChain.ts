import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import type { ChatOpenAI } from "@langchain/openai";
import type { AIMessage, BaseMessage } from "@langchain/core/messages";
import type { TokenUsage, VideoSummary } from "../types.js";
import { getChatModel } from "../chatModel.js";
import { mapPrompt, reducePrompt } from "../prompts.js";
import { videoSummarySchema } from "../summarySchema.js";
import { SummarizationError } from "../errors.js";
import { withRateLimitRetry } from "../../utils/retry.js";

export const SINGLE_PASS_MAX_CHARS = 48_000;

const CHUNK_SIZE_CHARS = 20_000;
const CHUNK_OVERLAP_CHARS = 400;

export interface MapReduceInput {
  videoTitle: string;
  videoId: string;
  language: string;
  transcript: string;
}

export interface ChainRunResult {
  summary: VideoSummary;
  usage: TokenUsage[];
}

function messageText(message: AIMessage): string {
  const content = message.content;
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((block) => (typeof block === "object" && "text" in block ? block.text : ""))
      .join("");
  }
  return String(content ?? "");
}

function messageUsage(message: BaseMessage): TokenUsage | undefined {
  const usage =
    (message as AIMessage).usage_metadata ??
    (message.response_metadata as { tokenUsage?: Record<string, number> } | undefined)?.tokenUsage;
  if (!usage) return undefined;
  const promptTokens = usage.input_tokens ?? 0;
  const completionTokens = usage.output_tokens ?? 0;
  return {
    promptTokens,
    completionTokens,
    totalTokens: usage.total_tokens ?? promptTokens + completionTokens,
  };
}

export async function splitTranscript(transcript: string): Promise<string[]> {
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: CHUNK_SIZE_CHARS,
    chunkOverlap: CHUNK_OVERLAP_CHARS,
    separators: ["\n\n", "\n", ". ", " ", ""],
  });
  return splitter.splitText(transcript);
}

export async function mapChunks(
  chunks: string[],
  input: Omit<MapReduceInput, "transcript">,
  model: ChatOpenAI = getChatModel(),
): Promise<{ notes: string[]; usage: TokenUsage[] }> {
  const mapChain = mapPrompt.pipe(model);
  const notes: string[] = [];
  const usage: TokenUsage[] = [];

  for (let index = 0; index < chunks.length; index += 1) {
    try {
      const message = await withRateLimitRetry(() =>
        mapChain.invoke({
          videoTitle: input.videoTitle,
          language: input.language,
          chunk: chunks[index],
          chunkIndex: index + 1,
          chunkCount: chunks.length,
        }),
      );
      notes.push(messageText(message as AIMessage));
      const single = messageUsage(message as AIMessage);
      if (single) usage.push(single);
    } catch (error) {
      throw new SummarizationError(
        "MODEL_ERROR",
        `Map step failed on segment ${index + 1}/${chunks.length} of video ${input.videoId}: ${
          error instanceof Error ? error.message : String(error)
        }`,
        { cause: error },
      );
    }
  }

  return { notes, usage };
}

export async function reduceNotes(
  notes: string[],
  input: Omit<MapReduceInput, "transcript">,
  model: ChatOpenAI = getChatModel(),
): Promise<{ summary: VideoSummary; usage: TokenUsage[] }> {
  const reduceChain = reducePrompt.pipe(
    model.withStructuredOutput(videoSummarySchema, {
      name: "video_summary",
      includeRaw: true,
    }),
  );

  let result: { raw: BaseMessage; parsed: VideoSummary | null };
  try {
    result = (await withRateLimitRetry(() =>
      reduceChain.invoke({
        videoTitle: input.videoTitle,
        language: input.language,
        chunkCount: notes.length,
        notes: notes.join("\n\n"),
      }),
    )) as { raw: BaseMessage; parsed: VideoSummary | null };
  } catch (error) {
    throw new SummarizationError(
      "MODEL_ERROR",
      `Reduce step failed for video ${input.videoId}: ${
        error instanceof Error ? error.message : String(error)
      }`,
      { cause: error },
    );
  }

  if (!result.parsed) {
    throw new SummarizationError(
      "INVALID_OUTPUT",
      `Reduce step returned an unparseable summary for video ${input.videoId}.`,
    );
  }

  const single = messageUsage(result.raw);
  return { summary: result.parsed, usage: single ? [single] : [] };
}

export async function runMapReduce(input: MapReduceInput): Promise<ChainRunResult> {
  const { videoTitle, videoId, language, transcript } = input;
  const model = getChatModel();

  const chunks = await splitTranscript(transcript);
  const { notes, usage: mapUsage } = await mapChunks(chunks, { videoTitle, videoId, language }, model);
  const { summary, usage: reduceUsage } = await reduceNotes(
    notes,
    { videoTitle, videoId, language },
    model,
  );

  return {
    summary,
    usage: [...mapUsage, ...reduceUsage],
  };
}
