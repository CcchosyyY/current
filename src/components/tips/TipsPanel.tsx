"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Link2, Loader2, Search, X } from "lucide-react";
import Markdown from "@/components/compare/Markdown";
import { useShare } from "@/lib/hooks/useShare";
import { useToast } from "@/lib/hooks/useToast";
import { useMessages } from "@/lib/i18n/LocaleProvider";
import style from "./tips.module.css";
import TipsList from "./TipsList";
import TipsOverview from "./TipsOverview";
import { TOPIC_GROUPS } from "@/modules/tips/topics";
import type { Tip } from "@/modules/tips/types";

// 개발자의 AI 팁: 왼쪽 주제 메뉴 + 오른쪽 글 목록/본문. 검은 배경 (색은 tips.module.css의 변수).
// 읽는 글은 주소의 ?tip= 에 둔다 → 뒤로가기·링크 공유가 된다.

export default function TipsPanel({ active }: { active: boolean }) {
  const m = useMessages();
  const t = m.tips;
  const router = useRouter();
  const slug = useSearchParams().get("tip");
  const { showToast } = useToast();
  const { share } = useShare({ onSuccess: () => showToast(m.article.linkCopied, "success") });
  const [tips, setTips] = useState<Tip[] | null>(null);
  const [failed, setFailed] = useState(false);
  // 고른 주제 또는 묶음. 둘 다 null이면 전체 (카드 화면)
  const [topic, setTopic] = useState<string | null>(null);
  const [group, setGroup] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // 처음 열었을 때 한 번 받는다
  const loaded = tips !== null;
  useEffect(() => {
    if (!active || loaded) return;
    const ctrl = new AbortController();
    fetch("/api/tips", { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((j) => setTips(j.data as Tip[]))
      .catch((e) => {
        if (e?.name !== "AbortError") setFailed(true);
      });
    return () => ctrl.abort();
  }, [active, loaded]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [slug, topic, group]);

  // 묶음 → 주제(글이 있는 것만, topics.ts 순서) → 글 수. 목록에 없는 주제는 "기타"
  const groups = useMemo(() => {
    const counts = new Map<string, number>();
    for (const x of tips ?? []) counts.set(x.topic, (counts.get(x.topic) ?? 0) + 1);
    const known = new Set(TOPIC_GROUPS.flatMap((g) => g.topics));
    const rest = [...counts.keys()].filter((x) => !known.has(x)).sort((a, b) => a.localeCompare(b, "ko"));
    return [...TOPIC_GROUPS, { key: "etc" as const, topics: rest }]
      .map((g) => ({ key: g.key, topics: g.topics.filter((x) => counts.has(x)).map((x) => ({ name: x, count: counts.get(x)! })) }))
      .filter((g) => g.topics.length > 0);
  }, [tips]);

  const needle = q.trim().toLowerCase();
  const groupTopics = groups.find((g) => g.key === group)?.topics.map((x) => x.name) ?? [];
  // 검색은 고른 주제와 상관없이 전체에서
  const shown = (tips ?? []).filter((x) =>
    needle
      ? `${x.topic} ${x.title} ${x.summary} ${x.body}`.toLowerCase().includes(needle)
      : topic !== null
        ? x.topic === topic
        : group === null || groupTopics.includes(x.topic),
  );
  // 묶음 목록은 메뉴의 주제 순서대로 (sort는 같은 주제 안의 최신순을 지킨다)
  if (!needle && group !== null) shown.sort((a, b) => groupTopics.indexOf(a.topic) - groupTopics.indexOf(b.topic));
  const overview = !needle && topic === null && group === null;
  const open = tips?.find((x) => x.slug === slug) ?? null;
  const sameTopic = open && tips ? tips.filter((x) => x.topic === open.topic) : [];
  const nextTip = open ? (sameTopic[sameTopic.indexOf(open) + 1] ?? null) : null;
  const current = open ? open.topic : needle || group !== null ? undefined : topic; // 메뉴에서 강조할 주제

  const read = (s: string | null) => router.push(`/?view=tips${s ? `&tip=${s}` : ""}`, { scroll: false });

  function pickTopic(next: string | null) {
    setTopic(next);
    setGroup(null);
    setQ("");
    if (slug) read(null);
  }
  function pickGroup(key: string) {
    setTopic(null);
    setGroup(key);
    setQ("");
    if (slug) read(null);
  }
  function search(value: string) {
    setQ(value);
    if (slug) read(null);
  }

  return (
    <section className={`${style.theme} relative flex h-full justify-center lg:px-[106px] min-[1500px]:pr-[146px]!`}>

      {/* ── 왼쪽: 주제 메뉴 ── */}
      <aside className="relative flex w-[248px] shrink-0 flex-col border-x border-[var(--ln)] bg-[var(--pn)]">
        <div className="border-b border-[var(--ln)] px-6 pb-7 pt-12">
          <p className="font-mono text-[10px] tracking-[0.3em] text-[var(--mu)]">{t.eyebrow}</p>
          <h1 className="mt-2 font-heading text-xl font-bold text-[var(--tx)]">{t.title}</h1>
          <p className="mt-3 text-xs leading-relaxed text-[var(--mu)]">{t.sub}</p>
          <label className="mt-6 flex items-center gap-2 rounded-md border border-[var(--ln)] bg-[var(--bg)] px-3 py-2.5 focus-within:border-[var(--ac)]">
            <Search size={14} className="shrink-0 text-[var(--mu)]" />
            <input
              value={q}
              onChange={(e) => search(e.target.value)}
              placeholder={t.search}
              className="min-w-0 flex-1 bg-transparent text-sm text-[var(--tx)] outline-none placeholder:text-[var(--mu)]"
            />
            {q && (
              <button type="button" onClick={() => setQ("")} aria-label={t.clearSearch} className="text-[var(--mu)] hover:text-[var(--ac)] cursor-pointer">
                <X size={14} />
              </button>
            )}
          </label>
        </div>
        <nav aria-label={t.topics} className="min-h-0 flex-1 overflow-y-auto px-4 pb-10 pt-6">
          <TopicButton on={current === null} label={t.all} count={tips?.length ?? 0} onClick={() => pickTopic(null)} />
          {groups.map((g) => (
            <div key={g.key} className="mt-8">
              <button
                onClick={() => pickGroup(g.key)}
                className={`mb-2 px-3 text-xs font-semibold hover:text-[var(--ac)] cursor-pointer ${
                  !open && !needle && group === g.key ? "text-[var(--tx)] underline underline-offset-4" : "text-[var(--mu)]"
                }`}
              >
                {t.groups[g.key]}
              </button>
              {g.topics.map((x) => (
                <TopicButton key={x.name} on={current === x.name} label={x.name} count={x.count} onClick={() => pickTopic(x.name)} />
              ))}
            </div>
          ))}
        </nav>
      </aside>

      {/* ── 오른쪽: 글 목록 / 본문 ── */}
      <div ref={scrollRef} className="relative min-w-0 max-w-[1010px] flex-1 min-[1500px]:max-w-[1050px] overflow-y-auto">
        <div className="pb-28 pl-[90px] pr-4 pt-14 min-[1500px]:pl-[130px]">
          {open ? (
            <article>
              <div className="flex items-center justify-between">
                <button onClick={() => read(null)} className="flex items-center gap-2 text-sm text-[var(--mu)] hover:text-[var(--ac)] cursor-pointer">
                  <ArrowLeft size={15} /> {t.back}
                </button>
                <button
                  onClick={() => share(open.title, `${window.location.origin}/?view=tips&tip=${open.slug}`)}
                  className="flex items-center gap-2 text-sm text-[var(--mu)] hover:text-[var(--ac)] cursor-pointer"
                >
                  <Link2 size={15} /> {t.share}
                </button>
              </div>
              <header className="mt-12 border-b-2 border-[var(--ac)] pb-10">
                <p className="mb-4 text-sm font-semibold text-[var(--mu)]">{open.topic}</p>
                <h2 className="font-heading text-3xl font-bold leading-tight text-[var(--tx)]">{open.title}</h2>
                <p className="mt-5 text-base leading-relaxed text-[var(--mu)]">{open.summary}</p>
                <p className="mt-6">
                  <Meta tip={open} draftLabel={t.draft} />
                </p>
              </header>
              <div className={`${style.body} mt-12 [&_blockquote]:my-10 [&_blockquote]:py-1 [&_blockquote]:pl-5 [&_h3]:mb-5 [&_h3]:mt-12 [&_li]:leading-8 [&_ol]:my-7 [&_ol]:space-y-3 [&_p]:my-6 [&_p]:leading-9 [&_pre]:my-8 [&_pre]:p-6 [&_pre]:leading-7 [&_td]:px-5 [&_td]:py-4 [&_th]:px-5 [&_th]:py-4 [&_ul]:my-7 [&_ul]:space-y-3 [&_div:has(>table)]:my-8`}>
                <Markdown text={open.body} size="lg" />
              </div>
              {nextTip && (
                <button
                  onClick={() => read(nextTip.slug)}
                  className="group mt-20 flex w-full items-center justify-between gap-4 border-y border-[var(--ln)] py-7 text-left hover:border-[var(--ac)] cursor-pointer"
                >
                  <span>
                    <span className="block text-xs text-[var(--mu)]">{t.next}</span>
                    <span className="mt-1 block text-lg font-semibold text-[var(--tx)]">{nextTip.title}</span>
                  </span>
                  <ArrowUpRight size={20} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                </button>
              )}
            </article>
          ) : (
            <>
              {!overview && (
                <button
                  onClick={() => pickTopic(null)}
                  className="mb-8 flex items-center gap-2 text-sm text-[var(--mu)] hover:text-[var(--ac)] cursor-pointer"
                >
                  <ArrowLeft size={15} /> {t.all}
                </button>
              )}
              <div className={`flex items-baseline gap-3 ${overview ? "mb-8" : "border-b-2 border-[var(--ac)] pb-6"}`}>
                <h2 className="truncate font-heading text-2xl font-bold text-[var(--tx)]">
                  {needle ? t.searchResult(q.trim()) : (topic ?? (group ? t.groups[group] : t.all))}
                </h2>
                {tips && <span className="shrink-0 text-sm text-[var(--mu)]">{t.count(shown.length)}</span>}
              </div>
              {failed ? (
                <p className="py-16 text-center text-sm text-[var(--mu)]">{t.failed}</p>
              ) : tips === null ? (
                <Loader2 size={22} className="mx-auto mt-16 animate-spin text-[var(--mu)]" />
              ) : shown.length === 0 ? (
                <p className="py-16 text-center text-sm text-[var(--mu)]">{tips.length === 0 ? t.empty : t.noMatch}</p>
              ) : overview ? (
                <TipsOverview tips={tips} groups={groups} onRead={read} onGroup={pickGroup} />
              ) : (
                <TipsList tips={shown} sections={!needle && group !== null} onRead={read} />
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function TopicButton({ on, label, count, onClick }: { on: boolean; label: string; count: number; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-current={on ? "true" : undefined}
      className={`flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors cursor-pointer ${
        on ? "bg-[var(--ac)] font-bold text-[var(--on)]" : "text-[var(--tx)] hover:bg-[var(--hv)] hover:text-[var(--ac)]"
      }`}
    >
      <span className="truncate">{label}</span>
      <span className={`font-mono text-xs ${on ? "text-[var(--on)]" : "text-[var(--mu)]"}`}>{count}</span>
    </button>
  );
}

function Meta({ tip, draftLabel }: { tip: Tip; draftLabel: string }) {
  return (
    <span className="flex items-center gap-3 font-mono text-xs text-[var(--mu)]">
      {tip.draft && <span className="border border-current px-1.5">{draftLabel}</span>}
      <time dateTime={tip.date}>{tip.date.replaceAll("-", ".")}</time>
    </span>
  );
}
