// One practice question per command in the catalogue, so a command found in
// /commands can be practised right away. Pure data and helpers.
import { COOP_CHALLENGES, RACE_CHALLENGES } from "./challenges.ts";
import { COMMANDS, type Command } from "./commands.ts";
import type { Question } from "./grade.ts";
import { allLessons } from "./lessons.ts";

export type Drill = Question & { slug: string; command: Command; prompt: string; successNote: string };

/** Commands that no race or co-op challenge asks for. Checked against the official docs like commands.ts. */
const EXTRA: Record<string, Question & { prompt: string; successNote: string }> = {
  codex: {
    prompt: "프로젝트 폴더로 이동했습니다. Codex를 대화형으로 시작하는 명령은?",
    hint: "프로그램 이름만 입력하면 됩니다. 영문 다섯 글자입니다.",
    expected: ["^codex$", "^codex\\s+[\"'“‘].+"],
    answer: "codex",
    successNote: "뒤에 따옴표로 묶은 부탁을 붙이면 첫 작업까지 한 번에 보낼 수 있습니다.",
  },
  "codex review": {
    prompt: "대화형 화면을 열지 않고, 아직 커밋하지 않은 변경 사항만 리뷰하려면?",
    hint: "`codex` 뒤에 ‘검토’를 뜻하는 영어 단어와 `--uncommitted`를 붙입니다.",
    expected: ["^codex\\s+review\\s+--uncommitted$"],
    answer: "codex review --uncommitted",
    successNote: "Codex 세션 안에서는 `/review`로 같은 일을 부탁할 수 있습니다.",
  },
  "codex doctor": {
    prompt: "Codex가 제대로 동작하지 않습니다. 터미널에서 설치, 설정, 로그인 상태를 진단하는 명령은?",
    hint: "`codex` 뒤에 ‘의사’를 뜻하는 영어 단어를 붙입니다.",
    expected: ["^codex\\s+doctor$"],
    answer: "codex doctor",
    successNote: "문제를 물어보기 전에 진단 결과부터 살펴보면 원인을 좁히기 쉽습니다.",
  },
  "codex update": {
    prompt: "터미널에서 Codex CLI를 최신 버전으로 올리는 명령은?",
    hint: "`codex` 뒤에 ‘갱신’을 뜻하는 영어 단어를 붙입니다.",
    expected: ["^codex\\s+update$"],
    answer: "codex update",
    successNote: "설치한 방법에 따라 직접 업데이트해야 할 수도 있습니다.",
  },
  "/mention": {
    prompt: "Codex가 `src/lib/api.ts` 파일을 보고 답하게 하려고 합니다. 이 파일을 대화에 첨부하려면?",
    hint: "‘언급하다’를 뜻하는 영어 단어 뒤에 파일 경로를 적습니다.",
    expected: ["^/mention\\s+(\\./)?src/lib/api\\.ts$"],
    answer: "/mention src/lib/api.ts",
    successNote: "첨부한 파일은 이어지는 대화에서도 Codex가 바로 참고합니다.",
  },
  "/copy": {
    prompt: "Codex의 마지막 답변을 복사하는 명령은?",
    hint: "‘복사하다’를 뜻하는 영어 단어입니다.",
    expected: ["^/copy$"],
    answer: "/copy",
    successNote: "답변 전체나 코드 블록 하나만 골라 복사할 수 있습니다.",
  },
  "/ps": {
    prompt: "백그라운드에서 실행 중인 터미널과 최근 출력을 확인하는 명령은?",
    hint: "유닉스에서 실행 중인 프로세스를 볼 때 쓰는 두 글자 명령과 이름이 같습니다.",
    expected: ["^/ps$"],
    answer: "/ps",
    successNote: "터미널마다 실행한 명령과 최근 출력을 보여 줍니다.",
  },
  "/stop": {
    prompt: "백그라운드에서 돌고 있는 터미널을 모두 멈추는 명령은?",
    hint: "‘멈추다’를 뜻하는 영어 단어입니다.",
    expected: ["^/(stop|clean)$"],
    answer: "/stop",
    successNote: "멈추기 전에 `/ps`로 무엇이 실행 중인지 확인하면 안전합니다.",
  },
  "/model": {
    prompt: "더 어려운 작업을 맡기려고 합니다. 세션 안에서 사용할 모델을 바꾸는 명령은?",
    hint: "‘모델’을 영어로 적습니다.",
    expected: ["^/model(\\s+.+)?$"],
    answer: "/model",
    successNote: "목록에서 모델을 고른 뒤 `/status`로 바뀌었는지 확인하세요.",
  },
  "/new": {
    prompt: "Codex를 끄지 않고, 화면도 지우지 않은 채 새 대화를 시작하는 명령은?",
    hint: "‘새로운’을 뜻하는 세 글자 영어 단어입니다.",
    expected: ["^/new(\\s+.+)?$"],
    answer: "/new",
    successNote: "`/new 버그 정리`처럼 뒤에 이름을 붙여 새 대화를 만들 수도 있습니다.",
  },
  "/resume": {
    prompt: "세션 안에서 저장된 대화 목록을 열고, 하나를 골라 이어 가는 명령은?",
    hint: "‘다시 시작하다’를 뜻하는 영어 단어입니다.",
    expected: ["^/resume(\\s+.+)?$"],
    answer: "/resume",
    successNote: "터미널에서는 `codex resume`으로 같은 목록을 엽니다.",
  },
  "/clear": {
    prompt: "지금까지의 대화와 화면을 비우고 새 대화를 시작하는 명령은?",
    hint: "‘깨끗이 치우다’를 뜻하는 영어 단어입니다.",
    expected: ["^/clear(\\s+.+)?$"],
    answer: "/clear",
    successNote: "대화 내용을 요약해서 이어 가고 싶다면 `/compact`를 쓰세요.",
  },
  "/side": {
    prompt: "본 대화는 그대로 두고, 따로 대화를 열어 곁가지 질문을 하는 명령은?",
    hint: "‘옆’을 뜻하는 네 글자 영어 단어입니다.",
    expected: ["^/side(\\s+.+)?$"],
    answer: "/side",
    successNote: "뒤에 질문을 붙이면 대화를 열면서 바로 물어볼 수 있습니다.",
  },
  "/exit": {
    prompt: "작업을 마쳤습니다. Codex CLI를 끝내는 명령은?",
    hint: "‘출구’를 뜻하는 영어 단어입니다.",
    expected: ["^/(exit|quit)$"],
    answer: "/exit",
    successNote: "`/quit`도 같은 명령입니다. 바로 끝나므로 필요한 변경은 먼저 저장하세요.",
  },
  "/mcp": {
    prompt: "외부 도구를 연결해 두었습니다. 지금 쓸 수 있는 MCP 도구 목록을 보는 명령은?",
    hint: "도구를 연결하는 규약의 영문 머리글자 세 개를 적습니다.",
    expected: ["^/mcp(\\s+verbose)?$"],
    answer: "/mcp",
    successNote: "연결이 안 되는 이유가 궁금하면 `/mcp verbose`로 자세히 볼 수 있습니다.",
  },
  "/skills": {
    prompt: "반복 작업을 묶어 둔 스킬 중 하나를 골라 쓰는 명령은?",
    hint: "‘기술’을 뜻하는 영어 단어의 복수형입니다.",
    expected: ["^/skills$"],
    answer: "/skills",
    successNote: "스킬을 고르면 다음 요청부터 그 스킬에 적힌 방법을 따릅니다.",
  },
  "/hooks": {
    prompt: "정해진 시점에 자동으로 실행되는 훅을 확인하고 관리하는 명령은?",
    hint: "‘갈고리’를 뜻하는 영어 단어의 복수형입니다.",
    expected: ["^/hooks$"],
    answer: "/hooks",
    successNote: "이벤트를 고르면 연결된 훅을 보고 켜거나 끌 수 있습니다.",
  },
  "/subagents": {
    prompt: "하위 에이전트 여러 개가 일하고 있습니다. 다른 하위 에이전트의 대화로 옮겨 가는 명령은?",
    hint: "‘아래’를 뜻하는 sub와 ‘에이전트’의 영어 복수형을 붙여 씁니다.",
    expected: ["^/subagents$"],
    answer: "/subagents",
    successNote: "목록에서 고른 에이전트의 작업을 살펴보고 이어서 부탁할 수 있습니다.",
  },
};

