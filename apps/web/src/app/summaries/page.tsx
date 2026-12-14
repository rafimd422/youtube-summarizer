"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Alert,
  Box,
  Button,
  Container,
  Pagination,
  Stack,
  Typography,
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import VideoLibraryOutlinedIcon from "@mui/icons-material/VideoLibraryOutlined";
import { ApiRequestError, listSummaries } from "@/lib/api";
import type { SummaryDto } from "@/lib/types";
import { pluralize } from "@/lib/format";
import SummaryCard from "@/components/SummaryCard";
import SummaryCardSkeleton from "@/components/SummaryCardSkeleton";
import EmptyState from "@/components/EmptyState";

const PAGE_SIZE = 9;

const gridSx = {
  display: "grid",
  gap: 2.5,
  gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(3, 1fr)" },
} as const;

/** The outcome of one request, tagged so a stale one is never shown. */
interface Result {
  key: string;
  items: SummaryDto[];
  total: number;
  error: string | null;
}

export default function HistoryPage() {
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);

  const key = `${page}:${attempt}`;

  useEffect(() => {
    let cancelled = false;
    listSummaries(page, PAGE_SIZE).then(
      ({ items, meta }) => {
        if (!cancelled) setResult({ key, items, total: meta.total, error: null });
      },
      (err: unknown) => {
        if (cancelled) return;
        const error = err instanceof ApiRequestError ? err.message : "Failed to load history.";
        setResult({ key, items: [], total: 0, error });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [page, key]);

  const loading = result?.key !== key;
  const items = result?.items ?? [];
  const total = result?.total ?? 0;
  const error = loading ? null : result.error;
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={2}
        sx={{
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "flex-end" },
          mb: 4,
        }}
      >
        <Box>
          <Typography variant="h4" component="h1">
            History
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
            {loading
              ? "Loading your summaries…"
              : total > 0
                ? `${pluralize(total, "summary", "summaries")} saved`
                : "Your summarized videos will appear here."}
          </Typography>
        </Box>
        <Button
          component={Link}
          href="/"
          variant="contained"
          startIcon={<AutoAwesomeIcon />}
        >
          New summary
        </Button>
      </Stack>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={() => setAttempt((n) => n + 1)}>
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={gridSx}>
          {Array.from({ length: 6 }).map((_, index) => (
            <SummaryCardSkeleton key={index} />
          ))}
        </Box>
      ) : items.length === 0 ? (
        !error && (
          <EmptyState
            icon={<VideoLibraryOutlinedIcon />}
            title="No summaries yet"
            description="Paste a YouTube link on the home page to create your first summary — it'll show up here."
            action={
              <Button
                component={Link}
                href="/"
                variant="contained"
                startIcon={<AutoAwesomeIcon />}
              >
                Summarize a video
              </Button>
            }
          />
        )
      ) : (
        <>
          <Box sx={gridSx}>
            {items.map((summary) => (
              <SummaryCard key={summary.id} summary={summary} />
            ))}
          </Box>

          {pageCount > 1 && (
            <Stack sx={{ alignItems: "center", mt: 5 }}>
              <Pagination
                count={pageCount}
                page={page}
                onChange={(_, value) => setPage(value)}
                color="primary"
                shape="rounded"
              />
            </Stack>
          )}
        </>
      )}
    </Container>
  );
}
