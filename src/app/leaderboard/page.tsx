import { RECORDS } from "@/lib/modes";
import Leaderboard from "./Leaderboard";

export const metadata = {
  title: RECORDS.title,
  description: RECORDS.desc,
};

export default function LeaderboardPage() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 pb-20 pt-8 sm:px-6">
      <Leaderboard />
    </div>
  );
}
