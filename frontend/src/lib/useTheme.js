import { useEffect, useState } from "react";

const STORAGE_KEY = "manna-theme";

// index.html sets data-theme before the first paint, so start from that.
export function useTheme() {
  const [theme, setTheme] = useState(
    () => document.documentElement.dataset.theme || "light",
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage is blocked; the choice just lasts until the page reloads.
    }
  };

  return [theme, toggleTheme];
}
