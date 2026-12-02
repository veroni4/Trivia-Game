"use client";

import { useEffect, useState } from "react";
import { playSound, preloadSounds, setSoundEnabled } from "@/lib/sounds";

export function useSoundSettings() {
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    preloadSounds();
    let initialValue = true;
    try {
      initialValue = localStorage.getItem("quiznight-sound") !== "off";
    } catch {
      // Keep sound enabled for this session when browser storage is unavailable.
    }
    setEnabled(initialValue);
    setSoundEnabled(initialValue);
  }, []);

  function toggleSound() {
    const nextValue = !enabled;
    setEnabled(nextValue);
    setSoundEnabled(nextValue);
    try {
      localStorage.setItem("quiznight-sound", nextValue ? "on" : "off");
    } catch {
      // The preference remains active for the current page session.
    }
    if (nextValue) playSound("correct");
  }

  return { enabled, toggleSound };
}
