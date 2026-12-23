"use client";

import { useState, type ReactNode, type Ref } from "react";
import type { LessonStep } from "@/lib/lessons";
import AnswerForm from "./AnswerForm";
import { Icon, Oval, RichText, Verdict, btnPrimary } from "./omr";

const KIND_LABEL: Record<LessonStep["kind"], string> = {
  intro: "안내",
  prompt: "주관식",
  choice: "객관식",
  terminal: "보기",
  summary: "정리",
};

type Props = {
  step: LessonStep;
  nextLabel: string;
  onNext: () => void;
  /** Focus the answer field, when moving on from a previous step. */
  autoFocus: boolean;
  headingRef: Ref<HTMLHeadingElement>;
};

/** One step of a lesson. Give it a `key` per step so answers do not leak into the next one. */
export default function LessonStepView({ step, nextLabel, onNext, autoFocus, headingRef }: Props) {
  const next = { label: nextLabel, onClick: onNext };
  return (
    <>
      <p className="font-mono text-[0.85rem] font-bold text-ink-strong">{KIND_LABEL[step.kind]}</p>
      <h2
        id="step-title"
        ref={headingRef}
        tabIndex={-1}
        className="font-serif text-[1.45rem] font-extrabold leading-snug text-marker outline-none sm:text-[1.7rem]"
      >
        {step.title}
      </h2>

      {step.kind === "intro" && (
        <>
          <Prose text={step.body} />
          <NextButton {...next} />
        </>
      )}

      {step.kind === "prompt" && (
        <>
          <Prose text={step.narration} />
          <AnswerForm
            question={step}
            success={step.success}
            placeholder={step.placeholder}
            autoFocus={autoFocus}
            next={next}
          />
        </>
      )}

      {step.kind === "choice" && (
        <>
          <Prose text={step.narration} />
          <Choice options={step.options}>
            <NextButton {...next} />
          </Choice>
        </>
      )}

      {step.kind === "terminal" && (
        <>
          <Prose text={step.narration} />
          <figure className="border-[1.5px] border-ink">
            <figcaption className="border-b border-ink-line bg-ink-tint px-3 py-1 text-[0.85rem] font-bold text-ink-strong">
              &lt;보기&gt; 이해를 돕는 예시입니다. 실제 화면과 다를 수 있습니다.
            </figcaption>
            <pre className="whitespace-pre-wrap bg-paper-2 p-4 font-mono text-[0.85rem] leading-relaxed text-marker">
              <span className="text-ink">{step.command.startsWith("/") ? "> " : "$ "}</span>
              <span className="font-bold">{step.command}</span>
              {"\n\n"}
              {step.output.join("\n")}
            </pre>
          </figure>
          <NextButton {...next} />
        </>
      )}

      {step.kind === "summary" && (
        <>
          <ul className="flex flex-col divide-y divide-ink-line border-y border-ink-line">
            {step.bullets.map((b) => (
              <li key={b} className="flex gap-3 py-3 text-[0.98rem] leading-7 text-text">
                <Icon name="check" size={18} className="mt-1 text-ink" />
                <span className="min-w-0">
                  <RichText text={b} />
                </span>
              </li>
            ))}
          </ul>
          <NextButton {...next} />
        </>
      )}
    </>
  );
}

function Prose({ text }: { text: string }) {
  return (
    <p className="max-w-[40rem] text-[1rem] leading-8 text-text">
      <RichText text={text} />
    </p>
  );
}

function NextButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`${btnPrimary} self-end`}>
      {label}
      <Icon name="arrow" />
    </button>
  );
}

type Option = { label: string; correct: boolean; explain: string };

function Choice({ options, children }: { options: Option[]; children: ReactNode }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [wrongPicks, setWrongPicks] = useState<number[]>([]);
  const picked = selected === null ? null : options[selected];
  const solved = picked?.correct === true;

  function pick(idx: number) {
    if (solved) return;
    setSelected(idx);
    if (!options[idx].correct) setWrongPicks((w) => (w.includes(idx) ? w : [...w, idx]));
  }

  return (
    <>
      <ul className="flex flex-col border-[1.5px] border-ink">
        {options.map((opt, idx) => {
          const isCorrect = selected === idx && opt.correct;
          const isWrong = wrongPicks.includes(idx);
          return (
            <li key={opt.label} className="border-b border-ink-line last:border-b-0">
              <button
                type="button"
                onClick={() => pick(idx)}
                aria-disabled={solved}
                aria-pressed={selected === idx}
                className={`flex w-full items-center gap-4 px-4 py-3.5 text-left text-[0.95rem] leading-6 transition-colors aria-disabled:cursor-default ${
                  isCorrect
                    ? "bg-paper font-bold text-marker"
                    : isWrong
                      ? "bg-ink-tint/60 text-text-2"
                      : solved
                        ? "text-text-2"
                        : "text-text hover:bg-ink-tint"
                }`}
              >
                <Oval size={24} filled={isCorrect} wrong={isWrong}>
                  {idx + 1}
                </Oval>
                <span className="min-w-0 flex-1">{opt.label}</span>
                {isCorrect && <span className="sr-only">(정답)</span>}
                {isWrong && <span className="sr-only">(오답)</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <div role="status" className="empty:hidden">
        {picked && <Verdict ok={picked.correct}>{picked.explain}</Verdict>}
      </div>
      {solved && children}
    </>
  );
}
