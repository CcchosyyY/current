import "server-only";
import { randomInt } from "node:crypto";
import rawRounds from "./rounds.json";
import { GAME_MODELS, ROUNDS_PER_GAME, type Clue, type GameModelId, type GameRound, type GuessResult } from "./types";

/**
 * AI 맞히기 게임. 답은 미리 만든 실제 모델의 답(scripts/generate-game-rounds.mjs)이고
 * 게임 중에는 모델을 부르지 않는다(R-29). 정답은 추측을 낸 뒤에만 보낸다(R-38).
 */

interface StoredRound {
  id: string;
  question: string;
  answers: { id: string; model: string; text: string }[];
}

// 답 안에 모델·회사 이름이 드러나는 판은 내지 않는다 (R-42)
const LEAK = /gpt|open\s?ai|오픈\s?ai|챗지피티|gemini|제미나이|google|구글|claude|클로드|anthropic|앤트로픽|앤스로픽/i;
const ROUNDS: StoredRound[] = (rawRounds as StoredRound[]).filter(
  (r) =>
    GAME_MODELS.every((m) => r.answers.filter((a) => a.model === m.id).length === 1) &&
    r.answers.length === GAME_MODELS.length &&
    !r.answers.some((a) => LEAK.test(a.text)),
);

function shuffle<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** 새 게임 5판. 이미 본 판(seen)은 뒤로 미룬다 */
export function drawRounds(seen: Set<string>): GameRound[] {
  const fresh = shuffle(ROUNDS.filter((r) => !seen.has(r.id)));
  const again = shuffle(ROUNDS.filter((r) => seen.has(r.id)));
  return [...fresh, ...again].slice(0, ROUNDS_PER_GAME).map((r) => ({
    id: r.id,
    question: r.question,
    answers: shuffle(r.answers).map(({ id, text }) => ({ id, text })),
  }));
}

function clues(round: StoredRound, index: number): Clue[] {
  const lengths = round.answers.map((a) => a.text.length);
  const text = round.answers[index].text;
  const out: Clue[] = [];
  if (lengths[index] === Math.max(...lengths)) out.push("longest");
  if (lengths[index] === Math.min(...lengths)) out.push("shortest");
  if (/^\s*([-*•]|\d+[.)])\s/m.test(text)) out.push("list");
  if (/\p{Extended_Pictographic}/u.test(text)) out.push("emoji");
  if ((text.match(/!/g)?.length ?? 0) >= 2) out.push("exclaim");
  return out;
}

/** 추측을 받은 뒤의 정답. 그 판의 답 3개를 모두 짝지은 게 아니면 null */
export function reveal(roundId: string, guesses: Record<string, string>): GuessResult | null {
  const round = ROUNDS.find((r) => r.id === roundId);
  if (!round) return null;
  const guessed = round.answers.map((a) => guesses[a.id]);
  if (guessed.some((g) => !GAME_MODELS.some((m) => m.id === g)) || new Set(guessed).size !== guessed.length) return null;
  return {
    answers: round.answers.map((a, i) => ({ id: a.id, model: a.model as GameModelId, clues: clues(round, i) })),
  };
}
