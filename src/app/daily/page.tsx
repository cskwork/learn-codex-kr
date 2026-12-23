import DailyChallenge from "./DailyChallenge";

export const metadata = {
  title: "오늘의 챌린지",
  description: "매일 한 문제씩 Codex CLI 명령을 연습합니다.",
};

export default function DailyPage() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-20 pt-8 sm:px-6">
      <DailyChallenge />
    </div>
  );
}
