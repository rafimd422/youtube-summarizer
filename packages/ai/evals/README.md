# Eval dataset & runner

A small, curated evaluation harness for the summarization pipeline. **This is a
development tool** — it lives outside `src/` and is never compiled into `dist/`.

## Quick start

```bash
pnpm eval -- --list                 # show the 13 cases
pnpm eval -- --skip-long --limit 3  # cheap smoke run (3 short videos)
pnpm eval                          # full run (see quota warning below)
pnpm eval -- --only talk-procrastinator
pnpm eval -- --judge               # adds LLM-as-judge scoring (+1 LLM call/case)
```

Each case runs the **real production pipeline** (`summarizeVideo`: transcript
extraction → LangChain chain → optional map-reduce), then applies structural
checks. Results are printed and written to `evals/results/<timestamp>.json`
(git-ignored).

## What is checked

| Check | Type | Criteria |
|---|---|---|
| `summary_length` | hard | summary ≥ 150 chars |
| `key_takeaways_5_to_10` | hard | 5–10 non-empty strings |
| `questions_5_to_10_with_answers` | hard | 5–10 items, non-empty Q&A |
| `important_topics_3_plus` | hard | ≥ 3 non-empty strings |
| `chunking_as_expected` | hard | map-reduce triggered iff transcript > 48k chars |
| `langsmith_trace` | hard | root trace ID captured (tracing enabled) |
| `judge_faithfulness_4_plus` | soft (`--judge`) | LLM judge scores faithfulness ≥ 4/5 |

## Dataset (13 cases)

- **7 short music videos** — cheap single-pass baselines, incl. one Korean
  caption sample (`music-gangnam`) for language diversity
- **3 medium videos** — one TED talk, two 3Blue1B1 explainers (technical vocab)
- **3 long videos** — CS110 lecture (240k chars), React course (155k),
  Python course (259k); these exercise the map-reduce path

All 13 were probed against live caption sources on 2026-12-13; every one
extracted successfully at that time.

## Documented limitations

1. **Small, convenience sample.** 13 videos hand-picked for caption
   availability — mostly popular English content. Not statistically
   representative; scores do not generalize.
2. **No reference summaries.** Structural checks verify *shape* (counts,
   lengths, chunking behavior), not factual accuracy or usefulness. A
   perfectly structured but wrong summary passes without `--judge`.
3. **LLM-as-judge is noisy.** Single judge model, single pass, no
   inter-rater reliability, judge sees only the first 20k chars of long
   transcripts. Treat `--judge` scores as a rough signal, not ground truth.
4. **Live dependencies.** Cases fetch transcripts from YouTube/Invidious at
   run time — availability, rate limits, or caption removal can turn a case
   into `error` through no fault of the pipeline (the `RATE_LIMITED` /
   `VIDEO_UNAVAILABLE` codes surface here).
5. **Provider quota/cost.** The default model runs on a free tier
   (~20 requests/day). A full run needs ~45 LLM calls (9 single-pass +
   ~36 map-reduce). Use `--skip-long`, `--limit`, or split runs across
   days/models.
6. **ASR noise.** Several samples use auto-generated captions containing
   transcription errors; summaries inherit them. This is realistic, but it
   means "wrong" quotes may be the transcript's fault.
7. **Map-reduce coverage is thin.** Only 3 long cases exercise chunking;
   no case tests the >500k-char extreme or non-English long transcripts.
8. **No regression history by default.** `results/` is git-ignored; compare
   runs manually (or commit selected JSONs) if you want trend tracking.

## Layout

```
evals/
├── dataset.ts    # the 13 curated cases (add new videos here after probing)
├── runEval.ts    # CLI runner: structural checks + optional judge
├── README.md     # this file
└── results/      # generated JSON reports (git-ignored)
```
