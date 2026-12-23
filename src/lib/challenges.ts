import type { Question } from "./grade.ts";
import { kstDay } from "./streak.ts";

export type Challenge = Question & { id: string; prompt: string; successNote: string };

/** Solved in order: one small task from project setup to review. */
export const COOP_CHALLENGES: Challenge[] = [
  {
    id: "C-init-1",
    prompt: "처음 여는 저장소입니다. 프로젝트 규칙을 적어 둘 AGENTS.md 초안을 만들어 주는 명령은?",
    hint: "‘초기화’를 뜻하는 영어 단어를 줄인 명령입니다.",
    expected: ["^/init$"],
    answer: "/init",
    successNote: "만들어진 AGENTS.md를 읽고 빌드와 테스트 방법을 직접 보완하세요.",
  },
  {
    id: "C-plan-1",
    prompt: "검색 기능을 추가하려고 합니다. 코드를 고치기 전에 계획부터 세워 달라고 한 줄로 부탁하세요.",
    hint: "계획 명령 뒤에 부탁할 내용을 8자 이상으로 적으세요.",
    expected: ["^/plan\\s+.{8,}"],
    answer: "/plan 상품 목록에 검색 기능을 추가하는 계획을 세워 줘",
    successNote: "계획에서 바꿀 파일과 확인 방법이 있는지 함께 살펴보세요.",
  },
  {
    id: "C-goal-1",
    prompt: "작업이 길어질 것 같습니다. 확인할 수 있는 완료 조건을 넣어 목표를 한 줄로 정하세요.",
    hint: "목표 명령 뒤에 10자 이상으로 적으세요.",
    expected: ["^/goal\\s+(?!(edit|pause|resume|clear)\\s*$).{10,}"],
    answer: "/goal 검색 기능을 완성하고 기존 테스트를 모두 통과시킨다",
    successNote: "목표는 작업이 이어지는 동안 지금 대화에 계속 붙어 있습니다.",
  },
  {
    id: "C-review-1",
    prompt: "구현이 끝났습니다. 커밋하기 전에 변경 사항을 검토하고 문제를 찾아 달라고 하는 명령은?",
    hint: "‘검토’를 뜻하는 영어 단어입니다.",
    expected: ["^/review(\\s+.+)?$"],
    answer: "/review",
    successNote: "리뷰 결과를 읽은 뒤 `/diff`로 실제 변경 내용을 확인하면 더 정확합니다.",
  },
];

export const RACE_CHALLENGES: Challenge[] = [
  {
    id: "R-diff-1",
    prompt: "Codex가 고친 코드를 커밋하기 전에 Git 변경 내용으로 확인하는 명령은?",
    hint: "‘차이’를 뜻하는 영어 단어를 줄인 명령입니다.",
    expected: ["^/diff$"],
    answer: "/diff",
    successNote: "`/diff`는 아직 추적하지 않는 새 파일까지 보여 줍니다.",
  },
  {
    id: "R-goal-1",
    prompt: "긴 작업을 하는 동안 Codex가 따라갈 목표를 정하거나 확인하는 명령은?",
    hint: "‘목표’를 뜻하는 영어 단어입니다.",
    expected: ["^/goal(\\s+.+)?$"],
    answer: "/goal",
    successNote: "`/goal`만 입력하면 현재 목표를 확인할 수 있습니다.",
  },
  {
    id: "R-plan-1",
    prompt: "코드를 고치기 전에 계획부터 세우는 모드로 바꾸는 명령은?",
    hint: "‘계획’을 뜻하는 영어 단어입니다.",
    expected: ["^/plan(\\s+.+)?$"],
    answer: "/plan",
    successNote: "`/plan` 뒤에 요청을 붙이면 바로 첫 계획 요청으로 전달됩니다.",
  },
  {
    id: "R-compact-1",
    prompt: "대화가 길어져 컨텍스트가 부족합니다. 지금까지의 대화를 요약해 공간을 확보하는 명령은?",
    hint: "‘압축하다’를 뜻하는 영어 단어입니다.",
    expected: ["^/compact$"],
    answer: "/compact",
    successNote: "앞선 대화가 짧은 요약으로 바뀌어 작업을 이어 갈 수 있습니다.",
  },
  {
    id: "R-status-1",
    prompt: "현재 모델, 승인 정책, 토큰 사용량을 한 번에 확인하는 명령은?",
    hint: "‘상태’를 뜻하는 영어 단어입니다.",
    expected: ["^/status$"],
    answer: "/status",
    successNote: "큰 작업을 맡기기 전에 폴더와 권한이 맞는지 확인하세요.",
  },
  {
    id: "R-permissions-1",
    prompt: "Codex가 묻지 않고 할 수 있는 일의 범위를 바꾸는 명령은?",
    hint: "‘권한’을 뜻하는 영어 단어의 복수형입니다.",
    expected: ["^/permissions(\\s+.+)?$"],
    answer: "/permissions",
    successNote: "처음에는 권한을 좁게 두고 필요할 때만 넓히는 것이 안전합니다.",
  },
  {
    id: "R-resume-1",
    prompt: "어제 하던 대화를 이어 가려고 합니다. 터미널에서 가장 최근 대화를 바로 여는 명령은?",
    hint: "`codex` 뒤에 ‘다시 시작하다’를 뜻하는 단어와 `--last`를 붙입니다.",
    expected: ["^codex\\s+resume\\s+--last$"],
    answer: "codex resume --last",
    successNote: "`--last`를 빼면 저장된 대화 목록에서 고를 수 있습니다.",
  },
  {
    id: "R-exec-1",
    prompt: "대화형 화면을 열지 않고 “README를 요약해 줘”라는 작업 하나만 실행하려면?",
    hint: "`codex` 뒤에 ‘실행’을 줄인 네 글자 단어를 쓰고, 부탁할 말을 따옴표로 묶습니다.",
    expected: ["^codex\\s+(exec|e)\\s+[\"'“‘].+[\"'”’]$"],
    answer: 'codex exec "README를 요약해 줘"',
    successNote: "`codex exec`는 스크립트나 CI처럼 사람이 없는 환경에 알맞습니다.",
  },
  {
    id: "R-fork-1",
    prompt: "지금 대화는 그대로 두고, 복제한 대화에서 다른 방법을 시도하는 명령은?",
    hint: "Git 저장소를 복제할 때도 쓰는 네 글자 영어 단어입니다.",
    expected: ["^/fork$"],
    answer: "/fork",
    successNote: "원래 대화가 남아 있어서 두 가지 방법을 비교할 수 있습니다.",
  },
];

/** Question on the home answer card. */
export const HOME_QUESTION = RACE_CHALLENGES.find((c) => c.id === "R-plan-1")!;

/** Deterministic daily challenge for a KST calendar day (YYYY-MM-DD). */
export function getDailyChallenge(day: string = kstDay()): Challenge {
  const pool = [...RACE_CHALLENGES, ...COOP_CHALLENGES];
  return pool[Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000) % pool.length];
}
