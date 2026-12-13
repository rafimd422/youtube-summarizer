// Eval runner — structural checks (+ optional LLM judge) over the dataset.
//
// Usage (from repo root):
//   pnpm eval                 # run everything (expensive — see README)
//   pnpm eval -- --limit 3    # first 3 cases only
//   pnpm eval -- --skip-long  # only single-pass cases (cheap)
//   pnpm eval -- --only talk-procrastinator
//   pnpm eval -- --judge      # add LLM-as-judge scoring (extra LLM calls)
//   pnpm eval -- --list       # print the dataset and exit
//
// Results are printed as a table and written to evals/results/<ts>.json.

import { config as loadEnv } from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Load the monorepo root .env (OPENAI_*, LANGSMITH_*, INVIDIOUS_*).
loadEnv({
  path: resolve(dirname(fileURLToPath(import.meta.url)), "../../../.env"),
});

import { ChatOpenAI } from "@langchain/openai";
import { summarizeVideo, type VideoSummary } from "../src/index.js";
import { dataset, type EvalCase } from "./dataset.js";

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

interface CliOptions {
  limit?: number;
  only?: string;
  skipLong: boolean;
  judge: boolean;
  list: boolean;
}

function parseArgs(argv: string[]): CliOptions {
  const opts: CliOptions = { skipLong: false, judge: false, list: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--limit") opts.limit = Number(argv[++i]);
    else if (arg === "--only") opts.only = argv[++i];
    else if (arg === "--skip-long") opts.skipLong = true;
    else if (arg === "--judge") opts.judge = true;
    else if (arg === "--list") opts.list = true;
  }
  return opts;
}

// ---------------------------------------------------------------------------
// Structural checks (no LLM — deterministic)
// ---------------------------------------------------------------------------

interface Check {
  name: string;
  pass: boolean;
  detail?: string;
}

function nonEmptyStrings(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.length > 0 && value.every((v) => typeof v === "string" && v.trim().length > 0)
  );
}

function checkSummary(summary: VideoSummary, expectChunked: boolean, wasChunked: boolean): Check[] {
  const checks: Check[] = [];

  checks.push({
    name: "summary_length",
    pass: typeof summary.summary === "string" && summary.summary.trim().length >= 150,
    detail: `${summary.summary?.length ?? 0} chars (min 150)`,
  });

  checks.push({
    name: "key_takeaways_5_to_10",
    pass: nonEmptyStrings(summary.keyTakeaways) && summary.keyTakeaways.length >= 5 && summary.keyTakeaways.length <= 10,
    detail: `${summary.keyTakeaways?.length ?? 0} items`,
  });

  const questionsOk =
    Array.isArray(summary.questions) &&
    summary.questions.length >= 5 &&
    summary.questions.length <= 10 &&
    summary.questions.every(
      (q) =>
        typeof q?.question === "string" && q.question.trim().length > 0 &&
        typeof q?.answer === "string" && q.answer.trim().length > 0,
    );
  checks.push({
    name: "questions_5_to_10_with_answers",
    pass: questionsOk,
    detail: `${summary.questions?.length ?? 0} questions`,
  });

  checks.push({
    name: "important_topics_3_plus",
    pass: nonEmptyStrings(summary.importantTopics) && summary.importantTopics.length >= 3,
    detail: `${summary.importantTopics?.length ?? 0} topics`,
  });

  checks.push({
    name: "chunking_as_expected",
    pass: expectChunked === wasChunked,
    detail: `expected=${expectChunked} actual=${wasChunked}`,
  });

  return checks;
}

// ---------------------------------------------------------------------------
// Optional LLM-as-judge (costs one extra LLM call per case)
// ---------------------------------------------------------------------------

