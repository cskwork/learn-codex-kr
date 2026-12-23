"use client";

import { SITE_URL } from "@/lib/paths";
import { useCopy } from "@/lib/useCopy";
import { Icon, btnSecondary } from "./omr";

type Props = {
  text: string;
  url?: string;
  className?: string;
};

export default function ShareButton({ text, url, className }: Props) {
  const { state, copy } = useCopy();

  async function onClick() {
    const shareUrl = url ?? (typeof window !== "undefined" ? window.location.href : `${SITE_URL}/`);
    if (typeof navigator !== "undefined" && "share" in navigator) {
      try {
        await navigator.share({ text, url: shareUrl, title: "codex-tutorial" });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        // unsupported payload: fall through to clipboard
      }
    }
    await copy(`${text}\n${shareUrl}`);
  }

  return (
    <button type="button" onClick={onClick} className={className ?? btnSecondary} aria-live="polite">
      <Icon name={state === "copied" ? "check" : "share"} size={16} />
      {state === "copied" ? "복사했습니다" : state === "failed" ? "복사하지 못했습니다. 주소를 직접 복사하세요" : "공유하기"}
    </button>
  );
}
