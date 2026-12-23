// Codex CLI command catalogue: the single source for the /commands page, for
// grading feedback, and for the content test that keeps lessons on real
// commands. Pure data and helpers, no browser imports.
//
// Checked against the official docs and `codex --help` (see CHECKED below).
// `anchor` is the heading id on DOCS_URL.

export const DOCS_URL = "https://learn.chatgpt.com/docs/developer-commands?surface=cli";
export const CHECKED = { date: "2026년 12월 23일", version: "0.179.0" } as const;

export type CommandGroup = "shell" | "start" | "control" | "review" | "session" | "extend";

export const COMMAND_GROUPS: { id: CommandGroup; title: string; note: string }[] = [
  { id: "shell", title: "터미널에서 실행", note: "Codex를 켜기 전에 셸에서 입력합니다." },
  { id: "start", title: "작업 지시", note: "여기부터는 Codex 세션 안에서 입력합니다." },
  { id: "review", title: "결과 확인", note: "Codex가 고친 내용을 사람이 검토할 때 씁니다." },
  { id: "control", title: "모델과 권한", note: "Codex가 무엇을 할 수 있는지 정합니다." },
  { id: "session", title: "대화 관리", note: "긴 작업을 나누거나 이어 갑니다." },
  { id: "extend", title: "확장", note: "외부 도구와 반복 작업을 연결합니다." },
];

export type Command = {
  name: string;
  group: CommandGroup;
  /** Predicate in Korean, so it reads as "`/diff` 명령은 {purpose}". */
  purpose: string;
  example: string;
  anchor: string;
};

export const COMMANDS: Command[] = [
  { name: "codex", group: "shell", purpose: "현재 폴더에서 대화형 세션을 시작합니다.", example: "codex", anchor: "codex-interactive" },
  { name: "codex exec", group: "shell", purpose: "대화 없이 작업 하나를 끝까지 실행합니다. 스크립트와 CI에 알맞습니다.", example: 'codex exec "실패하는 테스트를 찾아 원인을 설명해 줘"', anchor: "codex-exec" },
  { name: "codex resume", group: "shell", purpose: "저장된 이전 대화를 이어서 엽니다. --last를 붙이면 가장 최근 대화를 엽니다.", example: "codex resume --last", anchor: "codex-resume" },
  { name: "codex review", group: "shell", purpose: "대화형 화면 없이 코드 리뷰만 실행합니다.", example: "codex review --uncommitted", anchor: "codex-review" },
  { name: "codex doctor", group: "shell", purpose: "설치, 설정, 로그인 상태를 진단합니다.", example: "codex doctor", anchor: "codex-doctor" },
  { name: "codex update", group: "shell", purpose: "Codex CLI를 최신 버전으로 올립니다.", example: "codex update", anchor: "codex-update" },

  { name: "/plan", group: "start", purpose: "코드를 고치기 전에 계획부터 세우는 플랜 모드로 바꿉니다.", example: "/plan 로그인 폼 검증 방식을 바꾸는 계획을 세워 줘", anchor: "switch-to-plan-mode-with-plan" },
  { name: "/goal", group: "start", purpose: "긴 작업의 목표를 정하고, 보고, 멈추거나 지웁니다.", example: "/goal 결제 모듈 이전을 끝내고 테스트를 모두 통과시킨다", anchor: "set-or-view-a-task-goal-with-goal" },
  { name: "/init", group: "start", purpose: "프로젝트 규칙을 적는 AGENTS.md 초안을 만듭니다.", example: "/init", anchor: "generate-agentsmd-with-init" },
  { name: "/mention", group: "start", purpose: "특정 파일을 대화에 첨부합니다.", example: "/mention src/lib/api.ts", anchor: "highlight-files-with-mention" },

  { name: "/diff", group: "review", purpose: "바뀐 코드를 Git diff로 보여 줍니다. 아직 추적하지 않는 새 파일도 포함합니다.", example: "/diff", anchor: "review-changes-with-diff" },
  { name: "/review", group: "review", purpose: "작업 폴더의 변경 사항을 Codex가 검토하고 문제점을 알려 줍니다.", example: "/review", anchor: "ask-for-a-working-tree-review-with-review" },
  { name: "/copy", group: "review", purpose: "마지막 답변이나 그 일부를 복사합니다.", example: "/copy", anchor: "copy-the-latest-response-with-copy" },
  { name: "/ps", group: "review", purpose: "백그라운드에서 실행 중인 터미널과 최근 출력을 보여 줍니다.", example: "/ps", anchor: "check-background-terminals-with-ps" },
  { name: "/stop", group: "review", purpose: "백그라운드 터미널을 모두 멈춥니다.", example: "/stop", anchor: "stop-background-terminals-with-stop" },

  { name: "/status", group: "control", purpose: "현재 모델, 승인 정책, 쓰기 가능한 폴더, 토큰 사용량을 보여 줍니다.", example: "/status", anchor: "inspect-the-session-with-status" },
  { name: "/model", group: "control", purpose: "사용할 모델과 추론 강도를 고릅니다.", example: "/model", anchor: "set-the-active-model-with-model" },
  { name: "/permissions", group: "control", purpose: "Codex가 묻지 않고 할 수 있는 일의 범위를 정합니다.", example: "/permissions", anchor: "update-permissions-with-permissions" },

  { name: "/new", group: "session", purpose: "CLI를 끄지 않고 새 대화를 시작합니다.", example: "/new", anchor: "start-a-new-chat-with-new" },
  { name: "/resume", group: "session", purpose: "저장된 대화 목록에서 하나를 골라 이어서 엽니다.", example: "/resume", anchor: "resume-a-saved-chat-with-resume" },
  { name: "/fork", group: "session", purpose: "지금 대화를 복제해 다른 방법을 시도합니다. 원래 대화는 그대로 남습니다.", example: "/fork", anchor: "fork-the-current-chat-with-fork" },
  { name: "/compact", group: "session", purpose: "긴 대화를 요약해 컨텍스트 공간을 확보합니다.", example: "/compact", anchor: "keep-transcripts-lean-with-compact" },
  { name: "/clear", group: "session", purpose: "터미널 화면을 지우고 새 대화를 시작합니다.", example: "/clear", anchor: "clear-the-terminal-and-start-a-new-chat-with-clear" },
  { name: "/side", group: "session", purpose: "본 대화를 건드리지 않고 곁가지 질문을 하는 대화를 엽니다.", example: "/side", anchor: "start-a-side-chat-with-side" },
  { name: "/exit", group: "session", purpose: "Codex CLI를 끝냅니다. /quit도 같은 명령입니다.", example: "/exit", anchor: "exit-the-cli-with-quit-or-exit" },

  { name: "/mcp", group: "extend", purpose: "연결된 MCP 도구 목록을 보여 줍니다.", example: "/mcp", anchor: "list-mcp-tools-with-mcp" },
  { name: "/skills", group: "extend", purpose: "반복 작업을 묶어 둔 스킬을 찾아 사용합니다.", example: "/skills", anchor: "use-skills-with-skills" },
  { name: "/hooks", group: "extend", purpose: "정해진 시점에 실행되는 훅을 확인하고 관리합니다.", example: "/hooks", anchor: "view-and-manage-lifecycle-hooks-with-hooks" },
  { name: "/subagents", group: "extend", purpose: "실행 중인 하위 에이전트 사이를 오갑니다.", example: "/subagents", anchor: "switch-agent-threads-with-subagents" },
];