async function judgeSummary(
  model: ChatOpenAI,
  transcript: string,
  summary: VideoSummary,
): Promise<{ score: number; rationale: string }> {
  // Cap transcript sent to the judge to keep cost bounded.
  const excerpt = transcript.length > 20_000 ? transcript.slice(0, 20_000) + "\n...[truncated]" : transcript;
  const judgePrompt = `You are grading a video summary for faithfulness to the transcript.
Score 1-5 (5 = fully grounded, no invented claims; 1 = mostly hallucinated).
Reply with JSON only: {"score": <number>, "rationale": "<one sentence>"}

TRANSCRIPT EXCERPT:
${excerpt}

SUMMARY TO GRADE:
${summary.summary}

KEY TAKEAWAYS:
${summary.keyTakeaways.join("\n")}`;

  const response = await model.invoke(judgePrompt);
  const text = typeof response.content === "string" ? response.content : JSON.stringify(response.content);
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return { score: 0, rationale: `unparseable judge output: ${text.slice(0, 100)}` };
  try {
    const parsed = JSON.parse(match[0]) as { score: number; rationale: string };
    return { score: Number(parsed.score) || 0, rationale: String(parsed.rationale ?? "") };
  } catch {
    return { score: 0, rationale: "judge JSON parse error" };
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

interface CaseResult {
  id: string;
  videoId: string;
  status: "pass" | "fail" | "error";
  durationMs: number;
  wasChunked?: boolean;
  langsmithTraceId?: string;
  checks: Check[];
  judge?: { score: number; rationale: string };
  error?: string;
}

async function runCase(evalCase: EvalCase, opts: CliOptions): Promise<CaseResult> {
  const started = Date.now();
  try {
    const result = await summarizeVideo({ videoId: evalCase.videoId });
    const checks = checkSummary(result.summary, evalCase.expectChunked, result.transcript.wasChunked);

    if (!result.langsmithTraceId) {
      checks.push({ name: "langsmith_trace", pass: false, detail: "trace ID missing (tracing disabled?)" });
    } else {
      checks.push({ name: "langsmith_trace", pass: true, detail: result.langsmithTraceId });
    }

    let judge: CaseResult["judge"];
    if (opts.judge) {
      const model = new ChatOpenAI({
        model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
        apiKey: process.env.OPENAI_API_KEY,
        ...(process.env.OPENAI_BASE_URL ? { baseUrl: process.env.OPENAI_BASE_URL } : {}),
        temperature: 0,
      });
      judge = await judgeSummary(model, result.transcript.text, result.summary);
      checks.push({
        name: "judge_faithfulness_4_plus",
        pass: judge.score >= 4,
        detail: `${judge.score}/5 — ${judge.rationale}`,
      });
    }

    const failed = checks.some((c) => !c.pass);
    return {
      id: evalCase.id,
      videoId: evalCase.videoId,
      status: failed ? "fail" : "pass",
      durationMs: Date.now() - started,
      wasChunked: result.transcript.wasChunked,
      langsmithTraceId: result.langsmithTraceId,
      checks,
      ...(judge ? { judge } : {}),
    };
  } catch (error) {
    return {
      id: evalCase.id,
      videoId: evalCase.videoId,
      status: "error",
      durationMs: Date.now() - started,
      checks: [],
      error: error instanceof Error ? `${error.name}: ${error.message}` : String(error),
    };
  }
}

async function main(): Promise<void> {
  const opts = parseArgs(process.argv.slice(2));

  if (opts.list) {
    for (const c of dataset) {
      console.log(`${c.id.padEnd(28)} ${c.videoId}  ${c.category.padEnd(10)} ${c.expectChunked ? "map-reduce" : "single-pass"}  ${c.notes}`);
    }
    return;
  }

  let cases = dataset;
  if (opts.skipLong) cases = cases.filter((c) => !c.expectChunked);
  if (opts.only) cases = cases.filter((c) => c.id === opts.only || c.videoId === opts.only);
  if (opts.limit) cases = cases.slice(0, opts.limit);

  if (cases.length === 0) {
    console.error("No cases matched the given filters.");
    process.exit(1);
  }

  console.log(`Evaluating ${cases.length} case(s) with model ${process.env.OPENAI_MODEL ?? "(default)"}${opts.judge ? " + LLM judge" : ""}\n`);

  const results: CaseResult[] = [];
  for (const [index, evalCase] of cases.entries()) {
    process.stdout.write(`[${index + 1}/${cases.length}] ${evalCase.id} ... `);
    const result = await runCase(evalCase, opts);
    results.push(result);
    console.log(`${result.status.toUpperCase()} (${(result.durationMs / 1000).toFixed(1)}s)`);
    // Pause between cases: Invidious/YouTube throttle rapid bursts.
    if (index < cases.length - 1) await new Promise((r) => setTimeout(r, 2000));
  }

  // Report
  console.log("\n" + "=".repeat(72));
  for (const r of results) {
    console.log(`\n${r.status === "pass" ? "✓" : r.status === "fail" ? "✗" : "⚠"} ${r.id} (${r.videoId}) — ${(r.durationMs / 1000).toFixed(1)}s`);
    if (r.error) console.log(`    error: ${r.error}`);
    for (const c of r.checks) {
      if (!c.pass) console.log(`    ✗ ${c.name}: ${c.detail ?? ""}`);
    }
    if (r.judge) console.log(`    judge: ${r.judge.score}/5 — ${r.judge.rationale}`);
    if (r.langsmithTraceId) console.log(`    trace: ${r.langsmithTraceId}`);
  }

  const passed = results.filter((r) => r.status === "pass").length;
  const failed = results.filter((r) => r.status === "fail").length;
  const errored = results.filter((r) => r.status === "error").length;
  console.log(`\n${"-".repeat(72)}`);
  console.log(`TOTAL: ${passed} pass, ${failed} fail, ${errored} error (of ${results.length})`);

  // Persist
  const { mkdirSync, writeFileSync } = await import("node:fs");
  const resultsDir = resolve(dirname(fileURLToPath(import.meta.url)), "results");
  mkdirSync(resultsDir, { recursive: true });
  const file = resolve(resultsDir, `${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
  writeFileSync(
    file,
    JSON.stringify(
      { startedAt: new Date().toISOString(), model: process.env.OPENAI_MODEL ?? null, judge: opts.judge, results },
      null,
      2,
    ),
  );
  console.log(`Results written to ${file}`);

  process.exit(failed + errored > 0 ? 1 : 0);
}

main().catch((error) => {
  console.error("Eval runner crashed:", error);
  process.exit(1);
});
