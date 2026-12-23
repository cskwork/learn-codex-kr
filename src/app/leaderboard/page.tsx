import Leaderboard from "./Leaderboard";

export const metadata = {
  title: "주간 리더보드",
  description: "최근 7일 동안의 레이스 기록을 확인합니다.",
};

export default function LeaderboardPage() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-20 pt-8 sm:px-6">
      <Leaderboard />
    </div>
  );
}
