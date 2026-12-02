"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/Button";
import { ScoreSummary } from "@/components/ScoreSummary";
import type { CategorySlug } from "@/types/trivia";

type SaveState = "saving" | "saved" | "error" | "login";

export function SummaryClient({
  score,
  category,
  isLoggedIn,
}: {
  score: number;
  category: CategorySlug;
  isLoggedIn: boolean;
}) {
  const [saveState, setSaveState] = useState<SaveState | null>(
    isLoggedIn ? "saving" : null,
  );
  const [retry, setRetry] = useState(0);
  const submitted = useRef(false);

  useEffect(() => {
    if (!isLoggedIn || submitted.current) return;
    submitted.current = true;
    fetch("/api/scores", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category, score }),
    })
      .then((response) => {
        if (response.status === 401) {
          setSaveState("login");
          return;
        }
        if (!response.ok) throw new Error("Score save failed.");
        setSaveState("saved");
      })
      .catch(() => {
        setSaveState("error");
      });
  }, [category, isLoggedIn, retry, score]);

  function retrySave() {
    submitted.current = false;
    setSaveState("saving");
    setRetry((value) => value + 1);
  }

  return (
    <main className="page-enter relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden px-5 py-12">
      <section className="relative z-10 w-full max-w-lg rounded-2xl border border-border bg-surface p-7 text-center sm:p-10">
        <ScoreSummary score={score} category={category} />
        <div className="mt-7 min-h-12" aria-live="polite">
          {!isLoggedIn ? (
            <p className="text-sm text-secondary">
              Log in to save your score. <a className="text-accent-label underline" href="/">Log in</a>
            </p>
          ) : saveState === "saving" ? (
            <p className="text-sm text-secondary">Saving your score...</p>
          ) : saveState === "saved" ? (
            <p className="text-sm text-secondary">Score saved to the leaderboard.</p>
          ) : saveState === "login" ? (
            <p className="text-sm text-secondary">
              Log in to save your score. <a className="text-accent-label underline" href="/">Log in</a>
            </p>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <p role="alert" className="text-sm text-wrong">We couldn't save your score.</p>
              <button onClick={retrySave} className="text-sm text-accent-label underline">Try again</button>
            </div>
          )}
        </div>
        <div className="mt-5 flex flex-col gap-3">
          <Button href={`/play/${category}`}>Play again</Button>
          <Button href="/menu" variant="outline">Exit to menu</Button>
        </div>
      </section>
    </main>
  );
}
