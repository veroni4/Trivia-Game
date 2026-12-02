import assert from "node:assert/strict";
import test from "node:test";
import { CATEGORIES, getCategory } from "../src/lib/categories";
import { shuffle } from "../src/lib/shuffle";
import { CATEGORY_SLUGS } from "../src/types/trivia";

test("all six categories map to their Open Trivia Database IDs", () => {
  assert.deepEqual(CATEGORIES.map(({ slug }) => slug), CATEGORY_SLUGS);
  assert.deepEqual(
    CATEGORIES.map(({ id }) => id),
    [23, 22, 17, 12, 9, 25],
  );
  assert.equal(getCategory("art")?.name, "Art");
  assert.equal(getCategory("not-a-category"), undefined);
});

test("shuffle changes answer order without mutating or losing answers", (context) => {
  const answers = ["correct", "wrong one", "wrong two", "wrong three"];
  context.mock.method(Math, "random", () => 0);
  const shuffled = shuffle(answers);

  assert.deepEqual(answers, ["correct", "wrong one", "wrong two", "wrong three"]);
  assert.deepEqual(shuffled, ["wrong one", "wrong two", "wrong three", "correct"]);
  assert.deepEqual([...shuffled].sort(), [...answers].sort());
});
