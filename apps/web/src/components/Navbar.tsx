"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AppBar,
  Box,
  Button,
  Container,
  Stack,
  Toolbar,
  Typography,
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import HistoryIcon from "@mui/icons-material/History";
import ColorModeToggle from "./ColorModeToggle";

const NAV = [{ href: "/summaries", label: "History", icon: <HistoryIcon fontSize="small" /> }];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <AppBar
      position="sticky"
      sx={{
        backdropFilter: "saturate(180%) blur(12px)",
        // CSS variables follow the active scheme; `theme.palette.mode` does not.
        backgroundColor:
          "color-mix(in srgb, var(--mui-palette-background-default) 80%, transparent)",
        borderBottom: 1,
        borderColor: "divider",
      }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: 1, minHeight: { xs: 60, md: 68 } }}>
          <Stack
            component={Link}
            href="/"
            direction="row"
            spacing={1.25}
            sx={{ alignItems: "center", textDecoration: "none", color: "text.primary", mr: "auto" }}
          >
            <Box
              sx={{
                display: "grid",
                placeItems: "center",
                width: 34,
                height: 34,
                borderRadius: "10px",
                color: "common.white",
                background: (t) =>
                  `linear-gradient(135deg, ${t.palette.primary.light}, ${t.palette.primary.dark})`,
              }}
            >
              <AutoAwesomeIcon fontSize="small" />
            </Box>
            <Typography variant="h6" sx={{ fontWeight: 800, letterSpacing: "-0.02em" }}>
              YouTube Summarizer
            </Typography>
          </Stack>

          {NAV.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Button
                key={item.href}
                component={Link}
                href={item.href}
                startIcon={item.icon}
                sx={{
                  color: active ? "primary.main" : "text.secondary",
                  bgcolor: active ? "action.selected" : "transparent",
                  "&:hover": { bgcolor: "action.hover" },
                }}
              >
                {item.label}
              </Button>
            );
          })}

          <ColorModeToggle />
        </Toolbar>
      </Container>
    </AppBar>
  );
}
