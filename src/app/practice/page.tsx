import { Suspense } from "react";
import Practice, { PracticeMenu } from "./Practice";

export const metadata = {
  title: "명령 연습",
  description: "연습하고 싶은 Codex CLI 명령을 골라 한 문제씩 직접 입력해 봅니다.",
};

export default function PracticePage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-20 pt-6 sm:px-6">
      <Suspense fallback={<PracticeMenu />}>
        <Practice />
      </Suspense>
    </div>
  );
}
