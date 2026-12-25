import { Suspense } from "react";
import { RACE } from "@/lib/modes";
import RaceMode from "./RaceMode";

export const metadata = {
  title: RACE.title,
  description: RACE.desc,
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
