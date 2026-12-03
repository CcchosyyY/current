"use client";

import { useRef, useState } from "react";
import localFont from "next/font/local";
import { useShare } from "@/lib/hooks/useShare";
import { useToast } from "@/lib/hooks/useToast";
import { useMessages } from "@/lib/i18n/LocaleProvider";
import { GAME_MODELS, ROUNDS_PER_GAME, type GameModelId, type GameRound, type GuessResult } from "@/modules/game/types";
import PixelRobot from "./PixelRobot";
import PixelScene from "./PixelScene";
import s from "./game.module.css";

// AI 맞히기 게임: 시작 → 5판(짝짓기 → 정답 공개) → 결과. 점수는 저장하지 않는다.
// 글꼴: 읽는 글은 사이트 글꼴, 제목·A/B/C·점수만 Galmuri14 (SIL OFL, src/assets/fonts). 픽셀 글꼴은 15px의 배수로만 쓴다.

const pixel = localFont({ src: "../../assets/fonts/Galmuri14.woff2", variable: "--pixel-font", preload: false, display: "swap" });

const LETTERS = "ABC";
const LETTER_COLORS = ["#b58cff", "#ff8fc0", "#ffd166"];
const SEEN_KEY = "current:game-seen";
const modelOf = (id: GameModelId) => GAME_MODELS.find((m) => m.id === id)!;

interface Played {
  hits: GameModelId[]; // 맞힌 모델
  favorite: GameModelId | null;
}

