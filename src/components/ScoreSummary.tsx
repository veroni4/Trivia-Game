"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { playSound } from "@/lib/sounds";
import type { CategorySlug } from "@/types/trivia";
import { CATEGORIES } from "@/lib/categories";

function messageForScore(score: number): string {
  if (score >= 9) return "Outstanding!";
  if (score >= 7) return "Great run!";
  if (score >= 4) return "Not bad, try again.";
  return "Keep practising.";
}

export function ScoreSummary({
  score,
  category,
}: {
  score: number;
  category: CategorySlug;
}) {
  const [count, setCount] = useState(0);
  const reducedMotion = useReducedMotion();
  const soundPlayed = useRef(false);
  const frameId = useRef<number | null>(null);
  const categoryName = CATEGORIES.find((item) => item.slug === category)?.name ?? category;

  useEffect(() => {
    if (reducedMotion) {
      setCount(score);
      return;
    }
    const start = performance.now();
    const frame = (now: number) => {
      const progress = Math.min((now - start) / 800, 1);
      setCount(Math.round(progress * score));
      if (progress < 1) frameId.current = requestAnimationFrame(frame);
    };
    frameId.current = requestAnimationFrame(frame);
    return () => {
      if (frameId.current !== null) cancelAnimationFrame(frameId.current);
    };
  }, [reducedMotion, score]);

  useEffect(() => {
    if (score >= 7 && !soundPlayed.current) {
      soundPlayed.current = true;
      playSound("win");
    }
  }, [score]);

  return (
    <div className="text-center">
      <p className="text-sm text-secondary">Round complete</p>
      <motion.p
        initial={reducedMotion ? false : { opacity: 0.6 }}
        animate={{ opacity: 1 }}
        className="my-3 text-6xl font-medium tracking-tight text-accent-label"
      >
        {count} / 10
      </motion.p>
      <h1 className="text-2xl font-semibold">{messageForScore(score)}</h1>
      <p className="mt-2 text-secondary">{categoryName}</p>
      {score === 10 && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 30 }, (_, index) => (
            <motion.span
              key={index}
              initial={{ opacity: 1, y: 0, x: 0, rotate: 0 }}
              animate={
                reducedMotion
                  ? { opacity: 0 }
                  : {
                      opacity: [1, 1, 0],
                      y: [0, 130 + (index % 7) * 22],
                      x: [0, ((index % 9) - 4) * 28],
                      rotate: [0, 230],
                    }
              }
              transition={{ duration: 1.8, delay: (index % 10) * 0.04 }}
              className="absolute left-1/2 top-1/3 h-2 w-2 rounded-sm bg-accent"
              style={{
                backgroundColor: [
                  "var(--accent)",
                  "var(--correct)",
                  CATEGORIES.find((item) => item.slug === category)?.color ?? "var(--accent)",
                ][index % 3],
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
