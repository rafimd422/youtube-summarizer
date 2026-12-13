import { createTheme } from "@mui/material/styles";

const theme = createTheme({
  palette: {
    primary: {
      main: "#c4302b",
    },
    secondary: {
      main: "#282828",
    },
    background: {
      default: "#f7f7f8",
    },
  },
  typography: {
    fontFamily:
      '"Roboto", "Helvetica", "Arial", ui-sans-serif, system-ui, sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 600 },
  },
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { textTransform: "none", fontWeight: 600 },
      },
    },
  },
});

export default theme;
