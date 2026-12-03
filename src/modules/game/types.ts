// AI 맞히기 게임 — 브라우저와 서버가 같이 쓰는 타입·상수. 정답은 여기 없다(rounds.json은 서버만 읽는다).

export const GAME_MODELS = [
  { id: "openai/gpt-5-nano", name: "GPT-5 nano", brand: "chatgpt", color: "#2dd4a0" },
  { id: "google/gemini-2.5-flash-lite", name: "Gemini 2.5 Flash Lite", brand: "gemini", color: "#5aa2ff" },
  { id: "anthropic/claude-haiku-5.5", name: "Claude Haiku 5.5", brand: "claude", color: "#f0a060" },
] as const;
export type GameModelId = (typeof GAME_MODELS)[number]["id"];

export const ROUNDS_PER_GAME = 5;

export interface GameRound {
  id: string;
  question: string;
  answers: { id: string; text: string }[]; // 섞인 순서, 모델 이름 없음
}

export type Clue = "longest" | "shortest" | "list" | "emoji" | "exclaim";

export interface GuessResult {
  answers: { id: string; model: GameModelId; clues: Clue[] }[];
}
