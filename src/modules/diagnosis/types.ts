// 내 AI 사용 진단 — 브라우저와 서버가 같이 쓰는 타입·상수·순수 함수.

export const MIN_QUESTIONS = 3;
export const MAX_QUESTIONS = 15;
export const QUESTION_MAX = 500;

export const CATEGORY_KEYS = ["writing", "coding", "study", "work", "ideas", "life", "advice", "info", "other"] as const;
export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export const HABIT_KEYS = ["context", "goal", "format", "specific", "engage"] as const;
export type HabitKey = (typeof HABIT_KEYS)[number];

/** 유형 = 답변 스타일(결과/과정) × 사용 방식(맡기기/함께) */
export const TYPE_KEYS = ["result-delegate", "result-collab", "process-delegate", "process-collab"] as const;
export type TypeKey = (typeof TYPE_KEYS)[number];
export function isTypeKey(v: unknown): v is TypeKey {
  return TYPE_KEYS.includes(v as TypeKey);
}

/** 질문 하나에 대한 판정 AI의 분류 (계산은 전부 코드가 한다) */
export interface QuestionLabel {
  index: number;
  valid: boolean; // AI에게 한 요청·질문인가
  category: CategoryKey;
  style: "result" | "process";
  mode: "delegate" | "collab";
  context: boolean;
  goal: boolean;
  format: boolean;
  specific: boolean;
  engage: boolean;
}

export interface HabitStat {
  key: HabitKey;
  met: number; // 이 습관이 보인 질문 수
  metIndex: number | null; // 보인 질문 하나 (근거)
  missingIndex: number | null; // 안 보인 질문 하나 (근거)
}

export interface CategoryStat {
  key: CategoryKey;
  count: number;
  habits: Record<HabitKey, number>; // 이 분야 질문 중 습관이 보인 수
}

/** 1차 결과: 유형·비율·점수. 전부 코드가 계산 */
export interface Diagnosis {
  type: TypeKey;
  total: number; // 분석한 질문 수
  resultCount: number; // 나머지는 과정 중시
  delegateCount: number; // 나머지는 함께 다듬기
  evidence: { style: number[]; mode: number[] }; // 유형을 정한 쪽의 질문 번호 (최대 2개씩)
  categories: CategoryStat[];
  habits: HabitStat[]; // HABIT_KEYS 순서
  score: number; // 질문력 = 다섯 항목 비율의 평균 (0~100)
  labels: QuestionLabel[]; // 2차 리포트가 같은 분류를 쓰도록 넘긴다
  summary: string;
  compare: { index: number; reason: string }[];
}

/** 2차 결과: 판정 AI가 쓴 자세한 설명. 근거 질문 번호가 실제로 있는 것만 남긴다 */
export interface DiagnosisReport {
  patterns: { title: string; body: string; indexes: number[] }[];
  categories: { key: CategoryKey; habit: string; tip: string; index: number }[];
  rewrites: { index: number; rewritten: string; changes: string[] }[];
  templates: { title: string; text: string; when: string }[];
  actions: { title: string; body: string }[];
  partial: boolean; // 절반만 만들어졌으면 true
}

/** 이보다 적으면 패턴을 말하기 어렵다 */
export const FEW_QUESTIONS = 6;

/** 붙여넣은 글 → 질문 목록. 번호 목록이면 번호마다, 아니면 줄마다 한 질문 */
export function parseQuestions(text: string): string[] {
  const numbered = /^\s*\d{1,2}[.)]\s+/;
  const bullet = /^\s*[-*•]\s+/;
  const lines = text.split(/\r?\n/);
  const out: string[] = [];
  if (lines.filter((l) => numbered.test(l)).length >= 2) {
    let started = false; // 첫 번호 앞의 머리말("다음은 …입니다")은 버린다
    let open = false; // 빈 줄 뒤의 맺음말도 버린다
    for (const l of lines) {
      if (numbered.test(l)) {
        out.push(l.replace(numbered, "").trim());
        started = open = true;
      } else if (!l.trim()) {
        open = false;
      } else if (started && open) {
        out[out.length - 1] += `\n${l.trim()}`;
      }
    }
  } else {
    for (const l of lines) out.push(l.replace(bullet, "").trim());
  }
  const unquoted = out.map((q) => q.replace(/^["“'](.+)["”']$/, "$1").trim()).filter(Boolean);
  return [...new Set(unquoted)];
}
