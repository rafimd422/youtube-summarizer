const MAX_ATTEMPTS = 3;
const FALLBACK_DELAYS_MS = [5_000, 15_000, 30_000];
const MAX_DELAY_MS = 60_000;
const DO_NOT_RETRY_ABOVE_MS = 5 * 60_000;

export function isRateLimitError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return /\b429\b|rate.?limit|RESOURCE_EXHAUSTED|quota exceeded/i.test(message);
}

export function rateLimitDelayMs(error: unknown, attempt: number): number | null {
  const message = error instanceof Error ? error.message : String(error);
  const suggested = /retry in ([\d.]+)\s*(s|m|h)/i.exec(message);
  const unit = suggested?.[2]?.toLowerCase();
  const secondsRaw = suggested?.[1];
  if (secondsRaw !== undefined && unit) {
    const factor = unit === "h" ? 3600 : unit === "m" ? 60 : 1;
    const ms = Number.parseFloat(secondsRaw) * factor * 1000;
    if (Number.isFinite(ms)) {
      if (ms > DO_NOT_RETRY_ABOVE_MS) return null;
      return Math.min(Math.ceil(ms) + 500, MAX_DELAY_MS);
    }
  }
  return FALLBACK_DELAYS_MS[attempt - 1] ?? MAX_DELAY_MS;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function withRateLimitRetry<T>(fn: () => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await fn();
    } catch (error) {
      if (isRateLimitError(error) && attempt < MAX_ATTEMPTS) {
        const delayMs = rateLimitDelayMs(error, attempt);
        if (delayMs === null) throw error;
        await sleep(delayMs);
        continue;
      }
      throw error;
    }
  }
}
