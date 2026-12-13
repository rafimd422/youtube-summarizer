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

async function request<T>(path: string, init?: RequestInit): Promise<T> {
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

  if (response.status === 204) return undefined as T;

  const body = (await response.json().catch(() => null)) as
    | (ApiErrorBody & { data?: unknown })
    | null;

  if (!response.ok) {
    const err = body?.error;
    throw new ApiRequestError(
      response.status,
      err?.code ?? "UNKNOWN_ERROR",
      err?.message ?? `Request failed (${response.status})`,
    );
  }

  return (body as { data: T }).data;
}

export function createSummary(url: string): Promise<SummaryDto> {
  return request<SummaryDto>("/api/summaries", {
    method: "POST",
    body: JSON.stringify({ url }),
  });
}

export async function listSummaries(
  page: number,
  pageSize: number,
): Promise<{ items: SummaryDto[]; meta: ListMeta }> {
  const response = await fetch(
    `${API_URL}/api/summaries?page=${page}&pageSize=${pageSize}`,
    { cache: "no-store" },
  );
  const body = (await response.json().catch(() => null)) as
    | { data?: SummaryDto[]; meta?: ListMeta; error?: ApiErrorBody["error"] }
    | null;

  if (!response.ok || !body?.data) {
    throw new ApiRequestError(
      response.status,
      body?.error?.code ?? "UNKNOWN_ERROR",
      body?.error?.message ?? "Failed to load summaries.",
    );
  }
  return { items: body.data, meta: body.meta ?? { total: 0, page, pageSize } };
}

export function getSummary(id: string): Promise<SummaryDto> {
  return request<SummaryDto>(`/api/summaries/${id}`);
}

export function deleteSummary(id: string): Promise<void> {
  return request<void>(`/api/summaries/${id}`, { method: "DELETE" });
}

/** Base URL for links back to the API (e.g. health). */
export { API_URL };
