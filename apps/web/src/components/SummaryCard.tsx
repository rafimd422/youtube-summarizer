"use client";

import Link from "next/link";
import Image from "next/image";
import { Box, Card, CardActionArea, Chip, Stack, Typography } from "@mui/material";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import type { SummaryDto } from "@/lib/types";
import { pluralize, relativeTime } from "@/lib/format";
import { thumbnailUrl } from "@/lib/youtube";

export default function SummaryCard({ summary }: { summary: SummaryDto }) {
  const { video } = summary;
  const thumb = video.thumbnailUrl || thumbnailUrl(video.youtubeId);

  return (
    <Card
      sx={{
        height: "100%",
        "&:hover": {
          borderColor: "primary.main",
          boxShadow: (t) => `0 16px 40px -24px ${t.palette.primary.main}`,
          transform: "translateY(-2px)",
        },
      }}
    >
      <CardActionArea
        component={Link}
        href={`/summaries/${summary.id}`}
        sx={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "stretch" }}
      >
        <Box sx={{ position: "relative", aspectRatio: "16 / 9", bgcolor: "action.hover" }}>
          <Image
            src={thumb}
            alt=""
            fill
            sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 360px"
            style={{ objectFit: "cover" }}
          />
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              display: "grid",
              placeItems: "center",
              opacity: 0,
              transition: "opacity .2s ease",
              bgcolor: "rgba(0,0,0,0.35)",
              ".MuiCardActionArea-root:hover &": { opacity: 1 },
            }}
          >
            <PlayArrowRoundedIcon sx={{ fontSize: 48, color: "common.white" }} />
          </Box>
        </Box>

        <Box sx={{ p: 2, flex: 1, display: "flex", flexDirection: "column" }}>
          <Typography
            variant="subtitle1"
            title={video.title}
            sx={{
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              mb: 1,
            }}
          >
            {video.title}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              mb: 2,
              flex: 1,
            }}
          >
            {summary.content}
          </Typography>
          <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: "wrap", alignItems: "center" }}>
            <Chip size="small" label={pluralize(summary.keyTakeaways.length, "takeaway")} />
            <Chip size="small" label={pluralize(summary.questions.length, "question")} />
            <Box sx={{ flex: 1 }} />
            <Typography variant="caption" color="text.secondary">
              {relativeTime(summary.createdAt)}
            </Typography>
          </Stack>
        </Box>
      </CardActionArea>
    </Card>
  );
}
