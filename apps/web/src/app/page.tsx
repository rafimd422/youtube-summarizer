import { Box, Typography, Paper } from "@mui/material";
import SummaryForm from "@/components/SummaryForm";

export default function HomePage() {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Turn any YouTube video into a study-ready summary
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ maxWidth: "md" }}>
        Structured summaries with key takeaways, quiz questions, and important
        topics — powered by LangChain and traced end-to-end with LangSmith.
        Long transcripts are handled automatically with map-reduce chunking.
      </Typography>

      <SummaryForm />

      <Paper variant="outlined" sx={{ p: 2.5, mt: 3 }}>
        <Typography variant="subtitle2" gutterBottom>
          How it works
        </Typography>
        <Typography variant="body2" color="text.secondary" component="ol" sx={{ pl: 2, m: 0 }}>
          <li>The API validates your URL and extracts the video transcript.</li>
          <li>A LangChain chain summarizes it (single-pass, or map-reduce for long transcripts).</li>
          <li>The structured result is stored in PostgreSQL with a link to its LangSmith trace.</li>
        </Typography>
      </Paper>
    </Box>
  );
}
