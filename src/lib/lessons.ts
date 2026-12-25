import type { Question } from "./grade.ts";

export type LessonStep =
  | { kind: "intro"; title: string; body: string }
  | ({ kind: "prompt"; title: string; narration: string; placeholder: string; success: string } & Question)
  | {
      kind: "choice";
      title: string;
      narration: string;
      options: { label: string; correct: boolean; explain: string }[];
    }
  | { kind: "terminal"; title: string; narration: string; command: string; output: string[] }
  | { kind: "summary"; title: string; bullets: string[] };

export type Lesson = {
  slug: string;
  order: number;
  title: string;
  subtitle: string;
  estMinutes: number;
  tags: string[];
  steps: LessonStep[];
};

const lessons: Lesson[] = [
  {
    slug: "intro",
    order: 1,
    title: "Codex CLI 첫 만남",
    subtitle: "Codex CLI가 무엇인지 알아보고 첫 명령을 직접 입력합니다",
    estMinutes: 5,
    tags: ["입문", "필수"],
    steps: [
      {
        kind: "intro",
        title: "오늘 배우는 것",
        body: "Codex CLI는 OpenAI가 만든 터미널용 코딩 에이전트입니다. 프로젝트 폴더에서 `codex`를 실행하고 한국어로 작업을 부탁하면, 코드를 읽고 고치고 테스트까지 실행합니다. 이 레슨에서는 세션을 시작하고 현재 상태를 확인하는 명령을 익힙니다.",
      },
      {
        kind: "prompt",
        title: "첫 실행",
        narration: "프로젝트 폴더로 이동했습니다. Codex를 대화형으로 시작하는 명령을 입력해 보세요.",
        placeholder: "명령 입력",
        expected: ["^codex$", "^codex\\s+--help$", "^codex\\s+[\"'“‘].+"],
        hint: "프로그램 이름을 그대로 입력하면 됩니다. 영문 다섯 글자입니다.",
        answer: "codex",
        success: "`codex`만 입력하면 현재 폴더에서 대화형 세션이 시작됩니다.",
      },
      {
        kind: "terminal",
        title: "세션이 열린 모습",
        narration: "세션이 열리면 입력창에 하고 싶은 일을 문장으로 적습니다. 처음 실행할 때는 로그인 방법을 먼저 고릅니다.",
        command: "codex",
        output: [
          "directory: ~/work/my-app",
          "",
          "> 이 프로젝트가 무엇을 하는지 설명해 줘",
          "",
          "  package.json과 src/를 읽고 구조를 정리합니다...",
        ],
      },
      {
        kind: "choice",
        title: "Codex에 맡기기 좋은 일",
        narration: "다음 중 Codex CLI에 맡기기 가장 좋은 작업을 고르세요.",
        options: [
          {
            label: "지금 있는 코드에서 버그 위치를 찾아 작게 고치기",
            correct: true,
            explain: "맞습니다. 저장소를 직접 읽고, 고치고, 테스트하는 일에 알맞습니다.",
          },
          {
            label: "무엇을 원하는지 정하지 않고 “알아서 좋게” 맡기기",
            correct: false,
            explain: "원하는 결과를 적지 않으면 Codex도 언제 끝났는지 판단할 수 없습니다.",
          },
          {
            label: "운영 데이터베이스의 비밀번호를 확인 없이 바꾸기",
            correct: false,
            explain: "되돌리기 어려운 작업은 사람이 내용을 확인하고 승인해야 합니다.",
          },
        ],
      },
      {
        kind: "prompt",
        title: "지금 상태 확인하기",
        narration: "세션 안에서 현재 모델, 승인 정책, 토큰 사용량을 한 번에 보여 주는 슬래시 명령을 입력해 보세요.",
        placeholder: "슬래시(/)부터 입력",
        expected: ["^/status$"],
        hint: "‘상태’를 뜻하는 영어 단어입니다.",
        answer: "/status",
        success: "작업을 맡기기 전에 `/status`로 폴더와 권한이 맞는지 확인하는 습관이 좋습니다.",
      },
      {
        kind: "summary",
        title: "정리",
        bullets: [
          "프로젝트 폴더에서 `codex`를 입력하면 대화형 세션이 시작됩니다.",
          "세션 안에서는 한국어 문장으로 작업을 부탁합니다.",
          "`/status`는 모델, 권한, 토큰 사용량을 보여 줍니다.",
          "다음 레슨에서는 `/goal`로 긴 작업의 목표를 정합니다.",
        ],
      },
    ],
  },
  {
    slug: "goal",
    order: 2,
    title: "/goal: 긴 작업의 목표 정하기",
    subtitle: "작업이 길어져도 Codex가 같은 목표를 따라가게 합니다",
    estMinutes: 6,
    tags: ["작업 지시", "핵심"],
    steps: [
      {
        kind: "intro",
        title: "/goal은 언제 쓰나요?",
        body: "한 번의 답변으로 끝나지 않는 작업이 있습니다. 예를 들어 모듈 하나를 통째로 옮기는 일이 그렇습니다. `/goal`로 목표를 정하면, 작업이 이어지는 동안 그 목표가 지금 대화에 계속 붙어 있습니다.",
      },
      {
        kind: "prompt",
        title: "목표 확인하기",
        narration: "뒤에 아무것도 붙이지 않고 입력하면 현재 목표를 보여 주는 명령은 무엇인가요?",
        placeholder: "슬래시(/)부터 입력",
        expected: ["^/goal$"],
        hint: "‘목표’를 뜻하는 영어 단어만 입력하세요.",
        answer: "/goal",
        success: "`/goal`만 입력하면 지금 정해진 목표를 볼 수 있습니다.",
      },
      {
        kind: "prompt",
        title: "목표 정하기",
        narration: "결제 모듈을 새 버전으로 옮기려고 합니다. 무엇을 끝낼지와 무엇이 통과해야 하는지를 한 줄 목표로 적어 보세요.",
        placeholder: "/goal부터 입력",
        expected: ["^/goal\\s+(?!(edit|pause|resume|clear)\\s*$).{10,}"],
        hint: "명령 뒤에 한 칸을 띄우고 10자 이상으로 적으세요.",
        answer: "/goal 결제 모듈 이전을 끝내고 테스트를 모두 통과시킨다",
        success: "좋습니다. ‘테스트 통과’처럼 확인할 수 있는 조건을 넣으면 언제 끝났는지가 분명해집니다.",
      },
      {
        kind: "choice",
        title: "어떤 목표가 더 좋을까요?",
        narration: "Codex가 끝났는지 스스로 확인할 수 있는 목표를 고르세요.",
        options: [
          {
            label: "/goal 코드를 더 좋게 만든다",
            correct: false,
            explain: "‘더 좋게’는 확인할 방법이 없어서 작업이 끝없이 이어질 수 있습니다.",
          },
          {
            label: "/goal 결제 화면의 응답 시간을 300ms 아래로 줄이고 기존 테스트를 유지한다",
            correct: true,
            explain: "맞습니다. 숫자와 테스트로 완료 여부를 확인할 수 있습니다.",
          },
          {
            label: "/goal 열심히 한다",
            correct: false,
            explain: "행동이 아니라 결과를 적어야 합니다.",
          },
        ],
      },
      {
        kind: "prompt",
        title: "목표 잠시 멈추기",
        narration: "급한 일이 생겼습니다. 목표를 지우지 않고 잠시 멈추는 명령을 입력해 보세요.",
        placeholder: "/goal부터 입력",
        expected: ["^/goal\\s+pause$"],
        hint: "`/goal` 뒤에 ‘일시 정지’를 뜻하는 영어 단어를 붙입니다.",
        answer: "/goal pause",
        success: "다시 시작할 때는 `/goal resume`, 목표를 없앨 때는 `/goal clear`를 입력합니다.",
      },
      {
        kind: "summary",
        title: "정리",
        bullets: [
          "`/goal 목표`로 정하고, `/goal`로 확인합니다.",
          "`/goal edit`, `/goal pause`, `/goal resume`, `/goal clear`로 관리합니다.",
          "목표는 4,000자까지 적을 수 있습니다. 더 길면 파일에 적고 그 파일을 가리킵니다.",
          "다음 레슨에서는 `/plan`으로 코드를 고치기 전에 계획을 먼저 받습니다.",
        ],
      },
    ],
  },
  {
    slug: "plan",
    order: 3,
    title: "/plan: 고치기 전에 계획 받기",
    subtitle: "복잡한 작업은 코드를 바꾸기 전에 방향부터 확인합니다",
    estMinutes: 6,
    tags: ["작업 지시", "핵심"],
    steps: [
      {
        kind: "intro",
        title: "플랜 모드가 필요한 이유",
        body: "작업이 복잡하거나 설명하기 어려울 때 바로 코드를 고치게 하면 엉뚱한 방향으로 갈 수 있습니다. `/plan`은 대화를 플랜 모드로 바꿉니다. 이 모드에서 Codex는 관련 코드를 살펴보고, 궁금한 점을 묻고, 구현하기 전에 계획을 제안합니다.",
      },
      {
        kind: "prompt",
        title: "플랜 모드 켜기",
        narration: "대화를 플랜 모드로 바꾸는 명령을 입력해 보세요.",
        placeholder: "슬래시(/)부터 입력",
        expected: ["^/plan(\\s+.+)?$"],
        hint: "‘계획’을 뜻하는 영어 단어입니다.",
        answer: "/plan",
        success: "`/plan`을 입력하거나 Shift+Tab을 눌러 플랜 모드로 바꿀 수 있습니다.",
      },
      {
        kind: "prompt",
        title: "요청까지 한 줄로",
        narration: "이번에는 플랜 모드를 켜면서 첫 요청도 함께 보내세요. 로그인 폼 검증 방식을 바꾸는 계획을 부탁하면 됩니다.",
        placeholder: "/plan부터 입력",
        expected: ["^/plan\\s+.{8,}"],
        hint: "명령 뒤에 한 칸을 띄우고 부탁할 내용을 8자 이상으로 적으세요.",
        answer: "/plan 로그인 폼 검증 방식을 바꾸는 계획을 세워 줘",
        success: "명령 뒤에 적은 문장이 첫 계획 요청으로 전달됩니다.",
      },
      {
        kind: "terminal",
        title: "계획을 받은 모습",
        narration: "계획에는 바꿀 파일, 순서, 확인 방법이 있어야 합니다. 빠진 것이 있으면 구현하기 전에 고쳐 달라고 하세요.",
        command: "/plan 로그인 폼 검증 방식을 바꾸는 계획을 세워 줘",
        output: [
          "1. LoginForm.tsx의 현재 검증 순서를 확인한다",
          "2. 빈 이메일 검사를 제출 전에 실행하도록 옮긴다",
          "3. 빈 이메일, 잘못된 형식 테스트를 추가한다",
          "",
          "확인: npm test, 빈 칸으로 제출해 안내 문구 확인",
        ],
      },
      {
        kind: "choice",
        title: "계획을 받은 다음",
        narration: "계획에 ‘어떻게 확인할지’가 없습니다. 무엇을 먼저 해야 할까요?",
        options: [
          {
            label: "일단 구현을 시작하고 나중에 생각한다",
            correct: false,
            explain: "확인 방법이 없으면 끝났다는 말을 검증할 수 없습니다.",
          },
          {
            label: "어떤 테스트와 화면으로 확인할지 계획에 넣어 달라고 한다",
            correct: true,
            explain: "맞습니다. 계획 단계에서 고치는 것이 코드를 되돌리는 것보다 쉽습니다.",
          },
          {
            label: "계획을 지우고 처음부터 다시 쓴다",
            correct: false,
            explain: "빠진 부분만 보완하면 됩니다. 같은 대화에서 이어서 부탁하세요.",
          },
        ],
      },
      {
        kind: "summary",
        title: "정리",
        bullets: [
          "`/plan`은 코드를 고치기 전에 계획부터 세우는 모드로 바꿉니다.",
          "`/plan 요청`처럼 첫 요청을 함께 보낼 수 있습니다.",
          "Codex가 작업하는 중에는 바로 전환되지 않으므로 작업이 끝난 뒤에 입력합니다.",
          "다음 레슨에서는 결과가 정말 맞는지 직접 확인합니다.",
        ],
      },
    ],
  },
  {
    // The slug is a published URL. Codex CLI has no `/verify` command, and this lesson says so.
    slug: "verify",
    order: 4,
    title: "검증: 정말 끝났는지 확인하기",
    subtitle: "Codex가 끝났다고 말할 때 변경 내용과 테스트를 직접 확인합니다",
    estMinutes: 6,
    tags: ["결과 확인", "핵심"],
    steps: [
      {
        kind: "intro",
        title: "“다 끝났습니다”를 확인하는 방법",
        body: "Codex가 작업을 마쳤다고 말해도 빌드가 깨졌거나 테스트가 실패할 수 있습니다. Codex CLI에는 한 번에 모두 검증해 주는 명령이 없습니다. 대신 바뀐 코드를 보고, 리뷰를 받고, 테스트를 실행하는 세 가지를 차례로 합니다.",
      },
      {
        kind: "prompt",
        title: "1. 바뀐 코드 보기",
        narration: "Codex가 무엇을 바꿨는지 Git 변경 내용으로 보여 주는 명령을 입력해 보세요.",
        placeholder: "슬래시(/)부터 입력",
        expected: ["^/diff$"],
        hint: "‘차이’를 뜻하는 영어 단어를 네 글자로 줄인 명령입니다.",
        answer: "/diff",
        success: "`/diff`는 아직 Git이 추적하지 않는 새 파일까지 보여 줍니다.",
      },
      {
        kind: "prompt",
        title: "2. 리뷰 받기",
        narration: "이번에는 작업 폴더의 변경 사항을 검토하고 문제점을 찾아 달라고 하는 명령을 입력해 보세요.",
        placeholder: "슬래시(/)부터 입력",
        expected: ["^/review(\\s+.+)?$"],
        hint: "‘검토’를 뜻하는 영어 단어입니다.",
        answer: "/review",
        success: "`/review`는 동작이 달라진 부분과 빠진 테스트를 중심으로 문제를 알려 줍니다.",
      },
      {
        kind: "prompt",
        title: "3. 테스트 직접 실행하기",
        narration: "세션 안에서 줄 맨 앞에 `!`를 붙이면 셸 명령을 직접 실행할 수 있습니다. 이 방법으로 `npm test`를 실행해 보세요.",
        placeholder: "명령 입력",
        expected: ["^[!！]\\s*(npm|pnpm|yarn|bun)\\s+(run\\s+)?test\\b"],
        hint: "느낌표 바로 뒤에 명령을 붙여 적으세요.",
        answer: "!npm test",
        success: "Codex의 설명이 아니라 실제 실행 결과로 확인했습니다.",
      },
      {
        kind: "choice",
        title: "어떤 보고를 믿을 수 있나요?",
        narration: "Codex의 완료 보고 중 근거가 가장 분명한 것을 고르세요.",
        options: [
          {
            label: "모든 기능이 완벽하게 동작합니다.",
            correct: false,
            explain: "무엇을 어떻게 확인했는지 알 수 없습니다.",
          },
          {
            label: "npm test를 실행했고 24개가 통과했습니다. 모바일 화면은 확인하지 못했습니다.",
            correct: true,
            explain: "맞습니다. 실행한 명령, 결과, 확인하지 못한 부분이 모두 있습니다.",
          },
          {
            label: "테스트는 통과할 것으로 예상됩니다.",
            correct: false,
            explain: "예상은 실행 결과가 아닙니다. 직접 실행해 달라고 하세요.",
          },
        ],
      },
      {
        kind: "summary",
        title: "정리",
        bullets: [
          "`/diff`로 바뀐 코드를 보고, `/review`로 문제를 찾습니다.",
          "`!npm test`처럼 테스트를 직접 실행해 결과를 봅니다.",
          "처음 지시할 때 완료 조건을 적으면 Codex도 같은 기준으로 확인합니다.",
          "다음 레슨에서는 작은 버그 하나를 처음부터 끝까지 고칩니다.",
        ],
      },
    ],
  },
  {
    slug: "real-world",
    order: 5,
    title: "실전: 버그 하나를 끝까지 고치기",
    subtitle: "계획부터 검증까지 한 번에 이어서 연습합니다",
    estMinutes: 8,
    tags: ["실전", "필수"],
    steps: [
      {
        kind: "intro",
        title: "오늘의 상황",
        body: "로그인 폼에서 이메일을 비우고 제출하면 화면이 멈춘다는 신고가 들어왔습니다. 원인을 찾고, 고치고, 다시 생기지 않는지 확인하는 과정을 Codex CLI로 진행합니다.",
      },
      {
        kind: "prompt",
        title: "1단계: 계획 요청",
        narration: "코드를 바로 고치지 말고, 원인을 찾아 고칠 계획부터 부탁하세요.",
        placeholder: "/plan부터 입력",
        expected: ["^/plan\\s+.{8,}"],
        hint: "계획을 세우는 명령 뒤에 어떤 버그인지 적으세요.",
        answer: "/plan 빈 이메일로 로그인하면 화면이 멈추는 원인을 찾고 고칠 계획을 세워 줘",
        success: "증상을 구체적으로 적을수록 Codex가 찾아야 할 범위가 좁아집니다.",
      },
      {
        kind: "choice",
        title: "2단계: 지시에 넣을 내용",
        narration: "계획을 확인했습니다. 구현을 부탁할 때 함께 적으면 가장 도움이 되는 내용은 무엇인가요?",
        options: [
          {
            label: "최대한 빨리 끝내 달라는 말",
            correct: false,
            explain: "속도보다 무엇을 지키고 무엇을 확인할지가 필요합니다.",
          },
          {
            label: "로그인 API는 바꾸지 않는다는 조건과, 빈 이메일 테스트가 통과해야 한다는 완료 조건",
            correct: true,
            explain: "맞습니다. 건드리지 않을 것과 완료 조건을 함께 알려 주었습니다.",
          },
          {
            label: "프로젝트의 모든 파일 내용",
            correct: false,
            explain: "Codex가 직접 파일을 읽습니다. 관련 있는 파일 위치만 알려 주면 됩니다.",
          },
        ],
      },
      {
        kind: "choice",
        title: "3단계: 빌드가 깨졌을 때",
        narration: "수정하는 도중에 빌드가 실패했습니다. 어떻게 하는 것이 좋을까요?",
        options: [
          {
            label: "오류를 무시하고 다음 작업을 시킨다",
            correct: false,
            explain: "문제가 쌓이면 나중에 원인을 찾기가 더 어려워집니다.",
          },
          {
            label: "오류 메시지를 그대로 전달하고 원인부터 찾게 한다",
            correct: true,
            explain: "맞습니다. 증상을 감추지 않고 원인을 먼저 찾습니다.",
          },
          {
            label: "실패한 검사를 꺼 달라고 한다",
            correct: false,
            explain: "검사를 끄면 문제가 사라진 것처럼 보일 뿐입니다.",
          },
        ],
      },
      {
        kind: "prompt",
        title: "4단계: 바뀐 내용 확인",
        narration: "수정이 끝났습니다. 로그인 API를 건드리지 않았는지 바뀐 코드부터 확인하세요.",
        placeholder: "슬래시(/)부터 입력",
        expected: ["^/diff$"],
        hint: "앞 레슨에서 바뀐 코드를 볼 때 쓴 명령입니다.",
        answer: "/diff",
        success: "조건으로 정한 범위 밖의 파일이 바뀌었다면 여기서 바로 찾을 수 있습니다.",
      },
      {
        kind: "prompt",
        title: "5단계: 마지막 리뷰",
        narration: "커밋하기 전에 놓친 문제가 없는지 Codex에게 검토를 맡기세요.",
        placeholder: "슬래시(/)부터 입력",
        expected: ["^/review(\\s+.+)?$"],
        hint: "변경 사항을 검토하는 명령입니다.",
        answer: "/review",
        success: "리뷰에서 나온 문제를 고치고 테스트까지 통과하면 커밋할 준비가 된 것입니다.",
      },
      {
        kind: "summary",
        title: "정리",
        bullets: [
          "순서는 계획(`/plan`), 구현, 변경 확인(`/diff`), 리뷰(`/review`), 테스트입니다.",
          "지시할 때 조건과 완료 기준을 함께 적습니다.",
          "이제 ‘작업 지시서’에서 내 작업에 쓸 지시문을 만들어 보세요.",
        ],
      },
    ],
  },
];

export const allLessons = lessons.toSorted((a, b) => a.order - b.order);

export function getLesson(slug: string): Lesson | undefined {
  return lessons.find((l) => l.slug === slug);
}

export function getLessonSlugs(): string[] {
  return lessons.map((l) => l.slug);
}
