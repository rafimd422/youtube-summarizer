"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Box,
  Button,
  TextField,
  Alert,
  CircularProgress,
  Typography,
  Paper,
} from "@mui/material";
import SummarizeIcon from "@mui/icons-material/Summarize";
import { ApiRequestError, createSummary } from "@/lib/api";

export default function SummaryForm() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent): Promise<void> {
    event.preventDefault();
    if (!url.trim() || loading) return;

    setLoading(true);
    setError(null);
    try {
      const summary = await createSummary(url.trim());
      router.push(`/summaries/${summary.id}`);
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? err.message
          : "Something went wrong while summarizing the video.",
      );
      setLoading(false);
    }
  }

  return (
    <Paper
      component="form"
      onSubmit={handleSubmit}
      elevation={2}
      sx={{ p: { xs: 2.5, md: 4 }, mt: 3 }}
    >
      <Typography variant="h5" gutterBottom>
        Summarize a video
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
        Paste any YouTube URL — the app extracts the transcript, generates a
        summary with key takeaways, quiz questions, and important topics.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
        <TextField
          fullWidth
          label="YouTube URL"
          placeholder="https://www.youtube.com/watch?v=..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={loading}
          autoFocus
          slotProps={{ htmlInput: { "aria-label": "YouTube URL" } }}
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={loading || !url.trim()}
          startIcon={
            loading ? <CircularProgress size={20} color="inherit" /> : <SummarizeIcon />
          }
          sx={{ minWidth: 180 }}
        >
          {loading ? "Summarizing…" : "Summarize"}
        </Button>
      </Box>

      {loading && (
        <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: "block" }}>
          Fetching the transcript and running the AI pipeline — long videos can
          take a minute.
        </Typography>
      )}
    </Paper>
  );
}
