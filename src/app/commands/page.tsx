import { Suspense } from "react";
import CommandReference, { CommandReferenceFromUrl } from "./CommandReference";
import { PageHeader } from "@/components/omr";
import { CHECKED, COMMANDS, DOCS_URL } from "@/lib/commands";

export const metadata = {
  title: "명령어 사전",
  description: "자주 쓰는 Codex CLI 명령을 한국어로 찾아보고, 바로 연습하고, 예시를 복사합니다.",
};

export default function CommandsPage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 pb-20 pt-6 sm:px-6">
      <PageHeader
        band={{ left: "5교시 · 찾아보기", right: `${COMMANDS.length}개 수록` }}
        title="명령어 사전"
      >
        <p className="max-w-[40rem] text-[0.95rem] leading-7 text-text-2">
          하고 싶은 일을 한국어로 검색해 보세요. Codex CLI {CHECKED.version} 버전과{" "}
          <a href={DOCS_URL} target="_blank" rel="noreferrer" className="text-ink-strong underline">
            공식 문서
          </a>
          를 {CHECKED.date}에 확인했고, 자주 쓰는 명령만 골라 실었습니다.
        </p>
      </PageHeader>
      <Suspense fallback={<CommandReference />}>
        <CommandReferenceFromUrl />
      </Suspense>
    </div>
  );
}
