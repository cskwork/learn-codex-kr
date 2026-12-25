import { test } from "node:test";
import assert from "node:assert/strict";
import {
  describeRecords,
  fitDraft,
  parseDaily,
  parseDrafts,
  parseDrills,
  parseProgress,
  parseScores,
  parseStreak,
  weeklyScores,
} from "./records.ts";
import { EMPTY_STREAK } from "./streak.ts";

const DAMAGED = [null, undefined, 0, "x", true, [], {}, [null], [{}]];

test("damaged saved data never throws and becomes empty", () => {
  for (const bad of DAMAGED) {
    assert.deepEqual(parseProgress(bad), []);
    assert.deepEqual(parseScores(bad), []);
    assert.deepEqual(parseStreak(bad), EMPTY_STREAK);
    assert.equal(parseDaily(bad), null);
    assert.deepEqual(parseDrills(bad), []);
    assert.equal(fitDraft(parseDrafts(bad)["intro"], 5).step, 0);
  }
});

test("data written by the previous release is read unchanged", () => {
  const progress = [{ slug: "verify", completedAt: "2026-11-30T01:00:00.000Z", durationSec: 42 }];
  const streak = { current: 3, lastDay: "2026-11-30", best: 5 };
  const scores = [{ matchId: "r-1", lessonSlug: "R-verify-1", timeMs: 1200, finishedAt: "2026-11-30T01:00:00.000Z" }];
  const daily = { day: "2026-11-30", timeMs: 900 };
  assert.deepEqual(parseProgress(progress), progress);
  assert.deepEqual(parseStreak(streak), streak);
  assert.deepEqual(parseScores(scores), scores);
  assert.deepEqual(parseDaily(daily), daily);
});

test("one bad entry does not remove the good ones", () => {
  assert.deepEqual(parseProgress([null, { slug: "intro" }, { slug: 4 }]).map((p) => p.slug), ["intro"]);
});

test("a draft is clamped to the lesson it is opened with", () => {
  const drafts = parseDrafts({ intro: { step: 9, reached: 2, elapsedSec: -4 }, goal: "x" });
  assert.deepEqual(fitDraft(drafts.intro, 6), { step: 5, reached: 5, elapsedSec: 0 });
  assert.equal(drafts.goal, undefined);
});

test("weeklyScores keeps seven days, drops bad dates and sorts by time", () => {
  const now = Date.parse("2026-12-23T00:00:00Z");
  const at = (finishedAt: string, timeMs: number) => ({ matchId: "m", lessonSlug: "l", timeMs, finishedAt });
  const kept = weeklyScores(
    [
      at("2026-12-22T00:00:00Z", 900),
      at("2026-12-16T00:00:01Z", 300),
      at("2026-12-16T00:00:00Z", 100),
      at("2027-01-01T00:00:00Z", 50),
      at("bad", 10),
    ],
    now
  );
  assert.deepEqual(kept.map((s) => s.timeMs), [300, 900]);
});

test("describeRecords lists exactly what is saved, and nothing for a new visitor", () => {
  const empty = { progress: [], drafts: {}, streak: EMPTY_STREAK, daily: null, scores: [], drills: [] };
  assert.deepEqual(describeRecords(empty), []);
  assert.deepEqual(
    describeRecords({
      ...empty,
      progress: parseProgress([{ slug: "intro" }, { slug: "plan" }]),
      drafts: parseDrafts({ goal: { step: 2, reached: 2, elapsedSec: 1 } }),
      streak: { current: 1, lastDay: "2026-12-20", best: 4 },
    }),
    ["완료한 레슨 2개", "도중에 멈춘 레슨 1개", "연속 학습일 (최고 4일)"]
  );
  // One solved practice question is a record too, so the reset button appears for it.
  assert.deepEqual(describeRecords({ ...empty, drills: parseDrills(["model", "model", 3]) }), ["연습에서 맞힌 명령 1개"]);
});
