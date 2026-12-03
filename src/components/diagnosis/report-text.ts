import type { HabitKey, TypeKey } from "@/modules/diagnosis/types";

// 진단 결과 화면의 글 (한국어·영어). 유형 설명은 누구에게나 같고, 나만의 분석은 서버가 질문을 근거로 쓴다.

interface TypeDetail {
  intro: string;
  traits: string[];
  strengths: string[];
  cautions: string[];
  fits: string[];
}

interface ReportText {
  tabs: { summary: string; pattern: string; score: string; better: string };
  traits: string;
  strengths: string;
  cautions: string;
  fits: string;
  whyTitle: string;
  why: (n: number, total: number) => Record<"result" | "process" | "delegate" | "collab", string>;
  yourQuestion: string;
  patternTitle: string;
  patternSub: string;
  categoryTip: string;
  scoreTitle: string;
  scoreSub: string;
  scoreUnit: string;
  scoreNote: string;
  levels: [number, string][];
  seen: (n: number, total: number) => string;
  good: string;
  missing: string;
  habits: Record<HabitKey, { name: string; desc: string; how: string }>;
  rewriteTitle: string;
  rewriteSub: string;
  before: string;
  after: string;
  changes: string;
  templateTitle: string;
  templateSub: string;
  copy: string;
  copied: string;
  copyFailed: string;
  actionTitle: string;
  loading: string;
  failed: string;
  retry: string;
  partial: string;
  few: string;
  types: Record<TypeKey, TypeDetail>;
}

