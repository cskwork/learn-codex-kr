# learn-codex-kr

> OpenAI Codex CLI를 설치·가입 없이 브라우저에서 한국어로 연습하는 학습 사이트. 레슨 5개, 명령별 연습 문제 29개, 오늘의 챌린지, 작업 지시서, 명령어 사전, 2인 코업·레이스 모드.

라이브: <https://learn-codex-kr.vercel.app> (Vercel, 루트 경로) · <https://cskwork.github.io/learn-codex-kr/> (GitHub Pages, `/learn-codex-kr` 서브패스)

> **현재 배포 상태 (2026-10-28 확인):** 두 라이브 빌드 모두 Supabase 환경 변수 없이 빌드되어 있어
> 실시간 코업·레이스·동접자 표시는 꺼져 있고, 같은 문제를 혼자 푸는 오프라인 모드로 동작합니다.
> 이때 화면 이름도 실제로 되는 일에 맞춰 ‘상황 이어 풀기’(`/coop`), ‘시간 재며 풀기’(`/race`), ‘내 기록’(`/leaderboard`)으로 바뀝니다(`src/lib/modes.ts`).
> 실시간 기능을 켜는 절차는 [`LAUNCH.md`](LAUNCH.md) 1번 섹션에 있습니다.

## 어떤 문제를 푸나

Codex CLI의 `/goal`, `/plan`, `/diff`, `/review` 같은 슬래시 명령은 영어 문서와 실제 설치 환경이 있어야 익힐 수 있습니다.
이 사이트는 명령을 직접 입력하면 즉시 채점하고, 틀리면 무엇이 다른지(오타, 없는 명령, 다른 일을 하는 명령) 알려 주는 시뮬레이터로 그 진입 장벽을 낮춥니다.
연습한 뒤에는 `/brief`에서 목표·참고할 내용·조건·완료 조건을 적어 Codex에 붙여 넣을 지시문을 만들고, `/commands`에서 명령을 한국어로 찾아 바로 `/practice`에서 그 명령을 한 문제로 연습합니다.
서버 없이 정적 파일로만 배포되고, 진행도는 기기(localStorage)에 남습니다. 레슨 목록과 ‘내 기록’에서 기록을 처음으로 되돌릴 수 있습니다(작업 지시서는 남음). Supabase를 연결하면 같은 코드가
실시간 코업·레이스와 주간 리더보드로 확장됩니다.

## 아키텍처

```mermaid
flowchart LR
  subgraph Browser["브라우저 (Next.js 16 정적 export, 클라이언트 컴포넌트)"]
    L["레슨 시뮬레이터<br/>components/LessonSimulator.tsx"]
    D["오늘의 챌린지<br/>app/daily"]
    C["코업 방<br/>app/coop/CoopRoom.tsx"]
    R["레이스 매치<br/>app/race/RaceMode.tsx"]
    P["동접자 배지<br/>components/PresenceBadge.tsx"]
    LB["주간 리더보드<br/>app/leaderboard"]
    MP["규칙 (순수 함수)<br/>lib/grade.ts · lib/commands.ts · lib/brief.ts<br/>lib/multiplayer.ts · lib/streak.ts · lib/records.ts"]
    ST["lib/storage.ts → lib/local-store.ts<br/>localStorage + best-effort 동기화"]
    SB["lib/supabase.ts<br/>env 없으면 null"]
  end
  LS[("localStorage<br/>lck.progress · lck.streak · lck.scores · lck.daily<br/>lck.lesson-drafts · lck.drills · lck.brief · lck.device-id")]
  subgraph Supabase["Supabase (선택)"]
    RT["Realtime 채널<br/>coop:ROOM · race:r-분 · lck:global<br/>presence + broadcast"]
    PG[("Postgres + RLS<br/>lesson_progress · race_scores<br/>daily_challenge_completions · weekly_leaderboard 뷰")]
  end
  L & D --> ST --> LS
  C & R & P --> MP
  C & R & P --> SB
  ST --> SB
  LB --> SB
  SB -- "WebSocket" --> RT
  SB -- "REST (anon key)" --> PG
```

