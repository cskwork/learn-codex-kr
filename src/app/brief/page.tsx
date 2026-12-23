import BriefBuilder from "./BriefBuilder";
import { PageHeader } from "@/components/omr";

export const metadata = {
  title: "작업 지시서",
  description: "목표, 참고할 내용, 조건, 완료 조건을 적으면 Codex CLI에 붙여 넣을 지시문을 만들어 줍니다.",
};

export default function BriefPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pb-20 pt-6 sm:px-6">
      <PageHeader band={{ left: "5교시 · 바로 쓰기", right: "네 칸" }} title="작업 지시서">
        <p className="max-w-[42rem] text-[0.95rem] leading-7 text-text-2">
          지금 하려는 작업을 네 칸에 나누어 적으면 Codex CLI에 붙여 넣을 지시문이 완성됩니다. 적은 내용은 이
          브라우저에만 저장되고 다른 곳으로 전송되지 않습니다.
        </p>
      </PageHeader>
      <BriefBuilder />
    </div>
  );
}