const ko: ReportText = {
  tabs: { summary: "요약", pattern: "내 패턴", score: "질문력", better: "더 잘 쓰기" },
  traits: "이런 특징이 있어요",
  strengths: "좋은 점",
  cautions: "놓치기 쉬운 점",
  fits: "잘 맞는 상황",
  whyTitle: "왜 이 유형인가요?",
  why: (n, total) => ({
    result: `질문 ${total}개 중 ${n}개가 완성된 결과나 답을 바로 요청했어요.`,
    process: `질문 ${total}개 중 ${n}개가 이유와 과정을 물었어요.`,
    delegate: `질문 ${total}개 중 ${n}개가 일을 통째로 맡겼어요.`,
    collab: `질문 ${total}개 중 ${n}개에 내 생각이나 초안이 들어 있었어요.`,
  }),
  yourQuestion: "근거가 된 내 질문",
  patternTitle: "나만의 질문 패턴",
  patternSub: "입력한 질문에서 반복해서 보인 모습이에요.",
  categoryTip: "다음엔",
  scoreTitle: "질문력",
  scoreSub: "AI가 질문마다 다섯 가지가 있는지 살피고, 점수는 개수를 세어 계산했어요.",
  scoreUnit: "점",
  scoreNote: "모든 질문에 다섯 가지가 다 필요한 건 아니에요. 간단한 정보를 찾을 때는 짧게 물어도 충분해요.",
  levels: [[70, "AI가 알아듣기 쉬운 질문을 해요"], [40, "조금만 더하면 훨씬 좋아져요"], [0, "한마디씩만 더해도 크게 달라져요"]],
  seen: (n, total) => `${total}개 중 ${n}개`,
  good: "잘한 질문",
  missing: "더하면 좋은 질문",
  habits: {
    context: { name: "상황 설명", desc: "배경이나 자료를 함께 알려줬나요?", how: "누가, 왜, 어떤 상황인지 한 문장을 먼저 적어 보세요." },
    goal: { name: "목표", desc: "무엇을 위한 답인지 분명한가요?", how: "“~하려고 해”처럼 답을 어디에 쓸지 알려 주세요." },
    format: { name: "답의 형식", desc: "길이, 말투, 구조를 정했나요?", how: "“5줄로”, “표로”, “정중하게”처럼 조건을 하나 붙여 보세요." },
    specific: { name: "구체성", desc: "대상과 범위가 또렷한가요?", how: "넓은 주제 대신 이름, 숫자, 기간, 오류 문구를 넣어 보세요." },
    engage: { name: "대화 활용", desc: "의견을 주고받는 질문인가요?", how: "내 생각을 먼저 말하고 “부족한 점은?”이라고 물어보세요." },
  },
  rewriteTitle: "이렇게 물어보면 더 좋아요",
  rewriteSub: "[ ] 안은 내 상황에 맞게 채우면 돼요.",
  before: "내 질문",
  after: "바꿔 본 질문",
  changes: "달라진 점",
  templateTitle: "나의 AI 사용 설명서",
  templateSub: "내가 자주 하는 요청에 맞춘 질문 틀이에요. 복사해서 빈칸만 채우세요.",
  copy: "복사",
  copied: "복사했어요",
  copyFailed: "복사하지 못했어요",
  actionTitle: "이번 주에 해볼 것",
  loading: "질문을 하나씩 살펴보며 자세한 분석을 쓰고 있어요… (약 20초)",
  failed: "자세한 분석을 불러오지 못했어요.",
  retry: "다시 불러오기",
  partial: "일부 분석을 불러오지 못했어요.",
  few: "질문이 적어 간단히 분석했어요. 질문을 6개 이상 넣으면 더 자세해져요.",
  types: {
    "result-delegate": {
      intro: "필요한 것을 빠르게 말하고, 완성된 결과를 받아 바로 쓰는 유형이에요. AI를 일을 맡길 수 있는 손 빠른 동료처럼 써요.",
      traits: ["짧고 분명한 한마디로 시작해요", "설명보다 완성된 글·코드·일정을 원해요", "한 번에 끝나는 답을 좋아해요"],
      strengths: ["시작이 빨라 시간을 많이 아껴요", "반복되는 일을 AI에게 잘 넘겨요"],
      cautions: ["설명이 짧으면 누구에게나 맞는 평범한 답이 나와요", "결과를 확인하지 않으면 틀린 내용을 그대로 쓸 수 있어요"],
      fits: ["메일·자소서 초안", "일정 짜기", "정리와 요약"],
    },
    "result-collab": {
      intro: "내 초안과 생각을 꺼내 놓고, AI와 함께 결과물을 다듬는 유형이에요. AI를 꼼꼼한 편집자처럼 써요.",
      traits: ["내가 쓴 글이나 아이디어를 함께 보여줘요", "고칠 방향을 직접 정해요", "마음에 들 때까지 다듬어요"],
      strengths: ["내 색깔이 살아 있는 결과가 나와요", "AI 답을 골라서 쓸 줄 알아요"],
      cautions: ["고치는 데 시간이 오래 걸릴 수 있어요", "처음 생각에 갇혀 새로운 방향을 놓칠 수 있어요"],
      fits: ["글 다듬기", "포트폴리오·발표 자료", "코드 개선"],
    },
    "process-delegate": {
      intro: "답 하나보다 왜 그런지, 어떻게 되는지를 알고 싶어 하는 유형이에요. AI를 언제든 물어볼 수 있는 선생님처럼 써요.",
      traits: ["“왜”, “차이가 뭐야”를 자주 물어요", "원리와 단계별 설명을 좋아해요", "설명은 AI에게 맡기고 이해에 집중해요"],
      strengths: ["배운 것을 다른 문제에도 쓸 수 있어요", "모르는 것을 그냥 넘기지 않아요"],
      cautions: ["그럴듯하지만 틀린 설명을 믿을 수 있어요", "이해한 것을 직접 말해보지 않으면 금방 잊어요"],
      fits: ["개념 공부", "오류 원인 찾기", "새로운 분야 알아보기"],
    },
    "process-collab": {
      intro: "내 생각을 말하고 AI의 의견을 들으며 답을 찾아가는 유형이에요. AI를 함께 고민하는 대화 상대로 써요.",
      traits: ["내 의견과 고민을 함께 이야기해요", "장단점과 다른 관점을 물어요", "여러 번 주고받으며 정리해요"],
      strengths: ["스스로 결정하는 데 도움을 받아요", "한쪽으로 치우친 생각을 점검해요"],
      cautions: ["AI가 내 의견에 맞장구만 칠 수 있어요", "이야기가 길어져 결론이 흐려질 수 있어요"],
      fits: ["진로·선택 고민", "기획과 아이디어", "설계 방향 정하기"],
    },
  },
};

