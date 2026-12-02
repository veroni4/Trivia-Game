"use client";

import { useEffect, useState } from "react";

export function useTheme() {
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    setIsLight(document.documentElement.classList.contains("light"));
  }, []);

  function toggleTheme() {
    const nextIsLight = !document.documentElement.classList.contains("light");
    document.documentElement.classList.toggle("light", nextIsLight);
    document.documentElement.classList.toggle("dark", !nextIsLight);
    localStorage.setItem("quiznight-theme", nextIsLight ? "light" : "dark");
    setIsLight(nextIsLight);
  }

  return { isLight, toggleTheme };
}
