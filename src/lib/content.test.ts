import { test } from "node:test";
import assert from "node:assert/strict";
import { COOP_CHALLENGES, RACE_CHALLENGES, getDailyChallenge } from "./challenges.ts";
import { COMMANDS, isSlashCommand } from "./commands.ts";
import { DRILLS, drillAfter, findDrill, lessonForCommand } from "./drills.ts";
import { gradeAnswer } from "./grade.ts";
import { allLessons } from "./lessons.ts";

const challenges = [...RACE_CHALLENGES, ...COOP_CHALLENGES];
const questions = [
  ...allLessons.flatMap((l) =>
    l.steps.flatMap((s) => (s.kind === "prompt" ? [{ ...s, where: `${l.slug}: ${s.title}` }] : []))
  ),
  ...challenges.map((c) => ({ ...c, where: c.id })),
  ...DRILLS.map((d) => ({ ...d, where: `drill ${d.slug}` })),
];

test("every question accepts the answer it shows, and its first hint does not give it away", () => {
  for (const q of questions) {
    assert.deepEqual(gradeAnswer(q, q.answer), { ok: true }, q.where);
    assert.ok(!q.hint.includes(q.answer), `${q.where}: hint states the answer`);
  }
});

test("lessons and challenges only mention slash commands that Codex CLI has", () => {
  const text = JSON.stringify([allLessons, challenges, DRILLS]);
  const mentioned = new Set([...text.matchAll(/(?<![\w./~])\/([a-z][a-z-]+)(?![\w/.])/g)].map((m) => m[1]));
  assert.ok(mentioned.size >= 8, "the scan found the commands");
  for (const name of mentioned) assert.ok(isSlashCommand(name), `/${name} is not a Codex CLI command`);
});

test("every choice step has exactly one correct option", () => {
  for (const l of allLessons)
    for (const s of l.steps)
      if (s.kind === "choice") assert.equal(s.options.filter((o) => o.correct).length, 1, `${l.slug}: ${s.title}`);
});

test("published lesson slugs and command names stay unique", () => {
  assert.deepEqual(allLessons.map((l) => l.slug), ["intro", "goal", "plan", "verify", "real-world"]);
  assert.equal(new Set(COMMANDS.map((c) => c.name)).size, COMMANDS.length);
  assert.equal(new Set(challenges.map((c) => c.id)).size, challenges.length);
});

test("the daily challenge is fixed for a day and changes the next day", () => {
  assert.equal(getDailyChallenge("2026-12-23"), getDailyChallenge("2026-12-23"));
  assert.notEqual(getDailyChallenge("2026-12-23").id, getDailyChallenge("2026-12-24").id);
  const month = Array.from({ length: challenges.length }, (_, i) => {
    const day = new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10);
    return getDailyChallenge(day).id;
  });
  assert.equal(new Set(month).size, challenges.length);
});

test("every catalogued command has its own practice question that asks for that command", () => {
  assert.deepEqual(DRILLS.map((d) => d.command.name), COMMANDS.map((c) => c.name));
  assert.equal(new Set(DRILLS.map((d) => d.slug)).size, DRILLS.length);
  for (const d of DRILLS) {
    assert.ok(d.answer === d.command.name || d.answer.startsWith(`${d.command.name} `), d.slug);
    assert.equal(findDrill(d.slug), d);
    assert.match(d.slug, /^[a-z-]+$/);
  }
  assert.equal(findDrill("none"), undefined);
  assert.equal(drillAfter(DRILLS.at(-1)!.slug), DRILLS[0]);
});

test("a command leads to the first lesson that asks for it", () => {
  assert.equal(lessonForCommand("/plan")?.slug, "plan");
  assert.equal(lessonForCommand("/diff")?.slug, "verify");
  assert.equal(lessonForCommand("/model"), undefined);
});