const en: ReportText = {
  tabs: { summary: "Summary", pattern: "My patterns", score: "Question skills", better: "Do better" },
  traits: "What you tend to do",
  strengths: "Strengths",
  cautions: "Easy to miss",
  fits: "Works well for",
  whyTitle: "Why this type?",
  why: (n, total) => ({
    result: `${n} of ${total} questions asked for the finished result or answer.`,
    process: `${n} of ${total} questions asked for reasons or process.`,
    delegate: `${n} of ${total} questions handed the whole job over.`,
    collab: `${n} of ${total} questions included your own ideas or draft.`,
  }),
  yourQuestion: "Your questions behind this",
  patternTitle: "Your question patterns",
  patternSub: "What showed up repeatedly in the questions you entered.",
  categoryTip: "Next time",
  scoreTitle: "Question skills",
  scoreSub: "AI checks each question for five things. The score is simply counted from that.",
  scoreUnit: "",
  scoreNote: "Not every question needs all five. A short question is fine for a quick fact.",
  levels: [[70, "Your questions are easy for AI to follow"], [40, "A little more makes a big difference"], [0, "One extra line will change your answers"]],
  seen: (n, total) => `${n} of ${total}`,
  good: "Good example",
  missing: "Could use more",
  habits: {
    context: { name: "Background", desc: "Did you share the situation or material?", how: "Start with one line on who, why and what situation." },
    goal: { name: "Goal", desc: "Is it clear what the answer is for?", how: "Say where you'll use the answer." },
    format: { name: "Answer format", desc: "Did you set length, tone or structure?", how: "Add one condition, such as “in 5 lines” or “as a table”." },
    specific: { name: "Specificity", desc: "Is the subject concrete?", how: "Use names, numbers, dates or the exact error." },
    engage: { name: "Back-and-forth", desc: "Does it invite discussion?", how: "Share your view first, then ask what's missing." },
  },
  rewriteTitle: "Try asking it this way",
  rewriteSub: "Fill in the [ ] with your own details.",
  before: "Your question",
  after: "Rewritten",
  changes: "What changed",
  templateTitle: "Your AI manual",
  templateSub: "Templates for the requests you make most. Copy one and fill in the blanks.",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Couldn't copy",
  actionTitle: "Try this week",
  loading: "Reading each question and writing your detailed report… (about 20s)",
  failed: "Couldn't load the detailed report.",
  retry: "Try again",
  partial: "Part of the report couldn't be loaded.",
  few: "There were only a few questions, so this is brief. Add 6 or more for a fuller report.",
  types: {
    "result-delegate": {
      intro: "You say what you need and use the finished result right away. AI is a fast coworker you can hand things to.",
      traits: ["You start with one short, clear line", "You want finished text, code or plans", "You like answers that are done in one go"],
      strengths: ["You start fast and save time", "You hand off repetitive work well"],
      cautions: ["Short requests often get generic answers", "Unchecked results may contain mistakes"],
      fits: ["Email and cover letter drafts", "Planning", "Summaries"],
    },
    "result-collab": {
      intro: "You bring your draft and polish the result with AI. AI is your careful editor.",
      traits: ["You show your own text or ideas", "You decide what to change", "You refine until you like it"],
      strengths: ["Results keep your own voice", "You pick and choose from AI's answers"],
      cautions: ["Polishing can take a long time", "Your first idea can limit new directions"],
      fits: ["Editing", "Portfolios and slides", "Improving code"],
    },
    "process-delegate": {
      intro: "You want to know why and how, not just the answer. AI is a teacher you can always ask.",
      traits: ["You often ask why or what's the difference", "You like principles and steps", "You let AI explain and focus on understanding"],
      strengths: ["You can reuse what you learn", "You don't skip what you don't know"],
      cautions: ["A convincing explanation can still be wrong", "It fades if you don't explain it yourself"],
      fits: ["Learning concepts", "Finding causes of errors", "Exploring new fields"],
    },
    "process-collab": {
      intro: "You share your thoughts and find the answer by talking it through. AI is a thinking partner.",
      traits: ["You share opinions and worries", "You ask for pros, cons and other views", "You organize ideas over several turns"],
      strengths: ["It helps you decide for yourself", "You check one-sided thinking"],
      cautions: ["AI may simply agree with you", "Long talks can blur the conclusion"],
      fits: ["Career and life choices", "Planning and ideas", "Design decisions"],
    },
  },
};

export const REPORT_TEXT = { ko, en };
