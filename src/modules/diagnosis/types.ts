// 내 AI 사용 진단 — 브라우저와 서버가 같이 쓰는 타입·상수·순수 함수.

export const MIN_QUESTIONS = 3;
export const MAX_QUESTIONS = 15;
export const QUESTION_MAX = 500;

export const CATEGORY_KEYS = ["writing", "coding", "study", "work", "ideas", "life", "advice", "info", "other"] as const;
export type CategoryKey = (typeof CATEGORY_KEYS)[number];

export const HABIT_KEYS = ["context", "goal", "format"] as const;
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
}

export interface HabitStat {
  key: HabitKey;
  met: number; // 이 습관이 보인 질문 수
  missingIndex: number | null; // 안 보인 질문 하나 (근거)
}

export interface Diagnosis {
  type: TypeKey;
  total: number; // 분석한 질문 수
  resultCount: number; // 나머지는 과정 중시
  delegateCount: number; // 나머지는 함께 다듬기
  categories: { key: CategoryKey; count: number }[];
  strength: HabitStat | null;
  weaknesses: HabitStat[];
  summary: string;
  improvement: { index: number; rewritten: string; why: string } | null;
  compare: { index: number; reason: string }[];
}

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