const isFor = (command: string, answer: string) => answer === command || answer.startsWith(`${command} `);

/** `/model` → `model`, `codex exec` → `codex-exec`. Used in the address `/practice?c=…`. */
export function commandSlug(name: string): string {
  return name.replace(/^\//, "").replace(/\s+/g, "-");
}

export const DRILLS: Drill[] = COMMANDS.map((command) => {
  const question =
    EXTRA[command.name] ?? [...RACE_CHALLENGES, ...COOP_CHALLENGES].find((c) => isFor(command.name, c.answer));
  if (!question) throw new Error(`No practice question for ${command.name}`);
  const { prompt, hint, expected, answer, successNote } = question;
  return { slug: commandSlug(command.name), command, prompt, hint, expected, answer, successNote };
});

export function findDrill(slug: string | null | undefined): Drill | undefined {
  return DRILLS.find((d) => d.slug === slug);
}

/** The next command in the catalogue; after the last one it starts over. */
export function drillAfter(slug: string): Drill {
  return DRILLS[(DRILLS.findIndex((d) => d.slug === slug) + 1) % DRILLS.length];
}

/** First lesson that asks the learner to type this command. */
export function lessonForCommand(name: string): { slug: string; title: string } | undefined {
  return allLessons.find((l) => l.steps.some((s) => s.kind === "prompt" && isFor(name, s.answer)));
}
