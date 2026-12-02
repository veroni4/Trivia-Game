import type { GameAction, GameState } from "@/types/trivia";

export const initialGameState: GameState = {
  status: "loading",
  questions: [],
  index: 0,
  score: 0,
  selected: null,
  timedOut: false,
  timeLeft: 15,
  error: null,
};

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "LOAD_SUCCESS":
      return {
        ...initialGameState,
        status: "ready",
        questions: action.questions,
      };
    case "LOAD_FAILURE":
      return { ...initialGameState, status: "error", error: action.error };
    case "ANSWER": {
      const question = state.questions[state.index];
      if (
        state.status !== "ready" ||
        !question ||
        !Number.isInteger(action.optionIndex) ||
        action.optionIndex < 0 ||
        action.optionIndex >= question.options.length ||
        state.selected !== null ||
        state.timedOut
      ) {
        return state;
      }
      return {
        ...state,
        selected: action.optionIndex,
        score: state.score + Number(action.optionIndex === question.correctIndex),
      };
    }
    case "TIMEOUT":
      if (state.status !== "ready" || state.selected !== null || state.timedOut) return state;
      return { ...state, timedOut: true, timeLeft: 0 };
    case "NEXT":
      if (state.status !== "ready" || (state.selected === null && !state.timedOut)) return state;
      if (state.index === state.questions.length - 1) {
        return { ...state, status: "finished" };
      }
      return {
        ...state,
        index: state.index + 1,
        selected: null,
        timedOut: false,
        timeLeft: 15,
      };
    case "TICK":
      if (state.status !== "ready" || state.selected !== null || state.timedOut) return state;
      return { ...state, timeLeft: Math.max(0, state.timeLeft - 1) };
    default:
      return state;
  }
}
