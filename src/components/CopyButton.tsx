"use client";

import { useCopy } from "@/lib/useCopy";
import { Icon, btnSecondary } from "./omr";

type Props = { text: string; label?: string; describe?: string; className?: string; disabled?: boolean };

export default function CopyButton({ text, label = "복사", describe, className, disabled }: Props) {
  const { state, copy } = useCopy();
  return (
    <button
      type="button"
      onClick={() => copy(text)}
      disabled={disabled}
      className={className ?? btnSecondary}
      aria-label={describe && state === "idle" ? `${describe} ${label}` : undefined}
    >
      <Icon name={state === "copied" ? "check" : "copy"} size={16} />
      <span aria-live="polite">
        {state === "copied" ? "복사했습니다" : state === "failed" ? "직접 선택해 복사하세요" : label}
      </span>
    </button>
  );
}
