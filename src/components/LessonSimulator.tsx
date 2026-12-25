"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Lesson } from "@/lib/lessons";
import { parseStored, useStoredRaw } from "@/lib/local-store";
import { fitDraft, parseDrafts, parseProgress } from "@/lib/records";
import { KEYS, markLessonComplete, saveLessonDraft } from "@/lib/storage";
import LessonStepView, { KIND_LABEL } from "./LessonStepView";
import ShareButton from "./ShareButton";
import { Icon, Notice, RichText, SheetBand, Stamp, TimingTrack, backLink, btnPrimary, btnSecondary, quietButton } from "./omr";

type NextLesson = { slug: string; title: string } | null;
type Props = { lesson: Lesson; nextLesson?: NextLesson };

export default function LessonSimulator({ lesson, nextLesson = null }: Props) {
  const total = lesson.steps.length;
  const drafts = useStoredRaw(KEYS.drafts);
  const draft = parseStored(drafts, parseDrafts)[lesson.slug];
  const saved = fitDraft(draft, total);
  const record = parseStored(useStoredRaw(KEYS.progress), parseProgress).find((p) => p.slug === lesson.slug);
  // The saved place decides the step until the learner moves in this tab.
  const [moved, setMoved] = useState<{ step: number; reached: number } | null>(null);
  const [justDone, setJustDone] = useState(false);
  // A finished lesson opens on its result, unless the learner is solving it again.
  const done = justDone || (!moved && !draft && record !== undefined);
  const { step: stepIdx, reached } = moved ?? saved;
  const resumed = !moved && stepIdx > 0;

  const headingRef = useRef<HTMLHeadingElement>(null);
  const openedAt = useRef(0);
  const earlierSec = useRef(0);
  const step = lesson.steps[stepIdx];
  const isLast = stepIdx === total - 1;

  useEffect(() => {
    openedAt.current = Date.now();
  }, []);

  // Move focus with the step so keyboard and screen-reader users land on the new question.
  useEffect(() => {
    if (moved && lesson.steps[moved.step].kind !== "prompt") headingRef.current?.focus({ preventScroll: true });
  }, [moved, lesson.steps]);

  function elapsedSec(): number {
    if (!moved) earlierSec.current = saved.elapsedSec;
    return earlierSec.current + Math.round((Date.now() - openedAt.current) / 1000);
  }

  function goTo(target: number) {
    const place = { step: target, reached: Math.max(reached, target) };
    saveLessonDraft(lesson.slug, { ...place, elapsedSec: elapsedSec() });
    setMoved(place);
    window.scrollTo({ top: 0 });
  }

  function restart() {
    saveLessonDraft(lesson.slug, null);
    earlierSec.current = 0;
    openedAt.current = Date.now();
    setJustDone(false);
    setMoved({ step: 0, reached: 0 });
    window.scrollTo({ top: 0 });
  }

  function next() {
    if (!isLast) {
      goTo(stepIdx + 1);
      return;
    }
    if (done) return;
    markLessonComplete(lesson.slug, elapsedSec());
    saveLessonDraft(lesson.slug, null);
    // Hold the last step here: without a draft the saved place is step 0 again.
    setMoved({ step: stepIdx, reached });
    setJustDone(true);
    window.scrollTo({ top: 0 });
  }

  const answered = stepIdx < reached;
  // From the second step on the question comes first, so the header shrinks to one line.
  const compact = done || stepIdx > 0;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 pb-16 pt-4 sm:px-6 sm:pt-6">
      <header className="flex flex-col gap-3">
        {compact ? (
          <div className="flex items-center gap-2 border-b-[1.5px] border-ink pb-2">
            <Link href="/lessons" className={`${backLink} -ml-2 min-w-11 flex-none justify-center`} aria-label="레슨 라이브러리로 돌아가기">
              <Icon name="back" size={18} />
            </Link>
            <h1 className="min-w-0 font-serif text-[1.1rem] font-extrabold leading-snug text-marker sm:text-[1.25rem]">
              {lesson.title}
            </h1>
          </div>
        ) : (
          <>
            <Link href="/lessons" className={backLink}>
              <Icon name="back" size={15} />
              레슨 라이브러리
            </Link>
            <SheetBand left={`문항 ${String(lesson.order).padStart(2, "0")}`} right={`예상 ${lesson.estMinutes}분`} />
            <h1 className="font-serif text-[1.9rem] font-extrabold leading-tight tracking-[-0.02em] text-marker sm:text-[2.4rem]">
              {lesson.title}
            </h1>
            <p className="text-[0.95rem] text-text-2">{lesson.subtitle}</p>
          </>
        )}
        <div
          role="progressbar"
          aria-label="레슨 진행"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={done ? total : stepIdx + 1}
          aria-valuetext={done ? "완료" : `${total}단계 중 ${stepIdx + 1}단계`}
          className="flex items-center gap-3"
        >
          <TimingTrack total={total} done={done ? total : stepIdx} current={done ? undefined : stepIdx} className="flex-1" />
          <span className="font-mono text-[0.85rem] tabular-nums text-text-2">
            <span className="mr-2 font-sans font-bold text-ink-strong">{done ? "완료" : KIND_LABEL[step.kind]}</span>
            {done ? total : stepIdx + 1} / {total}
          </span>
        </div>
      </header>

      {done ? (
        <CompletionScreen
          lesson={lesson}
          nextLesson={nextLesson}
          finishedAt={justDone ? null : (record?.completedAt ?? "")}
          onRestart={restart}
        />
      ) : (
        <>
          {resumed && (
            <Notice>
              지난번에 멈춘 {stepIdx + 1}단계부터 이어집니다.{" "}
              <button type="button" onClick={restart} className="min-h-6 font-bold underline underline-offset-4">
                처음부터 다시 하기
              </button>
            </Notice>
          )}
          <section
            key={stepIdx}
            className="flex flex-col gap-5 border-[1.5px] border-ink bg-paper p-5 sm:p-7"
            aria-labelledby="step-title"
          >
            <LessonStepView
              step={step}
              nextLabel={isLast ? "레슨 완료" : stepIdx === 0 ? "시작하기" : "다음 단계"}
              onNext={next}
              autoFocus={moved !== null}
              headingRef={headingRef}
            />
          </section>
          {stepIdx > 0 && (
            <div className="flex justify-between gap-4">
              <button type="button" onClick={() => goTo(stepIdx - 1)} className={quietButton}>
                <Icon name="back" size={15} />
                이전 단계
              </button>
              {answered && (
                <button type="button" onClick={() => goTo(stepIdx + 1)} className={quietButton}>
                  다시 풀지 않고 넘어가기
                  <Icon name="arrow" size={15} />
                </button>
              )}
            </div>
          )}
          {stepIdx === 0 && answered && (
            <button type="button" onClick={() => goTo(reached)} className={`${quietButton} self-end`}>
              멈춘 곳으로 가기
              <Icon name="arrow" size={15} />
            </button>
          )}
        </>
      )}
    </div>
  );
}

