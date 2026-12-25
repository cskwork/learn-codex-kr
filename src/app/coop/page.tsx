import { Suspense } from "react";
import { COOP } from "@/lib/modes";
import CoopRoom from "./CoopRoom";

export const metadata = {
  title: COOP.title,
  description: COOP.desc,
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
