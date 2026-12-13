"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Box,
  Typography,
  Card,
  CardActionArea,
  CardContent,
  Pagination,
  Alert,
  CircularProgress,
  Chip,
} from "@mui/material";
import HistoryIcon from "@mui/icons-material/History";
import { ApiRequestError, listSummaries } from "@/lib/api";
import type { SummaryDto } from "@/lib/types";

const PAGE_SIZE = 10;


export default function HistoryPage() {
  const [items, setItems] = useState<SummaryDto[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (targetPage: number) => {
    setLoading(true);
    setError(null);
    try {
      const { items: rows, meta } = await listSummaries(targetPage, PAGE_SIZE);
      setItems(rows);
      setTotal(meta.total);
    } catch (err) {
      setError(
        err instanceof ApiRequestError ? err.message : "Failed to load history.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(page);
  }, [page, load]);

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        <HistoryIcon color="primary" /> History
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {total > 0 ? `${total} summar${total === 1 ? "y" : "ies"} stored` : "No summaries yet"}
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      ) : items.length === 0 && !error ? (
        <Alert severity="info">
          Nothing here yet — <Link href="/">summarize your first video</Link>.
        </Alert>
      ) : (
        <>
          <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr" } }}>
            {items.map((summary) => (
              <Card key={summary.id} variant="outlined" sx={{ height: "100%" }}>
                <CardActionArea component={Link} href={`/summaries/${summary.id}`} sx={{ height: "100%" }}>
                  <CardContent>
                    <Typography variant="subtitle1" sx={{ fontWeight: 700 }} gutterBottom>
                      {summary.video.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        display: "-webkit-box",
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        mb: 1.5,
                        minHeight: 60,
                      }}
                    >
                      {summary.content}
                    </Typography>
                    <Box sx={{ display: "flex", gap: 0.75, flexWrap: "wrap" }}>
                      <Chip size="small" label={`${summary.keyTakeaways.length} takeaways`} />
                      <Chip size="small" label={`${summary.questions.length} questions`} />
                      <Chip
                        size="small"
                        variant="outlined"
                        label={new Date(summary.createdAt).toLocaleDateString()}
                      />
                    </Box>
                  </CardContent>
                </CardActionArea>
              </Card>
            ))}
          </Box>

          {pageCount > 1 && (
            <Box sx={{ display: "flex", justifyContent: "center", mt: 3 }}>
              <Pagination
                count={pageCount}
                page={page}
                onChange={(_, value) => setPage(value)}
                color="primary"
              />
            </Box>
          )}
        </>
      )}
    </Box>
  );
}
