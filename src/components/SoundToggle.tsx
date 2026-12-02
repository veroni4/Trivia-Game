"use client";

import { useSoundSettings } from "@/hooks/useSoundSettings";

export function SoundToggle() {
  const { enabled, toggleSound } = useSoundSettings();
  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-pressed={enabled}
      className="rounded-md px-2 py-1 text-sm text-secondary hover:text-text"
    >
      Sound {enabled ? "on" : "off"}
    </button>
  );
}
