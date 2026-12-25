// Grading rules for every typed answer (lessons, daily, co-op, race, home).
// Pure: no browser or React imports.
import { findCommand, isSlashCommand, suggestSlashCommand } from "./commands.ts";

export type Question = {
  /** Regex source strings, matched case-insensitively. Strings so they can cross the RSC boundary. */
  expected: string[];
  /** A clue. It must not simply state the answer. */
  hint: string;
  /** One accepted answer, shown after repeated misses. */
  answer: string;
};

export type Grade =
  | { ok: true }
  /** `counts` is false when the field is empty or only the leading slash is missing. */
  | { ok: false; counts: boolean; message: string };

/** Misses after which the accepted answer is shown, so nobody gets stuck. */
export const REVEAL_AFTER = 2;

/** Drop a pasted shell prompt ("$ codex") and surrounding space. */
export function normalizeAnswer(input: string): string {
  return input.trim().replace(/^[$>]\s+/, "").replace(/^／/, "/");
}

export function gradeAnswer(question: Question, input: string, misses = 0): Grade {
  const value = normalizeAnswer(input);
  if (!value) return { ok: false, counts: false, message: "먼저 답란에 명령을 입력하세요." };
  const accepts = (v: string) => question.expected.some((src) => new RegExp(src, "i").test(v));
  if (accepts(value)) return { ok: true };
  // The learner knows the command, so say only what is missing and do not count a miss.
  if (question.answer.startsWith("/") && accepts(`/${value}`)) {
    return { ok: false, counts: false, message: "명령은 맞습니다. 맨 앞에 `/`만 붙여 주세요." };
  }

  const parts = [diagnose(question, value), question.hint];
  if (misses + 1 >= REVEAL_AFTER) parts.push(`정답 예: \`${question.answer}\``);
  return { ok: false, counts: true, message: parts.filter(Boolean).join(" ") };
}

/** Say what is wrong with this particular answer, or "" when there is nothing specific to say. */
function diagnose(question: Question, value: string): string {
  const wantsSlash = question.answer.startsWith("/");
  const slash = /^\/([a-z][a-z-]{0,23})(?=\s|$)/i.exec(value)?.[1].toLowerCase();

  if (!slash) {
    const bare = /^([a-z][a-z-]{0,23})(?=\s|$)/i.exec(value)?.[1].toLowerCase();
    if (wantsSlash && bare && isSlashCommand(bare)) return "세션 안에서 쓰는 명령은 `/`로 시작합니다.";
    return "";
  }
  if (!isSlashCommand(slash)) {
    const near = suggestSlashCommand(slash);
    // Suggest only the command this question asks for; any other one leads away from the answer.
    return near && near === question.answer.split(/\s/)[0]
      ? `\`/${slash}\` 명령은 없습니다. \`${near}\` 명령을 입력하려고 했나요?`
      : `\`/${slash}\` 명령은 Codex CLI에 없습니다.`;
  }
  if (question.answer.split(/\s/)[0] === `/${slash}`) return "명령은 맞지만 그 뒤에 적은 내용이 문제와 다릅니다.";
  const known = findCommand(`/${slash}`);
  return known
    ? `\`/${slash}\` 명령은 ${known.purpose} 이 문제에는 다른 명령이 필요합니다.`
    : `\`/${slash}\`도 실제로 있는 명령이지만, 이 문제에는 다른 명령이 필요합니다.`;
}
