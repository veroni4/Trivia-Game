"use client";

import { useTheme } from "@/hooks/useTheme";

export function ThemeToggle() {
  const { isLight, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${isLight ? "dark" : "light"} theme`}
      className="rounded-md px-2 py-1 text-sm text-secondary hover:text-text"
    >
      {isLight ? "Light theme" : "Dark theme"}
    </button>
  );
}
