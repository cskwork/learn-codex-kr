"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import AnswerForm from "@/components/AnswerForm";
import ShareButton from "@/components/ShareButton";
import StreakBadge from "@/components/StreakBadge";
import { Icon, PageHeader, RichText, Stamp, btnPrimary, focusOnMount } from "@/components/omr";
import { getDailyChallenge } from "@/lib/challenges";
import { parseStored, useStoredRaw } from "@/lib/local-store";
import { parseDaily, type DailyRecord } from "@/lib/records";
import { KEYS, recordDaily } from "@/lib/storage";
import { useKstDay } from "@/lib/useKstDay";
import { useProgress } from "@/lib/useProgress";

export default function DailyChallenge() {
  const day = useKstDay();
  return (
    <div className="flex flex-col gap-6">
      <PageHeader band={{ left: "2교시 · 습관", right: day ? `KST ${day}` : undefined }} title="오늘의 챌린지">
        <p className="text-[0.95rem] text-text-2">하루에 한 문제입니다. 한국 시간 자정에 새 문제로 바뀝니다.</p>
        <div className="empty:hidden">
          <StreakBadge />
        </div>
      </PageHeader>

      {day ? (
        <Today key={day} day={day} />
      ) : (
        <p role="status" className="min-h-72 border-[1.5px] border-ink-line px-5 py-7 text-[0.95rem] text-text-2">
          오늘 문제를 불러오는 중입니다.
        </p>
      )}

      <p className="text-center text-[0.85rem] text-text-2">
        레슨을 끝내거나 오늘의 챌린지를 풀면 연속 학습일이 하루 늘어납니다.
      </p>
    </div>
  );
}

function Today({ day }: { day: string }) {
  const challenge = getDailyChallenge(day);
  const saved = parseStored(useStoredRaw(KEYS.daily), parseDaily);
  const done = saved?.day === day ? saved : null;
  const openedAt = useRef(0);
  const [justSolved, setJustSolved] = useState(false);

  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  return (
    <section className="flex flex-col gap-5 border-[1.5px] border-ink bg-paper p-5 sm:p-7" aria-labelledby="daily-q">
      <p className="font-mono text-[0.85rem] font-bold text-ink-strong">주관식 · 1문항</p>
      <h2 id="daily-q" className="font-serif text-[1.35rem] font-extrabold leading-snug text-marker sm:text-[1.6rem]">
        {challenge.prompt}
      </h2>
      {done ? (
        <Result record={done} answer={challenge.answer} note={challenge.successNote} takeFocus={justSolved} />
      ) : (
        <AnswerForm
          question={challenge}
          success={challenge.successNote}
          onSolved={() => {
            setJustSolved(true);
            recordDaily({ day, timeMs: Date.now() - openedAt.current });
          }}
        />
      )}
    </section>
  );
}

type ResultProps = { record: DailyRecord; answer: string; note: string; takeFocus: boolean };

function Result({ record, answer, note, takeFocus }: ResultProps) {
  const { streak } = useProgress();
  const seconds = (record.timeMs / 1000).toFixed(2);
  return (
    <div
      ref={takeFocus ? focusOnMount : undefined}
      tabIndex={-1}
      className="flex flex-col items-start gap-4 outline-none border-t-[1.5px] border-ink pt-5"
    >
      <Stamp>오늘 완료</Stamp>
      <p className="font-mono text-6xl font-bold tabular-nums tracking-tight text-marker sm:text-7xl">
        {seconds}
        <span className="ml-1 text-2xl text-ink">초</span>
      </p>
      <p className="text-[0.95rem] leading-7 text-text">
        <RichText text={`정답 예: \`${answer}\``} />
        <br />
        <RichText text={note} />
      </p>
      <p className="text-[0.95rem] text-text-2">
        <strong className="font-mono text-marker">{streak}</strong>일 연속으로 학습했습니다. 내일 새 문제가 열립니다.
      </p>
      <div className="flex flex-wrap gap-2">
        <Link href="/practice" className={btnPrimary}>
          다른 명령 연습하기
          <Icon name="arrow" />
        </Link>
        <ShareButton text={`codex-tutorial 오늘의 챌린지를 ${seconds}초에 완료! ${streak}일 연속 학습 중.`} />
      </div>
    </div>
  );
}
