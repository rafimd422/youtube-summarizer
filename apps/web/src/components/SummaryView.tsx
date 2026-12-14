"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Box,
  Button,
  Chip,
  IconButton,
  Link as MuiLink,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Snackbar,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import SummarizeOutlinedIcon from "@mui/icons-material/SummarizeOutlined";
import QuizOutlinedIcon from "@mui/icons-material/QuizOutlined";
import SellOutlinedIcon from "@mui/icons-material/SellOutlined";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import ContentCopyRoundedIcon from "@mui/icons-material/ContentCopyRounded";
import type { SummaryDto } from "@/lib/types";
import { formatDateTime, formatNumber } from "@/lib/format";
import { thumbnailUrl } from "@/lib/youtube";
import SectionCard from "./SectionCard";
import QuizList from "./QuizList";

export default function SummaryView({ summary }: { summary: SummaryDto }) {
  const { video } = summary;
  const thumb = video.thumbnailUrl || thumbnailUrl(video.youtubeId);
  const [copied, setCopied] = useState(false);

  async function copySummary(): Promise<void> {
    try {
      await navigator.clipboard.writeText(summary.content);
      setCopied(true);
    } catch {
      /* clipboard unavailable — ignore */
    }
  }

  const meta = [
    `Summarized ${formatDateTime(summary.createdAt)}`,
    video.transcript ? `${formatNumber(video.transcript.length)} transcript chars` : null,
    summary.langsmithTraceId ? `trace ${summary.langsmithTraceId.slice(0, 8)}…` : null,
  ].filter(Boolean) as string[];

  return (
    <Stack spacing={2.5}>
      {/* Video header */}
      <Paper variant="outlined" sx={{ overflow: "hidden" }}>
        <Stack direction={{ xs: "column", sm: "row" }}>
          <Box
            sx={{
              position: "relative",
              width: { xs: "100%", sm: 288 },
              aspectRatio: "16 / 9",
              flexShrink: 0,
              bgcolor: "action.hover",
            }}
          >
            <Image
              src={thumb}
              alt=""
              fill
              sizes="(max-width: 600px) 100vw, 288px"
              style={{ objectFit: "cover" }}
            />
          </Box>
          <Box sx={{ p: { xs: 2.5, md: 3 }, flex: 1, minWidth: 0 }}>
            <Typography variant="h5" component="h1">
              {video.title}
            </Typography>
            <MuiLink
              href={video.url}
              target="_blank"
              rel="noreferrer"
              variant="body2"
              sx={{ display: "inline-block", mt: 0.5, wordBreak: "break-all" }}
            >
              {video.url}
            </MuiLink>
            <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: "wrap", mt: 2 }}>
              {meta.map((entry) => (
                <Chip key={entry} size="small" variant="outlined" label={entry} />
              ))}
            </Stack>
            <Button
              href={video.url}
              target="_blank"
              rel="noreferrer"
              variant="outlined"
              size="small"
              endIcon={<OpenInNewRoundedIcon />}
              sx={{ mt: 2 }}
            >
              Watch on YouTube
            </Button>
          </Box>
        </Stack>
      </Paper>

      {/* Overview */}
      <SectionCard
        title="Overview"
        icon={<SummarizeOutlinedIcon fontSize="small" />}
        action={
          <Tooltip title="Copy summary">
            <IconButton onClick={() => void copySummary()} size="small" aria-label="Copy summary">
              <ContentCopyRoundedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        }
      >
        <Typography sx={{ whiteSpace: "pre-wrap", lineHeight: 1.75 }}>
          {summary.content}
        </Typography>
      </SectionCard>

      {/* Key takeaways */}
      <SectionCard title="Key takeaways" icon={<CheckCircleRoundedIcon fontSize="small" />}>
        <List disablePadding>
          {summary.keyTakeaways.map((takeaway, index) => (
            <ListItem key={index} alignItems="flex-start" disableGutters sx={{ py: 0.5 }}>
              <ListItemIcon sx={{ minWidth: 34, mt: 0.5 }}>
                <CheckCircleRoundedIcon color="primary" fontSize="small" />
              </ListItemIcon>
              <ListItemText
                primary={takeaway}
                slotProps={{ primary: { sx: { lineHeight: 1.6 } } }}
              />
            </ListItem>
          ))}
        </List>
      </SectionCard>

      {/* Quiz */}
      <SectionCard title="Quiz questions" icon={<QuizOutlinedIcon fontSize="small" />}>
        <QuizList questions={summary.questions} />
      </SectionCard>

      {/* Topics */}
      <SectionCard title="Important topics" icon={<SellOutlinedIcon fontSize="small" />}>
        <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: "wrap" }}>
          {summary.importantTopics.map((topic) => (
            <Chip key={topic} label={topic} color="primary" variant="outlined" />
          ))}
        </Stack>
      </SectionCard>

      <Snackbar
        open={copied}
        autoHideDuration={2500}
        onClose={() => setCopied(false)}
        message="Summary copied to clipboard"
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      />
    </Stack>
  );
}
