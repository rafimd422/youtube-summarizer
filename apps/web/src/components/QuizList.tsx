"use client";

import { useState } from "react";
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  Stack,
  Typography,
} from "@mui/material";
import ExpandMoreRoundedIcon from "@mui/icons-material/ExpandMoreRounded";
import type { QuizQuestionDto } from "@/lib/types";

/** Questions collapse their answers so the page doubles as a self-test. */
export default function QuizList({ questions }: { questions: QuizQuestionDto[] }) {
  const [open, setOpen] = useState<Set<number>>(new Set());

  const allOpen = open.size === questions.length;
  const toggleAll = () =>
    setOpen(allOpen ? new Set() : new Set(questions.map((_, i) => i)));
  const toggle = (index: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (!next.delete(index)) next.add(index);
      return next;
    });

  return (
    <Box>
      <Stack direction="row" sx={{ justifyContent: "flex-end", mb: 1 }}>
        <Button size="small" onClick={toggleAll}>
          {allOpen ? "Hide all answers" : "Reveal all answers"}
        </Button>
      </Stack>
      <Stack spacing={1.25}>
        {questions.map((item, index) => (
          <Accordion
            key={index}
            expanded={open.has(index)}
            onChange={() => toggle(index)}
            disableGutters
            elevation={0}
            sx={{
              border: 1,
              borderColor: "divider",
              borderRadius: "10px",
              "&:before": { display: "none" },
              overflow: "hidden",
            }}
          >
            <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
              <Typography sx={{ fontWeight: 600 }}>
                <Box component="span" sx={{ color: "primary.main", mr: 1 }}>
                  {index + 1}.
                </Box>
                {item.question}
              </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ pt: 0 }}>
              <Typography variant="body2" color="text.secondary" sx={{ pl: "1.75rem" }}>
                {item.answer}
              </Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </Stack>
    </Box>
  );
}
