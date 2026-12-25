import { test } from "node:test";
import assert from "node:assert/strict";
import { COMMANDS, searchCommands, suggestSlashCommand } from "./commands.ts";
import { gradeAnswer, normalizeAnswer } from "./grade.ts";

const plan = { expected: ["^/plan(\\s+.+)?$"], hint: "단서", answer: "/plan" };
const planWithText = { expected: ["^/plan\\s+.{8,}"], hint: "단서", answer: "/plan 로그인 폼 계획을 세워 줘" };

function miss(q: typeof plan, input: string, misses = 0) {
  const g = gradeAnswer(q, input, misses);
  assert.equal(g.ok, false);
  return g.ok ? "" : g.message;
}

test("accepts spacing, case, a pasted shell prompt and a full-width slash", () => {
  for (const input of ["/plan", "  /plan  ", "/PLAN", "$ /plan", "> /plan", "／plan", "/plan 검색 추가"]) {
    assert.equal(gradeAnswer(plan, input).ok, true, input);
  }
  assert.equal(normalizeAnswer("$skill-creator"), "$skill-creator");
});

test("an empty answer is refused without counting as a miss", () => {
  assert.deepEqual(gradeAnswer(plan, "   ", 5), {
    ok: false,
    counts: false,
    message: "먼저 답란에 명령을 입력하세요.",
  });
});

test("names the actual mistake: typo, fake command, other command, missing slash, thin argument", () => {
  assert.match(miss(plan, "/paln"), /`\/plan` 명령을 입력하려고 했나요/);
  // Close to /init, but the question asks for something else, so /init is not suggested.
  assert.doesNotMatch(miss(plan, "/info"), /init/);
  assert.match(miss(plan, "/verify"), /`\/verify` 명령은 Codex CLI에 없습니다/);
  assert.match(miss(plan, "/diff"), /Git diff.*다른 명령이 필요합니다/);
  assert.match(miss(plan, "/theme"), /실제로 있는 명령/);
  assert.match(miss(planWithText, "/plan"), /명령은 맞지만/);
  assert.equal(miss(plan, "<script>alert(1)</script>"), "단서");
});

test("the answer appears only from the second miss", () => {
  assert.doesNotMatch(miss(plan, "모르겠어요", 0), /정답 예/);
  assert.match(miss(plan, "모르겠어요", 1), /정답 예: `\/plan`/);
});

test("very long input is graded quickly and never echoed back", () => {
  const started = Date.now();
  assert.ok(miss(plan, `/${"a".repeat(100_000)}`).length < 100);
  assert.ok(Date.now() - started < 200);
});

test("suggestions need a near match", () => {
  assert.equal(suggestSlashCommand("stauts"), "/status");
  assert.equal(suggestSlashCommand("verify"), null);
  assert.equal(suggestSlashCommand("x"), null);
});

test("the right command without its slash gets one precise sentence and is not a miss", () => {
  assert.deepEqual(gradeAnswer(plan, "plan"), {
    ok: false,
    counts: false,
    message: "명령은 맞습니다. 맨 앞에 `/`만 붙여 주세요.",
  });
  // Another command without its slash is still a miss.
  assert.match(miss(plan, "diff"), /`\/`로 시작합니다/);
});

const names = (q: string) => searchCommands(q).found.map((c) => c.name);

test("command search matches Korean and English, all words, in any order", () => {
  assert.deepEqual(names("계획 플랜"), ["/plan"]);
  assert.ok(names("DIFF").includes("/diff"));
  assert.deepEqual(searchCommands("없는말없는말"), { exact: true, found: [] });
  assert.equal(names("  ").length, COMMANDS.length);
  assert.ok(names("계획".normalize("NFD")).length > 0);
});

test("command search understands everyday words for a job", () => {
  for (const q of ["모델 변경", "모델 바꾸기", "모델을 바꾸는 법", "모델변경", "모델 교체하기"]) {
    assert.deepEqual(names(q), ["/model"], q);
    assert.equal(searchCommands(q).exact, true, q);
  }
  assert.deepEqual(names("컨텍스트 비우기"), ["/new", "/clear"]);
  for (const [q, name] of [
    ["새 대화 시작", "/new"], ["대화 요약", "/compact"], ["코드 리뷰", "/review"], ["대화 지우기", "/clear"],
    ["종료", "/exit"], ["권한 변경", "/permissions"], ["이전 대화 이어서", "/resume"], ["목표 지우기", "/goal"],
    ["파일 첨부", "/mention"], ["토큰 사용량 확인", "/status"], ["업데이트", "codex update"],
  ])
    assert.ok(names(q).includes(name), `${q} → ${names(q)}`);
});

test("when no command matches every word, the nearest ones are offered and marked as not exact", () => {
  const near = searchCommands("모델 요금표");
  assert.equal(near.exact, false);
  assert.ok(near.found.some((c) => c.name === "/model"));
});
