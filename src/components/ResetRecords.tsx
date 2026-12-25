"use client";

import { useRef, useState } from "react";
import { parseStored, useStoredRaw } from "@/lib/local-store";
import { LIVE } from "@/lib/modes";
import { describeRecords, parseDaily, parseDrafts, parseDrills, parseProgress, parseScores, parseStreak } from "@/lib/records";
import { KEYS, resetRecords } from "@/lib/storage";
import { btnPrimary, btnSecondary, quietButton } from "./omr";

/** The question must be seen with both buttons, also on a phone. */
function focusInView(el: HTMLElement | null) {
  el?.focus({ preventScroll: true });
  el?.scrollIntoView({ block: "nearest" });
}

/** Start over: names what will be removed, asks once, then clears it. Hidden while nothing is saved. */
export default function ResetRecords() {
  const [state, setState] = useState<"idle" | "asking" | "cleared">("idle");
  const trigger = useRef<HTMLButtonElement>(null);
  const saved = describeRecords({
    progress: parseStored(useStoredRaw(KEYS.progress), parseProgress),
    drafts: parseStored(useStoredRaw(KEYS.drafts), parseDrafts),
    streak: parseStored(useStoredRaw(KEYS.streak), parseStreak),
    daily: parseStored(useStoredRaw(KEYS.daily), parseDaily),
    scores: parseStored(useStoredRaw(KEYS.scores), parseScores),
    drills: parseStored(useStoredRaw(KEYS.drills), parseDrills),
  });

  function cancel() {
    setState("idle");
    requestAnimationFrame(() => trigger.current?.focus());
  }

  if (saved.length === 0) {
    return state === "cleared" ? (
      <p ref={focusInView} tabIndex={-1} role="status" className="border-[1.5px] border-marker px-4 py-3 text-[0.95rem] text-marker outline-none">
        기록을 모두 지웠습니다. 처음부터 다시 시작할 수 있습니다.
      </p>
    ) : null;
  }

  if (state !== "asking") {
    return (
      <button ref={trigger} type="button" onClick={() => setState("asking")} className={`${quietButton} self-start`}>
        기록 처음으로 되돌리기
      </button>
    );
  }

  return (
    <section
      ref={focusInView}
      tabIndex={-1}
      aria-labelledby="reset-title"
      onKeyDown={(e) => {
        if (e.key === "Escape") cancel();
      }}
      className="flex flex-col gap-4 border-[1.5px] border-marker bg-paper p-5 outline-none"
    >
      <h2 id="reset-title" className="font-serif text-[1.3rem] font-extrabold text-marker">
        기록을 모두 지울까요?
      </h2>
      <ul className="flex flex-col divide-y divide-ink-line border-y border-ink-line text-[0.95rem] text-text">
        {saved.map((line) => (
          <li key={line} className="py-2">
            {line}
          </li>
        ))}
      </ul>
      <p className="text-[0.9rem] leading-6 text-text-2">
        지운 기록은 되살릴 수 없습니다. 적어 둔 작업 지시서는 그대로 남습니다.
        {LIVE && " 랭킹 서버에 올라간 기록은 지워지지 않습니다."}
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            resetRecords();
            setState("cleared");
          }}
          className={btnPrimary}
        >
          모두 지우기
        </button>
        <button type="button" onClick={cancel} className={btnSecondary}>
          그대로 두기
        </button>
      </div>
    </section>
  );
}
