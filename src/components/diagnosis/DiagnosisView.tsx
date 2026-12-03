"use client";

import { useMemo, useRef, useState } from "react";
import { Copy, Loader2, Lock, Sparkles, X } from "lucide-react";
import { useToast } from "@/lib/hooks/useToast";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  MAX_QUESTIONS,
  MIN_QUESTIONS,
  QUESTION_MAX,
  parseQuestions,
  type Diagnosis,
  type TypeKey,
} from "@/modules/diagnosis/types";
import DiagnosisResult from "./DiagnosisResult";

// 내 AI 사용 진단: 질문 붙여넣기 → 확인 → 분석 → 결과. 질문은 이 화면(메모리)에만 있다.

interface Result {
  data: Diagnosis;
  questions: string[];
}
// 비교하러 갔다가 뒤로 와도 결과가 남게 (메모리에만 — 새로고침하면 사라진다)
let lastResult: Result | null = null;

export default function DiagnosisView({ sharedType }: { sharedType: TypeKey | null }) {
  const { locale, m } = useLocale();
  const t = m.diagnosis;
  const { showToast } = useToast();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(lastResult);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const parsed = useMemo(() => parseQuestions(text), [text]);
  const questions = parsed.slice(0, MAX_QUESTIONS);
  const tooLong = questions.filter((q) => q.length > QUESTION_MAX).length;
  const ready = questions.length >= MIN_QUESTIONS && tooLong === 0 && !busy;

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(t.extractPrompt);
      showToast(t.promptCopied, "success");
    } catch {
      showToast(t.copyFailed, "error");
    }
  }

  function removeQuestion(i: number) {
    // 번호를 다시 매겨 넣는다 — 여러 줄짜리 질문도 한 질문으로 남는다
    const rest = parsed.filter((_, j) => j !== i);
    setText(rest.length >= 2 ? rest.map((q, n) => `${n + 1}. ${q}`).join("\n") : rest.join(" ").replace(/\n/g, " "));
  }

  async function analyze() {
    if (!ready) return;
    setBusy(true);
    try {
      const res = await fetch("/api/diagnosis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questions, locale }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.data) {
        showToast(t.errors[json?.error?.code] ?? t.failed, "error");
        return;
      }
      lastResult = { data: json.data as Diagnosis, questions };
      setResult(lastResult);
      inputRef.current?.closest("main")?.scrollTo({ top: 0 });
    } catch {
      showToast(t.failed, "error");
    } finally {
      setBusy(false);
    }
  }

  function restart() {
    lastResult = null;
    setResult(null);
  }

  if (result) {
    return <DiagnosisResult data={result.data} questions={result.questions} onRestart={restart} />;
  }

  const shared = sharedType ? t.types[sharedType] : null;
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {shared && (
        <div className="rounded-2xl border border-primary/40 bg-primary/10 p-5 text-center">
          <p className="text-sm text-text-secondary">{t.friendIs}</p>
          <p className="mt-1 font-heading text-2xl font-bold text-text-primary">
            {shared.emoji} {shared.name}
          </p>
          <p className="mt-1 text-sm text-text-secondary">{t.yourTurn}</p>
        </div>
      )}

      <div>
        <h1 className="font-heading text-3xl font-bold text-text-primary">{t.title}</h1>
        <p className="mt-2 text-base text-text-secondary">{t.sub}</p>
      </div>

      <div className="space-y-4 rounded-2xl border border-border-subtle bg-bg-card p-5 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-bg-page/50 p-4">
          <div className="min-w-0 flex-1 basis-64">
            <p className="text-sm font-semibold text-text-primary">{t.helpTitle}</p>
            <p className="mt-0.5 text-sm text-text-tertiary">{t.helpBody}</p>
          </div>
          <button
            onClick={copyPrompt}
            className="flex items-center gap-2 rounded-lg border border-border-strong px-3.5 py-2 text-sm font-medium text-text-primary hover:border-primary cursor-pointer"
          >
            <Copy size={14} /> {t.copyPrompt}
          </button>
        </div>

        <label className="block">
          <span className="text-sm font-semibold text-text-primary">{t.inputLabel(MIN_QUESTIONS, MAX_QUESTIONS)}</span>
          <textarea
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={8}
            maxLength={10_000}
            disabled={busy}
            placeholder={t.placeholder}
            className="mt-2 w-full resize-y rounded-xl border border-border-subtle bg-bg-page p-4 text-base leading-relaxed text-text-primary outline-none placeholder:text-text-tertiary focus:border-primary/60"
          />
        </label>

        {questions.length > 0 && (
          <div>
            <p className="mb-2 text-sm text-text-tertiary">
              {t.found(questions.length)}
              {parsed.length > MAX_QUESTIONS && ` · ${t.onlyFirst(MAX_QUESTIONS)}`}
            </p>
            <ul className="space-y-1.5">
              {questions.map((q, i) => (
                <li key={`${i}-${q}`} className="flex items-start gap-3 rounded-lg bg-bg-surface/40 px-3 py-2 text-sm">
                  <span className="font-mono text-text-tertiary">{i + 1}</span>
                  <span className="line-clamp-2 min-w-0 flex-1 break-words text-text-secondary">
                    {q}
                    {q.length > QUESTION_MAX && <span className="ml-2 text-warning">{t.tooLong(QUESTION_MAX)}</span>}
                  </span>
                  <button
                    onClick={() => removeQuestion(i)}
                    disabled={busy}
                    aria-label={t.remove(i + 1)}
                    className="text-text-tertiary hover:text-text-primary cursor-pointer"
                  >
                    <X size={14} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <p className="flex items-start gap-2 text-sm text-text-tertiary">
          <Lock size={14} className="mt-0.5 shrink-0" />
          {t.privacy}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => setText(t.sample)}
            disabled={busy}
            className="text-sm text-text-secondary underline underline-offset-4 hover:text-text-primary cursor-pointer"
          >
            {t.trySample}
          </button>
          <button
            onClick={analyze}
            disabled={!ready}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-violet-500 px-6 py-3 text-base font-semibold text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            {busy ? <Loader2 size={17} className="animate-spin" /> : <Sparkles size={17} />}
            {busy ? t.analyzing : t.analyze}
          </button>
        </div>
      </div>
    </div>
  );
}
