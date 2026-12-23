"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Lesson } from "@/lib/lessons";
import { parseStored, useStoredRaw } from "@/lib/local-store";
import { fitDraft, parseDrafts } from "@/lib/records";
import { KEYS, markLessonComplete, saveLessonDraft } from "@/lib/storage";
import LessonStepView from "./LessonStepView";
import ShareButton from "./ShareButton";
import { Icon, Notice, Oval, SheetBand, Stamp, TimingTrack, backLink, btnPrimary, btnSecondary } from "./omr";

type NextLesson = { slug: string; title: string } | null;
type Props = { lesson: Lesson; nextLesson?: NextLesson };

const quietButton =
  "inline-flex min-h-11 items-center gap-1.5 text-[0.9rem] font-bold text-ink-strong underline-offset-4 hover:underline";

export default function LessonSimulator({ lesson, nextLesson = null }: Props) {
  const total = lesson.steps.length;
  const drafts = useStoredRaw(KEYS.drafts);
  const saved = fitDraft(parseStored(drafts, parseDrafts)[lesson.slug], total);
  // The saved place decides the step until the learner moves in this tab.
  const [moved, setMoved] = useState<{ step: number; reached: number } | null>(null);
  const [done, setDone] = useState(false);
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
    if (moved && lesson.steps[moved.step].kind !== "prompt") headingRef.current?.focus();
  }, [moved, lesson.steps]);

  function elapsedSec(): number {
    if (!moved) earlierSec.current = saved.elapsedSec;
    return earlierSec.current + Math.round((Date.now() - openedAt.current) / 1000);
  }

  function goTo(target: number) {
    const place = { step: target, reached: Math.max(reached, target) };
    saveLessonDraft(lesson.slug, { ...place, elapsedSec: elapsedSec() });
    setMoved(place);
  }

  function restart() {
    saveLessonDraft(lesson.slug, null);
    earlierSec.current = 0;
    openedAt.current = Date.now();
    setMoved({ step: 0, reached: 0 });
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
    setDone(true);
    window.scrollTo({ top: 0 });
  }

  const answered = stepIdx < reached;

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pb-24 pt-6 sm:px-6">
      <header className="flex flex-col gap-3">
        <Link href="/lessons" className={backLink}>
          <Icon name="back" size={15} />
          레슨 라이브러리
        </Link>
        <SheetBand left={`문항 ${String(lesson.order).padStart(2, "0")}`} right={`예상 ${lesson.estMinutes}분`} />
        <h1 className="font-serif text-[1.9rem] font-extrabold leading-tight tracking-[-0.02em] text-marker sm:text-[2.4rem]">
          {lesson.title}
        </h1>
        <p className="text-[0.95rem] text-text-2">{lesson.subtitle}</p>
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
            {done ? total : stepIdx + 1} / {total}
          </span>
        </div>
      </header>

      {done ? (
        <CompletionScreen lesson={lesson} nextLesson={nextLesson} />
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

function CompletionScreen({ lesson, nextLesson }: { lesson: Lesson; nextLesson: NextLesson }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => titleRef.current?.focus({ preventScroll: true }), []);

  return (
    <section
      className="flex flex-col gap-6 border-[1.5px] border-marker bg-paper p-6 sm:p-8"
      aria-labelledby="done-title"
    >
      <div className="flex items-center gap-4">
        <Stamp>완료</Stamp>
        <div>
          <h2 id="done-title" ref={titleRef} tabIndex={-1} className="font-serif text-2xl font-extrabold text-marker outline-none">
            레슨을 마쳤습니다
          </h2>
          <p className="mt-1 text-[0.95rem] text-text-2">완료 기록을 이 브라우저에 남겼습니다.</p>
        </div>
      </div>
      <div className="flex gap-1.5" aria-hidden>
        {lesson.steps.map((s) => (
          <Oval key={s.title} size={20} filled />
        ))}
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
        <Link href="/lessons" className={btnSecondary}>
          다른 레슨 보기
        </Link>
        <ShareButton text={`codex-tutorial에서 '${lesson.title}' 레슨을 끝냈어요!`} className={btnSecondary} />
      </div>
    </section>
  );
}
