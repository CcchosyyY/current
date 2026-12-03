"use client";

import { useState } from "react";
import { ArrowRight, Check, Copy, FlaskConical, Lightbulb, Loader2, RotateCcw, Share2, TriangleAlert } from "lucide-react";
import { useShare } from "@/lib/hooks/useShare";
import { useToast } from "@/lib/hooks/useToast";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import { FEW_QUESTIONS, type Diagnosis, type DiagnosisReport } from "@/modules/diagnosis/types";
import { REPORT_TEXT } from "./report-text";

// 진단 결과: 유형 카드(공유용) + 탭 4개(요약·내 패턴·질문력·더 잘 쓰기).
// 유형·점수는 바로 나오고, 자세한 리포트(report)는 뒤이어 채워진다.

const percent = (n: number, total: number) => (total ? Math.round((n / total) * 100) : 0);
const CARD = "rounded-3xl border border-white/10 bg-white/[0.03] p-6 backdrop-blur-xl md:p-7";
const H2 = "font-heading text-[19px] font-bold text-text-primary";
const BODY = "text-[15px] leading-7 text-[#D4D4D8] break-keep";
const SUB = "text-[14px] leading-6 text-text-secondary break-keep";

const TABS = ["summary", "pattern", "score", "better"] as const;
type Tab = (typeof TABS)[number];

