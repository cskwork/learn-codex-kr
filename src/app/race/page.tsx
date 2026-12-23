import { Suspense } from "react";
import RaceMode from "./RaceMode";

export const metadata = {
  title: "레이스 모드",
  description: "상황에 맞는 Codex 명령을 얼마나 빨리 떠올리는지 시간을 잽니다.",
};

export default function RacePage() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-20 pt-8 sm:px-6">
      <Suspense fallback={<p className="text-sm text-text-2">불러오는 중입니다.</p>}>
        <RaceMode />
      </Suspense>
    </div>
  );
}
