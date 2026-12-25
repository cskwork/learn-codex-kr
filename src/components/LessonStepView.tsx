"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import type { LessonStep } from "@/lib/lessons";
import AnswerForm from "./AnswerForm";
import { DOUBLE_TAP_MS, Icon, Oval, RichText, VerdictBadge, btnPrimary } from "./omr";

/** Printed next to the step number. */
export const KIND_LABEL: Record<LessonStep["kind"], string> = {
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
      <h2
        id="step-title"
        ref={headingRef}
        tabIndex={-1}
        onKeyDown={(e) => {
          // Enter solved the last step; let it also pass the steps that only need reading.
          if (e.key === "Enter" && !e.repeat && step.kind !== "choice" && step.kind !== "prompt") onNext();
        }}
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
          <Choice options={step.options} next={next} />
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

function NextButton({ label, onClick, ref }: { label: string; onClick: () => void; ref?: Ref<HTMLButtonElement> }) {
  const shownAt = useRef(0);
  useEffect(() => {
    shownAt.current = Date.now();
  }, []);
  return (
    <button
      ref={ref}
      type="button"
      onClick={(e) => {
        // `detail` is 0 for a click made with the keyboard.
        if (e.detail > 0 && Date.now() - shownAt.current < DOUBLE_TAP_MS) return;
        onClick();
      }}
      // A held Enter must not run through several steps.
      onKeyDown={(e) => {
        if (e.key === "Enter" && e.repeat) e.preventDefault();
      }}
      className={`${btnPrimary} self-end`}>
      {label}
      <Icon name="arrow" />
    </button>
  );
}

type Option = { label: string; correct: boolean; explain: string };

/** Numbered options. The verdict and the next button open under the picked option, so the result is where the eyes are. */
function Choice({ options, next }: { options: Option[]; next: { label: string; onClick: () => void } }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [wrongPicks, setWrongPicks] = useState<number[]>([]);
  const resultRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const solved = selected !== null && options[selected].correct;

  function pick(idx: number) {
    if (solved) return;
    setSelected(idx);
    if (!options[idx].correct) setWrongPicks((w) => (w.includes(idx) ? w : [...w, idx]));
  }

  // The printed numbers work as keys.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      const idx = Number(e.key) - 1;
      if (Number.isInteger(idx) && options[idx]) pick(idx);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (selected === null) return;
    nextRef.current?.focus({ preventScroll: true });
    resultRef.current?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  return (
    <ul className="flex flex-col border-[1.5px] border-ink">
      {options.map((opt, idx) => {
        const isSelected = selected === idx;
        const isCorrect = isSelected && opt.correct;
        const isWrong = wrongPicks.includes(idx);
        return (
          <li
            key={opt.label}
            className={`border-b border-ink-line last:border-b-0 ${isSelected && isWrong ? "bg-pen-tint" : isWrong ? "bg-ink-tint/60" : ""}`}
          >
            <button
              type="button"
              onClick={() => pick(idx)}
              disabled={solved}
              aria-pressed={isSelected}
              className={`flex w-full items-center gap-4 px-4 py-3.5 text-left text-[0.95rem] leading-6 transition-colors ${
                isCorrect ? "font-bold text-marker" : solved || isWrong ? "text-text-2" : "text-text hover:bg-ink-tint"
              }`}
            >
              <Oval size={24} filled={isCorrect} wrong={isWrong}>
                {idx + 1}
              </Oval>
              <span className="min-w-0 flex-1">{opt.label}</span>
              {isWrong && !isSelected && <span className="flex-none text-[0.85rem] font-bold text-ink-strong">오답</span>}
            </button>
            {/* The live region stays mounted so the first verdict is announced too. */}
            <div role="status">
              {isSelected && (
                <div ref={resultRef} className="flex flex-col gap-3 px-4 pb-4">
                  <p className={`flex items-start gap-3 text-[0.95rem] leading-7 ${opt.correct ? "text-text" : "text-pen"}`}>
                    <VerdictBadge ok={opt.correct}>{opt.correct ? "정답" : "오답"}</VerdictBadge>
                    <span className="min-w-0">{opt.explain}</span>
                  </p>
                  {opt.correct && <NextButton ref={nextRef} {...next} />}
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
