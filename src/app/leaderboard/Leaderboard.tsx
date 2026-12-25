"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import ResetRecords from "@/components/ResetRecords";
import { Icon, Oval, PageHeader, btnPrimary, quietButton } from "@/components/omr";
import { RACE_CHALLENGES } from "@/lib/challenges";
import { getDeviceId } from "@/lib/device-id";
import { DRILLS } from "@/lib/drills";
import { allLessons } from "@/lib/lessons";
import { parseStored, useStoredRaw } from "@/lib/local-store";
import { COOP, RECORDS } from "@/lib/modes";
import { withBase } from "@/lib/paths";
import { parseDaily, parseDrills, parseScores, weeklyScores } from "@/lib/records";
import { KEYS } from "@/lib/storage";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { useKstDay } from "@/lib/useKstDay";
import { useProgress } from "@/lib/useProgress";

type Score = { device_id: string; display_name: string; best_time_ms: number; races: number };
type CloudState = { status: "loading" } | { status: "error" } | { status: "ready"; rows: Score[] };

export default function Leaderboard() {
  return isSupabaseConfigured() ? <CloudBoard /> : <MyRecords />;
}

/** Without a server there is nobody to rank against, so show everything this browser remembers about the learner. */
function MyRecords() {
  const raw = useStoredRaw(KEYS.scores);
  const daily = parseStored(useStoredRaw(KEYS.daily), parseDaily);
  const today = useKstDay();
  const { ready, done, streak, best } = useProgress();
  const [now] = useState(() => Date.now());
  const scores = weeklyScores(parseStored(raw, parseScores), now).slice(0, 10);
  const doneCount = allLessons.filter((l) => done.has(l.slug)).length;
  const drills = parseStored(useStoredRaw(KEYS.drills), parseDrills);
  const drillCount = DRILLS.filter((d) => drills.includes(d.slug)).length;
  const dailyDone = daily !== null && daily.day === today;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader band={{ left: "성적표", right: "이 브라우저" }} title={RECORDS.title}>
        <p className="text-[0.95rem] leading-7 text-text-2">
          레슨, 명령 연습, 오늘의 챌린지, 시간 재기의 결과가 이 브라우저에만 남습니다. ‘{COOP.title}’는 기록하지 않습니다.
        </p>
      </PageHeader>
      {!ready ? (
        <Loading />
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <dl className="border-[1.5px] border-ink">
              <Row label="레슨" href="/lessons" cta={doneCount === allLessons.length ? "레슨 보기" : doneCount > 0 ? "이어서 풀기" : "시작하기"}>
                <span className="mr-3 inline-flex gap-1 align-middle">
                  {allLessons.map((l) => (
                    <Oval key={l.slug} size={16} filled={done.has(l.slug)} />
                  ))}
                </span>
                <span className="whitespace-nowrap">
                  {allLessons.length}개 중 {doneCount}개 완료
                </span>
              </Row>
              <Row label="명령 연습" href="/practice" cta="연습하기">
                {DRILLS.length}개 중 {drillCount}개 맞힘
              </Row>
              <Row label="연속 학습" href="/daily" cta={dailyDone ? "오늘 결과 보기" : "오늘 문제 풀기"}>
                {streak > 0 ? `${streak}일째` : "0일"}
                {best > streak && <span className="ml-2 font-normal text-text-2">최고 {best}일</span>}
                {streak === 0 && (
                  <span className="block text-[0.85rem] font-normal text-text-2">레슨을 끝내거나 오늘의 챌린지를 풀면 늘어납니다.</span>
                )}
              </Row>
            </dl>
            <ResetRecords />
          </div>

          <section aria-labelledby="times-title" className="flex flex-col gap-4">
            <div>
              <h2 id="times-title" className="font-serif text-[1.5rem] font-extrabold text-marker">
                시간 기록
              </h2>
              <p className="mt-1 text-[0.95rem] text-text-2">최근 7일 동안 빨리 푼 순서로 10개까지 보여 줍니다.</p>
            </div>
            {scores.length === 0 ? (
              <Empty />
            ) : (
              <>
                <Table heads={["순위", "문제", "기록"]}>
                  {scores.map((s, i) => (
                    <li key={`${s.matchId}-${s.finishedAt}`} className="grid grid-cols-[3rem_1fr_auto] items-center gap-x-2 px-4 py-3">
                      <span className="font-mono text-[0.95rem] font-bold text-ink">{i + 1}</span>
                      <span className="min-w-0 text-text">
                        <code className="block font-mono font-bold text-marker">
                          {RACE_CHALLENGES.find((c) => c.id === s.lessonSlug)?.answer ?? "지난 버전 문제"}
                        </code>
                        <time dateTime={s.finishedAt} className="text-[0.85rem] text-text-2">
                          {RECORDED_AT.format(new Date(s.finishedAt))}
                        </time>
                      </span>
                      <span className="font-mono font-bold tabular-nums text-marker">{(s.timeMs / 1000).toFixed(2)}초</span>
                    </li>
                  ))}
                </Table>
                <RaceLink label="한 번 더 재기" />
              </>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function Row({ label, href, cta, children }: { label: string; href: string; cta: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-ink-line px-4 py-3 last:border-b-0 sm:flex-nowrap">
      <dt className="w-full text-[0.85rem] font-bold text-ink-strong sm:w-24 sm:flex-none">{label}</dt>
      <dd className="min-w-0 flex-1 text-[1rem] font-bold text-marker">{children}</dd>
      <dd className="flex-none">
        <Link href={href} className={quietButton}>
          {cta}
          <Icon name="arrow" size={15} />
        </Link>
      </dd>
    </div>
  );
}

const RECORDED_AT = new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric", hour: "numeric", minute: "2-digit" });

function CloudBoard() {
  const [state, setState] = useState<CloudState>({ status: "loading" });
  const me = useMemo(() => getDeviceId(), []);

  useEffect(() => {
    let open = true;
    getSupabase()
      ?.from("weekly_leaderboard")
      .select("device_id, display_name, best_time_ms, races")
      .order("best_time_ms", { ascending: true })
      .limit(50)
      .then(({ data, error }) => {
        if (open) setState(error ? { status: "error" } : { status: "ready", rows: (data as Score[]) ?? [] });
      });
    return () => {
      open = false;
    };
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader band={{ left: "성적표", right: "최근 7일" }} title={RECORDS.title}>
        <p className="text-[0.95rem] text-text-2">최근 7일 동안의 레이스 최고 기록입니다. 기기마다 하나씩 표시합니다.</p>
      </PageHeader>
      {state.status === "loading" ? (
        <Loading />
      ) : state.status === "error" ? (
        <p role="alert" className="border-[1.5px] border-pen bg-pen-tint px-4 py-6 text-center text-[0.95rem] text-pen">
          랭킹을 불러오지 못했습니다. 잠시 후 새로고침해 주세요.
        </p>
      ) : state.rows.length === 0 ? (
        <Empty />
      ) : (
        <Table heads={["순위", "이름", "최고 기록"]}>
          {state.rows.map((r, i) => {
            const mine = r.device_id === me;
            return (
              <li
                key={r.device_id}
                className={`grid grid-cols-[3rem_1fr_auto] items-center px-4 py-3 ${mine ? "bg-paper-2" : ""}`}
              >
                <span className="font-mono text-[0.95rem] font-bold text-ink">{i + 1}</span>
                <span className={mine ? "font-bold text-marker" : "text-text"}>
                  {r.display_name || "익명"}
                  {mine && <span className="ml-1 text-[0.85rem] text-ink">(나)</span>}
                </span>
                <span className="text-right">
                  <span className="block font-mono text-[1rem] font-bold tabular-nums text-marker">
                    {(r.best_time_ms / 1000).toFixed(2)}초
                  </span>
                  <span className="text-[0.85rem] text-text-2">{r.races}회 참가</span>
                </span>
              </li>
            );
          })}
        </Table>
      )}
      <ResetRecords />
    </div>
  );
}

function Table({ heads, children }: { heads: [string, string, string]; children: ReactNode }) {
  return (
    <div className="border-[1.5px] border-ink">
      <div className="grid grid-cols-[3rem_1fr_auto] gap-x-2 border-b-[1.5px] border-ink bg-ink-tint px-4 py-2 text-[0.85rem] font-bold text-ink-strong">
        {heads.map((h) => (
          <span key={h}>{h}</span>
        ))}
      </div>
      <ol className="divide-y divide-ink-line text-[0.95rem]">{children}</ol>
    </div>
  );
}

function Loading() {
  return (
    <p role="status" className="border-[1.5px] border-ink-line px-4 py-6 text-center text-[0.95rem] text-text-2">
      기록을 불러오는 중입니다.
    </p>
  );
}

function RaceLink({ label }: { label: string }) {
  return (
    <Link href="/race" className={`${btnPrimary} self-start`}>
      {label}
      <Icon name="arrow" />
    </Link>
  );
}

function Empty() {
  return (
    <div className="flex flex-col items-center gap-4 border-[1.5px] border-ink bg-paper px-6 py-10 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={withBase("/art/empty-answer-strip.webp")}
        alt="아직 아무것도 칠하지 않은 빈 답안 칸 다섯 개와 뚜껑이 닫힌 사인펜"
        width={640}
        height={640}
        loading="lazy"
        className="h-40 w-40 mix-blend-multiply"
      />
      <p className="text-[0.95rem] text-text">최근 7일 동안 시간을 잰 기록이 없습니다. 한 문제만 재어 풀어도 여기에 남습니다.</p>
      <Link href="/race" className={btnPrimary}>
        시간 재며 풀기
        <Icon name="arrow" />
      </Link>
    </div>
  );
}
