import assert from "node:assert/strict";
import test from "node:test";
import { gameReducer, initialGameState } from "../src/lib/game-reducer";
import type { GameState, Question } from "../src/types/trivia";

const ANSWERS: Question["options"] = ["A", "B", "C", "D"];

function makeQuestions(): Question[] {
  return Array.from({ length: 10 }, (_, id) => ({
    id,
    question: `Question ${id + 1}`,
    options: ANSWERS,
    correctIndex: id % 4,
    category: "history" as const,
  }));
}

function readyState(): GameState {
  return gameReducer(initialGameState, {
    type: "LOAD_SUCCESS",
    questions: makeQuestions(),
  });
}

test("loading a game initializes ten questions and resets the round", () => {
  const state = gameReducer(
    { ...readyState(), index: 4, score: 3, timeLeft: 2 },
    { type: "LOAD_SUCCESS", questions: makeQuestions() },
  );

  assert.equal(state.status, "ready");
  assert.equal(state.questions.length, 10);
  assert.equal(state.index, 0);
  assert.equal(state.score, 0);
  assert.equal(state.timeLeft, 15);
});

test("answers score correctly and a question can only be answered once", () => {
  const state = readyState();
  const correctAnswer = gameReducer(state, { type: "ANSWER", optionIndex: 0 });
  const duplicateAnswer = gameReducer(correctAnswer, { type: "ANSWER", optionIndex: 1 });
  const nextQuestion = gameReducer(
    gameReducer(correctAnswer, { type: "NEXT" }),
    { type: "ANSWER", optionIndex: 0 },
  );

  assert.equal(correctAnswer.score, 1);
  assert.equal(duplicateAnswer.score, 1);
  assert.equal(duplicateAnswer.selected, 0);
  assert.equal(nextQuestion.score, 1);
  assert.equal(nextQuestion.selected, 0);
});

test("incorrect and invalid choices do not increase the score", () => {
  const state = readyState();
  const invalidAnswer = gameReducer(state, { type: "ANSWER", optionIndex: 4 });
  const incorrectAnswer = gameReducer(state, { type: "ANSWER", optionIndex: 1 });

  assert.equal(invalidAnswer, state);
  assert.equal(incorrectAnswer.score, 0);
  assert.equal(incorrectAnswer.selected, 1);
});

test("timeout marks the question wrong and next question resets its timer", () => {
  const state = readyState();
  const timedOut = gameReducer(state, { type: "TIMEOUT" });
  const ignoredAnswer = gameReducer(timedOut, { type: "ANSWER", optionIndex: 0 });
  const nextQuestion = gameReducer(timedOut, { type: "NEXT" });

  assert.equal(timedOut.timedOut, true);
  assert.equal(timedOut.timeLeft, 0);
  assert.equal(timedOut.score, 0);
  assert.equal(ignoredAnswer, timedOut);
  assert.equal(nextQuestion.index, 1);
  assert.equal(nextQuestion.timedOut, false);
  assert.equal(nextQuestion.timeLeft, 15);
});

test("the final resolved question finishes the game", () => {
  const finalQuestion = {
    ...readyState(),
    index: 9,
    score: 8,
    selected: 1,
  };
  const finished = gameReducer(finalQuestion, { type: "NEXT" });
  const unresolved = gameReducer(
    { ...finalQuestion, selected: null },
    { type: "NEXT" },
  );

  assert.equal(finished.status, "finished");
  assert.equal(finished.score, 8);
  assert.equal(unresolved.status, "ready");
});
