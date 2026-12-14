"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  InputAdornment,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import LinkRoundedIcon from "@mui/icons-material/LinkRounded";
import { ApiRequestError, createSummary } from "@/lib/api";
import { isLikelyYouTubeUrl } from "@/lib/youtube";

// The API call is one long blocking request (transcript → LLM → save). We can't
// stream real progress, so we narrate the known stages on a timer to keep the
// wait legible. The bar stays indeterminate — it never implies a false ETA.
const STAGES = [
  "Fetching the transcript…",
  "Reading the video…",
  "Writing the summary…",
  "Saving your summary…",
];

export default function SummaryForm() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  useEffect(() => () => clearInterval(timer.current), []);

  const trimmed = url.trim();
  const valid = isLikelyYouTubeUrl(trimmed);
  const showInvalid = touched && trimmed.length > 0 && !valid && !loading;

  async function handleSubmit(event: React.FormEvent): Promise<void> {
    event.preventDefault();
    setTouched(true);
    if (!valid || loading) return;

    setLoading(true);
    setError(null);
    setStage(0);
    timer.current = setInterval(
      () => setStage((s) => Math.min(s + 1, STAGES.length - 1)),
      9000,
    );

    try {
      const summary = await createSummary(trimmed);
      router.push(`/summaries/${summary.id}`);
    } catch (err) {
      clearInterval(timer.current);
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
      elevation={0}
      sx={(theme) => ({
        p: { xs: 2.5, md: 3 },
        borderRadius: "18px",
        border: 1,
        borderColor: "divider",
        boxShadow: "0 24px 60px -34px rgba(15,23,42,0.35)",
        ...theme.applyStyles("dark", { boxShadow: "0 24px 60px -30px rgba(0,0,0,0.8)" }),
      })}
    >
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      <Stack
        direction={{ xs: "column", sm: "row" }}
        spacing={1.5}
        sx={{ alignItems: "flex-start" }}
      >
        <TextField
          fullWidth
          size="medium"
          placeholder="Paste a YouTube link — youtube.com/watch?v=…"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onBlur={() => setTouched(true)}
          disabled={loading}
          autoFocus
          error={showInvalid}
          helperText={showInvalid ? "That doesn't look like a YouTube video URL." : " "}
          slotProps={{
            htmlInput: { "aria-label": "YouTube URL", inputMode: "url" },
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <LinkRoundedIcon color="action" />
                </InputAdornment>
              ),
            },
          }}
        />
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={loading || !valid}
          startIcon={<AutoAwesomeIcon />}
          sx={{ minWidth: { sm: 170 }, width: { xs: "100%", sm: "auto" }, flexShrink: 0 }}
        >
          {loading ? "Summarizing…" : "Summarize"}
        </Button>
      </Stack>

      {loading && (
        <Box sx={{ mt: 1 }} aria-live="polite">
          <LinearProgress sx={{ borderRadius: 1, mb: 1 }} />
          <Typography variant="body2" color="text.secondary">
            {STAGES[stage]} Long videos can take a minute.
          </Typography>
        </Box>
      )}
    </Paper>
  );
}
