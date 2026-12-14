import { Box, Container, Link as MuiLink, Stack, Typography } from "@mui/material";
import { API_URL } from "@/lib/api";

export default function Footer() {
  return (
    <Box component="footer" sx={{ borderTop: 1, borderColor: "divider", mt: 8 }}>
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1}
          sx={{
            justifyContent: "space-between",
            alignItems: { xs: "flex-start", sm: "center" },
          }}
        >
          <Typography variant="body2" color="text.secondary">
            YouTube Summarizer · AI video summaries
          </Typography>
          <Stack direction="row" spacing={2}>
            <MuiLink
              href={`${API_URL}/api/health`}
              target="_blank"
              rel="noreferrer"
              variant="body2"
              color="text.secondary"
            >
              API status
            </MuiLink>
            <Typography variant="body2" color="text.secondary">
              Traced with LangSmith
            </Typography>
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
