import Link from "next/link";
import AnswerCard from "@/components/AnswerCard";
import CopyButton from "@/components/CopyButton";
import PresenceBadge from "@/components/PresenceBadge";
import ResumeLink from "@/components/ResumeLink";
import StreakBadge from "@/components/StreakBadge";
import { Icon, SheetBand, btnPrimary, btnSecondary } from "@/components/omr";
import { EXAMPLE_BRIEF, buildPrompt } from "@/lib/brief";
import { CHECKED, COMMANDS } from "@/lib/commands";
import { allLessons } from "@/lib/lessons";
import { withBase } from "@/lib/paths";

const WRAP = "mx-auto w-full max-w-6xl 2xl:max-w-[96rem] px-4 sm:px-6";
const H2 = "font-serif text-3xl font-extrabold leading-tight text-marker sm:text-[2.4rem]";

const periods = [
  {
    href: "/lessons",
    kind: "기본기",
    title: "레슨 라이브러리",
    desc: "첫 실행부터 버그 하나를 끝까지 고치는 과정까지 다섯 레슨으로 익힙니다.",
    cta: "레슨 보기",
  },
  {
    href: "/daily",
    kind: "습관",
    title: "오늘의 챌린지",
    desc: "하루에 한 문제를 풀며 배운 명령을 잊지 않게 합니다.",
    cta: "오늘 문제 풀기",
  },
  {
    href: "/coop",
    kind: "협업",
    title: "코업 모드",
    desc: "기능 하나를 추가하는 상황을 규칙 만들기부터 리뷰까지 이어서 풉니다.",
    cta: "코업 문제 보기",
  },
  {
    href: "/race",
    kind: "경쟁",
    title: "레이스 모드",
    desc: "상황에 맞는 명령을 얼마나 빨리 떠올리는지 시간을 잽니다.",
    cta: "기록 재기",
  },
  {
    href: "/brief",
    kind: "바로 쓰기",
    title: "작업 지시서",
    desc: "내 작업을 네 칸에 적으면 Codex에 붙여 넣을 지시문이 완성됩니다.",
    cta: "지시서 만들기",
  },
  {
    href: "/commands",
    kind: "찾아보기",
    title: "명령어 사전",
    desc: `자주 쓰는 명령 ${COMMANDS.length}개를 한국어로 검색하고 예시를 복사합니다.`,
    cta: "명령어 찾기",
  },
];

const install = [
  { title: "설치하기", command: "npm install -g @openai/codex", note: "Node.js가 있을 때 쓰는 방법입니다. macOS에서는 Homebrew로도 설치할 수 있습니다." },
  { title: "프로젝트 폴더에서 실행하기", command: "codex", note: "처음 실행하면 로그인 방법을 고르는 화면이 나옵니다." },
  { title: "첫 작업 부탁하기", command: "이 프로젝트가 무엇을 하는지 설명해 줘", note: "코드를 바꾸지 않는 질문부터 시작하면 부담이 없습니다." },
];

const notes = [
  "이 사이트의 터미널은 연습용입니다. 실제 Codex나 AI 모델에 연결되지 않습니다.",
  "학습 기록과 작업 지시서는 이 브라우저에 저장됩니다. 브라우저 데이터를 지우면 함께 사라집니다.",
  `명령 설명은 Codex CLI ${CHECKED.version} 버전과 공식 문서를 ${CHECKED.date}에 확인해 작성했습니다.`,
  "OpenAI가 만든 공식 사이트가 아닙니다.",
];

