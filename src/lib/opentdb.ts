import { CATEGORIES } from "@/lib/categories";
import { shuffle } from "@/lib/shuffle";
import type { CategorySlug, Question } from "@/types/trivia";

type OpenTdbQuestion = {
  question: string;
  correct_answer: string;
  incorrect_answers: string[];
  category: string;
};

type OpenTdbResponse = {
  response_code: number;
  results?: OpenTdbQuestion[];
};

const API_BASE = "https://opentdb.com";

function decode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    throw new Error("Open Trivia Database returned invalid encoded text.");
  }
}

function isQuestion(value: unknown): value is OpenTdbQuestion {
  if (!value || typeof value !== "object") return false;
  const question = value as Record<string, unknown>;
  return (
    typeof question.question === "string" &&
    typeof question.correct_answer === "string" &&
    typeof question.category === "string" &&
    Array.isArray(question.incorrect_answers) &&
    question.incorrect_answers.length === 3 &&
    question.incorrect_answers.every((answer) => typeof answer === "string")
  );
}

async function readJson(response: Response): Promise<OpenTdbResponse> {
  if (!response.ok) throw new Error(`Open Trivia Database returned HTTP ${response.status}.`);
  const body: unknown = await response.json();
  if (!body || typeof body !== "object" || !("response_code" in body)) {
    throw new Error("Open Trivia Database returned an invalid response.");
  }
  const result = body as Record<string, unknown>;
  if (typeof result.response_code !== "number") {
    throw new Error("Open Trivia Database returned an invalid response code.");
  }
  return {
    response_code: result.response_code,
    results: Array.isArray(result.results) ? result.results.filter(isQuestion) : undefined,
  };
}

async function requestToken(): Promise<string> {
  const response = await fetch(`${API_BASE}/api_token.php?command=request`, {
    cache: "no-store",
  });
  const body: unknown = await response.json();
  if (
    !response.ok ||
    !body ||
    typeof body !== "object" ||
    !("response_code" in body) ||
    body.response_code !== 0 ||
    !("token" in body) ||
    typeof body.token !== "string"
  ) {
    throw new Error("Could not start an Open Trivia Database session.");
  }
  return body.token;
}

async function resetToken(token: string): Promise<void> {
  const response = await fetch(
    `${API_BASE}/api_token.php?command=reset&token=${encodeURIComponent(token)}`,
    { cache: "no-store" },
  );
  const body: unknown = await response.json();
  if (
    !response.ok ||
    !body ||
    typeof body !== "object" ||
    !("response_code" in body) ||
    body.response_code !== 0
  ) {
    throw new Error("Could not reset the Open Trivia Database session.");
  }
}

async function getQuestions(categoryId: number, token: string): Promise<OpenTdbResponse> {
  const url = new URL(`${API_BASE}/api.php`);
  url.search = new URLSearchParams({
    amount: "10",
    category: String(categoryId),
    type: "multiple",
    token,
    encode: "url3986",
  }).toString();
  return readJson(await fetch(url, { cache: "no-store" }));
}

export class NotEnoughQuestionsError extends Error {}

export async function fetchQuestions(
  category: CategorySlug,
  existingToken?: string,
): Promise<{ questions: Question[]; token: string }> {
  // FR-02, FR-03, FR-04, FR-05: fetch, decode, and shuffle a full game on the server.
  const categoryId = CATEGORIES.find((item) => item.slug === category)?.id;
  if (!categoryId) throw new Error("Invalid trivia category.");

  let token = existingToken || (await requestToken());
  let response = await getQuestions(categoryId, token);
  let refreshed = false;
  let reset = false;
  let rateLimitRetry = false;
  while (response.response_code !== 0) {
    if (response.response_code === 3 && !refreshed) {
      refreshed = true;
      token = await requestToken();
      response = await getQuestions(categoryId, token);
    } else if (response.response_code === 4 && !reset) {
      reset = true;
      await resetToken(token);
      response = await getQuestions(categoryId, token);
    } else if (response.response_code === 5 && !rateLimitRetry) {
      rateLimitRetry = true;
      await new Promise((resolve) => setTimeout(resolve, 5000));
      response = await getQuestions(categoryId, token);
    } else {
      break;
    }
  }

  if (response.response_code === 1) {
    throw new NotEnoughQuestionsError("Not enough questions in this category.");
  }
  if (response.response_code !== 0 || !response.results || response.results.length !== 10) {
    throw new Error(`Open Trivia Database question request failed (${response.response_code}).`);
  }

  const questions = response.results.map((result, index): Question => {
    const correctAnswer = decode(result.correct_answer);
    const answers = [correctAnswer, ...result.incorrect_answers.map(decode)];
    if (new Set(answers).size !== 4) {
      throw new Error("Open Trivia Database returned duplicate answer choices.");
    }
    const shuffledAnswers = shuffle(answers);
    return {
      id: index,
      question: decode(result.question),
      options: shuffledAnswers as [string, string, string, string],
      correctIndex: shuffledAnswers.indexOf(correctAnswer),
      category,
    };
  });
  return { questions, token };
}
