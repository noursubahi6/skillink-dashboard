import { useContext } from "react";
import { ThemeContext } from "../store/theme.store.jsx";

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider");
  }

  return context;
}