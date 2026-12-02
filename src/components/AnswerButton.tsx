"use client";

import { motion, useReducedMotion } from "motion/react";

type Props = {
  option: string;
  index: number;
  correctIndex: number;
  selected: number | null;
  locked: boolean;
  onSelect: () => void;
};

export function AnswerButton({
  option,
  index,
  correctIndex,
  selected,
  locked,
  onSelect,
}: Props) {
  const reducedMotion = useReducedMotion();
  const isCorrect = locked && index === correctIndex;
  const isWrong = locked && selected === index && index !== correctIndex;
  const isDimmed = locked && !isCorrect && !isWrong;
  let stateClass =
    "border-border bg-bg-deep hover:border-accent hover:bg-surface";
  if (isCorrect) stateClass = "border-correct bg-correct text-white";
  else if (isWrong) stateClass = "border-wrong bg-wrong text-white";
  else if (isDimmed) stateClass = "border-border bg-bg-deep opacity-55";

  return (
    <motion.button
      type="button"
      disabled={locked}
      onClick={onSelect}
      animate={
        reducedMotion || !locked
          ? undefined
          : isCorrect
            ? { scale: [1, 1.04, 1] }
            : isWrong
              ? { x: [0, -6, 6, -6, 0] }
              : undefined
      }
      transition={{ duration: isWrong ? 0.3 : 0.2 }}
      aria-label={`Answer ${String.fromCharCode(65 + index)}: ${option}${
        isCorrect ? ", correct" : isWrong ? ", wrong" : ""
      }`}
      className={`flex min-h-[52px] items-center gap-3 rounded-[10px] border px-3 text-left transition ${
        locked ? "cursor-default" : "cursor-pointer"
      } ${stateClass}`}
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current text-xs font-semibold">
        {String.fromCharCode(65 + index)}
      </span>
      <span className="flex-1">{option}</span>
      {isCorrect && <span aria-hidden="true">✓</span>}
      {isWrong && <span aria-hidden="true">×</span>}
      {isCorrect && <span className="sr-only">Correct</span>}
      {isWrong && <span className="sr-only">Wrong</span>}
    </motion.button>
  );
}
