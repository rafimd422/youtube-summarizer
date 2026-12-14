"use client";

import { createTheme } from "@mui/material/styles";
import LinkBehaviour from "@/components/LinkBehaviour";

// Single source of truth for the brand accent, shared by both color schemes.
const BRAND = {
  light: "#ff6a60",
  main: "#e3352c",
  dark: "#b4271f",
};

/**
 * One design system, two color schemes. MUI renders CSS variables and swaps
 * schemes via a `class` on <html>, so dark mode works with no flash — see
 * InitColorSchemeScript in the root layout.
 */
const theme = createTheme({
  cssVariables: { colorSchemeSelector: "class" },
  colorSchemes: {
    light: {
      palette: {
        primary: BRAND,
        secondary: { main: "#4f46e5" },
        background: { default: "#f5f6f8", paper: "#ffffff" },
        text: { primary: "#0f172a", secondary: "#55617a" },
        divider: "rgba(15, 23, 42, 0.1)",
      },
    },
    dark: {
      palette: {
        primary: { light: "#ff8a82", main: "#ff5a50", dark: "#e3352c" },
        secondary: { main: "#a5b4fc" },
        background: { default: "#0a0e17", paper: "#121829" },
        text: { primary: "#e8ecf5", secondary: "#9aa6bf" },
        divider: "rgba(148, 163, 184, 0.16)",
      },
    },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: "var(--font-sans), ui-sans-serif, system-ui, sans-serif",
    h1: { fontWeight: 800, letterSpacing: "-0.02em" },
    h2: { fontWeight: 800, letterSpacing: "-0.02em" },
    h3: { fontWeight: 800, letterSpacing: "-0.02em" },
    h4: { fontWeight: 800, letterSpacing: "-0.02em" },
    h5: { fontWeight: 700, letterSpacing: "-0.01em" },
    h6: { fontWeight: 700, letterSpacing: "-0.01em" },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    button: { fontWeight: 600 },
  },
  components: {
    MuiButtonBase: {
      defaultProps: { LinkComponent: LinkBehaviour },
    },
    MuiCssBaseline: {
      styleOverrides: {
        "*": { boxSizing: "border-box" },
        html: { scrollBehavior: "smooth", WebkitFontSmoothing: "antialiased" },
        body: { minHeight: "100dvh" },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { textTransform: "none", borderRadius: 10 },
        sizeLarge: { paddingInline: 24, paddingBlock: 11, fontSize: "1rem" },
      },
    },
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: "none" } },
    },
    MuiCard: {
      defaultProps: { variant: "outlined" },
      styleOverrides: {
        root: ({ theme }) => ({
          borderColor: theme.palette.divider,
          backgroundImage: "none",
          transition: "border-color .2s ease, box-shadow .2s ease, transform .2s ease",
        }),
      },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600 }, label: { paddingInline: 10 } },
    },
    MuiTextField: {
      defaultProps: { variant: "outlined" },
    },
    MuiOutlinedInput: {
      styleOverrides: { root: { borderRadius: 12 } },
    },
    MuiAppBar: {
      defaultProps: { elevation: 0, color: "transparent" },
    },
    MuiTooltip: {
      defaultProps: { arrow: true },
    },
    MuiLink: {
      defaultProps: { underline: "hover" },
    },
  },
});

export default theme;
