import type { ApiErrorBody, ListMeta, SummaryDto } from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
  }
}

interface Envelope<T> {
  data?: T;
  meta?: ListMeta;
  error?: ApiErrorBody["error"];
}

/**
 * The one place that talks to the API. Every endpoint returns the same
 * `{ data, meta?, error? }` envelope, so a single helper handles transport
 * errors, non-2xx responses, and empty 204 bodies.
 */
async function apiFetch<T>(path: string, init?: RequestInit): Promise<Envelope<T>> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
      cache: "no-store",
    });
  } catch {
    throw new ApiRequestError(0, "NETWORK_ERROR", "Could not reach the API server.");
  }

  if (response.status === 204) return {};

  const body = (await response.json().catch(() => null)) as Envelope<T> | null;

  if (!response.ok) {
    throw new ApiRequestError(
      response.status,
      body?.error?.code ?? "UNKNOWN_ERROR",
      body?.error?.message ?? `Request failed (${response.status})`,
    );
  }

  return body ?? {};
}

export async function createSummary(url: string): Promise<SummaryDto> {
  const { data } = await apiFetch<SummaryDto>("/api/summaries", {
    method: "POST",
    body: JSON.stringify({ url }),
  });
  return data as SummaryDto;
}

export async function listSummaries(
  page: number,
  pageSize: number,
): Promise<{ items: SummaryDto[]; meta: ListMeta }> {
  const { data, meta } = await apiFetch<SummaryDto[]>(
    `/api/summaries?page=${page}&pageSize=${pageSize}`,
  );
  return { items: data ?? [], meta: meta ?? { total: 0, page, pageSize } };
}

export async function getSummary(id: string): Promise<SummaryDto> {
  const { data } = await apiFetch<SummaryDto>(`/api/summaries/${id}`);
  return data as SummaryDto;
}

export async function deleteSummary(id: string): Promise<void> {
  await apiFetch<void>(`/api/summaries/${id}`, { method: "DELETE" });
}

/** Base URL for direct links back to the API (e.g. the health endpoint). */
export { API_URL };
