"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import AnswerForm from "@/components/AnswerForm";
import ShareButton from "@/components/ShareButton";
import { Icon, PageHeader, Stamp, btnPrimary, btnSecondary } from "@/components/omr";
import { RACE, RECORDS } from "@/lib/modes";
import { RACE_CHALLENGES, type Challenge } from "@/lib/challenges";
import { getDeviceId, getDisplayName } from "@/lib/device-id";
import { matchSlotId, pickForMatch, raceRank, racersFromPresence, soloMatchId, type Racer } from "@/lib/multiplayer";
import { recordRaceScore } from "@/lib/storage";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

const matchUrl = (matchId: string) => `/race?match=${matchId}`;

export default function RaceMode() {
  const matchId = useSearchParams()?.get("match");
  if (!matchId) return <Lobby />;
  return isSupabaseConfigured() ? (
    <RealRace key={matchId} matchId={matchId} />
  ) : (
    <SoloRace key={matchId} matchId={matchId} />
  );
}

function Lobby() {
  const router = useRouter();
  const live = isSupabaseConfigured();
  const rules = live
    ? [
        "같은 1분 안에 들어온 사람은 모두 같은 문제를 받습니다.",
        "입장한 순간부터 정답을 맞힐 때까지 시간을 잽니다.",
        "가장 짧은 시간에 맞힌 사람부터 순위를 매깁니다.",
      ]
    : [
        `명령어 문제 ${RACE_CHALLENGES.length}개 중 하나가 나옵니다.`,
        "시작한 순간부터 정답을 맞힐 때까지 시간을 잽니다.",
        "기록은 이 브라우저에 남고, ‘내 기록’에서 최근 7일 기록을 볼 수 있습니다.",
      ];
  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        back={{ href: "/practice", label: "명령 연습" }}
        band={{ left: "3교시 · 연습", right: live ? "1분 단위 매치" : "한 문제" }}
        title={RACE.title}
      >
        <p className="text-[0.95rem] leading-7 text-text-2">{RACE.desc}</p>
      </PageHeader>
      <section className="border-[1.5px] border-ink">
        <h2 className="border-b-[1.5px] border-ink bg-ink-tint px-4 py-2 text-[0.85rem] font-bold text-ink-strong">
          진행 방법
        </h2>
        <ol className="divide-y divide-ink-line text-[0.95rem] text-text">
          {rules.map((r, i) => (
            <li key={r} className="grid grid-cols-[2rem_1fr] px-4 py-3">
              <span className="font-mono font-bold text-ink">{i + 1}.</span>
              {r}
            </li>
          ))}
        </ol>
      </section>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => router.push(matchUrl(live ? matchSlotId() : soloMatchId(RACE_CHALLENGES)))}
          className={btnPrimary}
        >
          {live ? "지금 매치 참가" : "시간 재기 시작"}
          <Icon name="arrow" />
        </button>
        <Link href="/leaderboard" className={btnSecondary}>
          {RECORDS.title} 보기
        </Link>
      </div>
    </div>
  );
}

/** Times one run from the moment the question is on screen. */
function useRaceRun(matchId: string, challenge: Challenge) {
  const openedAt = useRef(0);
  const [timeMs, setTimeMs] = useState<number | null>(null);

  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  function finish(): number {
    const ms = Date.now() - openedAt.current;
    setTimeMs(ms);
    recordRaceScore({ matchId, lessonSlug: challenge.id, timeMs: ms, finishedAt: new Date().toISOString() });
    return ms;
  }

  return { timeMs, finish };
}

function SoloRace({ matchId }: { matchId: string }) {
  const router = useRouter();
  const challenge = pickForMatch(matchId, RACE_CHALLENGES);
  const { timeMs, finish } = useRaceRun(matchId, challenge);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader back={{ href: "/race", label: RACE.title }} band={{ left: "3교시 · 연습", right: "한 문제" }} title={timeMs === null ? "시간 재는 중" : "기록을 남겼습니다"} />
      <RaceQuestion challenge={challenge} onSolved={finish} />
      {timeMs !== null && (
        <RaceResult timeMs={timeMs} text="기록 완료">
          <button type="button" onClick={() => router.push(matchUrl(soloMatchId(RACE_CHALLENGES, matchId)))} className={btnPrimary}>
            한 번 더 하기
            <Icon name="arrow" />
          </button>
        </RaceResult>
      )}
    </div>
  );
}

