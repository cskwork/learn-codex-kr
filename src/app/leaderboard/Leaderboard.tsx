"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Icon, Notice, PageHeader, btnPrimary } from "@/components/omr";
import { RACE_CHALLENGES } from "@/lib/challenges";
import { getDeviceId } from "@/lib/device-id";
import { parseStored, useStoredRaw } from "@/lib/local-store";
import { withBase } from "@/lib/paths";
import { parseScores, weeklyScores } from "@/lib/records";
import { KEYS } from "@/lib/storage";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";

type Row = { device_id: string; display_name: string; best_time_ms: number; races: number };
type CloudState = { status: "loading" } | { status: "error" } | { status: "ready"; rows: Row[] };

export default function Leaderboard() {
  return isSupabaseConfigured() ? <CloudBoard /> : <MyRecords />;
}

/** Without a server there is nobody to rank against, so show the learner's own best runs. */
function MyRecords() {
  const raw = useStoredRaw(KEYS.scores);
  const [now] = useState(() => Date.now());
  const scores = weeklyScores(parseStored(raw, parseScores), now).slice(0, 10);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader band={{ left: "성적표", right: "최근 7일" }} title="내 레이스 기록">
        <p className="text-[0.95rem] text-text-2">최근 7일 동안 빨리 푼 순서로 10개까지 보여 줍니다.</p>
        <Notice>지금은 다른 사람과 겨루는 랭킹이 꺼져 있어 이 브라우저에 남은 내 기록만 표시합니다.</Notice>
      </PageHeader>
      {raw === undefined ? (
        <Loading />
      ) : scores.length === 0 ? (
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
          <RaceLink label="기록 줄이기" />
        </>
      )}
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
        if (open) setState(error ? { status: "error" } : { status: "ready", rows: (data as Row[]) ?? [] });
      });
    return () => {
      open = false;
    };
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader band={{ left: "성적표", right: "최근 7일" }} title="주간 리더보드">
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
      <p className="text-[0.95rem] text-text">최근 7일 동안의 기록이 없습니다. 한 문제만 풀어도 기록이 남습니다.</p>
      <Link href="/race" className={btnPrimary}>
        첫 기록 남기기
        <Icon name="arrow" />
      </Link>
    </div>
  );
}
