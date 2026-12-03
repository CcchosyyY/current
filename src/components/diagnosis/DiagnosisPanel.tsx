"use client";

import { useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { FileText, Loader2, Lock, Sparkles } from "lucide-react";
import LabBackdrop from "@/components/home/LabBackdrop";
import { useToast } from "@/lib/hooks/useToast";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { setComparePrefill } from "@/lib/compare-prefill";
import {
  MAX_QUESTIONS,
  MIN_QUESTIONS,
  QUESTION_MAX,
  isTypeKey,
  parseQuestions,
  type Diagnosis,
  type DiagnosisReport,
} from "@/modules/diagnosis/types";
import DiagnosisResult from "./DiagnosisResult";
import PromptModal from "./PromptModal";

// 내 AI 사용 진단: 질문 붙여넣기 → 분석 → 결과. 홈 가로 슬라이드의 패널 (비교 화면과 같은 디자인).
// 질문은 이 화면(메모리)에만 있다.

interface Result {
  data: Diagnosis;
  questions: string[];
  report: DiagnosisReport | null;
}
// 다른 페이지에 갔다 와도 결과가 남게 (메모리에만 — 새로고침하면 사라진다)
let lastResult: Result | null = null;

export default function DiagnosisPanel({ onCompare }: { onCompare: () => void }) {
  const { locale, m } = useLocale();
  const t = m.diagnosis;
  const { showToast } = useToast();
  const type = useSearchParams().get("type"); // 공유 링크로 들어온 친구의 유형
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [reportBusy, setReportBusy] = useState(false);
  const runRef = useRef(0); // 다시 하기를 누르면 늦게 온 리포트를 버린다
  const [promptOpen, setPromptOpen] = useState(false);
  const [result, setResult] = useState<Result | null>(lastResult);
  const scrollRef = useRef<HTMLElement>(null);

  const parsed = useMemo(() => parseQuestions(text), [text]);
  const questions = parsed.slice(0, MAX_QUESTIONS);
  const tooLongAt = questions.findIndex((q) => q.length > QUESTION_MAX);
  const ready = questions.length >= MIN_QUESTIONS && tooLongAt < 0 && !busy;
  const shared = isTypeKey(type) ? t.types[type] : null;

  function show(next: Result | null) {
    runRef.current++;
    setReportBusy(false);
    lastResult = next;
    setResult(next);
    scrollRef.current?.scrollTo({ top: 0 });
  }

  // 유형·점수를 먼저 보여주고, 자세한 리포트는 뒤이어 채운다
  async function loadReport(base: Result) {
    const run = runRef.current;
    setReportBusy(true);
    let report: DiagnosisReport | null = null;
    try {
      const res = await fetch("/api/diagnosis/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questions: base.questions, type: base.data.type, labels: base.data.labels, locale }),
      });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.data) report = json.data as DiagnosisReport;
    } catch {}
    if (run !== runRef.current) return;
    setReportBusy(false);
    if (report) {
      lastResult = { ...base, report };
      setResult(lastResult);
    }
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
      const next = { data: json.data as Diagnosis, questions, report: null };
      show(next);
      void loadReport(next);
    } catch {
      showToast(t.failed, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section ref={scrollRef} className="relative h-full overflow-y-auto bg-[#07070C] lg:px-[140px]">
      <LabBackdrop />
      <div className="relative mx-auto flex min-h-full max-w-[67rem] flex-col justify-center px-6 py-6">
        <p className="mb-3 font-mono text-[11px] tracking-[0.3em] text-primary-light">{t.eyebrow}</p>
        <h1 className="font-heading text-3xl md:text-4xl font-bold leading-tight text-white">
          {t.heroA}{" "}
          <span className="bg-gradient-to-r from-primary-light to-violet-400 bg-clip-text text-transparent">{t.heroB}</span>
        </h1>
        <p className="mt-3 text-sm text-text-secondary">{t.sub}</p>

        <div className="mt-5">
          {result ? (
            <DiagnosisResult
              data={result.data}
              questions={result.questions}
              report={result.report}
              reportBusy={reportBusy}
              onLoadReport={() => loadReport(result)}
              onCompare={(question) => {
                setComparePrefill(question);
                onCompare();
              }}
              onRestart={() => show(null)}
            />
          ) : (
            <div className="space-y-5">
              {shared && (
                <p className="rounded-2xl border border-primary/40 bg-primary/10 px-5 py-4 text-center text-sm text-text-secondary">
                  {t.friendIs}{" "}
                  <b className="font-heading text-lg text-text-primary">
                    {shared.emoji} {shared.name}
                  </b>
                  . {t.yourTurn}
                </p>
              )}

              <div className="space-y-5 rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl md:px-9 md:py-6">
                <div>
                  <StepLabel step="01">{t.helpTitle}</StepLabel>
                  <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-white/10 bg-black/30 px-5 py-3">
                    <p className="min-w-0 flex-1 basis-64 text-sm leading-relaxed text-text-secondary">{t.helpBody}</p>
                    <button
                      onClick={() => setPromptOpen(true)}
                      aria-haspopup="dialog"
                      className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-text-primary hover:border-white/30 cursor-pointer"
                    >
                      <FileText size={15} /> {t.viewPrompt}
                    </button>
                  </div>
                </div>

                <div>
                  <StepLabel step="02">{t.inputLabel(MIN_QUESTIONS, MAX_QUESTIONS)}</StepLabel>
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={7}
                    maxLength={10_000}
                    disabled={busy}
                    aria-label={t.inputLabel(MIN_QUESTIONS, MAX_QUESTIONS)}
                    placeholder={t.placeholder}
                    className="w-full resize-y rounded-2xl border border-white/10 bg-black/30 p-5 font-mono text-[15px] leading-relaxed text-text-primary outline-none placeholder:text-text-tertiary focus:border-primary/60"
                  />
                  {questions.length > 0 && (
                    <p className="mt-3 text-sm text-text-tertiary">
                      {t.found(questions.length)}
                      {parsed.length > MAX_QUESTIONS && ` · ${t.onlyFirst(MAX_QUESTIONS)}`}
                      {tooLongAt >= 0 && <span className="ml-2 text-amber-400">{t.tooLong(tooLongAt + 1, QUESTION_MAX)}</span>}
                    </p>
                  )}
                </div>

                <div className="space-y-3 border-t border-white/10 pt-4">
                  <p className="flex items-start gap-2 text-sm text-text-tertiary">
                    <Lock size={14} className="mt-0.5 shrink-0" />
                    {t.privacy}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <button
                      onClick={() => setText(t.sample)}
                      disabled={busy}
                      className="rounded-xl border border-dashed border-white/15 px-4 py-2.5 text-sm text-text-tertiary hover:border-white/30 hover:text-text-secondary cursor-pointer"
                    >
                      {t.trySample}
                    </button>
                    <button
                      onClick={analyze}
                      disabled={!ready}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-violet-500 px-7 py-3.5 text-base font-semibold text-white shadow-[0_0_30px_-5px] shadow-primary/60 disabled:opacity-40 disabled:shadow-none cursor-pointer disabled:cursor-not-allowed"
                    >
                      {busy ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
                      {busy ? t.analyzing : t.analyze}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      {promptOpen && <PromptModal onClose={() => setPromptOpen(false)} />}
    </section>
  );
}

function StepLabel({ step, children }: { step: string; children: React.ReactNode }) {
  return (
    <p className="mb-2.5 flex items-center gap-2.5 text-base font-medium text-text-secondary">
      <span className="font-mono text-sm text-primary-light">{step}</span>
      {children}
    </p>
  );
}