/** Real slash commands that the catalogue does not describe; grading must not call them fake. */
const OTHER_SLASH_COMMANDS = [
  "agents", "app", "apps", "approve", "archive", "btw", "cd", "config", "cwd", "daemon", "daybreak",
  "debug-config", "delete", "experimental", "export", "fast", "feedback", "ide", "import", "keymap",
  "logout", "memories", "pet", "pets", "plugins", "presets", "pwd", "quit", "raw", "recap", "rename",
  "setup-default-sandbox", "statusline", "theme", "title", "tui", "usage", "vim", "voice", "warnings", "worktree",
];

const SLASH_NAMES: readonly string[] = [
  ...COMMANDS.filter((c) => c.name.startsWith("/")).map((c) => c.name.slice(1)),
  ...OTHER_SLASH_COMMANDS,
];

export function docsLink(anchor: string): string {
  return `${DOCS_URL}#${anchor}`;
}

export function findCommand(name: string): Command | undefined {
  return COMMANDS.find((c) => c.name === name);
}

/** `name` without the slash. */
export function isSlashCommand(name: string): boolean {
  return SLASH_NAMES.includes(name.toLowerCase());
}

function editDistance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

/** Closest described command for a mistyped slash name, or null when nothing is near enough. */
export function suggestSlashCommand(name: string): string | null {
  const typed = name.toLowerCase();
  const limit = typed.length <= 3 ? 1 : 2;
  let best: { name: string; distance: number } | null = null;
  for (const { name: full } of COMMANDS) {
    if (!full.startsWith("/")) continue;
    const distance = editDistance(typed, full.slice(1));
    if (distance <= limit && (!best || distance < best.distance)) best = { name: full, distance };
  }
  return best?.name ?? null;
}

/** Case-insensitive search over name, purpose and example. Every word must match. */
export function searchCommands(query: string, commands: readonly Command[] = COMMANDS): Command[] {
  const words = query.normalize("NFC").toLowerCase().split(/\s+/).filter(Boolean);
  return commands.filter((c) => {
    const text = `${c.name} ${c.purpose} ${c.example}`.toLowerCase();
    return words.every((w) => text.includes(w));
  });
}
