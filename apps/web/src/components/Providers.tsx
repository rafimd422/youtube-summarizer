"use client";

// MUI providers must live in a client component: the theme contains
// functions (breakpoints.up, etc.) that cannot cross the RSC boundary
// from a server component.

import { CssBaseline } from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import theme from "@/theme";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
