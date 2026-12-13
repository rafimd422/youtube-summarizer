import type { Prisma, Summary } from "../../generated/prisma/client.js";
import { getPrisma } from "../../core/config/prisma.js";
import type { Paginated, StructuredSummary, SummaryDto, VideoDto } from "../../core/types.js";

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

function toDto(record: SummaryRecord): SummaryDto {
  return {
    ...record,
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

export async function findSummaryById(id: string): Promise<SummaryDto | null> {
  const record = await getPrisma().summary.findUnique({
    where: { id },
    select: summarySelect,
  });
  return record ? toDto(record) : null;
}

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

export async function deleteSummary(id: string): Promise<boolean> {
  try {
    await getPrisma().summary.delete({ where: { id } });
    return true;
  } catch {
    // P2025: record not found
    return false;
  }
}

export async function countSummariesByVideoId(videoId: string): Promise<number> {
  return getPrisma().summary.count({ where: { videoId } });
}
