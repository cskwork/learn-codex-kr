import { Suspense } from "react";
import CoopRoom from "./CoopRoom";

export const metadata = {
  title: "코업 모드",
  description: "기능 하나를 추가하는 상황을 규칙 만들기부터 리뷰까지 단계별로 풉니다.",
};

export default function CoopPage() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-20 pt-8 sm:px-6">
      <Suspense fallback={<p className="text-sm text-text-2">불러오는 중입니다.</p>}>
        <CoopRoom />
      </Suspense>
    </div>
  );
}