자세한 구성·데이터 흐름·실패 처리: [`docs/architecture.md`](docs/architecture.md)

## 핵심 기술 결정

- **서버 없는 정적 export.** API 라우트·미들웨어·서버 액션이 없고 모든 동적 동작은 브라우저의 Supabase anon 클라이언트가 처리합니다 (`next.config.ts`의 `output: "export"`). → [ADR 0001](docs/adr/0001-static-export-with-optional-supabase.md)
- **Supabase가 없어도 전부 동작.** `getSupabase()`가 env 없을 때 `null`을 돌려주고, 코업·레이스는 `SoloCoop`·`SoloRace`로, 리더보드는 로컬 기록으로 내려갑니다 (`src/lib/supabase.ts`, `src/app/coop/CoopRoom.tsx`, `src/app/race/RaceMode.tsx`).
- **실시간 상태는 서버 없이 presence + broadcast로만 동기화.** presence 키를 device id로 써서 한 기기의 여러 탭을 한 명으로 셉니다. 레이스는 1분 슬롯 id(`r-<분>`)와 그 id의 해시로 모든 클라이언트가 같은 매치·같은 문제를 계산합니다 (`src/lib/multiplayer.ts`). → [ADR 0002](docs/adr/0002-realtime-presence-broadcast-no-server.md)
- **가르치는 명령은 테스트로 지킴.** `src/lib/commands.ts`가 명령 목록의 유일한 출처이고, `content.test.ts`가 레슨·챌린지에 Codex CLI에 없는 슬래시 명령이 들어가면 실패합니다. 이전 버전이 가르치던 `/verify`는 실제로 없는 명령이라 `/diff`, `/review`, 테스트 실행으로 바꿨습니다(URL `/lessons/verify`와 완료 기록은 유지). 확인 기준: 공식 문서와 `codex` 0.179.0, 2026-12-23.
- **저장 접근은 한 곳에서.** `lib/local-store.ts`만 localStorage를 만지고, `lib/records.ts`의 파서가 손상되거나 오래된 값을 정상 값으로 바꿉니다. 저장이 막힌 브라우저에서는 탭을 닫을 때까지 메모리에 보관합니다.
- **회원가입 없는 device-id 정체성.** `lck.device-id`를 localStorage에 만들고 동물 이름 + id 끝 3자리로 표시명을 정합니다 (`src/lib/device-id.ts`). DB 쓰기의 신원도 이 값이라 위변조 방어는 없습니다(아래 한계).
- **스트릭은 KST 자정 기준.** UTC로 세던 버그를 고친 순수 함수 `kstDay`·`advanceStreak` (`src/lib/streak.ts`, 커밋 `fead66e`).
- **한 빌드로 두 배포.** Vercel(`VERCEL` env)에서는 루트, 그 외 production 빌드는 `/learn-codex-kr` basePath (`next.config.ts`, 커밋 `b6355d9`).

## 로컬 실행

Node 22.18+ (`node --test`가 `.ts`를 바로 실행), pnpm 10.

```bash
pnpm install --frozen-lockfile
cp .env.local.example .env.local   # 선택: Supabase URL/anon key. 비우면 오프라인 모드
pnpm dev        # http://localhost:3000
pnpm lint
pnpm test       # node --test src/lib/*.test.ts
pnpm build      # 정적 export → out/
```

> pnpm 11은 `pnpm-workspace.yaml`의 빌드 스크립트 설정을 다르게 읽어 설치가 실패하고 파일을 고쳐 씁니다. CI·배포와 같은 pnpm 10을 쓰세요.

## 테스트

2026-12-25, `node --test src/lib/*.test.ts` (Node 22.22): **45 passed / 0 failed / 0 skipped**