function RealRace({ matchId }: { matchId: string }) {
  const challenge = pickForMatch(matchId, RACE_CHALLENGES);
  const { timeMs, finish } = useRaceRun(matchId, challenge);
  const [racers, setRacers] = useState<Racer[]>([]);
  const chanRef = useRef<RealtimeChannel | null>(null);
  const me = useMemo(() => getDeviceId(), []);

  useEffect(() => {
    const sb = getSupabase();
    if (!sb) return;
    const ch = sb.channel(`race:${matchId}`, {
      config: { presence: { key: me } },
    });
    ch.on("presence", { event: "sync" }, () => {
      setRacers(racersFromPresence(ch.presenceState() as Record<string, { name?: string; finishedMs?: number }[]>));
    });
    ch.subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await ch.track({ name: getDisplayName(), joined_at: Date.now() });
      }
    });
    chanRef.current = ch;
    return () => {
      ch.unsubscribe();
    };
  }, [matchId, me]);

  function onSolved() {
    const ms = finish();
    chanRef.current?.track({ name: getDisplayName(), finishedMs: ms });
  }

  const rank = timeMs === null ? null : raceRank(racers, timeMs);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader back={{ href: "/race", label: "레이스" }} band={{ left: "레이스 매치", right: matchId }} title="레이스 매치">
        <p className="font-mono text-[0.85rem] text-text-2">{racers.length}명 참가 중</p>
      </PageHeader>

      <section className="border-[1.5px] border-ink">
        <h2 className="border-b-[1.5px] border-ink bg-ink-tint px-4 py-2 text-[0.85rem] font-bold text-ink-strong">참가자</h2>
        <ol className="divide-y divide-ink-line text-[0.95rem]">
          {racers.length === 0 && <li className="px-4 py-3 text-text-2">접속 중입니다.</li>}
          {racers.map((r, i) => (
            <li
              key={r.id}
              className={`flex items-center justify-between px-4 py-2 ${
                r.id === me ? "bg-paper-2 font-bold text-marker" : "text-text"
              }`}
            >
              <span className="flex items-center gap-3">
                <span className="w-6 text-right font-mono text-[0.85rem] text-ink">{i + 1}.</span>
                {r.name}
                {r.id === me && <span className="text-[0.85rem] text-ink">(나)</span>}
              </span>
              <span className="font-mono text-[0.85rem] tabular-nums">
                {r.finishedMs !== undefined ? `${(r.finishedMs / 1000).toFixed(2)}초` : "푸는 중"}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <RaceQuestion challenge={challenge} onSolved={onSolved} />

      {timeMs !== null && (
        <RaceResult timeMs={timeMs} text={rank ? `이번 매치 ${rank}등` : "결과 집계 중"}>
          <Link href="/race" className={btnPrimary}>
            다음 매치
            <Icon name="arrow" />
          </Link>
        </RaceResult>
      )}
    </div>
  );
}

function RaceQuestion({ challenge, onSolved }: { challenge: Challenge; onSolved: () => void }) {
  return (
    <section className="flex flex-col gap-4 border-[1.5px] border-ink bg-paper p-5 sm:p-7" aria-labelledby="race-q">
      <h2 id="race-q" className="font-serif text-[1.3rem] font-extrabold leading-snug text-marker sm:text-[1.5rem]">
        {challenge.prompt}
      </h2>
      <AnswerForm question={challenge} success={challenge.successNote} onSolved={onSolved} autoFocus />
    </section>
  );
}

function RaceResult({ timeMs, text, children }: { timeMs: number; text: string; children: React.ReactNode }) {
  const seconds = (timeMs / 1000).toFixed(2);
  return (
    <section className="flex flex-col items-start gap-4 border-[1.5px] border-marker bg-paper p-6">
      <div role="status" className="flex flex-col items-start gap-3">
        <Stamp>{text}</Stamp>
        <p className="font-mono text-6xl font-bold tabular-nums tracking-tight text-marker sm:text-7xl">
          {seconds}
          <span className="ml-1 text-2xl text-ink">초</span>
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {children}
        <Link href="/leaderboard" className={btnSecondary}>
          {RECORDS.title} 보기
        </Link>
        <ShareButton text={`codex-tutorial에서 명령 문제를 ${seconds}초 만에 풀었어요!`} />
      </div>
    </section>
  );
}
