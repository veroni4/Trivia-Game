"use client";

import { motion, useReducedMotion } from "motion/react";

export function QuestionCard({
  question,
  result,
  children,
}: {
  question: string;
  result: "correct" | "wrong" | null;
  children: React.ReactNode;
}) {
  const reducedMotion = useReducedMotion();
  const animation =
    reducedMotion || !result
      ? {}
      : result === "correct"
        ? { scale: [1, 1.04, 1] }
        : { x: [0, -6, 6, -6, 0] };

  return (
    <motion.section
      key={question}
      initial={reducedMotion ? false : { opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0, ...animation }}
      transition={{ duration: result === "wrong" ? 0.3 : 0.25 }}
      className="rounded-2xl border border-border bg-surface p-5 sm:p-7"
    >
      <h1 className="text-lg font-medium leading-relaxed">{question}</h1>
      <div className="mt-6 grid grid-cols-2 gap-3">{children}</div>
    </motion.section>
  );
}