export default function DiagnosisResult({
  data,
  questions,
  report,
  reportBusy,
  onLoadReport,
  onCompare,
  onRestart,
}: {
  data: Diagnosis;
  questions: string[];
  report: DiagnosisReport | null;
  reportBusy: boolean;
  onLoadReport: () => void;
  onCompare: (question: string) => void;
  onRestart: () => void;
}) {
  const { locale, m } = useLocale();
  const t = m.diagnosis;
  const r = REPORT_TEXT[locale === "en" ? "en" : "ko"];
  const { showToast } = useToast();
  const { share } = useShare({ onSuccess: () => showToast(m.article.linkCopied, "success") });
  const [tab, setTab] = useState<Tab>("summary");
  const type = t.types[data.type];
  const detail = r.types[data.type];
  const [style, mode] = data.type.split("-") as ["result" | "process", "delegate" | "collab"];
  const styleCount = style === "result" ? data.resultCount : data.total - data.resultCount;
  const modeCount = mode === "delegate" ? data.delegateCount : data.total - data.delegateCount;

  // 자세한 리포트가 필요한 탭에서, 아직 없을 때 보여줄 것
  const pending = reportBusy ? (
    <div className={`${CARD} flex items-center justify-center gap-3 py-14`} role="status">
      <Loader2 size={20} className="animate-spin text-primary-light" />
      <span className={BODY}>{r.loading}</span>
    </div>
  ) : (
    <div className={`${CARD} py-12 text-center`}>
      <p className={BODY}>{r.failed}</p>
      <RetryButton label={r.retry} onClick={onLoadReport} />
    </div>
  );
  const missingPart = reportBusy ? null : (
    <div className={`${CARD} py-8 text-center`}>
      <p className={BODY}>{r.partial}</p>
      <RetryButton label={r.retry} onClick={onLoadReport} />
    </div>
  );

  function onTabKey(e: React.KeyboardEvent) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = TABS[(TABS.indexOf(tab) + step + TABS.length) % TABS.length];
    setTab(next);
    document.getElementById(`diag-tab-${next}`)?.focus();
  }

  return (
    <div className="space-y-5">
      {/* 유형 */}
      <section className="rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/20 via-white/[0.03] to-violet-600/20 p-7 text-center md:p-9">
        <p className="text-sm text-text-secondary">{t.youAre}</p>
        <p className="mt-3 text-5xl">{type.emoji}</p>
        <h2 className="mt-3 font-heading text-3xl font-bold text-text-primary">{type.name}</h2>
        <p className="mt-2 text-base text-text-secondary">{type.desc}</p>
        {data.summary && <p className="mx-auto mt-4 max-w-xl text-[16px] leading-7 text-text-primary break-keep">{data.summary}</p>}
        <div className="mx-auto mt-6 max-w-md space-y-4">
          <Axis left={t.axis.result} right={t.axis.process} value={percent(data.resultCount, data.total)} />
          <Axis left={t.axis.delegate} right={t.axis.collab} value={percent(data.delegateCount, data.total)} />
        </div>
        <p className="mt-5 text-xs text-text-tertiary">{t.basedOn(data.total)}</p>
      </section>

      {data.total < FEW_QUESTIONS && <p className={`${SUB} rounded-2xl border border-white/10 bg-black/30 px-5 py-3 text-center`}>{r.few}</p>}

      {/* 탭 */}
      <div role="tablist" onKeyDown={onTabKey} className="grid grid-cols-4 gap-1 rounded-2xl border border-white/10 bg-[#0c0c14] p-1.5">
        {TABS.map((k) => (
          <button
            key={k}
            id={`diag-tab-${k}`}
            role="tab"
            aria-selected={tab === k}
            aria-controls="diag-tabpanel"
            tabIndex={tab === k ? 0 : -1}
            onClick={() => setTab(k)}
            className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[15px] font-semibold transition-colors cursor-pointer ${
              tab === k ? "bg-primary text-white" : "text-text-secondary hover:bg-white/5 hover:text-text-primary"
            }`}
          >
            {r.tabs[k]}
            {reportBusy && (k === "pattern" || k === "better") && <Loader2 size={14} className="animate-spin" />}
          </button>
        ))}
      </div>

      <div id="diag-tabpanel" role="tabpanel" aria-labelledby={`diag-tab-${tab}`} className="space-y-5">
        {tab === "summary" && (
          <>
            <section className={CARD}>
              <h2 className={H2}>
                {type.emoji} {type.name}
              </h2>
              <p className={`${BODY} mt-3`}>{detail.intro}</p>
              <div className="mt-6 grid gap-x-8 gap-y-6 md:grid-cols-2">
                <Bullets title={r.traits} items={detail.traits} icon={<span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-primary-light" />} />
                <Bullets title={r.strengths} items={detail.strengths} icon={<Check size={17} className="mt-1.5 shrink-0 text-success" />} />
                <Bullets title={r.cautions} items={detail.cautions} icon={<TriangleAlert size={16} className="mt-1.5 shrink-0 text-warning" />} />
                <div>
                  <h3 className="text-[15px] font-bold text-primary-light">{r.fits}</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {detail.fits.map((f) => (
                      <span key={f} className="rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-[14px] text-text-primary">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className={CARD}>
              <h2 className={H2}>{r.whyTitle}</h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {[
                  { text: r.why(styleCount, data.total)[style], idx: data.evidence.style },
                  { text: r.why(modeCount, data.total)[mode], idx: data.evidence.mode },
                ].map((e) => (
                  <div key={e.text} className="rounded-2xl border border-white/10 bg-black/30 p-5">
                    <p className={`${BODY} font-semibold text-text-primary`}>{e.text}</p>
                    <Evidence label={r.yourQuestion} items={e.idx.map((i) => questions[i])} />
                  </div>
                ))}
              </div>
            </section>

            {/* 비교로 이어가기 */}
          <section className="rounded-3xl border border-primary/40 bg-white/[0.03] p-6 backdrop-blur-xl">
            <h2 className="flex items-center gap-2 font-heading text-xl font-bold text-text-primary">
              <FlaskConical size={19} className="text-primary-light" /> {t.compareTitle}
            </h2>
            <p className="mt-1 text-sm text-text-secondary">{t.compareSub}</p>
            <ul className="mt-4 space-y-2.5">
              {data.compare.map((c) => (
                <li key={c.index}>
                  <button
                    onClick={() => onCompare(questions[c.index])}
                    className="group flex w-full items-center gap-4 rounded-xl border border-white/10 bg-black/30 p-4 text-left hover:border-primary cursor-pointer transition-colors"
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
          </>
        )}

        {tab === "pattern" && (
          <>
            {!report ? (
              pending
            ) : report.patterns.length === 0 ? (
              missingPart
            ) : (
              <section className={CARD}>
                <h2 className={H2}>{r.patternTitle}</h2>
                <p className={`${SUB} mt-1`}>{r.patternSub}</p>
                <ol className="mt-5 space-y-4">
                  {report.patterns.map((p, n) => (
                    <li key={n} className="rounded-2xl border border-white/10 bg-black/30 p-5">
                      <h3 className="flex items-start gap-3 text-[17px] font-bold text-text-primary break-keep">
                        <Num n={n + 1} /> {p.title}
                      </h3>
                      <p className={`${BODY} mt-2`}>{p.body}</p>
                      <Evidence label={r.yourQuestion} items={p.indexes.map((i) => questions[i])} />
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <section className={CARD}>
              <h2 className={H2}>{t.categoriesTitle}</h2>
              <ul className="mt-5 space-y-6">
                {data.categories.map((c) => {
                  const note = report?.categories.find((x) => x.key === c.key);
                  return (
                    <li key={c.key}>
                      <div className="mb-1.5 flex justify-between text-[15px]">
                        <span className="font-semibold text-text-primary">{t.categories[c.key]}</span>
                        <span className="tabular-nums text-text-secondary">{t.countPercent(c.count, percent(c.count, data.total))}</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10">
                        <div className="h-full rounded-full bg-primary" style={{ width: `${percent(c.count, data.total)}%` }} />
                      </div>
                      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-text-secondary">
                        {data.habits.map((h) => (
                          <span key={h.key}>
                            {r.habits[h.key].name} {c.habits[h.key]}/{c.count}
                          </span>
                        ))}
                      </p>
                      {note && (
                        <div className="mt-3 rounded-2xl border border-white/10 bg-black/30 p-5">
                          <p className={BODY}>{note.habit}</p>
                          <Evidence label={r.yourQuestion} items={[questions[note.index]]} />
                          {note.tip && <Tip label={r.categoryTip} text={note.tip} />}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          </>
        )}

        {tab === "score" && (
          <section className={CARD}>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
              <p className="font-heading text-[56px] font-bold leading-none text-primary-light tabular-nums">
                {data.score}
                {r.scoreUnit && <span className="ml-1 text-[22px]">{r.scoreUnit}</span>}
              </p>
              <div className="min-w-0 flex-1">
                <h2 className={H2}>
                  {r.scoreTitle} · {r.levels.find(([min]) => data.score >= min)?.[1]}
                </h2>
                <p className={`${SUB} mt-1`}>{r.scoreSub}</p>
              </div>
            </div>
            <ul className="mt-6 space-y-4">
              {data.habits.map((h) => {
                const x = r.habits[h.key];
                const p = percent(h.met, data.total);
                return (
                  <li key={h.key} className="rounded-2xl border border-white/10 bg-black/30 p-5">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-[16px] font-bold text-text-primary">
                        {x.name} <span className="ml-2 text-[14px] font-normal text-text-secondary">{x.desc}</span>
                      </h3>
                      <span className="shrink-0 text-[15px] font-semibold tabular-nums text-primary-light">
                        {p}% <span className="ml-1 text-[13px] font-normal text-text-secondary">{r.seen(h.met, data.total)}</span>
                      </span>
                    </div>
                    <div className="mt-2.5 h-2 rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-gradient-to-r from-primary to-violet-500" style={{ width: `${p}%` }} />
                    </div>
                    <div className="mt-3 space-y-1.5">
                      {h.metIndex !== null && <Example ok label={r.good} text={questions[h.metIndex]} />}
                      {h.missingIndex !== null && <Example label={r.missing} text={questions[h.missingIndex]} />}
                    </div>
                    {p < 100 && <Tip text={x.how} />}
                  </li>
                );
              })}
            </ul>
            <p className={`${SUB} mt-5`}>{r.scoreNote}</p>
          </section>
        )}

        {tab === "better" &&
          (!report ? (
            pending
          ) : report.rewrites.length + report.templates.length + report.actions.length === 0 ? (
            missingPart
          ) : (
            <>
              {report.rewrites.length > 0 && (
                <section className={CARD}>
                  <h2 className={H2}>{r.rewriteTitle}</h2>
                  <p className={`${SUB} mt-1`}>{r.rewriteSub}</p>
                  <ul className="mt-5 space-y-6">
                    {report.rewrites.map((w) => (
                      <li key={w.index}>
                        <div className="grid gap-3 md:grid-cols-2">
                          <Quote label={r.before} text={questions[w.index]} />
                          <Quote label={r.after} text={w.rewritten} highlight action={<CopyButton text={w.rewritten} r={r} />} />
                        </div>
                        {w.changes.length > 0 && (
                          <ul className="mt-3 space-y-1" aria-label={r.changes}>
                            {w.changes.map((c) => (
                              <li key={c} className="flex gap-2 text-[14px] leading-6 text-text-secondary break-keep">
                                <Check size={15} className="mt-1 shrink-0 text-success" /> {c}
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
              )}
              {report.templates.length > 0 && (
                <section className={CARD}>
                  <h2 className={H2}>{r.templateTitle}</h2>
                  <p className={`${SUB} mt-1`}>{r.templateSub}</p>
                  <div className="mt-5 grid gap-4 md:grid-cols-3">
                    {report.templates.map((x) => (
                      <div key={x.title} className="flex flex-col rounded-2xl border border-white/10 bg-black/30 p-5">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-[16px] font-bold text-text-primary break-keep">{x.title}</h3>
                          <CopyButton text={x.text} r={r} />
                        </div>
                        <p className={`${SUB} mt-1`}>{x.when}</p>
                        <p className="mt-3 flex-1 whitespace-pre-line break-words rounded-xl bg-white/5 p-4 text-[14px] leading-6 text-text-primary">{x.text}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}
              {report.actions.length > 0 && (
                <section className={CARD}>
                  <h2 className={H2}>{r.actionTitle}</h2>
                  <ol className="mt-4 space-y-4">
                    {report.actions.map((a, n) => (
                      <li key={n} className="flex gap-3">
                        <Num n={n + 1} />
                        <div>
                          <h3 className="text-[16px] font-bold text-text-primary break-keep">{a.title}</h3>
                          <p className={`${BODY} mt-0.5`}>{a.body}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
              )}
            </>
          ))}
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <button
          onClick={() => share(t.shareTitle(type.name), `${window.location.origin}/diagnosis?type=${data.type}`)}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-violet-500 px-6 py-3 text-base font-semibold text-white shadow-[0_0_30px_-5px] shadow-primary/60 cursor-pointer"
        >
          <Share2 size={16} /> {t.share}
        </button>
        <button
          onClick={onRestart}
          className="flex items-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-base text-text-secondary hover:text-text-primary cursor-pointer"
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

function Num({ n }: { n: number }) {
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/20 text-[14px] font-bold text-primary-light">{n}</span>
  );
}

function Bullets({ title, items, icon }: { title: string; items: string[]; icon: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-[15px] font-bold text-primary-light">{title}</h3>
      <ul className="mt-2 space-y-1.5">
        {items.map((x) => (
          <li key={x} className={`${BODY} flex gap-2.5`}>
            {icon} {x}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Evidence({ label, items }: { label: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-3 border-l-2 border-primary/50 pl-4">
      <p className="text-[13px] text-text-secondary">{label}</p>
      {items.map((q, i) => (
        <p key={i} className="mt-1 line-clamp-2 break-words text-[14px] leading-6 text-text-primary">
          “{q}”
        </p>
      ))}
    </div>
  );
}

function Example({ label, text, ok = false }: { label: string; text: string; ok?: boolean }) {
  return (
    <p className="flex gap-2 text-[14px] leading-6">
      {ok ? <Check size={15} className="mt-1 shrink-0 text-success" /> : <TriangleAlert size={14} className="mt-1 shrink-0 text-warning" />}
      <span className="shrink-0 text-text-secondary">{label}</span>
      <span className="min-w-0 truncate text-text-primary">“{text}”</span>
    </p>
  );
}

function Tip({ label, text }: { label?: string; text: string }) {
  return (
    <p className="mt-3 flex gap-2.5 rounded-xl border border-primary/25 bg-primary/10 px-4 py-2.5 text-[14px] leading-6 text-[#BFDBFE] break-keep">
      <Lightbulb size={16} className="mt-1 shrink-0 text-primary-light" aria-hidden />
      <span>
        {label && <b className="mr-1.5">{label}</b>}
        {text}
      </span>
    </p>
  );
}

function Quote({ label, text, highlight = false, action }: { label: string; text: string; highlight?: boolean; action?: React.ReactNode }) {
  return (
    <div className={`rounded-2xl border p-5 ${highlight ? "border-primary/40 bg-primary/10" : "border-white/10 bg-black/30"}`}>
      <div className="mb-2 flex min-h-8 items-center justify-between gap-2">
        <p className="text-[13px] font-semibold text-text-secondary">{label}</p>
        {action}
      </div>
      <p className="whitespace-pre-wrap break-words text-[15px] leading-7 text-text-primary">{text}</p>
    </div>
  );
}

function CopyButton({ text, r }: { text: string; r: (typeof REPORT_TEXT)["ko"] }) {
  const { showToast } = useToast();
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          showToast(r.copied, "success");
        } catch {
          showToast(r.copyFailed, "error");
        }
      }}
      className="flex shrink-0 items-center gap-1.5 rounded-lg border border-white/15 px-2.5 py-1.5 text-[13px] text-text-secondary hover:border-white/40 hover:text-text-primary cursor-pointer"
    >
      <Copy size={13} /> {r.copy}
    </button>
  );
}

function RetryButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="mt-4 inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-2.5 text-[15px] text-text-primary hover:border-white/40 cursor-pointer"
    >
      <RotateCcw size={15} /> {label}
    </button>
  );
}
