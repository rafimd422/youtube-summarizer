# AI YouTube Video Summarizer

Submit a YouTube URL and get a structured, AI-generated summary: a concise
overview, key takeaways, quiz questions, and important topics. Short videos are
summarized in one pass; long transcripts use chunked map-reduce. Every run can be
traced in LangSmith.

## Features

- Caption extraction with language fallback and Invidious backup for blocked IPs
- Single-pass summaries for short videos, map-reduce for long ones
- Structured output (summary, takeaways, quiz, topics) validated with Zod
- REST API with PostgreSQL persistence and stored LangSmith trace IDs
- Next.js UI with light/dark mode, results, and history

## Tech Stack

| Layer    | Technology                                     |
| -------- | ---------------------------------------------- |
| Frontend | Next.js (App Router), React, Material UI (MUI) |
| Backend  | Node.js, Express, TypeScript, REST             |
| AI       | LangChain.js, OpenAI-compatible LLM, Zod, LangSmith |
| Database | PostgreSQL, Prisma ORM                         |
| Tooling  | pnpm workspaces, ESLint                        |

## Project Structure

```
youtube-summarizer/
├── apps/
│   ├── web/          # Next.js UI (form, results, history)
│   └── api/          # Express REST API, Prisma, AI workflow
│       ├── src/
│       │   ├── ai/       # LangChain summarization (chains, prompts, schema)
│       │   ├── core/     # env config, database client, HTTP errors, validation
│       │   ├── modules/  # health and summaries features
│       │   └── utils/    # retry, tracing, youtube/ helpers
│       ├── evals/        # development-only evaluation harness
│       └── test/         # unit tests
├── pnpm-workspace.yaml
├── tsconfig.base.json
└── .env.example
```

## Prerequisites

- Node.js >= 22
- pnpm 12 (see `packageManager` in `package.json`)
- A PostgreSQL database
- An OpenAI API key, or any OpenAI-compatible endpoint
- A LangSmith API key (optional, for tracing)

## Getting Started

```bash
pnpm install
cp .env.example .env      # fill in your values
pnpm db:migrate           # create the database schema
pnpm dev                  # API on :4000, web on :3000
```

Open `http://localhost:3000`, paste a YouTube URL, and submit.

## Environment Variables

| Variable | Required | Purpose |
| -------- | -------- | ------- |
| `DATABASE_URL` | yes | PostgreSQL connection string |
| `OPENAI_API_KEY` | yes | LLM provider key |
| `OPENAI_MODEL` | no | Model name (defaults to `gpt-4o-mini`) |
| `OPENAI_BASE_URL` | no | OpenAI-compatible proxy/gateway |
| `LANGSMITH_TRACING`, `LANGSMITH_API_KEY`, `LANGSMITH_PROJECT` | no | Run tracing |
| `INVIDIOUS_INSTANCES` | no | Comma-separated caption fallback instances |
| `API_PORT` | no | API port (defaults to `4000`) |
| `CORS_ORIGINS` | no | Comma-separated allowed origins |
| `NEXT_PUBLIC_API_URL` | no | API base URL used by the frontend |

See `.env.example` for the full template.

## API Endpoints

| Method | Path                 | Description                         |
| ------ | -------------------- | ----------------------------------- |
| POST   | `/api/summaries`     | Summarize a YouTube video           |
| GET    | `/api/summaries`     | List summaries (paginated)          |
| GET    | `/api/summaries/:id` | Get one summary with video metadata |
| DELETE | `/api/summaries/:id` | Delete a summary                    |
| GET    | `/api/health`        | Health check (reports database state) |

## Scripts

| Command | Description |
| ------- | ----------- |
| `pnpm dev` | Start API and web in watch mode |
| `pnpm build` | Build all workspace packages |
| `pnpm --filter @ytsum/api typecheck` | Typecheck API source, tests, and evals |
| `pnpm --filter @ytsum/api test` | Run API unit tests |
| `pnpm eval` | Run the full evaluation suite (LLM calls; see below) |

## Evaluations

`apps/api/evals` contains a curated 13-video dataset and a runner that exercises
the production pipeline with structural checks and optional LLM-as-judge scoring.
Use `pnpm eval -- --list` to inspect the cases and `pnpm eval -- --skip-long` for a
cheap smoke run. Reports are written to `apps/api/evals/results/` (git-ignored).
Scores are a signal, not proof of factual correctness; limitations are documented
in [`apps/api/evals/README.md`](apps/api/evals/README.md).
