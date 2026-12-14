"use client";

import { Chip } from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";

export default function HeroBadge() {
  return (
    <Chip
      icon={<AutoAwesomeIcon />}
      label="Powered by LangChain + LangSmith"
      variant="outlined"
      sx={{ mb: 3, borderColor: "divider", bgcolor: "background.paper" }}
    />
  );
}
