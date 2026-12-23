import { test } from "node:test";
import assert from "node:assert/strict";
import {
  EMPTY_BRIEF,
  EXAMPLE_BRIEF,
  GOAL_MAX_CHARS,
  buildPrompt,
  checkBrief,
  isEmptyBrief,
  parseBrief,
} from "./brief.ts";

test("nothing is generated until a goal is written", () => {
  assert.equal(buildPrompt(EMPTY_BRIEF, "plan"), "");
  assert.equal(buildPrompt({ ...EMPTY_BRIEF, done: "npm test 통과" }, "goal"), "");
});

test("the command is on the first line and empty parts are left out", () => {
  const brief = { ...EMPTY_BRIEF, goal: "검색을\n추가한다", done: "- npm test 통과\n\n• 검색 결과가 보인다" };
  assert.equal(
    buildPrompt(brief, "plan"),
    "/plan 검색을 추가한다\n\n완료 조건:\n- npm test 통과\n- 검색 결과가 보인다\n\n마지막에 완료 조건을 하나씩 확인하고, 실행한 명령과 결과를 함께 알려 줘."
  );
  assert.ok(buildPrompt(brief, "message").startsWith("검색을 추가한다"));
  assert.ok(buildPrompt(brief, "goal").startsWith("/goal 검색을"));
});

test("the example passes every check; an empty brief passes none", () => {
  assert.ok(checkBrief(EXAMPLE_BRIEF, "goal").every((c) => c.ok));
  assert.ok(checkBrief(EMPTY_BRIEF, "plan").every((c) => !c.ok));
});

test("vague text does not pass as a location or a verifiable result", () => {
  const vague = { goal: "좋게", context: "우리 앱", constraints: " ", done: "완벽하게 한다" };
  assert.deepEqual(checkBrief(vague, "plan").map((c) => c.ok), [false, false, false, false]);
});

test("the 4,000 character limit applies to /goal only", () => {
  const long = { ...EXAMPLE_BRIEF, context: `src/a.ts ${"가".repeat(GOAL_MAX_CHARS)}` };
  assert.ok(checkBrief(long, "goal").some((c) => c.id === "length" && !c.ok));
  assert.ok(!checkBrief(long, "plan").some((c) => c.id === "length"));
});

test("damaged saved briefs become an empty or partial brief", () => {
  for (const bad of [null, 3, "x", [], { goal: 1 }]) assert.ok(isEmptyBrief(parseBrief(bad)));
  assert.equal(parseBrief({ goal: "g", extra: true }).goal, "g");
});
