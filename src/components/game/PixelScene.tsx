"use client";

import { useEffect, useRef } from "react";

// 픽셀 밤 도시 배경. 작은 캔버스(480×270)에 그리고 CSS로 키운다 — 픽셀이 보이지만 너무 거칠지 않은 크기.
const W = 480;
const H = 270;
const SKY = ["#0b0a24", "#120f35", "#1c1547", "#2a1b5a", "#3d2169", "#572872"];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

// 매번 같은 그림이 나오는 난수
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function drawBase(): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  // 하늘: 색 사이를 4×4 디더링으로 섞는다
  for (let y = 0; y < H; y++) {
    const f = (y / H) * (SKY.length - 1);
    const i = Math.floor(f);
    for (let x = 0; x < W; x++) {
      const t = (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;
      g.fillStyle = SKY[Math.min(SKY.length - 1, i + (f - i > t ? 1 : 0))];
      g.fillRect(x, y, 1, 1);
    }
  }
  // 달
  const disc = (cx: number, cy: number, r: number, color: string) => {
    g.fillStyle = color;
    for (let y = -r; y <= r; y++) {
      const w = Math.floor(Math.sqrt(r * r - y * y));
      g.fillRect(cx - w, cy + y, w * 2 + 1, 1);
    }
  };
  disc(402, 46, 23, "#3a2c74");
  disc(402, 46, 18, "#f3e6b8");
  disc(398, 42, 13, "#fff6d6");
  disc(408, 51, 3, "#d9c68f");
  disc(396, 52, 2, "#e4d4a0");
  disc(407, 40, 2, "#e4d4a0");
  // 빌딩 세 겹
  const r = rng(7);
  const layers = [
    { base: 205, min: 18, max: 60, body: "#21184f", light: "#3b2f7c", lit: 0.12 },
    { base: 230, min: 22, max: 72, body: "#181240", light: "#7c5fc9", lit: 0.2 },
    { base: 262, min: 18, max: 58, body: "#0e0b2b", light: "#ffcf6b", lit: 0.3 },
  ];
  for (const l of layers) {
    for (let x = -6; x < W; ) {
      const w = 18 + Math.floor(r() * 26);
      const top = l.base - l.min - Math.floor(r() * (l.max - l.min));
      g.fillStyle = l.body;
      g.fillRect(x, top, w, H - top);
      if (r() > 0.65) g.fillRect(x + (w >> 1), top - 8, 1, 8);
      for (let wy = top + 4; wy < H - 4; wy += 6)
        for (let wx = x + 3; wx < x + w - 3; wx += 5)
          if (r() < l.lit) {
            g.fillStyle = l.light;
            g.fillRect(wx, wy, 2, 3);
          }
      x += w + Math.floor(r() * 3);
    }
  }
  return c;
}

export default function PixelScene({ active }: { active: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const base = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const g = ref.current?.getContext("2d");
    if (!g) return;
    base.current ??= drawBase();
    const r = rng(42);
    const stars = Array.from({ length: 70 }, () => ({
      x: Math.floor(r() * W),
      y: Math.floor(r() * 150),
      p: r() * 6,
      big: r() > 0.86,
    }));
    const draw = (t: number) => {
      g.drawImage(base.current!, 0, 0);
      for (const s of stars) {
        const a = Math.sin(t * 1.5 + s.p);
        if (a < -0.55) continue;
        g.fillStyle = a > 0.4 ? "#fff6d6" : "#9b8fd6";
        g.fillRect(s.x, s.y, 1, 1);
        if (s.big && a > 0.4) {
          g.fillRect(s.x - 1, s.y, 3, 1);
          g.fillRect(s.x, s.y - 1, 1, 3);
        }
      }
      // 지나가는 비행 로봇
      const x = Math.floor((t * 14) % (W + 60)) - 30;
      const y = 92 + Math.round(Math.sin(t * 1.2) * 4);
      g.fillStyle = "#7f8fd8";
      g.fillRect(x, y, 16, 6);
      g.fillStyle = "#bcc8ff";
      g.fillRect(x + 2, y - 2, 12, 3);
      g.fillStyle = "#5ff0e0";
      g.fillRect(x + 10, y, 4, 2);
      g.fillStyle = Math.floor(t * 8) % 2 ? "#ffb04a" : "#ff5f7a";
      g.fillRect(x - 4, y + 2, 4, 2);
    };
    draw(0);
    if (!active || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // 초당 10장이면 픽셀 게임 느낌에 충분하다
    const timer = setInterval(() => draw(performance.now() / 1000), 100);
    return () => clearInterval(timer);
  }, [active]);

  return (
    <canvas
      ref={ref}
      width={W}
      height={H}
      aria-hidden
      className="pointer-events-none absolute inset-0 h-full w-full object-cover object-bottom [image-rendering:pixelated]"
    />
  );
}
