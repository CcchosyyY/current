"use client";

import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react";

// 홈 가로 슬라이드의 전환 버튼. 뉴스 → 서비스(오른쪽 가장자리)와 서비스 → 뉴스(왼쪽 가장자리)가
// 같은 모양을 좌우만 뒤집어 쓴다. 크기는 모두 같고 색(theme)만 서비스마다 다르다.
// 낮은 화면(노트북)에서도 5개까지 세로로 들어가는 높이로 둔다.

export type SlideTabTheme = "blue" | "pink" | "amber" | "mono" | "plain";

const THEMES: Record<SlideTabTheme, { edge: string; fill: string; glow: string; icon: string }> = {
  blue: {
    edge: "from-cyan-400/60 via-blue-500/50 to-indigo-500/40",
    fill: "from-blue-500/20 to-indigo-950/40",
    glow: "bg-blue-500/50",
    icon: "from-cyan-500 to-blue-600 shadow-blue-500/25",
  },
  pink: {
    edge: "from-pink-400/60 via-fuchsia-500/50 to-violet-500/40",
    fill: "from-fuchsia-500/20 to-violet-950/40",
    glow: "bg-fuchsia-500/50",
    icon: "from-fuchsia-500 to-violet-600 shadow-fuchsia-500/25",
  },
  amber: {
    edge: "from-amber-300/60 via-orange-400/50 to-rose-500/40",
    fill: "from-orange-500/20 to-rose-950/40",
    glow: "bg-orange-500/50",
    icon: "from-amber-500 to-orange-600 shadow-orange-500/25",
  },
  mono: {
    edge: "from-white/60 via-neutral-400/50 to-neutral-600/40",
    fill: "from-white/15 to-black/40",
    glow: "bg-white/40",
    icon: "from-neutral-400 to-neutral-700 shadow-white/10",
  },
  plain: {
    edge: "from-primary/60 to-primary/30",
    fill: "from-primary/15 to-violet-500/10",
    glow: "bg-primary/25",
    icon: "from-primary-light to-primary shadow-primary/40",
  },
};

export default function SlideTab({
  direction,
  icon: Icon,
  label,
  onClick,
  theme = "plain",
}: {
  direction: "left" | "right";
  icon: LucideIcon;
  label: [string, string]; // 두 줄
  onClick: () => void;
  theme?: SlideTabTheme;
}) {
  const Arrow = direction === "right" ? ChevronRight : ChevronLeft;
  const c = THEMES[theme];
  return (
    <button
      onClick={onClick}
      className="group relative w-[80px] cursor-pointer rounded-2xl transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none motion-reduce:hover:transform-none"
    >
      {/* 뒤로 번지는 빛 */}
      <span
        aria-hidden
        className={`absolute -inset-1 rounded-3xl blur-lg opacity-10 transition-opacity duration-300 group-hover:opacity-40 ${c.glow}`}
      />
      {/* 그라데이션 테두리 */}
      <span className={`relative block rounded-2xl bg-gradient-to-br p-[1.5px] ${c.edge}`}>
        <span className="relative block overflow-hidden rounded-[14.5px] bg-[#0b0b14]">
          <span aria-hidden className={`absolute inset-0 bg-gradient-to-b ${c.fill}`} />
          <Arrow
            aria-hidden
            size={13}
            className={`absolute top-4 text-white/50 transition-transform duration-300 ${
              direction === "right" ? "right-1 group-hover:translate-x-0.5" : "left-1 group-hover:-translate-x-0.5"
            }`}
          />
          <span className="relative flex flex-col items-center gap-1.5 px-2 pt-[11px] pb-[9px]">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br text-white shadow-lg ${c.icon}`}
            >
              <Icon size={18} />
            </span>
            <span className="text-center text-xs font-bold leading-snug text-white">
              {label[0]}
              <br />
              {label[1]}
            </span>
          </span>
        </span>
      </span>
    </button>
  );
}
