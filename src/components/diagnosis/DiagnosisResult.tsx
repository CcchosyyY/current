"use client";

import { useRouter } from "next/navigation";
import { ArrowRight, Check, FlaskConical, RotateCcw, Share2, TriangleAlert } from "lucide-react";
import { useShare } from "@/lib/hooks/useShare";
import { useToast } from "@/lib/hooks/useToast";
import { useMessages } from "@/lib/i18n/LocaleProvider";
import { setComparePrefill } from "@/lib/compare-prefill";
import type { Diagnosis } from "@/modules/diagnosis/types";

const percent = (n: number, total: number) => Math.round((n / total) * 100);

export default function DiagnosisResult({
  data,
  questions,
  onRestart,
}: {
  data: Diagnosis;
  questions: string[];
  onRestart: () => void;
}) {
  const m = useMessages();
  const t = m.diagnosis;
  const router = useRouter();
  const { showToast } = useToast();
  const { share } = useShare({ onSuccess: () => showToast(m.article.linkCopied, "success") });
  const type = t.types[data.type];

  function compare(index: number) {
    setComparePrefill(questions[index]);
    router.push("/?view=compare");
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5 pb-8">
      {/* 유형 */}
      <section className="rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/20 via-bg-card to-violet-600/20 p-7 text-center md:p-9">
        <p className="text-sm text-text-secondary">{t.youAre}</p>
        <p className="mt-3 text-5xl">{type.emoji}</p>
        <h1 className="mt-3 font-heading text-3xl font-bold text-text-primary">{type.name}</h1>
        <p className="mt-2 text-base text-text-secondary">{type.desc}</p>
        {data.summary && <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-text-primary">{data.summary}</p>}
        <div className="mx-auto mt-6 max-w-md space-y-4">
          <Axis left={t.axis.result} right={t.axis.process} value={percent(data.resultCount, data.total)} />
          <Axis left={t.axis.delegate} right={t.axis.collab} value={percent(data.delegateCount, data.total)} />
        </div>
        <p className="mt-5 text-xs text-text-tertiary">{t.basedOn(data.total)}</p>
      </section>

      {/* 비교로 이어가기 */}
      <section className="rounded-2xl border border-primary/40 bg-bg-card p-5 md:p-6">
        <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-text-primary">
          <FlaskConical size={19} className="text-primary-light" /> {t.compareTitle}
        </h2>
        <p className="mt-1 text-sm text-text-secondary">{t.compareSub}</p>
        <ul className="mt-4 space-y-2.5">
          {data.compare.map((c) => (
            <li key={c.index}>
              <button
                onClick={() => compare(c.index)}
                className="group flex w-full items-center gap-4 rounded-xl border border-border-subtle bg-bg-page/50 p-4 text-left hover:border-primary cursor-pointer transition-colors"
              >
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 break-words text-base font-medium text-text-primary">{questions[c.index]}</span>
                  {c.reason && <span className="mt-1 block text-sm text-text-tertiary">{c.reason}</span>}
                </span>
                <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-primary-light">
                  {t.compareButton}
                  <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-text-tertiary">{t.compareNote}</p>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        {/* 분야 */}
        <section className="rounded-2xl border border-border-subtle bg-bg-card p-5">
          <h2 className="font-heading text-lg font-bold text-text-primary">{t.categoriesTitle}</h2>
          <ul className="mt-4 space-y-3">
            {data.categories.map((c) => (
              <li key={c.key}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-text-primary">{t.categories[c.key]}</span>
                  <span className="tabular-nums text-text-tertiary">{t.countPercent(c.count, percent(c.count, data.total))}</span>
                </div>
                <div className="h-1.5 rounded-full bg-bg-surface">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${percent(c.count, data.total)}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* 습관 */}
        <section className="rounded-2xl border border-border-subtle bg-bg-card p-5">
          <h2 className="font-heading text-lg font-bold text-text-primary">{t.habitsTitle}</h2>
          <ul className="mt-4 space-y-4">
            {data.strength && (
              <li className="flex gap-3">
                <Check size={17} className="mt-0.5 shrink-0 text-success" />
                <div>
                  <p className="text-sm font-semibold text-text-primary">{t.habits[data.strength.key].good}</p>
                  <p className="text-sm text-text-tertiary">{t.habitMet(data.strength.met, data.total)}</p>
                </div>
              </li>
            )}
            {data.weaknesses.map((h) => (
              <li key={h.key} className="flex gap-3">
                <TriangleAlert size={17} className="mt-0.5 shrink-0 text-warning" />
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-text-primary">{t.habits[h.key].bad}</p>
                  <p className="text-sm text-text-tertiary">{t.habitMet(h.met, data.total)}</p>
                  {h.missingIndex !== null && (
                    <p className="mt-1 truncate text-sm text-text-secondary">{t.example(questions[h.missingIndex])}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* 개선 */}
      {data.improvement && (
        <section className="rounded-2xl border border-border-subtle bg-bg-card p-5">
          <h2 className="font-heading text-lg font-bold text-text-primary">{t.improveTitle}</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <Quote label={t.before} text={questions[data.improvement.index]} />
            <Quote label={t.after} text={data.improvement.rewritten} highlight />
          </div>
          <p className="mt-3 text-sm text-text-secondary">{data.improvement.why}</p>
        </section>
      )}

      <div className="flex flex-wrap justify-center gap-3">
        <button
          onClick={() => share(t.shareTitle(type.name), `${window.location.origin}/diagnosis?type=${data.type}`)}
          className="flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-base font-semibold text-white hover:bg-primary-dark cursor-pointer"
        >
          <Share2 size={16} /> {t.share}
        </button>
        <button
          onClick={onRestart}
          className="flex items-center gap-2 rounded-xl border border-border-strong px-5 py-3 text-base text-text-secondary hover:text-text-primary cursor-pointer"
        >
          <RotateCcw size={16} /> {t.restart}
        </button>
      </div>
      <p className="text-center text-xs text-text-tertiary">{t.shareNote}</p>
    </div>
  );
}

function Axis({ left, right, value }: { left: string; right: string; value: number }) {
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-sm text-text-secondary">
        <span>{left} {value}%</span>
        <span>{100 - value}% {right}</span>
      </div>
      <div className="flex h-2 overflow-hidden rounded-full bg-violet-500/60">
        <div className="bg-primary" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function Quote({ label, text, highlight = false }: { label: string; text: string; highlight?: boolean }) {
  return (
    <div className={`rounded-xl border p-4 ${highlight ? "border-primary/40 bg-primary/10" : "border-border-subtle bg-bg-page/50"}`}>
      <p className="mb-1.5 text-xs font-semibold text-text-tertiary">{label}</p>
      <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-text-primary">{text}</p>
    </div>
  );
}
