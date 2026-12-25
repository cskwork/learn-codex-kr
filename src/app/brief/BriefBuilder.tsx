"use client";

import { useState } from "react";
import CopyButton from "@/components/CopyButton";
import { Oval, RichText, btnPrimary, btnSecondary } from "@/components/omr";
import {
  EMPTY_BRIEF,
  EXAMPLE_BRIEF,
  buildPrompt,
  checkBrief,
  isEmptyBrief,
  parseBrief,
  type Brief,
  type BriefMode,
} from "@/lib/brief";
import { parseStored, useStoredRaw, writeJson } from "@/lib/local-store";
import { KEYS } from "@/lib/storage";

const FIELDS: { key: keyof Brief; title: string; ask: string; placeholder: string; rows: number }[] = [
  {
    key: "goal",
    title: "목표",
    ask: "무엇을 만들거나 고치려고 하나요?",
    placeholder: "예: 로그인 폼에서 이메일을 비우고 제출하면 화면이 멈추는 버그를 고친다",
    rows: 2,
  },
  {
    key: "context",
    title: "참고할 내용",
    ask: "어떤 파일이나 오류를 먼저 봐야 하나요?",
    placeholder: "예: src/components/LoginForm.tsx",
    rows: 3,
  },
  {
    key: "constraints",
    title: "지켜야 할 조건",
    ask: "바꾸면 안 되는 것은 무엇인가요? 한 줄에 하나씩 적으세요.",
    placeholder: "예: 새 라이브러리를 추가하지 않는다",
    rows: 3,
  },
  {
    key: "done",
    title: "완료 조건",
    ask: "끝났는지 어떻게 확인하나요? 한 줄에 하나씩 적으세요.",
    placeholder: "예: npm test가 통과한다",
    rows: 3,
  },
];

const MODES: { id: BriefMode; label: string; help: string }[] = [
  { id: "plan", label: "계획부터", help: "`/plan`으로 시작합니다. 코드를 고치기 전에 계획을 먼저 받습니다." },
  { id: "message", label: "바로 요청", help: "명령 없이 문장으로 보냅니다. 작고 분명한 작업에 알맞습니다." },
  { id: "goal", label: "긴 작업", help: "`/goal`로 시작합니다. 작업이 이어지는 동안 목표가 유지됩니다." },
];

