import {
  Box,
  Button,
  Container,
  Stack,
  Typography,
} from "@mui/material";
import SummarizeOutlinedIcon from "@mui/icons-material/SummarizeOutlined";
import ChecklistRoundedIcon from "@mui/icons-material/ChecklistRounded";
import QuizOutlinedIcon from "@mui/icons-material/QuizOutlined";
import SellOutlinedIcon from "@mui/icons-material/SellOutlined";
import HistoryIcon from "@mui/icons-material/History";
import HeroBadge from "@/components/HeroBadge";
import SummaryForm from "@/components/SummaryForm";

const FEATURES = [
  {
    icon: <SummarizeOutlinedIcon />,
    title: "Concise overview",
    body: "A faithful 1–2 paragraph recap grounded strictly in the transcript.",
  },
  {
    icon: <ChecklistRoundedIcon />,
    title: "Key takeaways",
    body: "The 5–10 points worth remembering, each in a single line.",
  },
  {
    icon: <QuizOutlinedIcon />,
    title: "Quiz questions",
    body: "Five questions with answers to check that it actually stuck.",
  },
  {
    icon: <SellOutlinedIcon />,
    title: "Important topics",
    body: "The themes covered, tagged so you can scan at a glance.",
  },
];

const STEPS = [
  {
    title: "Paste a link",
    body: "Any watch, Shorts, live, or youtu.be URL. We pull the captions automatically.",
  },
  {
    title: "AI reads it",
    body: "A LangChain pipeline summarizes it — long transcripts are chunked with map-reduce.",
  },
  {
    title: "Study the result",
    body: "Overview, takeaways, a quiz, and topics — saved to your history and fully traced.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <Box
        sx={{
          position: "relative",
          overflow: "hidden",
          borderBottom: 1,
          borderColor: "divider",
          background:
            "radial-gradient(1200px 500px at 50% -10%, color-mix(in srgb, var(--mui-palette-primary-main) 14%, transparent), transparent 60%)",
        }}
      >
        <Container maxWidth="md" sx={{ pt: { xs: 7, md: 11 }, pb: { xs: 5, md: 7 }, textAlign: "center" }}>
          <HeroBadge />
          <Typography variant="h3" component="h1" sx={{ fontSize: { xs: "2.1rem", md: "3rem" } }}>
            Turn any YouTube video into a{" "}
            <Box component="span" sx={{ color: "primary.main" }}>
              study-ready summary
            </Box>
          </Typography>
          <Typography
            variant="h6"
            component="p"
            color="text.secondary"
            sx={{ fontWeight: 400, mt: 2, mx: "auto", maxWidth: 620 }}
          >
            Paste a link and get a clear overview, key takeaways, quiz questions,
            and the topics that matter — in under a minute.
          </Typography>

          <Box sx={{ mt: 4, textAlign: "left" }}>
            <SummaryForm />
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 9 } }}>
        {/* Features */}
        <Box
          sx={{
            display: "grid",
            gap: 2,
            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(4, 1fr)" },
          }}
        >
          {FEATURES.map((feature) => (
            <Box
              key={feature.title}
              sx={{
                p: 2.5,
                borderRadius: "14px",
                border: 1,
                borderColor: "divider",
                bgcolor: "background.paper",
                height: "100%",
              }}
            >
              <Box
                sx={{
                  display: "grid",
                  placeItems: "center",
                  width: 44,
                  height: 44,
                  borderRadius: "10px",
                  color: "primary.main",
                  bgcolor: "action.selected",
                  mb: 1.5,
                }}
              >
                {feature.icon}
              </Box>
              <Typography variant="subtitle1" gutterBottom>
                {feature.title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {feature.body}
              </Typography>
            </Box>
          ))}
        </Box>

        {/* How it works */}
        <Box sx={{ mt: { xs: 7, md: 10 } }}>
          <Typography variant="h5" component="h2" sx={{ textAlign: "center" }}>
            How it works
          </Typography>
          <Box
            sx={{
              mt: 4,
              display: "grid",
              gap: { xs: 3, md: 4 },
              gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
            }}
          >
            {STEPS.map((step, index) => (
              <Stack key={step.title} spacing={1.5}>
                <Box
                  sx={{
                    display: "grid",
                    placeItems: "center",
                    width: 40,
                    height: 40,
                    borderRadius: "50%",
                    fontWeight: 800,
                    color: "common.white",
                    background:
                      "linear-gradient(135deg, var(--mui-palette-primary-light), var(--mui-palette-primary-dark))",
                  }}
                >
                  {index + 1}
                </Box>
                <Typography variant="subtitle1">{step.title}</Typography>
                <Typography variant="body2" color="text.secondary">
                  {step.body}
                </Typography>
              </Stack>
            ))}
          </Box>

          <Stack sx={{ alignItems: "center", mt: 6 }}>
            <Button
              href="/summaries"
              variant="outlined"
              size="large"
              startIcon={<HistoryIcon />}
            >
              Browse your history
            </Button>
          </Stack>
        </Box>
      </Container>
    </>
  );
}
