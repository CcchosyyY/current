"use client";

import { ArrowRight } from "lucide-react";
import { useMessages } from "@/lib/i18n/LocaleProvider";
import TopicArt, { TopicLabel } from "./TopicArt";
import type { Tip } from "@/modules/tips/types";

// 전체 글 첫 화면: 대표 글 하나 크게 + 묶음마다 카드 몇 장 (글이 많아도 한꺼번에 쏟아지지 않게)

const CARDS_PER_GROUP = 3;

export interface TipGroup {
  key: string;
  topics: { name: string; count: number }[];
}

/** 묶음의 카드: 주제마다 한 편씩 돌아가며 고른다 (한 주제가 자리를 다 차지하지 않게) */
function pickCards(tips: Tip[], group: TipGroup, exclude: string | undefined): Tip[] {
  const queues = group.topics.map((t) => tips.filter((x) => x.topic === t.name && x.slug !== exclude));
  const out: Tip[] = [];
  for (let i = 0; out.length < CARDS_PER_GROUP && queues.some((q) => q.length > i); i++) {
    for (const q of queues) if (q[i] && out.length < CARDS_PER_GROUP) out.push(q[i]);
  }
  return out;
}

export default function TipsOverview({
  tips,
  groups,
  onRead,
  onGroup,
}: {
  tips: Tip[];
  groups: TipGroup[];
  onRead: (slug: string) => void;
  onGroup: (key: string) => void;
}) {
  const t = useMessages().tips;
  const featured = tips.find((x) => x.featured);

  return (
    <>
      {featured && (
        <button
          onClick={() => onRead(featured.slug)}
          className="group relative block w-full overflow-hidden rounded-2xl border border-[var(--ln)] bg-[var(--pn)] text-left transition-colors hover:border-[var(--ac)] cursor-pointer"
        >
          <span className="absolute inset-y-0 right-0 w-[42%]">
            <TopicArt topic={featured.topic} slug={featured.slug} />
          </span>
          <span className="relative block p-9 pr-[46%]">
            <span className="flex items-center gap-3 text-xs">
              <span className="bg-[var(--ac)] px-2 py-0.5 font-bold text-[var(--on)]">{t.featured}</span>
              <span className="text-[var(--mu)]">{featured.topic}</span>
            </span>
            <span className="mt-5 block break-keep font-heading text-3xl font-bold leading-snug text-[var(--tx)]">{featured.title}</span>
            <span className="mt-4 block break-keep text-base leading-relaxed text-[var(--mu)]">{featured.summary}</span>
            <span className="mt-8 flex items-center gap-2 text-sm font-semibold text-[var(--tx)]">
              {t.readMore} <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </span>
          </span>
        </button>
      )}

      {groups.map((g) => {
        const cards = pickCards(tips, g, featured?.slug);
        if (cards.length === 0) return null;
        const total = g.topics.reduce((n, x) => n + x.count, 0);
        return (
          <section key={g.key} className="mt-16">
            <div className="mb-5 flex items-baseline gap-3">
              <h3 className="font-heading text-xl font-bold text-[var(--tx)]">{t.groups[g.key]}</h3>
              <span className="text-sm text-[var(--mu)]">{t.count(total)}</span>
              <button
                onClick={() => onGroup(g.key)}
                className="group ml-auto flex items-center gap-1.5 text-sm text-[var(--mu)] hover:text-[var(--ac)] cursor-pointer"
              >
                {t.seeAll} <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </button>
            </div>
            <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {cards.map((x) => (
                <li key={x.slug} className="flex">
                  <button
                    onClick={() => onRead(x.slug)}
                    className="group flex w-full flex-col overflow-hidden rounded-xl border border-[var(--ln)] bg-[var(--pn)] text-left transition-all duration-200 hover:-translate-y-1 hover:border-[var(--ac)] cursor-pointer motion-reduce:hover:transform-none"
                  >
                    <span className="block h-[132px] w-full overflow-hidden border-b border-[var(--ln)]">
                      <TopicArt topic={x.topic} slug={x.slug} />
                    </span>
                    <span className="flex flex-1 flex-col p-5">
                      <TopicLabel topic={x.topic} className="mb-2 text-xs font-medium text-[var(--tp)]" />
                      <span className="line-clamp-2 break-keep font-heading text-base font-bold leading-snug text-[var(--tx)]">{x.title}</span>
                      <span className="mt-2.5 line-clamp-2 break-keep text-sm leading-relaxed text-[var(--mu)]">{x.summary}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