export default function Home() {
  const lessons = allLessons.map(({ slug, order, title, estMinutes }) => ({ slug, order, title, estMinutes }));

  return (
    <div className="overflow-x-clip">
      {/* First viewport: exam paper header + a question the visitor can answer right away */}
      <section className={`${WRAP} grid gap-10 pb-16 pt-8 sm:pt-12 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14 lg:pb-24`}>
        <div className="flex flex-col gap-7">
          <SheetBand left="Codex CLI 실전 연습 · 제1교시" right="한국어 · 회원가입 없음" />

          <h1 className="font-serif text-[2.6rem] font-extrabold leading-[1.12] tracking-[-0.03em] text-marker sm:text-6xl lg:text-[4.1rem]">
            내 Mac을
            <br />
            AI 코딩 <span className="text-ink">작업장</span>으로.
          </h1>

          <p className="max-w-[38rem] text-[1.02rem] leading-8 text-text">
            Codex CLI를 설치하기 전에 브라우저에서 먼저 연습해 보세요. 명령을 직접 입력하면 바로 채점하고, 틀리면
            무엇이 다른지 알려 줍니다. 연습이 끝나면 내 작업에 쓸 지시문까지 만들 수 있습니다.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <ResumeLink lessons={lessons} />
            <Link href="/brief" className={btnSecondary}>
              작업 지시서 만들기
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2 empty:hidden">
            <StreakBadge />
            <PresenceBadge variant="card" />
          </div>
        </div>

        <div className="relative lg:pt-2">
          <AnswerCard lessons={lessons} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={withBase("/art/marker-pen.webp")}
            alt=""
            width={1100}
            height={567}
            className="pointer-events-none absolute -bottom-20 -right-2 w-[50%] max-w-[300px] rotate-[8deg] mix-blend-multiply sm:-right-8"
            fetchPriority="low"
          />
        </div>
      </section>

      {/* 작업 지시서: the same request, vague and complete */}
      <section className="border-y-[1.5px] border-ink bg-ink-tint/60">
        <div className={`${WRAP} grid gap-8 py-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14 lg:py-20`}>
          <div className="flex flex-col items-start gap-5">
            <h2 className={H2}>이렇게 적으면 할 일이 분명해집니다</h2>
            <p className="max-w-md text-[0.95rem] leading-7 text-text-2">
              공식 안내서는 목표, 참고할 내용, 지켜야 할 조건, 완료 조건을 함께 적으라고 권합니다. 네 칸을 채우면
              예시와 같은 지시문이 만들어집니다.
            </p>
            <Link href="/brief" className={btnPrimary}>
              내 작업으로 만들어 보기
              <Icon name="arrow" />
            </Link>
          </div>
          <div className="flex flex-col gap-4">
            <figure className="border-[1.5px] border-dashed border-ink-line bg-paper px-5 py-4">
              <figcaption className="text-[0.85rem] font-bold text-text-2">막연한 부탁</figcaption>
              <p className="mt-1 font-mono text-[0.95rem] text-text-2">로그인 버그 좀 고쳐 줘</p>
            </figure>
            <figure className="border-[1.5px] border-marker bg-paper shadow-[0_18px_40px_-24px_rgba(163,22,63,0.45)]">
              <figcaption className="border-b-[1.5px] border-marker px-5 py-2 text-[0.85rem] font-bold text-marker">
                작업 지시서로 만든 지시문
              </figcaption>
              <pre className="whitespace-pre-wrap px-5 py-4 font-mono text-[0.92rem] leading-7 text-marker">
                {buildPrompt(EXAMPLE_BRIEF, "plan")}
              </pre>
            </figure>
          </div>
        </div>
      </section>

      {/* 시간표 */}
      <section className={`${WRAP} py-16 lg:py-20`}>
        <h2 className={H2}>연습하고, 찾아보고, 바로 씁니다</h2>
        <div className="mt-8 border-[1.5px] border-ink">
          <div className="hidden grid-cols-[6rem_7rem_1fr_10rem] border-b-[1.5px] border-ink bg-ink-tint text-[0.85rem] font-bold text-ink-strong md:grid">
            <span className="border-r border-ink-line px-4 py-2">교시</span>
            <span className="border-r border-ink-line px-4 py-2">영역</span>
            <span className="border-r border-ink-line px-4 py-2">과목</span>
            <span className="px-4 py-2">시작</span>
          </div>
          <ul>
            {periods.map((p, i) => (
              <li key={p.href} className="border-b border-ink-line last:border-b-0">
                <Link
                  href={p.href}
                  className="group grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 px-4 py-5 transition-colors hover:bg-ink-tint md:grid-cols-[6rem_7rem_1fr_10rem] md:items-center md:gap-0 md:px-0 md:py-0"
                >
                  <span className="font-mono text-sm font-bold text-ink-strong md:self-stretch md:border-r md:border-ink-line md:px-4 md:py-6">
                    {i + 1}교시
                  </span>
                  <span className="text-[0.85rem] font-bold text-ink md:self-stretch md:border-r md:border-ink-line md:px-4 md:py-6">
                    {p.kind}
                  </span>
                  <span className="col-span-2 md:col-span-1 md:self-stretch md:border-r md:border-ink-line md:px-4 md:py-5">
                    <span className="block font-serif text-xl font-extrabold text-marker">{p.title}</span>
                    <span className="mt-1 block max-w-[36rem] text-[0.95rem] leading-6 text-text-2">{p.desc}</span>
                  </span>
                  <span className="col-span-2 mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-marker group-hover:text-ink-strong md:col-span-1 md:mt-0 md:px-4">
                    {p.cta}
                    <Icon name="arrow" size={16} className="transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* From practice to the real terminal */}
      <section className={`${WRAP} grid gap-10 pb-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14`}>
        <div>
          <h2 className={H2}>연습이 끝나면 실제 터미널로</h2>
          <ol className="mt-8 border-t-[1.5px] border-ink">
            {install.map((s, i) => (
              <li key={s.title} className="grid grid-cols-[2.25rem_1fr] gap-x-3 border-b border-ink-line py-5">
                <span className="font-mono text-lg font-bold text-ink">{i + 1}.</span>
                <div className="min-w-0">
                  <h3 className="font-bold text-marker">{s.title}</h3>
                  <div className="mt-2 flex items-center justify-between gap-3 bg-paper-2 pl-3">
                    <code className="min-w-0 font-mono text-[0.95rem] text-marker">{s.command}</code>
                    <CopyButton
                      text={s.command}
                      describe={s.title}
                      className="inline-flex min-h-11 flex-none items-center gap-1.5 px-3 text-[0.85rem] font-bold text-ink-strong hover:underline"
                    />
                  </div>
                  <p className="mt-2 text-[0.9rem] leading-6 text-text-2">{s.note}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="self-start border-[1.5px] border-ink">
          <h2 className="border-b-[1.5px] border-ink bg-ink-tint px-4 py-2 text-[0.85rem] font-bold text-ink-strong">
            수험생 유의사항
          </h2>
          <ol className="divide-y divide-ink-line">
            {notes.map((n, i) => (
              <li key={n} className="grid grid-cols-[2rem_1fr] gap-1 px-4 py-4 text-[0.95rem] leading-7 text-text">
                <span className="font-mono text-sm font-bold leading-7 text-ink">{i + 1}.</span>
                {n}
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
