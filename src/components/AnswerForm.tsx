"use client";

import { useEffect, useRef, useState } from "react";
import { gradeAnswer, type Question } from "@/lib/grade";
import { AnswerField, DOUBLE_TAP_MS, Icon, RichText, Verdict, btnPrimary } from "./omr";

type Props = {
  question: Question;
  /** Shown with the "정답" verdict. */
  success: string;
  placeholder?: string;
  autoFocus?: boolean;
  onSolved?: () => void;
  /** Button that replaces "실행" once solved. Enter in the field triggers it too. */
  next?: { label: string; onClick: () => void };
};

/**
 * One typed question: field, verdict and submit button. Every mode uses it, so
 * grading and feedback are the same everywhere. Give it a `key` per question.
 */
export default function AnswerForm({ question, success, placeholder = "명령 입력", autoFocus = false, onSolved, next }: Props) {
  const [value, setValue] = useState("");
  const [misses, setMisses] = useState(0);
  const [verdict, setVerdict] = useState<{ ok: boolean; message: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const solvedAt = useRef(0);
  const solved = verdict?.ok === true;

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  // The verdict pushes the button down; keep both on a small screen.
  useEffect(() => {
    if (verdict) buttonRef.current?.scrollIntoView({ block: "nearest" });
  }, [verdict]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (solved) {
      if (Date.now() - solvedAt.current >= DOUBLE_TAP_MS) next?.onClick();
      return;
    }
    const grade = gradeAnswer(question, value, misses);
    if (grade.ok) {
      solvedAt.current = Date.now();
      setVerdict({ ok: true, message: success });
      onSolved?.();
      return;
    }
    if (grade.counts) setMisses(misses + 1);
    setVerdict({ ok: false, message: grade.message });
    inputRef.current?.focus();
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <AnswerField
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label="명령 입력"
        enterKeyHint={solved ? "next" : "go"}
        readOnly={solved}
        prompt={question.answer.startsWith("codex") ? "$" : ">"}
      />
      {/* The live region stays mounted so the first verdict is announced too. */}
      <div role="status" className="empty:hidden">
        {verdict && (
          <Verdict ok={verdict.ok}>
            <RichText text={verdict.message} />
          </Verdict>
        )}
      </div>
      {(!solved || next) && (
        <button ref={buttonRef} type="submit" className={`${btnPrimary} self-end`}>
          {solved ? next?.label : "실행"}
          {solved && <Icon name="arrow" />}
        </button>
      )}
    </form>
  );
}
