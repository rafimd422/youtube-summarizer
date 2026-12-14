"use client";

import { useSyncExternalStore } from "react";
import { IconButton, Tooltip } from "@mui/material";
import { useColorScheme } from "@mui/material/styles";
import LightModeOutlinedIcon from "@mui/icons-material/LightModeOutlined";
import DarkModeOutlinedIcon from "@mui/icons-material/DarkModeOutlined";

const subscribe = () => () => {};

/** Cycles light → dark. Renders a stable placeholder until mounted to avoid hydration mismatch. */
export default function ColorModeToggle() {
  const { mode, systemMode, setMode } = useColorScheme();
  // false on the server and during hydration, true afterwards.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);

  if (!mounted) {
    return (
      <IconButton size="small" disabled aria-hidden sx={{ color: "text.secondary" }}>
        <DarkModeOutlinedIcon fontSize="small" />
      </IconButton>
    );
  }

  const resolved = mode === "system" ? systemMode : mode;
  const next = resolved === "dark" ? "light" : "dark";

  return (
    <Tooltip title={`Switch to ${next} mode`}>
      <IconButton
        onClick={() => setMode(next)}
        size="small"
        aria-label={`Switch to ${next} mode`}
        sx={{ color: "text.secondary" }}
      >
        {resolved === "dark" ? (
          <LightModeOutlinedIcon fontSize="small" />
        ) : (
          <DarkModeOutlinedIcon fontSize="small" />
        )}
      </IconButton>
    </Tooltip>
  );
}