const FINISHED_ON = new Intl.DateTimeFormat("ko-KR", { month: "long", day: "numeric", timeZone: "Asia/Seoul" });

type CompletionProps = {
  lesson: Lesson;
  nextLesson: NextLesson;
  /** null right after finishing; the saved time (may be "") when the lesson is opened again. */
  finishedAt: string | null;
  onRestart: () => void;
};

function CompletionScreen({ lesson, nextLesson, finishedAt, onRestart }: CompletionProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const reopened = finishedAt !== null;
  useEffect(() => {
    if (!reopened) titleRef.current?.focus({ preventScroll: true });
  }, [reopened]);
  const day = finishedAt && !Number.isNaN(Date.parse(finishedAt)) ? FINISHED_ON.format(new Date(finishedAt)) : null;
  const summary = lesson.steps.find((s) => s.kind === "summary");

  return (
    <section
      className="flex flex-col gap-6 border-[1.5px] border-marker bg-paper p-5 sm:p-8"
      aria-labelledby="done-title"
    >
      <div className="flex items-center gap-4">
        <Stamp>완료</Stamp>
        <div className="min-w-0">
          <h2 id="done-title" ref={titleRef} tabIndex={-1} className="font-serif text-[1.45rem] font-extrabold leading-snug text-marker outline-none sm:text-[1.7rem]">
            {reopened ? "이미 끝낸 레슨입니다" : "레슨을 마쳤습니다"}
          </h2>
          <p className="mt-1 text-[0.95rem] text-text-2">
            {day ? `${day}에 끝낸 기록이 이 브라우저에 남아 있습니다.` : "완료 기록이 이 브라우저에 남아 있습니다."}
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {nextLesson ? (
          <Link href={`/lessons/${nextLesson.slug}`} className={btnPrimary}>
            다음 레슨: {nextLesson.title}
            <Icon name="arrow" />
          </Link>
        ) : (
          <Link href="/brief" className={btnPrimary}>
            내 작업 지시서 만들기
            <Icon name="arrow" />
          </Link>
        )}
        <button type="button" onClick={onRestart} className={btnSecondary}>
          다시 풀기
        </button>
        {!reopened && <ShareButton text={`codex-tutorial에서 '${lesson.title}' 레슨을 끝냈어요!`} className={btnSecondary} />}
      </div>
      {reopened && summary && (
        <div className="border-t-[1.5px] border-ink pt-5">
          <h3 className="font-serif text-[1.15rem] font-extrabold text-marker">이 레슨에서 익힌 것</h3>
          <ul className="mt-2 flex flex-col divide-y divide-ink-line">
            {summary.bullets.map((b) => (
              <li key={b} className="py-2.5 text-[0.95rem] leading-7 text-text">
                <RichText text={b} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
