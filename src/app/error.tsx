"use client";

import { useEffect } from "react";
import CopyButton from "@/components/CopyButton";
import { btnPrimary } from "@/components/omr";

type Props = { error: Error & { digest?: string }; unstable_retry: () => void };

export default function ErrorPage({ error, unstable_retry }: Props) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 pb-20 pt-12 sm:px-6">
      <h1 className="font-serif text-[2.2rem] font-extrabold text-marker">화면을 표시하지 못했습니다</h1>
      <p className="text-[0.95rem] leading-7 text-text-2">
        저장된 학습 기록은 지워지지 않았습니다. 다시 시도해도 같은 화면이 나오면 오류 내용을 복사해 GitHub
        이슈로 알려 주세요.
      </p>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={unstable_retry} className={btnPrimary}>
          다시 시도
        </button>
        <CopyButton text={`${error.name}: ${error.message}\n${window.location.href}`} label="오류 내용 복사" />
      </div>
    </div>
  );
}
