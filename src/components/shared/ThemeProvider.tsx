"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

type Theme = "dark" | "light";
type ThemeContextValue = { theme: Theme; toggleTheme: () => void };
const ThemeContext = createContext<ThemeContextValue>({ theme: "dark", toggleTheme: () => undefined });

function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");
  useEffect(() => {
    const saved = localStorage.getItem("portfolio-theme");
    const system = window.matchMedia("(prefers-color-scheme: light)");
    const initial: Theme = saved === "light" || saved === "dark" ? saved : system.matches ? "light" : "dark";
    setTheme(initial);
    applyTheme(initial);
    const syncSystem = (event: MediaQueryListEvent) => {
      if (!localStorage.getItem("portfolio-theme")) { const next = event.matches ? "light" : "dark"; setTheme(next); applyTheme(next); }
    };
    system.addEventListener("change", syncSystem);
    return () => system.removeEventListener("change", syncSystem);
  }, []);
  const value = useMemo(() => ({ theme, toggleTheme: () => setTheme(current => { const next = current === "dark" ? "light" : "dark"; localStorage.setItem("portfolio-theme", next); applyTheme(next); return next; }) }), [theme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() { return useContext(ThemeContext); }
