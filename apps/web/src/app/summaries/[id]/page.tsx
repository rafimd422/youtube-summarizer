"use client";

import { use, useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Box,
  Typography,
  Button,
  Alert,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import DeleteIcon from "@mui/icons-material/Delete";
import { ApiRequestError, deleteSummary, getSummary } from "@/lib/api";
import type { SummaryDto } from "@/lib/types";
import SummaryView from "@/components/SummaryView";

export default function SummaryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [summary, setSummary] = useState<SummaryDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setSummary(await getSummary(id));
    } catch (err) {
      setError(
        err instanceof ApiRequestError ? err.message : "Failed to load the summary.",
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleDelete(): Promise<void> {
    setDeleting(true);
    try {
      await deleteSummary(id);
      router.push("/summaries");
    } catch (err) {
      setError(
        err instanceof ApiRequestError ? err.message : "Failed to delete the summary.",
      );
      setDeleteOpen(false);
      setDeleting(false);
    }
  }

  return (
    <Box>
      <Button component={Link} href="/summaries" startIcon={<ArrowBackIcon />} sx={{ mb: 2 }}>
        Back to history
      </Button>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      ) : summary ? (
        <>
          <Box sx={{ display: "flex", justifyContent: "flex-end", mb: 1 }}>
            <Button
              color="error"
              variant="outlined"
              startIcon={<DeleteIcon />}
              onClick={() => setDeleteOpen(true)}
            >
              Delete
            </Button>
          </Box>
          <SummaryView summary={summary} />
        </>
      ) : (
        !error && (
          <Alert severity="info">
            Summary not found. <Link href="/summaries">Back to history</Link>.
          </Alert>
        )
      )}

      <Dialog open={deleteOpen} onClose={() => setDeleteOpen(false)}>
        <DialogTitle>Delete this summary?</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary">
            The summary and its video record will be permanently removed. This
            cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteOpen(false)} disabled={deleting}>
            Cancel
          </Button>
          <Button color="error" variant="contained" onClick={() => void handleDelete()} disabled={deleting}>
            {deleting ? "Deleting…" : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
