"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { HOME_QUESTION } from "@/lib/challenges";
import type { Lesson } from "@/lib/lessons";
import { nextLessonSlug } from "@/lib/streak";
import { useProgress } from "@/lib/useProgress";
import AnswerForm from "./AnswerForm";
import { Oval, TimingTrack } from "./omr";

type LessonSummary = Pick<Lesson, "slug" | "order" | "title" | "estMinutes">;

/** Home hero: one question to try right away, then the visitor's own answer card. Lessons are 문항, filled ovals are finished lessons. */
export default function AnswerCard({ lessons }: { lessons: LessonSummary[] }) {
  const { ready, done } = useProgress();
  const next = ready ? nextLessonSlug(lessons, done) : lessons[0]?.slug;
  const router = useRouter();
  const doneCount = lessons.filter((l) => done.has(l.slug)).length;

  return (
    <div className="relative border-[1.5px] border-ink bg-paper shadow-[0_18px_40px_-24px_rgba(163,22,63,0.45)]">
      <div className="grid grid-cols-[auto_1fr]">
        <TimingTrack
          vertical
          total={lessons.length + 4}
          done={lessons.length + 4}
          className="justify-between border-r-[1.5px] border-ink px-1.5 py-3"
        />
        <div>
          <div className="flex items-baseline justify-between gap-3 border-b-[1.5px] border-ink bg-ink-tint px-4 py-2.5">
            <span className="font-serif text-[1.05rem] font-extrabold text-ink-strong">답안지 · Codex CLI</span>
            <span className="hidden font-mono text-[0.85rem] text-ink-strong sm:inline">한 문제 풀어 보기</span>
          </div>

          <section aria-labelledby="try-q" className="border-b-[1.5px] border-ink px-4 pb-4 pt-3.5">
            <h2 id="try-q" className="mb-3 font-serif text-[1.2rem] font-extrabold leading-snug text-marker">
              {HOME_QUESTION.prompt}
            </h2>
            <AnswerForm
              question={HOME_QUESTION}
              success={HOME_QUESTION.successNote}
              next={{ label: "첫 레슨으로 이어 가기", onClick: () => router.push(`/lessons/${next ?? lessons[0].slug}`) }}
            />
          </section>

          <div className="flex items-center justify-between border-b border-ink-line bg-ink-tint px-4 py-1.5 text-[0.85rem] font-bold text-ink-strong">
            <h2>레슨 {lessons.length}문항</h2>
            <span className="font-mono font-normal">{ready ? `${doneCount} / ${lessons.length} 완료` : " "}</span>
          </div>

          <ol aria-label="레슨 진행 현황">
            {lessons.map((l) => {
              const isDone = done.has(l.slug);
              const isNext = l.slug === next;
              return (
                <li key={l.slug} className="border-b border-ink-line last:border-b-0">
                  <Link
                    href={`/lessons/${l.slug}`}
                    className={`group grid grid-cols-[2.25rem_1fr_auto] items-center gap-3 px-3 py-2.5 transition-colors hover:bg-ink-tint ${
                      isNext ? "bg-paper-2" : ""
                    }`}
                  >
                    <span className="font-mono text-sm font-bold text-ink-strong">{String(l.order).padStart(2, "0")}</span>
                    <span className="min-w-0">
                      <span className="block text-[0.95rem] leading-snug font-bold text-marker group-hover:text-ink-strong">
                        {l.title}
                      </span>
                      <span className="block text-[0.85rem] text-text-2">
                        {isDone ? "완료" : isNext ? "다음 문항" : `${l.estMinutes}분`}
                      </span>
                    </span>
                    <Oval size={16} filled={isDone} />
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}
