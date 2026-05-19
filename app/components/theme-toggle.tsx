"use client";

import { useLayoutEffect, useState } from "react";

export type UiTheme = "light" | "dark";

const STORAGE_KEY = "qiraat-theme";

function normalizeStored(raw: string | null): UiTheme {
  if (raw === "light" || raw === "classic") return "light";
  return "dark";
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [theme, setTheme] = useState<UiTheme>("dark");

  useLayoutEffect(() => {
    const saved = normalizeStored(localStorage.getItem(STORAGE_KEY));
    document.documentElement.setAttribute(
      "data-theme",
      saved === "light" ? "light" : "dark"
    );
    window.queueMicrotask(() => setTheme(saved));
  }, []);

  const sync = (next: UiTheme) => {
    setTheme(next);
    document.documentElement.setAttribute(
      "data-theme",
      next === "light" ? "light" : "dark"
    );
    localStorage.setItem(STORAGE_KEY, next);
  };

  return (
    <label className={`inline-flex items-center gap-2 ${className}`}>
      <span className="sr-only">Theme</span>
      <select
        suppressHydrationWarning
        value={theme}
        aria-label="Theme"
        onChange={(e) => sync(e.target.value as UiTheme)}
        className="study-select cursor-pointer rounded-md border border-app-border bg-transparent py-1 pl-2 pr-6 text-[11px] text-app-muted"
      >
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
  );
}
