"use client";

// MUI providers live in a client component: the theme holds functions
// (breakpoints.up, component style callbacks) that cannot cross the RSC
// boundary. defaultMode="system" follows the OS until the user picks a mode.

import { CssBaseline } from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import theme from "@/theme";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={theme} defaultMode="system">
      <CssBaseline enableColorScheme />
      {children}
    </ThemeProvider>
  );
}
