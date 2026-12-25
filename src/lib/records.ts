// Shapes of everything saved on the device, and parsers that turn whatever is
// in storage into a valid value. Pure, so old and damaged data can be tested.
import { EMPTY_STREAK, type StreakState } from "./streak.ts";

export type LessonProgress = { slug: string; completedAt: string; durationSec: number };
export type RaceScore = { matchId: string; lessonSlug: string; timeMs: number; finishedAt: string };
export type DailyRecord = { day: string; timeMs: number };
/** An unfinished lesson: `step` is on screen, steps up to `reached` were opened before. */
export type LessonDraft = { step: number; reached: number; elapsedSec: number };
export type LessonDrafts = Record<string, LessonDraft>;

const DAY = /^\d{4}-\d{2}-\d{2}$/;

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function count(v: unknown): number {
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0;
}

export function parseProgress(value: unknown): LessonProgress[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((p) => isObject(p) && typeof p.slug === "string")
    .map((p) => ({
      slug: p.slug,
      completedAt: typeof p.completedAt === "string" ? p.completedAt : "",
      durationSec: count(p.durationSec),
    }));
}

export function parseStreak(value: unknown): StreakState {
  if (!isObject(value) || typeof value.lastDay !== "string" || !DAY.test(value.lastDay)) return EMPTY_STREAK;
  const current = count(value.current);
  return { current, lastDay: value.lastDay, best: Math.max(count(value.best), current) };
}

export function parseScores(value: unknown): RaceScore[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (s) =>
      isObject(s) &&
      count(s.timeMs) > 0 &&
      typeof s.matchId === "string" &&
      typeof s.lessonSlug === "string" &&
      typeof s.finishedAt === "string"
  );
}

export function parseDaily(value: unknown): DailyRecord | null {
  if (!isObject(value) || typeof value.day !== "string" || !DAY.test(value.day)) return null;
  return { day: value.day, timeMs: count(value.timeMs) };
}

export function parseDrafts(value: unknown): LessonDrafts {
  if (!isObject(value)) return {};
  const drafts: LessonDrafts = {};
  for (const [slug, d] of Object.entries(value)) {
    if (!isObject(d)) continue;
    const step = Math.floor(count(d.step));
    drafts[slug] = { step, reached: Math.max(step, Math.floor(count(d.reached))), elapsedSec: count(d.elapsedSec) };
  }
  return drafts;
}

/** Commands answered correctly in /practice, by drill slug. */
export function parseDrills(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((slug) => typeof slug === "string"))] : [];
}

/** A saved draft fitted to a lesson that may have fewer steps than when it was saved. */
export function fitDraft(draft: LessonDraft | undefined, totalSteps: number): LessonDraft {
  if (!draft) return { step: 0, reached: 0, elapsedSec: 0 };
  const last = totalSteps - 1;
  return { step: Math.min(draft.step, last), reached: Math.min(draft.reached, last), elapsedSec: draft.elapsedSec };
}

const WEEK_MS = 7 * 86_400_000;

/** Scores finished in the last seven days, fastest first. */
export function weeklyScores(scores: readonly RaceScore[], nowMs: number): RaceScore[] {
  return scores
    .filter((s) => {
      const at = Date.parse(s.finishedAt);
      return at <= nowMs && nowMs - at < WEEK_MS;
    })
    .toSorted((a, b) => a.timeMs - b.timeMs);
}

/** What a reset would remove, in the learner's words. Empty when nothing is saved. */
export function describeRecords(saved: {
  progress: readonly LessonProgress[];
  drafts: LessonDrafts;
  streak: StreakState;
  daily: DailyRecord | null;
  scores: readonly RaceScore[];
  drills: readonly string[];
}): string[] {
  const drafts = Object.keys(saved.drafts).length;
  return [
    saved.progress.length > 0 && `완료한 레슨 ${saved.progress.length}개`,
    drafts > 0 && `도중에 멈춘 레슨 ${drafts}개`,
    saved.drills.length > 0 && `연습에서 맞힌 명령 ${saved.drills.length}개`,
    saved.streak.best > 0 && `연속 학습일 (최고 ${saved.streak.best}일)`,
    saved.daily !== null && "오늘의 챌린지 결과",
    saved.scores.length > 0 && `시간 기록 ${saved.scores.length}개`,
  ].filter((line) => line !== false);
}
