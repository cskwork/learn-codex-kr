// Names of the modes that change with the server. Without Supabase the co-op,
// race and ranking pages work alone, so they are named after what they really do.
// Server-safe: page metadata reads it too.
export const LIVE = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
);

export const COOP = LIVE
  ? { title: "코업 모드", desc: "친구와 한 방에서 기능 하나를 추가하는 상황을 함께 풉니다.", cta: "방 만들기" }
  : { title: "상황 이어 풀기", desc: "기능 하나를 추가하는 상황을 규칙 만들기부터 리뷰까지 이어서 풉니다.", cta: "이어 풀기" };

export const RACE = LIVE
  ? { title: "레이스 모드", desc: "같은 1분에 들어온 사람과 누가 명령을 빨리 떠올리는지 겨룹니다.", cta: "참가하기" }
  : { title: "시간 재며 풀기", desc: "상황에 맞는 명령을 얼마나 빨리 떠올리는지 시간을 잽니다.", cta: "시간 재기" };

export const RECORDS = LIVE
  ? { nav: "랭킹", title: "주간 리더보드", desc: "최근 7일 동안의 레이스 기록을 확인합니다." }
  : { nav: "기록", title: "내 기록", desc: "끝낸 레슨, 맞힌 명령, 연속 학습일, 시간 기록을 한곳에서 봅니다." };
