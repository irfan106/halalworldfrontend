import { createTheme } from "@mui/material";

// Mirrors the CSS variables in index.css for the few MUI parts in use.
const theme = createTheme({
  palette: {
    primary: { main: "#17633A", dark: "#0F4728", contrastText: "#fff" },
    text: { primary: "#1C2B23", secondary: "#55655C" },
    divider: "#DCE3DE",
  },
  // Side panels follow light and dark like everything else.
  components: {
    MuiDrawer: {
      styleOverrides: { paper: { backgroundColor: "var(--page)", backgroundImage: "none", color: "var(--ink)" } },
    },
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: '"Wix Madefor Text", "Apple SD Gothic Neo", "Malgun Gothic", "Hiragino Sans", "Yu Gothic", sans-serif',
  },
});

export default theme;
