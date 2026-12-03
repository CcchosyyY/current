"use client";

import { useRef } from "react";
import { ArrowRight } from "lucide-react";
import { useMessages } from "@/lib/i18n/LocaleProvider";
import type { Tip } from "@/modules/tips/types";
import TopicArt, { TopicLabel } from "./TopicArt";

// 가로 카드 목록 (썸네일 + 제목·요약). sections면 주제별 구역으로 나누고 위에 바로가기를 둔다.

export default function TipsList({ tips, sections, onRead }: { tips: Tip[]; sections: boolean; onRead: (slug: string) => void }) {
  const t = useMessages().tips;
  const refs = useRef<Record<string, HTMLElement | null>>({});
  const topics = [...new Set(tips.map((x) => x.topic))];

  if (!sections || topics.length < 2) return <Rows tips={tips} showTopic={topics.length > 1} draft={t.draft} onRead={onRead} />;
  return (
    <>
      <div className="mt-6 flex flex-wrap gap-2">
        {topics.map((x) => (
          <button
            key={x}
            onClick={() => refs.current[x]?.scrollIntoView({ behavior: "smooth", block: "start" })}
            className="rounded-full border border-[var(--ln)] px-4 py-1.5 text-sm text-[var(--tp)] transition-colors hover:border-[var(--ac)] cursor-pointer"
          >
            <TopicLabel topic={x} />
          </button>
        ))}
      </div>
      {topics.map((x) => (
        <section
          key={x}
          ref={(el) => {
            refs.current[x] = el;
          }}
          className="scroll-mt-8 pt-12"
        >
          <h3 className="flex items-center gap-4 font-heading text-lg font-bold text-[var(--tx)]">
            {x}
            <span aria-hidden className="h-px flex-1 bg-[var(--ln)]" />
          </h3>
          <Rows tips={tips.filter((tip) => tip.topic === x)} showTopic={false} draft={t.draft} onRead={onRead} />
        </section>
      ))}
    </>
  );
}

function Rows({ tips, showTopic, draft, onRead }: { tips: Tip[]; showTopic: boolean; draft: string; onRead: (slug: string) => void }) {
  return (
    <ul className="mt-6 space-y-4">
      {tips.map((x) => (
        <li key={x.slug}>
          <button
            onClick={() => onRead(x.slug)}
            className="group flex w-full items-stretch overflow-hidden rounded-xl border border-[var(--ln)] bg-[var(--pn)] text-left transition-colors hover:border-[var(--ac)] cursor-pointer"
          >
            <span className="block h-[124px] w-[232px] shrink-0 overflow-hidden border-r border-[var(--ln)]">
              <TopicArt topic={x.topic} slug={x.slug} />
            </span>
            <span className="flex min-w-0 flex-1 flex-col justify-center px-7 py-4">
              {(showTopic || x.draft) && (
                <span className="mb-2 flex items-center gap-3 text-xs text-[var(--tp)]">
                  {showTopic && <TopicLabel topic={x.topic} />}
                  {x.draft && <span className="border border-current px-1.5">{draft}</span>}
                </span>
              )}
              <span className="break-keep font-heading text-lg font-bold leading-snug text-[var(--tx)]">{x.title}</span>
              <span className="mt-2 break-keep text-sm leading-relaxed text-[var(--mu)]">{x.summary}</span>
            </span>
            <ArrowRight size={18} className="mr-7 shrink-0 self-center text-[var(--mu)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--ac)]" />
          </button>
        </li>
      ))}
    </ul>
  );
}