export default function BriefBuilder() {
  const raw = useStoredRaw(KEYS.brief);
  const brief = parseStored(raw, parseBrief);
  const [mode, setMode] = useState<BriefMode>("plan");
  const [unsaved, setUnsaved] = useState(false);
  /** What was replaced by "예시" or "비우기", until the learner edits again. */
  const [undo, setUndo] = useState<Brief | null>(null);

  const loading = raw === undefined;
  const empty = isEmptyBrief(brief);
  const prompt = buildPrompt(brief, mode);
  const checks = checkBrief(brief, mode);
  const passed = checks.filter((c) => c.ok).length;

  function save(next: Brief) {
    setUnsaved(!writeJson(KEYS.brief, next));
  }

  function edit(key: keyof Brief, text: string) {
    setUndo(null);
    save({ ...brief, [key]: text });
  }

  function replaceWith(next: Brief) {
    setUndo(empty ? null : brief);
    save(next);
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:gap-10">
      <form onSubmit={(e) => e.preventDefault()} aria-label="작업 지시서 작성" className="flex min-w-0 flex-col gap-5">
        <div className="border-[1.5px] border-ink bg-paper">
          {FIELDS.map((f, i) => (
            <div key={f.key} className="border-b-[1.5px] border-ink last:border-b-0">
              <label
                htmlFor={`brief-${f.key}`}
                className="flex items-center gap-3 border-b border-ink-line bg-ink-tint px-4 py-2 font-bold text-ink-strong"
              >
                <Oval size={18} filled={checks[i].ok} />
                {f.title}
                <span className="sr-only">{checks[i].ok ? "(점검 통과)" : "(보완 필요)"}</span>
              </label>
              <p id={`brief-${f.key}-ask`} className="px-4 pt-3 text-[0.9rem] leading-6 text-text-2">
                {f.ask}
              </p>
              <textarea
                id={`brief-${f.key}`}
                aria-describedby={`brief-${f.key}-ask`}
                value={brief[f.key]}
                onChange={(e) => edit(f.key, e.target.value)}
                disabled={loading}
                rows={f.rows}
                spellCheck={false}
                placeholder={f.placeholder}
                className="framed block w-full resize-y bg-transparent px-4 pb-4 pt-1 leading-7 text-marker [field-sizing:content] max-h-80 min-h-24 sm:min-h-0 focus:bg-paper-2 focus:outline-none"
              />
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => replaceWith(EXAMPLE_BRIEF)} disabled={loading} className={btnSecondary}>
            예시로 채우기
          </button>
          <button type="button" onClick={() => replaceWith(EMPTY_BRIEF)} disabled={loading || empty} className={btnSecondary}>
            모두 비우기
          </button>
          {undo && (
            <button
              type="button"
              onClick={() => {
                save(undo);
                setUndo(null);
              }}
              className="min-h-11 px-2 text-sm font-bold text-pen underline underline-offset-4"
            >
              이전 내용 되돌리기
            </button>
          )}
        </div>
        <p role="status" className="text-[0.85rem] text-pen empty:hidden">
          {unsaved ? "브라우저 저장 공간을 쓸 수 없어, 이 탭을 닫으면 내용이 사라집니다." : ""}
        </p>
      </form>

      <section aria-labelledby="brief-out" className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-20 lg:self-start">
        <fieldset>
          <legend className="sr-only">Codex에게 보내는 방법</legend>
          <div className="grid grid-cols-3 border-[1.5px] border-ink">
            {MODES.map((m) => (
              <label
                key={m.id}
                className="flex min-h-11 cursor-pointer items-center justify-center border-r-[1.5px] border-ink-line text-[0.9rem] font-bold text-ink-strong last:border-r-0 hover:bg-ink-tint has-checked:bg-marker has-checked:text-paper has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-pen"
              >
                <input
                  type="radio"
                  name="brief-mode"
                  checked={mode === m.id}
                  onChange={() => setMode(m.id)}
                  className="sr-only"
                />
                {m.label}
              </label>
            ))}
          </div>
          <p className="mt-2 text-[0.85rem] leading-6 text-text-2">
            <RichText text={MODES.find((m) => m.id === mode)!.help} />
          </p>
        </fieldset>

        <div className="border-[1.5px] border-marker bg-paper shadow-[0_18px_40px_-24px_rgba(163,22,63,0.45)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-[1.5px] border-marker px-4 py-2">
            <h2 id="brief-out" className="font-serif text-[1.15rem] font-extrabold text-marker">
              완성된 지시문
            </h2>
            <CopyButton
              text={prompt}
              label="지시문 복사"
              disabled={!prompt}
              className={btnPrimary}
            />
          </div>
          {prompt ? (
            <pre
              tabIndex={0}
              aria-label="완성된 지시문"
              className="max-h-[26rem] overflow-auto whitespace-pre-wrap p-4 font-mono text-[0.92rem] leading-7 text-marker"
            >
              {prompt}
            </pre>
          ) : (
            <p className="px-4 py-10 text-center text-[0.95rem] leading-7 text-text-2">
              목표를 적으면 여기에 지시문이 나타납니다.
              <br />
              무엇을 적을지 막막하면 예시로 먼저 채워 보세요.
            </p>
          )}
        </div>

        <div className="border-[1.5px] border-ink">
          <div className="flex items-center justify-between border-b-[1.5px] border-ink bg-ink-tint px-4 py-2 text-[0.85rem] font-bold text-ink-strong">
            <h2>보내기 전 점검</h2>
            <span role="status" className="font-mono font-normal">
              {passed} / {checks.length} 통과
            </span>
          </div>
          <ul className="divide-y divide-ink-line">
            {checks.map((c) => (
              <li key={c.id} className="flex gap-3 px-4 py-3">
                <Oval size={18} filled={c.ok} />
                <span className="min-w-0 text-[0.92rem] leading-6">
                  <span className={c.ok ? "text-text" : "font-bold text-marker"}>{c.title}</span>
                  {!c.ok && <span className="block text-text-2">{c.advice}</span>}
                </span>
              </li>
            ))}
          </ul>
          <p className="border-t border-ink-line px-4 py-2 text-[0.85rem] leading-6 text-text-2">
            정해진 규칙으로 빠진 항목만 찾습니다. 내용이 맞는지는 직접 읽고 확인하세요.
          </p>
        </div>
      </section>
    </div>
  );
}
