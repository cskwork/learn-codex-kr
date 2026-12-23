// 작업 지시서: turns four answers into a prompt for Codex CLI, and checks the
// draft with fixed rules. The four parts follow the official best-practices
// guide (goal, context, constraints, done when). Pure: no browser imports.

export type Brief = { goal: string; context: string; constraints: string; done: string };
export type BriefMode = "message" | "plan" | "goal";

export const EMPTY_BRIEF: Brief = { goal: "", context: "", constraints: "", done: "" };

/** Official limit for a `/goal` objective. */
export const GOAL_MAX_CHARS = 4000;

export const EXAMPLE_BRIEF: Brief = {
  goal: "로그인 폼에서 이메일을 비우고 제출하면 화면이 멈추는 버그를 고친다",
  context: "src/components/LoginForm.tsx\n콘솔 오류: Cannot read properties of undefined (reading 'trim')",
  constraints: "새 라이브러리를 추가하지 않는다\n로그인 API 응답 형식은 바꾸지 않는다",
  done: "빈 이메일로 제출하면 안내 문구가 보인다\npnpm test가 통과한다\npnpm build가 성공한다",
};

export function parseBrief(value: unknown): Brief {
  const v = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const text = (key: keyof Brief) => (typeof v[key] === "string" ? (v[key] as string) : "");
  return { goal: text("goal"), context: text("context"), constraints: text("constraints"), done: text("done") };
}

export function isEmptyBrief(b: Brief): boolean {
  return !Object.values(b).some((v) => v.trim());
}

function lines(text: string): string[] {
  return text
    .split("\n")
    .map((l) => l.trim().replace(/^[-*•]\s+/, ""))
    .filter(Boolean);
}

const COMMAND: Record<BriefMode, string> = { message: "", plan: "/plan ", goal: "/goal " };

/** The text to paste into Codex, or "" until a goal is written. Empty parts are left out. */
export function buildPrompt(brief: Brief, mode: BriefMode): string {
  const goal = lines(brief.goal).join(" ");
  if (!goal) return "";
  const sections = [`${COMMAND[mode]}${goal}`];
  const add = (title: string, text: string) => {
    const items = lines(text);
    if (items.length) sections.push(`${title}:\n${items.map((i) => `- ${i}`).join("\n")}`);
  };
  add("참고할 내용", brief.context);
  add("지켜야 할 조건", brief.constraints);
  add("완료 조건", brief.done);
  if (lines(brief.done).length) {
    sections.push("마지막에 완료 조건을 하나씩 확인하고, 실행한 명령과 결과를 함께 알려 줘.");
  }
  return sections.join("\n\n");
}

export type BriefCheck = { id: keyof Brief | "length"; title: string; ok: boolean; advice: string };

const LOCATION = /@?[\w.-]+\/[\w./-]+|\b[\w-]+\.[a-z]{1,5}\b|오류|에러|error|exception|https?:/i;
const VERIFIABLE = /`[^`]+`|\b(npm|pnpm|yarn|bun|npx|node|python3?|pytest|go|cargo|make|gradle|mvn|curl|git)\b|\d|테스트|빌드|린트|타입|통과|성공|보인다|보이|표시|test|build|lint/i;

/** Rule-based checks. They look for the parts a reviewer would ask about, not for good writing. */
export function checkBrief(brief: Brief, mode: BriefMode): BriefCheck[] {
  const checks: BriefCheck[] = [
    {
      id: "goal",
      title: "무엇을 바꿀지 한 문장으로 적었다",
      ok: lines(brief.goal).join(" ").length >= 10,
      advice: "바꾸려는 대상과 결과를 10자 이상으로 적어 보세요.",
    },
    {
      id: "context",
      title: "살펴볼 위치나 오류를 알려 주었다",
      ok: LOCATION.test(brief.context),
      advice: "파일 경로나 오류 메시지를 넣으면 Codex가 엉뚱한 곳을 찾지 않습니다.",
    },
    {
      id: "constraints",
      title: "건드리면 안 되는 것을 정했다",
      ok: lines(brief.constraints).length > 0,
      advice: "바꾸면 안 되는 파일, 추가하면 안 되는 라이브러리를 적어 보세요.",
    },
    {
      id: "done",
      title: "완료를 직접 확인할 수 있다",
      ok: lines(brief.done).some((l) => VERIFIABLE.test(l)),
      advice: "실행할 명령이나 눈으로 볼 수 있는 결과를 적어 보세요. 예: npm test가 통과한다",
    },
  ];
  if (mode === "goal") {
    const objective = buildPrompt(brief, "goal").slice(COMMAND.goal.length);
    const length = [...objective].length;
    if (length > GOAL_MAX_CHARS) {
      checks.push({
        id: "length",
        title: "/goal 글자 수 제한을 지켰다",
        ok: false,
        advice: `${length.toLocaleString("ko-KR")}자입니다. /goal은 4,000자까지 받으므로 자세한 내용은 파일에 적고 그 파일을 가리키세요.`,
      });
    }
  }
  return checks;
}