| 파일 | 대상 | 개수 |
|---|---|---|
| `src/lib/streak.test.ts` | KST 날짜, 스트릭 증가·끊김, 다음 레슨 | 6 |
| `src/lib/multiplayer.test.ts` | 방 코드, 1분 매치 슬롯, 매치별 문제 선택, 혼자 할 때 문제 반복 방지, presence → 참가자/순위, 채팅 제한, 다른 문제의 `solved` 무시 | 10 |
| `src/lib/content.test.ts` | 모든 문제가 자기 정답을 받아들이는지, 없는 명령을 가르치지 않는지, 명령마다 연습 문제가 있는지, 공개 URL 유지, 하루 한 문제 | 7 |
| `src/lib/grade.test.ts` | 채점, 오답 원인 설명, `/`만 빠진 답, 정답 공개 시점, 비슷한 말을 이해하는 명령 검색 | 10 |
| `src/lib/brief.test.ts` | 지시문 생성, 규칙 점검, `/goal` 4,000자 제한, 손상된 저장값 | 6 |
| `src/lib/records.test.ts` | 이전 버전 저장값 호환, 손상된 저장값, 레슨 이어 하기, 최근 7일 기록, 되돌리기 전에 보여 주는 목록 | 6 |

같은 날 `eslint`: 0 errors, 0 warnings.
`next build`(두 배포 설정 모두): 17개 정적 페이지 생성 성공. CI(`.github/workflows/ci.yml`)가 PR과 `main` push마다 lint·typecheck·test·build를 돌립니다.

실시간 채널 자체(Supabase 왕복)는 자동 테스트가 없습니다. 테스트는 채널 이벤트에 적용되는 규칙만 검증합니다.

## 한계와 다음 단계

- **실시간 기능이 라이브에서 꺼져 있음.** 배포 빌드에 Supabase env가 없습니다. 켜려면 `LAUNCH.md` 1번 절차가 필요합니다.
- **늦게 들어온 코업 참가자는 현재 문제를 모름.** broadcast는 저장·재전송되지 않아 새 참가자는 1번 문제에서 시작합니다. 엉뚱한 문제가 "정답"으로 표시되던 증상은 `acceptSolved`로 막았지만(커밋 `e730d22`), 상태 자체를 맞추려면 presence 메타에 현재 문제를 싣는 등의 동기화가 더 필요합니다.
- **레이스 시간은 각자 입장 시점부터 잼.** 공통 시작 신호가 없어 같은 매치라도 늦게 들어온 사람이 유리할 수 있습니다.
- **쓰기 권한이 클라이언트 신원에 의존.** RLS는 `device_id` 길이만 확인하고 `lesson_progress` update는 `using (true)`입니다. 누구나 임의 기록을 넣을 수 있어 리더보드는 신뢰 기반입니다 (`supabase/migrations/0001_init.sql`).
- **오늘의 챌린지 재제출 upsert.** `daily_challenge_completions`에는 update 정책이 없어, 같은 날 두 번째 upsert는 RLS에 막힐 가능성이 큽니다(오류는 무시됨, 실제 Supabase에서는 미검증).

## 문서

- [`docs/architecture.md`](docs/architecture.md) — 구성 요소, 데이터 흐름, 실패 처리
- [`docs/adr/`](docs/adr/) — 설계 결정 기록
- [`LAUNCH.md`](LAUNCH.md) — Supabase 켜기, 도메인, 운영 체크리스트
- `PRODUCT.md`, `DESIGN.md` — 제품 맥락, OMR 답안지 디자인 시스템 · [`docs/asset-register.md`](docs/asset-register.md) — 이미지 출처
- `.omc/ultragoal/` — 이 프로젝트를 11개 스토리(G001–G011)로 나눈 작업 기록

## 디렉터리

```
src/app/            페이지: 랜딩, lessons/[slug] (SSG), daily, practice, coop, race, leaderboard, brief, commands
src/components/     LessonSimulator, LessonStepView, AnswerForm(모든 주관식 문제), CopyButton, omr(공통 UI) 등
src/lib/            규칙(순수 함수): grade, commands, drills, brief, records, multiplayer, streak
                    내용: lessons, challenges · 입출력: local-store, storage, supabase, device-id
supabase/migrations/0001_init.sql   테이블 3개 + weekly_leaderboard 뷰 + RLS
.github/workflows/  ci.yml (검증), deploy.yml (GitHub Pages 배포)
```

## 기여 · 라이선스

피드백과 레슨·챌린지 PR은 GitHub Issues/PR로 환영합니다. 라이선스: MIT (README 표기 기준, 별도 LICENSE 파일은 없음).
