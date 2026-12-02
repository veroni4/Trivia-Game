"use client";

import { useEffect } from "react";
import type { GameAction, GameState } from "@/types/trivia";

export function useCountdown(
  state: GameState,
  dispatch: React.Dispatch<GameAction>,
) {
  // FR-19: one interval runs for each unanswered question and is cleared on resolution.
  useEffect(() => {
    if (state.status !== "ready" || state.selected !== null || state.timedOut) return;

    let elapsed = 0;
    const interval = window.setInterval(() => {
      elapsed += 1;
      if (elapsed >= 15) {
        window.clearInterval(interval);
        dispatch({ type: "TIMEOUT" });
        return;
      }
      dispatch({ type: "TICK" });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [dispatch, state.index, state.selected, state.status, state.timedOut]);
}
