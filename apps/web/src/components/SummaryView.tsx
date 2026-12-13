"use client";

import {
  Box,
  Typography,
  Paper,
  Chip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Card,
  CardContent,
} from "@mui/material";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import QuizIcon from "@mui/icons-material/Quiz";
import TopicIcon from "@mui/icons-material/Topic";
import type { SummaryDto } from "@/lib/types";


export default function SummaryView({ summary }: { summary: SummaryDto }) {
  const { video } = summary;
  const created = new Date(summary.createdAt);

  return (
    <Box>
      <Paper variant="outlined" sx={{ p: 2, display: "flex", gap: 2, flexWrap: "wrap" }}>
        {video.thumbnailUrl && (
          <img
            src={video.thumbnailUrl}
            alt=""
            width={192}
            height={108}
            style={{ borderRadius: 8, objectFit: "cover" }}
          />
        )}
        <Box sx={{ flex: 1, minWidth: 240 }}>
          <Typography variant="h6" component="h2">
            {video.title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            <a href={video.url} target="_blank" rel="noreferrer">
              {video.url}
            </a>
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: "block" }}>
            Summarized {created.toLocaleString()} · {video.transcript?.length.toLocaleString() ?? 0}{" "}
            transcript chars
            {summary.langsmithTraceId ? ` · trace ${summary.langsmithTraceId.slice(0, 8)}…` : ""}
          </Typography>
        </Box>
      </Paper>

      <Paper variant="outlined" sx={{ p: 2.5, mt: 2 }}>
        <Typography variant="h6" gutterBottom>
          Summary
        </Typography>
        <Typography variant="body1" sx={{ whiteSpace: "pre-wrap", lineHeight: 1.7 }}>
          {summary.content}
        </Typography>
      </Paper>

      <Paper variant="outlined" sx={{ p: 2.5, mt: 2 }}>
        <Typography variant="h6" gutterBottom>
          Key takeaways
        </Typography>
        <List dense disablePadding>
          {summary.keyTakeaways.map((takeaway, index) => (
            <ListItem key={index} alignItems="flex-start" sx={{ px: 0 }}>
              <ListItemIcon sx={{ minWidth: 36 }}>
                <CheckCircleOutlinedIcon color="primary" fontSize="small" />
              </ListItemIcon>
              <ListItemText primary={takeaway} slotProps={{ primary: { sx: { lineHeight: 1.6 } } }} />
            </ListItem>
          ))}
        </List>
      </Paper>

      {/* Quiz questions */}
      <Paper variant="outlined" sx={{ p: 2.5, mt: 2 }}>
        <Typography variant="h6" gutterBottom>
          Quiz questions
        </Typography>
        <Box sx={{ display: "grid", gap: 1.5 }}>
          {summary.questions.map((item, index) => (
            <Card key={index} variant="outlined">
              <CardContent sx={{ py: 1.5, "&:last-child": { pb: 1.5 } }}>
                <Typography variant="subtitle2" sx={{ display: "flex", gap: 1 }}>
                  <QuizIcon color="primary" fontSize="small" sx={{ mt: 0.25 }} />
                  {index + 1}. {item.question}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75, pl: 3.5 }}>
                  {item.answer}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>
      </Paper>

      <Paper variant="outlined" sx={{ p: 2.5, mt: 2 }}>
        <Typography variant="h6" gutterBottom sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <TopicIcon color="primary" /> Important topics
        </Typography>
        <Divider sx={{ mb: 1.5 }} />
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
          {summary.importantTopics.map((topic) => (
            <Chip key={topic} label={topic} color="primary" variant="outlined" />
          ))}
        </Box>
      </Paper>
    </Box>
  );
}
