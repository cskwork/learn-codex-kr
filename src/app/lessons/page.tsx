import { allLessons } from "@/lib/lessons";
import { PageHeader } from "@/components/omr";
import LessonsLibrary from "./LessonsLibrary";

export const metadata = {
  title: "레슨 라이브러리",
  description:
    "Codex CLI의 작업 지시, 계획, 검증 방법을 짧은 한국어 레슨으로 익힙니다.",
};

export default function LessonsIndexPage() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pb-20 pt-6 sm:px-6">
      <PageHeader band={{ left: "1교시 · 기본기", right: `${allLessons.length}문항` }} title="레슨 라이브러리">
        <p className="text-[0.95rem] text-text-2">
          위에서부터 차례로 푸는 것을 권합니다. 중간에 나가도 멈춘 단계부터 이어집니다.
        </p>
      </PageHeader>
      <LessonsLibrary lessons={allLessons} />
    </div>
  );
}
