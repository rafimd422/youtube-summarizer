// Summary persistence. JSON columns (keyTakeaways, questions, importantTopics)
// are written as plain JSON and read back through Zod-free casts — the shapes
// are already validated by the @ytsum/ai schema at write time.

import type { Prisma, Summary } from "../generated/prisma/client.js";
import { getPrisma } from "../config/prisma.js";
import type { Paginated, StructuredSummary, SummaryDto, VideoDto } from "../types.js";

const videoSelect = {
  id: true,
  youtubeId: true,
  url: true,
  title: true,
  thumbnailUrl: true,
  transcript: true,
  status: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.VideoSelect;

const summarySelect = {
  id: true,
  videoId: true,
  content: true,
  keyTakeaways: true,
  questions: true,
  importantTopics: true,
  langsmithTraceId: true,
  createdAt: true,
  video: { select: videoSelect },
} satisfies Prisma.SummarySelect;

export interface CreateSummaryInput {
  videoId: string;
  summary: StructuredSummary;
  langsmithTraceId: string | null;
}

type SummaryRecord = Prisma.SummaryGetPayload<{ select: typeof summarySelect }>;

/** Map a raw record to the API DTO, narrowing the JSON columns. */
function toDto(record: SummaryRecord): SummaryDto {
  return {
    ...record,
    // Validated by @ytsum/ai's Zod schema before insert.
    keyTakeaways: record.keyTakeaways as string[],
    questions: record.questions as Array<{ question: string; answer: string }>,
    importantTopics: record.importantTopics as string[],
    video: record.video as VideoDto,
  };
}

export async function createSummary(input: CreateSummaryInput): Promise<SummaryDto> {
  const record = await getPrisma().summary.create({
    data: {
      videoId: input.videoId,
      content: input.summary.summary,
      keyTakeaways: input.summary.keyTakeaways,
      questions: input.summary.questions,
      importantTopics: input.summary.importantTopics,
      langsmithTraceId: input.langsmithTraceId,
    },
    select: summarySelect,
  });
  return toDto(record);
}

/** Fetch one summary by id, including its video. */
export async function findSummaryById(id: string): Promise<SummaryDto | null> {
  const record = await getPrisma().summary.findUnique({
    where: { id },
    select: summarySelect,
  });
  return record ? toDto(record) : null;
}

/**
 * Paginated listing, newest first.
 * @param page 1-based page number
 * @param pageSize rows per page (capped by the caller)
 */
export async function listSummaries(
  page: number,
  pageSize: number,
): Promise<Paginated<SummaryDto>> {
  const prisma = getPrisma();
  const [total, records] = await Promise.all([
    prisma.summary.count(),
    prisma.summary.findMany({
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: summarySelect,
    }),
  ]);
  return { items: records.map(toDto), total, page, pageSize };
}

/** Delete a summary by id. Returns true if a row was removed. */
export async function deleteSummary(id: string): Promise<boolean> {
  try {
    await getPrisma().summary.delete({ where: { id } });
    return true;
  } catch {
    // P2025: record not found
    return false;
  }
}

/** Count summaries attached to a video (used to detect orphan videos). */
export async function countSummariesByVideoId(videoId: string): Promise<number> {
  return getPrisma().summary.count({ where: { videoId } });
}
