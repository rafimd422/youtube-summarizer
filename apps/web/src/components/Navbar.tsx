"use client";

import Link from "next/link";
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  Container,
} from "@mui/material";
import MovieFilterIcon from "@mui/icons-material/MovieFilter";
import HistoryIcon from "@mui/icons-material/History";

export default function Navbar() {
  return (
    <AppBar position="static" color="primary" elevation={1}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: 1 }}>
          <MovieFilterIcon sx={{ mr: 1 }} />
          <Typography
            variant="h6"
            component={Link}
            href="/"
            sx={{
              flexGrow: 1,
              textDecoration: "none",
              color: "inherit",
              fontWeight: 800,
              letterSpacing: 0.3,
            }}
          >
            YouTube Summarizer
          </Typography>
          <Button
            component={Link}
            href="/summaries"
            color="inherit"
            startIcon={<HistoryIcon />}
          >
            History
          </Button>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
