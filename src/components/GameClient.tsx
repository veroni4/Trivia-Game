"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnswerButton } from "@/components/AnswerButton";
import { Button } from "@/components/Button";
import { ProgressBar } from "@/components/ProgressBar";
import { QuestionCard } from "@/components/QuestionCard";
import { TimerRing } from "@/components/TimerRing";
import { useCountdown } from "@/hooks/useCountdown";
import { initialGameState, gameReducer } from "@/lib/game-reducer";
import { playSound } from "@/lib/sounds";
import type { Category } from "@/lib/categories";
import type { Question } from "@/types/trivia";

function isQuestionList(value: unknown): value is Question[] {
  if (!Array.isArray(value) || value.length !== 10) return false;
  return value.every((item: unknown) => {
    if (!item || typeof item !== "object") return false;
    const question = item as Record<string, unknown>;
    return (
      typeof question.id === "number" &&
      typeof question.question === "string" &&
      Array.isArray(question.options) &&
      question.options.length === 4 &&
      question.options.every((option: unknown) => typeof option === "string") &&
      Number.isInteger(question.correctIndex) &&
      typeof question.correctIndex === "number" &&
      question.correctIndex >= 0 &&
      question.correctIndex < 4
    );
  });
}

export function GameClient({ category }: { category: Category }) {
  const router = useRouter();
  const [state, dispatch] = useReducer(gameReducer, initialGameState);
  const [retry, setRetry] = useState(0);
  const previous = useRef({ timeLeft: 15, timedOut: false });

  useCountdown(state, dispatch);

  // FR-02, FR-06, FR-09: load once per game and keep answer scoring client-side.
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/questions?category=${category.slug}`, { signal: controller.signal })
      .then(async (response) => {
        const body: unknown = await response.json();
        if (!response.ok || !body || typeof body !== "object" || !("questions" in body)) {
          const error =
            body && typeof body === "object" && "error" in body && body.error === "not-enough"
              ? "not-enough"
              : "load";
          dispatch({ type: "LOAD_FAILURE", error });
          return;
        }
        const questions = body.questions;
        if (!isQuestionList(questions)) {
          dispatch({ type: "LOAD_FAILURE", error: "load" });
          return;
        }
        dispatch({ type: "LOAD_SUCCESS", questions });
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        dispatch({ type: "LOAD_FAILURE", error: "load" });
      });
    return () => controller.abort();
  }, [category.slug, retry]);

  useEffect(() => {
    if (state.timedOut && !previous.current.timedOut) playSound("timeout");
    if (state.timeLeft <= 5 && state.timeLeft > 0 && state.timeLeft < previous.current.timeLeft) {
      playSound("tick");
    }
    previous.current = {
      timeLeft: state.timeLeft,
      timedOut: state.timedOut,
    };
  }, [state.timeLeft, state.timedOut]);

  useEffect(() => {
    if (state.status === "finished") {
      router.push(`/summary?score=${state.score}&category=${category.slug}`);
    }
  }, [category.slug, router, state.score, state.status]);

  if (state.status === "loading") {
    return <main className="mx-auto max-w-3xl px-5 py-16 text-center text-secondary">Loading questions...</main>;
  }

  if (state.status === "error") {
    const notEnough = state.error === "not-enough";
    return (
      <main className="mx-auto max-w-xl px-5 py-20 text-center">
        <h1 className="text-2xl font-semibold">{notEnough ? "Not enough questions" : "Questions unavailable"}</h1>
        <p role="alert" className="mt-4 text-secondary">
          {notEnough
            ? "Not enough questions in this category right now. Try another category."
            : "We couldn't load questions. Check your connection and try again."}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          {notEnough ? (
            <Button href="/menu" variant="outline">Back to menu</Button>
          ) : (
            <Button onClick={() => setRetry((value) => value + 1)}>Try again</Button>
          )}
        </div>
      </main>
    );
  }

  const question = state.questions[state.index];
  if (!question) return null;
  const locked = state.selected !== null || state.timedOut;
  const answerIsCorrect =
    state.selected !== null && state.selected === question.correctIndex;
  const feedback = state.timedOut
    ? `Time's up. The correct answer is ${question.options[question.correctIndex]}.`
    : state.selected === null
      ? ""
      : answerIsCorrect
        ? "Correct!"
        : `Not quite. The correct answer is ${question.options[question.correctIndex]}.`;

  return (
    <main className="page-enter mx-auto max-w-3xl px-5 py-8 sm:py-12">
      <div className="mb-4 flex items-center justify-between gap-3">
        <span
          className="rounded-full px-3 py-1 text-xs font-medium text-white"
          style={{ backgroundColor: category.color }}
        >
          {category.name}
        </span>
        <div className="flex items-center gap-4 text-sm text-secondary">
          <span>Question {state.index + 1} of 10</span>
          <span>Score {state.score}</span>
        </div>
      </div>
      <ProgressBar current={state.index + 1} />
      <div className="my-5 flex justify-end">
        <TimerRing timeLeft={state.timeLeft} />
      </div>
      <QuestionCard
        question={question.question}
        result={state.selected === null ? null : answerIsCorrect ? "correct" : "wrong"}
      >
        {question.options.map((option, index) => (
          <AnswerButton
            key={`${question.id}-${index}`}
            option={option}
            index={index}
            correctIndex={question.correctIndex}
            selected={state.selected}
            locked={locked}
            onSelect={() => {
              if (locked) return;
              // Play in the answer gesture so browsers allow audio playback.
              playSound(index === question.correctIndex ? "correct" : "wrong");
              dispatch({ type: "ANSWER", optionIndex: index });
            }}
          />
        ))}
      </QuestionCard>
      <div className="mt-4 flex min-h-12 items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm text-secondary">
          {feedback}
        </p>
        {locked && (
          <Button
            onClick={() => dispatch({ type: "NEXT" })}
            className="shrink-0"
          >
            {state.index === 9 ? "See results" : "Next"}
          </Button>
        )}
      </div>
    </main>
  );
}
