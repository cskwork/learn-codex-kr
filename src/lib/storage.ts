"use client";

import { getDeviceId, getDisplayName } from "./device-id";
import { readJson, removeRaw, writeJson } from "./local-store";
import {
  parseDaily,
  parseDrafts,
  parseDrills,
  parseProgress,
  parseScores,
  parseStreak,
  type DailyRecord,
  type LessonDraft,
  type RaceScore,
} from "./records";
import { advanceStreak, kstDay } from "./streak";
import { getSupabase } from "./supabase";

export const KEYS = {
  progress: "lck.progress",
  streak: "lck.streak",
  scores: "lck.scores",
  daily: "lck.daily",
  drafts: "lck.lesson-drafts",
  drills: "lck.drills",
  brief: "lck.brief",
} as const;

/** Everything "기록 처음으로 되돌리기" removes. The written brief, the name and the device id stay. */
export const RECORD_KEYS = Object.values(KEYS).filter((key) => key !== KEYS.brief);

export function resetRecords(): void {
  removeRaw(RECORD_KEYS);
}

export function markLessonComplete(slug: string, durationSec: number): void {
  const others = readJson(KEYS.progress, parseProgress).filter((p) => p.slug !== slug);
  writeJson(KEYS.progress, [...others, { slug, completedAt: new Date().toISOString(), durationSec }]);
  recordLearningDay();
  // Best-effort cloud sync: never block UI on this.
  syncLessonToCloud(slug, durationSec).catch(() => {});
}

async function syncLessonToCloud(slug: string, durationSec: number): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  await sb.from("lesson_progress").upsert(
    {
      device_id: getDeviceId(),
      display_name: getDisplayName(),
      lesson_slug: slug,
      duration_sec: durationSec,
      completed_at: new Date().toISOString(),
    },
    { onConflict: "device_id,lesson_slug" }
  );
}

/** Remember where an unfinished lesson stopped; `null` forgets it. */
export function saveLessonDraft(slug: string, draft: LessonDraft | null): void {
  const drafts = readJson(KEYS.drafts, parseDrafts);
  if (draft) drafts[slug] = draft;
  else delete drafts[slug];
  writeJson(KEYS.drafts, drafts);
}

/** Remember that this command was answered correctly in /practice. */
export function markDrillSolved(slug: string): void {
  const solved = readJson(KEYS.drills, parseDrills);
  if (!solved.includes(slug)) writeJson(KEYS.drills, [...solved, slug]);
}

/**
 * Count today (KST) as a learning day. Called for finished lessons and for the
 * daily challenge, so "스트릭" means what the daily page says it means.
 */
function recordLearningDay(): void {
  writeJson(KEYS.streak, advanceStreak(readJson(KEYS.streak, parseStreak), kstDay()));
}

/** Keeps the first result of a day; solving again in another tab does not replace it. */
export function recordDaily(record: DailyRecord): void {
  if (readJson(KEYS.daily, parseDaily)?.day === record.day) return;
  writeJson(KEYS.daily, record);
  recordLearningDay();
  syncDailyToCloud(record).catch(() => {});
}

async function syncDailyToCloud(record: DailyRecord): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  await sb.from("daily_challenge_completions").upsert(
    {
      device_id: getDeviceId(),
      display_name: getDisplayName(),
      challenge_day: record.day,
      time_ms: record.timeMs,
    },
    { onConflict: "device_id,challenge_day" }
  );
}

export function recordRaceScore(score: RaceScore): void {
  writeJson(KEYS.scores, [...readJson(KEYS.scores, parseScores), score].slice(-100));
  syncRaceToCloud(score).catch(() => {});
}

async function syncRaceToCloud(score: RaceScore): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  await sb.from("race_scores").insert({
    device_id: getDeviceId(),
    display_name: getDisplayName(),
    match_id: score.matchId,
    lesson_slug: score.lessonSlug,
    time_ms: score.timeMs,
    finished_at: score.finishedAt,
  });
}