function loadSeen(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(SEEN_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
function saveSeen(id: string) {
  try {
    // 문제를 다 보면 오래된 것부터 잊는다
    localStorage.setItem(SEEN_KEY, JSON.stringify([...loadSeen().filter((x) => x !== id), id].slice(-40)));
  } catch {}
}

export default function GamePanel({ active, onCompare }: { active: boolean; onCompare: () => void }) {
  const m = useMessages();
  const t = m.game;
  const { showToast } = useToast();
  const { share } = useShare({ onSuccess: () => showToast(m.article.linkCopied, "success") });
  const scrollRef = useRef<HTMLDivElement>(null);

  const [rounds, setRounds] = useState<GameRound[]>([]);
  const [index, setIndex] = useState(0);
  const [played, setPlayed] = useState<Played[]>([]);
  const [guesses, setGuesses] = useState<Record<string, GameModelId>>({});
  const [favorite, setFavorite] = useState<string | null>(null);
  const [result, setResult] = useState<GuessResult | null>(null);
  const [finished, setFinished] = useState(false);
  const [busy, setBusy] = useState(false);

  const round: GameRound | undefined = rounds[index];
  const score = played.reduce((n, p) => n + p.hits.length, 0);
  const toTop = () => scrollRef.current?.scrollTo({ top: 0 });

  function resetRound() {
    setGuesses({});
    setFavorite(null);
    setResult(null);
    toTop();
  }

  async function start() {
    setBusy(true);
    try {
      const res = await fetch(`/api/game?seen=${loadSeen().join(",")}`);
      const json = await res.json().catch(() => null);
      if (!res.ok || !Array.isArray(json?.data) || json.data.length === 0) throw new Error();
      setRounds(json.data as GameRound[]);
      setIndex(0);
      setPlayed([]);
      setFinished(false);
      resetRound();
    } catch {
      showToast(t.failed, "error");
    } finally {
      setBusy(false);
    }
  }

  function guess(answerId: string, model: GameModelId) {
    setGuesses((prev) => {
      const next = { ...prev };
      // 한 모델은 한 답에만: 다른 답에 붙어 있었으면 떼어 온다
      for (const k of Object.keys(next)) if (next[k] === model) delete next[k];
      if (prev[answerId] !== model) next[answerId] = model;
      return next;
    });
  }

  async function submit() {
    if (!round || busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/game/guess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roundId: round.id, guesses }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.data) throw new Error();
      const data = json.data as GuessResult;
      setResult(data);
      setPlayed((prev) => [
        ...prev,
        {
          hits: data.answers.filter((a) => guesses[a.id] === a.model).map((a) => a.model),
          favorite: data.answers.find((a) => a.id === favorite)?.model ?? null,
        },
      ]);
      saveSeen(round.id);
    } catch {
      showToast(t.failed, "error");
    } finally {
      setBusy(false);
    }
  }

  function next() {
    if (index + 1 >= rounds.length) {
      setFinished(true);
      toTop();
    } else {
      setIndex(index + 1);
      resetRound();
    }
  }

  const hitsThisRound = result && round ? result.answers.filter((a) => guesses[a.id] === a.model).length : 0;

  return (
    <section className={`${pixel.variable} ${s.root} relative h-full overflow-hidden bg-[#0b0a24]`}>
      <PixelScene active={active} />
      <div ref={scrollRef} className="relative h-full overflow-y-auto lg:px-[120px]">
        {/* 문제 화면은 창 높이 안에 맞춘다 — 자리가 모자라면 답 글만 안에서 스크롤되고 버튼은 늘 보인다 */}
        <div className={`mx-auto flex min-h-full max-w-[1180px] flex-col justify-center px-6 py-3 ${round && !finished ? "md:h-full" : ""}`}>
          {finished ? (
            <Result
              score={score}
              played={played}
              busy={busy}
              onAgain={start}
              onCompare={onCompare}
              onShare={(title) => share(t.shareText(title, score, rounds.length * GAME_MODELS.length), `${window.location.origin}/?view=game`)}
            />
          ) : !round ? (
            <div className="text-center">
              <div className="mb-6 flex items-end justify-center gap-6">
                <PixelRobot color={GAME_MODELS[0].color} size={96} className={s.bob} />
                <PixelRobot color="#b58cff" size={160} hat className={s.bob} />
                <PixelRobot color={GAME_MODELS[2].color} size={96} className={s.bob} />
              </div>
              <h1 className={s.title}>{t.title}</h1>
              <p className="mx-auto mt-6 max-w-xl whitespace-pre-line [text-shadow:2px_2px_0_#0b0820]">{t.intro(ROUNDS_PER_GAME)}</p>
              <button onClick={start} disabled={busy} className={`${s.button} mt-8`}>
                ▶ {busy ? t.loading : t.start}
              </button>
              <p className={`${s.small} ${s.blink} mt-5 text-[#ffcf6b] [text-shadow:2px_2px_0_#0b0820]`}>{t.noLogin}</p>
            </div>
          ) : (
            <div className="flex min-h-0 flex-col">
              <div className={`${s.box} flex shrink-0 items-center gap-5 px-5 py-2`}>
                <PixelRobot color="#b58cff" hat size={64} className="shrink-0" face={!result ? "idle" : hitsThisRound === 3 ? "happy" : hitsThisRound === 0 ? "sad" : "idle"} />
                <div className="min-w-0 flex-1">
                  <p className={`${s.small} text-[#a798ff]`}>{result ? t.hits(hitsThisRound) : t.whoWrote}</p>
                  <h2 className="text-[18px] font-bold break-keep md:text-[24px] md:leading-[1.4]">“{round.question}”</h2>
                </div>
                <div className={`${s.pixel} flex shrink-0 flex-col items-end gap-1.5`}>
                  <span>
                    ROUND {index + 1}/{rounds.length}
                  </span>
                  <span className="flex gap-1" aria-hidden>
                    {rounds.map((r, i) => (
                      <span key={r.id} className="h-2 w-4" style={{ background: i < played.length ? "#ffcf6b" : "#33286f" }} />
                    ))}
                  </span>
                  <span className="text-[#ffcf6b]">
                    SCORE {String(score).padStart(2, "0")}/{rounds.length * GAME_MODELS.length}
                  </span>
                </div>
              </div>

              <div className="mt-3 grid min-h-0 gap-3 md:grid-cols-3 md:grid-rows-[minmax(0,1fr)]">
                {round.answers.map((a, i) => {
                  const revealed = result?.answers.find((x) => x.id === a.id);
                  const guessed = guesses[a.id];
                  const correct = revealed ? revealed.model === guessed : null;
                  return (
                    <div key={a.id} className={`${s.box} ${correct === true ? s.right : correct === false ? s.wrong : ""} flex min-h-0 flex-col p-3`}>
                      <div className="mb-1 flex shrink-0 items-center gap-3">
                        <PixelRobot
                          color={revealed ? modelOf(revealed.model).color : LETTER_COLORS[i]}
                          face={correct === null ? "idle" : correct ? "happy" : "sad"}
                          size={32}
                        />
                        <span className={s.big} style={{ color: LETTER_COLORS[i] }}>
                          {LETTERS[i]}
                        </span>
                        <button
                          onClick={() => setFavorite(favorite === a.id ? null : a.id)}
                          disabled={!!result}
                          aria-pressed={favorite === a.id}
                          aria-label={t.favorite(LETTERS[i])}
                          title={t.favorite(LETTERS[i])}
                          className={`${s.heart} ${favorite === a.id ? s.heartOn : ""} ml-auto`}
                        >
                          <Heart on={favorite === a.id} />
                        </button>
                      </div>
                      <p className="min-h-[48px] flex-1 overflow-y-auto break-keep whitespace-pre-line pr-1 [scrollbar-width:thin] break-words">{a.text}</p>

                      {revealed ? (
                        <div className={`${s.pop} mt-2 min-h-[110px] shrink-0 border-t-[3px] border-[#33286f] pt-2`}>
                          <p className="font-bold" style={{ color: modelOf(revealed.model).color }}>
                            {correct ? "○" : "×"} {modelOf(revealed.model).name}
                          </p>
                          {!correct && guessed && <p className={`${s.small} text-[#ff8fa3]`}>{t.yourGuess(modelOf(guessed).name)}</p>}
                          {revealed.clues.length > 0 && (
                            <p className={`${s.small} mt-1 text-[#b9aef0]`}>{revealed.clues.map((c) => t.clues[c]).join(" · ")}</p>
                          )}
                        </div>
                      ) : (
                        <div className="mt-2 min-h-[110px] shrink-0 space-y-1" role="group" aria-label={t.pickFor(LETTERS[i])}>
                          {GAME_MODELS.map((model) => {
                            const on = guessed === model.id;
                            const elsewhere = !on && Object.values(guesses).includes(model.id);
                            return (
                              <button
                                key={model.id}
                                onClick={() => guess(a.id, model.id)}
                                disabled={busy}
                                aria-pressed={on}
                                className={`${s.choice} ${s.small}`}
                                style={{
                                  ...(on ? { borderColor: model.color, background: `color-mix(in srgb, ${model.color} 28%, #120e36)` } : {}),
                                  opacity: elsewhere ? 0.45 : 1,
                                }}
                              >
                                <span className="h-3 w-3 shrink-0" style={{ background: model.color }} />
                                {model.name}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 flex shrink-0 flex-wrap items-center justify-between gap-4">
                <p className={`${s.box} ${s.small} px-4 py-2 text-[#d5ccff]`}>{result ? t.realAnswers : t.favoriteHint}</p>
                {result ? (
                  <button onClick={next} className={s.button}>
                    {index + 1 >= rounds.length ? t.seeResult : t.next} ▶
                  </button>
                ) : (
                  <button onClick={submit} disabled={busy || Object.keys(guesses).length < GAME_MODELS.length} className={s.button}>
                    {t.check} ▶
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function Heart({ on }: { on: boolean }) {
  const c = on ? "#ff5f7a" : "#a798ff";
  return (
    <svg width="28" height="28" viewBox="0 0 14 14" shapeRendering="crispEdges" aria-hidden>
      <path fill={c} d="M2 2h4v1h2V2h4v1h1v4h-1v1h-1v1h-1v1H9v1H8v1H6v-1H5v-1H4V9H3V8H2V7H1V3h1z" />
      {on && <path fill="#ffb3c1" d="M3 3h2v1H4v1H3z" />}
    </svg>
  );
}

function Result({
  score,
  played,
  busy,
  onAgain,
  onCompare,
  onShare,
}: {
  score: number;
  played: Played[];
  busy: boolean;
  onAgain: () => void;
  onCompare: () => void;
  onShare: (title: string) => void;
}) {
  const t = useMessages().game;
  const total = played.length * GAME_MODELS.length;
  const ratio = total ? score / total : 0;
  // 찍으면 평균 1/3 — 칭호는 그보다 높은 데서부터
  const rank = ratio >= 0.85 ? 3 : ratio >= 0.6 ? 2 : ratio >= 0.4 ? 1 : 0;
  const favorites = GAME_MODELS.map((model) => ({ model, n: played.filter((p) => p.favorite === model.id).length }));
  const max = Math.max(...favorites.map((f) => f.n));
  const top = favorites.filter((f) => f.n === max && max > 0);

  return (
    <div className="mx-auto w-full max-w-[820px]">
      <div className={`${s.box} ${s.pop} px-6 py-4 text-center`}>
        <PixelRobot color="#b58cff" hat size={64} face={rank >= 2 ? "happy" : rank === 0 ? "sad" : "idle"} className={`${s.bob} mx-auto`} />
        <p className="mt-2 text-[#a798ff]">{t.yourRank}</p>
        <h2 className={s.title}>{t.ranks[rank]}</h2>
        <p className={`${s.big} mt-2 text-[#ffcf6b]`}>{t.score(score, total)}</p>
        <p className={`${s.small} mt-2 text-[#b9aef0]`}>{t.chance(Math.round(total / 3))}</p>
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div className={`${s.box} p-4`}>
          <p className="mb-3">{t.perModel}</p>
          {GAME_MODELS.map((model) => {
            const n = played.filter((p) => p.hits.includes(model.id)).length;
            return (
              <div key={model.id} className={`${s.small} mb-3`}>
                <div className="flex justify-between">
                  <span>{model.name}</span>
                  <span>{n}/{played.length}</span>
                </div>
                <div className="mt-1 flex gap-1">
                  {played.map((_, i) => (
                    <span key={i} className="h-3 flex-1" style={{ background: i < n ? model.color : "#33286f" }} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <div className={`${s.box} flex flex-col p-4`}>
          <p className="mb-3">{t.blindFavorite}</p>
          {top.length > 0 ? (
            <div className="flex flex-1 flex-wrap items-center gap-4">
              {top.map(({ model, n }) => (
                <div key={model.id} className="flex items-center gap-2">
                  <PixelRobot color={model.color} size={64} face="happy" />
                  <div>
                    <p style={{ color: model.color }}>{model.name}</p>
                    <p className={s.small}>{t.times(n)}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className={`${s.small} flex-1 text-[#b9aef0]`}>{t.noFavorite}</p>
          )}
          <button onClick={onCompare} className={`${s.button} mt-4 w-full`}>
            {t.compare} ▶
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap justify-center gap-4">
        <button onClick={onAgain} disabled={busy} className={`${s.button} ${s.ghost}`}>
          {t.again}
        </button>
        <button onClick={() => onShare(t.ranks[rank])} className={`${s.button} ${s.ghost}`}>
          {t.share}
        </button>
      </div>
    </div>
  );
}
