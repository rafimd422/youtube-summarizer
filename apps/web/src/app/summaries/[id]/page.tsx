"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Alert,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Skeleton,
  Stack,
} from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import { ApiRequestError, deleteSummary, getSummary } from "@/lib/api";
import type { SummaryDto } from "@/lib/types";
import SummaryView from "@/components/SummaryView";

function DetailSkeleton() {
  return (
    <Stack spacing={2.5}>
      <Skeleton variant="rounded" height={180} />
      <Skeleton variant="rounded" height={160} />
      <Skeleton variant="rounded" height={220} />
    </Stack>
  );
}

/** The outcome of one request, tagged so a stale one is never shown. */
interface Result {
  key: string;
  summary: SummaryDto | null;
  notFound: boolean;
  error: string | null;
}

export default function SummaryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const key = `${id}:${attempt}`;

  useEffect(() => {
    let cancelled = false;
    getSummary(id).then(
      (summary) => {
        if (!cancelled) setResult({ key, summary, notFound: false, error: null });
      },
      (err: unknown) => {
        if (cancelled) return;
        const notFound = err instanceof ApiRequestError && err.status === 404;
        const message = err instanceof ApiRequestError ? err.message : "Failed to load the summary.";
        setResult({ key, summary: null, notFound, error: notFound ? null : message });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [id, key]);

  const loading = result?.key !== key;
  const summary = loading ? null : result.summary;
  const notFound = !loading && result.notFound;
  const loadError = loading ? null : result.error;

  async function handleDelete(): Promise<void> {
    setDeleting(true);
    setDeleteError(null);
    try {
      await deleteSummary(id);
      router.push("/summaries");
    } catch (err) {
      setDeleteError(err instanceof ApiRequestError ? err.message : "Failed to delete the summary.");
      setDeleteOpen(false);
      setDeleting(false);
    }
  }

  return (
    <Container maxWidth="md" sx={{ py: { xs: 3, md: 5 } }}>
      <Stack
        direction="row"
        sx={{ justifyContent: "space-between", alignItems: "center", mb: 3 }}
      >
        <Button component={Link} href="/summaries" startIcon={<ArrowBackRoundedIcon />} color="inherit">
          History
        </Button>
        {summary && (
          <Button
            color="error"
            startIcon={<DeleteOutlineRoundedIcon />}
            onClick={() => setDeleteOpen(true)}
          >
            Delete
          </Button>
        )}
      </Stack>

      {loadError && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={() => setAttempt((n) => n + 1)}>
              Retry
            </Button>
          }
        >
          {loadError}
        </Alert>
      )}

      {deleteError && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setDeleteError(null)}>
          {deleteError}
        </Alert>
      )}

      {loading ? (
        <DetailSkeleton />
      ) : summary ? (
        <SummaryView summary={summary} />
      ) : notFound ? (
        <Alert severity="info">
          This summary doesn&apos;t exist. <Link href="/summaries">Back to history</Link>.
        </Alert>
      ) : null}

      <Dialog open={deleteOpen} onClose={() => !deleting && setDeleteOpen(false)}>
        <DialogTitle>Delete this summary?</DialogTitle>
        <DialogContent>
          <DialogContentText>
            The summary will be permanently removed. If it&apos;s the video&apos;s only
            summary, the stored video is removed too. This cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteOpen(false)} disabled={deleting} color="inherit">
            Cancel
          </Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => void handleDelete()}
            disabled={deleting}
          >
            {deleting ? "Deleting…" : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
