# AI YouTube Video Summarizer

Submit a YouTube URL, get an AI-generated structured summary: a concise overview,
key takeaways, quiz questions, and important topics — with full tracing via LangSmith.

## Tech Stack

| Layer     | Technology                                        |
| --------- | ------------------------------------------------- |
| Frontend  | Next.js (App Router), React, Material UI (MUI)    |
| Backend   | Node.js, Express, TypeScript, REST                |
| AI        | LangChain.js, OpenAI-compatible LLM, Zod, LangSmith |
| Database  | PostgreSQL (Neon), Prisma ORM                     |
| Tooling   | pnpm workspaces                                   |

## Monorepo Structure

```
youtube-summarizer/
├── apps/
│   ├── web/          # Next.js UI (form, results, history)
│   └── api/          # Express REST API, Prisma, AI workflow, business logic
│       ├── src/
│       │   ├── ai/       # Transcript extraction + LangChain summarization
│       │   ├── core/     # config, errors, middleware, shared types
│       │   ├── modules/  # health + summaries feature
│       │   └── utils/    # shared helpers (URL parsing, retry, tracing)
│       └── evals/        # dev-only evaluation harness (not built into dist)
├── pnpm-workspace.yaml
├── tsconfig.base.json
└── .env.example
```

**Dependency rule:** the AI workflow lives in `apps/api/src/ai` and is used only
by the API. The frontend talks to the REST API; nothing in `src/ai/` knows about
Express, Prisma, or the UI.

## Prerequisites

- Node.js >= 22
- pnpm >= 10
- A Neon PostgreSQL database (or any PostgreSQL)
- An OpenAI API key (or any OpenAI-compatible provider)
- A LangSmith API key (optional, for tracing)

## Setup

```bash
pnpm install
cp .env.example .env        # fill in your values
pnpm db:migrate             # create the database schema
pnpm dev                    # start API (:4000) and web (:3000)
```

## Development Roadmap

This project is built incrementally, one commit per step:

1. **Scaffold** — pnpm workspaces, shared tsconfig, env template ✅
2. **AI workflow skeleton** (`apps/api/src/ai`) — public surface and types
3. **Transcript extraction** — YouTube captions via `youtube-transcript`
4. **LangChain summarization** — prompts, Zod schemas, LCEL chain
5. **Long transcripts** — chunking + map-reduce summarization
6. **Database** — Prisma schema, migrations, repositories
7. **REST API** — routes, controllers, services, validation, error handling
8. **LangSmith** — tracing, run ID persistence, evaluation dataset + scripts (`apps/api/evals`)
9. **Frontend** — MUI homepage, results view, history
10. **Polish** — README, .env.example, final review

## API Endpoints

| Method | Path                    | Description                          |
| ------ | ----------------------- | ------------------------------------ |
| POST   | `/api/summaries`        | Summarize a YouTube video            |
| GET    | `/api/summaries`        | List summaries (paginated)           |
| GET    | `/api/summaries/:id`    | Get one summary with video metadata  |
| DELETE | `/api/summaries/:id`    | Delete a summary                     |
| GET    | `/api/health`           | Health check                         |

## Evaluations

See [`apps/api/evals`](apps/api/evals) for the LangSmith evaluation
dataset and instructions. Automated LLM-based evaluations are a **signal, not a
proof** of factual correctness — see the limitations notes there.
