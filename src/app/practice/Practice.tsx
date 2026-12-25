"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import AnswerForm from "@/components/AnswerForm";
import { Icon, Oval, PageHeader, RichText, backLink, btnPrimary, quietButton } from "@/components/omr";
import { COMMAND_GROUPS } from "@/lib/commands";
import { DRILLS, drillAfter, findDrill, lessonForCommand, type Drill } from "@/lib/drills";
import { parseStored, useStoredRaw } from "@/lib/local-store";
import { COOP, RACE } from "@/lib/modes";
import { parseDrills } from "@/lib/records";
import { KEYS, markDrillSolved } from "@/lib/storage";

const drillUrl = (slug: string) => `/practice?c=${slug}`;

export default function Practice() {
  const drill = findDrill(useSearchParams()?.get("c"));
  return drill ? <DrillQuestion key={drill.slug} drill={drill} /> : <PracticeMenu />;
}

export function PracticeMenu() {
  const saved = parseStored(useStoredRaw(KEYS.drills), parseDrills);
  const solvedCount = DRILLS.filter((d) => saved.includes(d.slug)).length;
  return (
    <div className="flex flex-col gap-8">
      <PageHeader band={{ left: "3교시 · 연습", right: `명령 ${DRILLS.length}개` }} title="명령 연습">
        <p className="max-w-[40rem] text-[0.95rem] leading-7 text-text-2">
          연습할 명령을 고르면 그 명령이 필요한 상황이 한 문제 나옵니다. 답은 직접 입력합니다.
        </p>
        <Link href={drillUrl(DRILLS[0].slug)} className={`${btnPrimary} mt-1 self-start`}>
          첫 문제부터 차례로 풀기
          <Icon name="arrow" />
        </Link>
      </PageHeader>

      <section aria-labelledby="pick-title" className="flex flex-col gap-3">
        <h2 id="pick-title" className="font-serif text-[1.5rem] font-extrabold text-marker">
          명령 골라 풀기
        </h2>
        {solvedCount > 0 && (
          <p className="text-[0.95rem] text-text-2">
            {DRILLS.length}개 중 {solvedCount}개 맞힘. 맞힌 명령은 칸이 칠해져 있습니다.
          </p>
        )}
        <div className="border-[1.5px] border-ink">
          {COMMAND_GROUPS.map((group) => (
            <div key={group.id} className="grid gap-x-5 gap-y-3 border-b border-ink-line p-4 last:border-b-0 sm:grid-cols-[8rem_1fr]">
              <h3 className="text-[0.95rem] font-bold text-ink-strong sm:pt-2.5">{group.title}</h3>
              <ul className="flex flex-wrap gap-2">
                {DRILLS.filter((d) => d.command.group === group.id).map((d) => (
                  <li key={d.slug}>
                    <Link
                      href={drillUrl(d.slug)}
                      className="inline-flex min-h-11 items-center gap-2 border border-ink-line px-3 font-mono text-[1rem] font-bold text-marker transition-colors hover:border-ink hover:bg-ink-tint"
                    >
                      <Oval size={12} filled={saved.includes(d.slug)} label={saved.includes(d.slug) ? "맞힘" : undefined} />
                      {d.command.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="mixed-title" className="flex flex-col gap-3">
        <h2 id="mixed-title" className="font-serif text-[1.5rem] font-extrabold text-marker">
          여러 명령 섞어 풀기
        </h2>
        <ul className="border-[1.5px] border-ink">
          {[
            { href: "/coop", ...COOP },
            { href: "/race", ...RACE },
          ].map((m) => (
            <li key={m.href} className="border-b border-ink-line last:border-b-0">
              <Link href={m.href} className="group flex items-center justify-between gap-4 px-4 py-4 transition-colors hover:bg-ink-tint">
                <span className="min-w-0">
                  <span className="block font-serif text-lg font-extrabold text-marker">{m.title}</span>
                  <span className="mt-0.5 block text-[0.95rem] leading-6 text-text-2">{m.desc}</span>
                </span>
                <span className="inline-flex flex-none items-center gap-1.5 text-sm font-bold text-marker group-hover:text-ink-strong">
                  {m.cta}
                  <Icon name="arrow" size={16} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function DrillQuestion({ drill }: { drill: Drill }) {
  const router = useRouter();
  const [solved, setSolved] = useState(false);
  const number = DRILLS.indexOf(drill) + 1;
  const lesson = lessonForCommand(drill.command.name);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <Link href="/practice" className={backLink}>
          <Icon name="back" size={15} />
          다른 명령 고르기
        </Link>
        <span className="text-[0.85rem] text-text-2">
          {DRILLS.length}개 중 {number}번째
        </span>
      </div>
      <section className="flex flex-col gap-5 border-[1.5px] border-ink bg-paper p-5 sm:p-7" aria-labelledby="drill-q">
        <h1 id="drill-q" className="font-serif text-[1.45rem] font-extrabold leading-snug text-marker sm:text-[1.7rem]">
          <RichText text={drill.prompt} />
        </h1>
        <AnswerForm
          question={drill}
          success={drill.successNote}
          autoFocus
          onSolved={() => {
            setSolved(true);
            markDrillSolved(drill.slug);
          }}
          next={{ label: "다음 명령 연습하기", onClick: () => router.push(drillUrl(drillAfter(drill.slug).slug)) }}
        />
      </section>
      {solved && (
        <div className="flex flex-wrap items-center justify-between gap-x-6">
          <Link href={`/commands?q=${encodeURIComponent(drill.command.name)}`} className={quietButton}>
            <Icon name="back" size={15} />
            사전에서 {drill.command.name} 다시 보기
          </Link>
          {lesson && (
            <Link href={`/lessons/${lesson.slug}`} className={quietButton}>
              레슨에서 더 배우기: {lesson.title}
              <Icon name="arrow" size={15} />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
