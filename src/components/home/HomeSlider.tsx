"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Compass, FlaskConical, Gamepad2, Newspaper, NotebookPen, type LucideIcon } from "lucide-react";
import ComparePanel from "@/components/compare/ComparePanel";
import DiagnosisPanel from "@/components/diagnosis/DiagnosisPanel";
import GamePanel from "@/components/game/GamePanel";
import TipsPanel from "@/components/tips/TipsPanel";
import NewsHome from "./NewsHome";
import SlideTab, { type SlideTabTheme } from "./SlideTab";
import { useMessages } from "@/lib/i18n/LocaleProvider";

// 홈 = 뉴스(왼쪽) ↔ 서비스 화면들(오른쪽) 가로 슬라이드.
// 어느 화면인지는 주소의 ?view=로 둔다 → 뒤로가기·새로고침·로그인 후 복귀가 그대로 동작.

const SLIDE = { type: "spring", stiffness: 90, damping: 20, mass: 0.9 } as const;

// 왼쪽 → 오른쪽 순서. 게임·진단에서 비교로 이어지므로 비교가 더 오른쪽이다.
const VIEWS = ["news", "tips", "game", "diagnosis", "compare"] as const;
type View = (typeof VIEWS)[number];

// 뉴스 오른쪽 가장자리의 서비스 탭 (위에서부터). 서비스를 늘리면 여기와 VIEWS·아래 패널에 추가
const SERVICES: { view: Exclude<View, "news">; icon: LucideIcon; label: "toCompare" | "toDiagnosis" | "toGame" | "toTips"; theme: SlideTabTheme }[] = [
  { view: "tips", icon: NotebookPen, label: "toTips", theme: "mono" },
  { view: "compare", icon: FlaskConical, label: "toCompare", theme: "blue" },
  { view: "diagnosis", icon: Compass, label: "toDiagnosis", theme: "pink" },
  { view: "game", icon: Gamepad2, label: "toGame", theme: "amber" },
];

export default function HomeSlider() {
  const m = useMessages();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const view = VIEWS.find((v) => v === searchParams.get("view")) ?? "news";

  // 방금 떠난 화면까지만 보인다 — 뉴스 → 비교일 때 사이의 진단 화면이 스쳐 지나가지 않게
  const [seen, setSeen] = useState<{ view: View; previous: View }>({ view, previous: view });
  if (seen.view !== view) setSeen({ view, previous: seen.view });

  // 게임은 글꼴·배경이 무거워 처음 열 때 만들고, 그 뒤로는 진행 상황이 남게 유지한다
  const [gameOpened, setGameOpened] = useState(view === "game");
  if (view === "game" && !gameOpened) setGameOpened(true);

  const go = useCallback(
    (next: View) => {
      const params = new URLSearchParams(searchParams.toString());
      // 화면마다 쓰는 값(공유받은 진단 유형, 읽던 팁)은 다른 화면으로 갈 때 뗀다
      params.delete("type");
      params.delete("tip");
      if (next === "news") params.delete("view");
      else params.set("view", next);
      const qs = params.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [router, pathname, searchParams],
  );

  // 키보드: Esc → 뉴스로 (입력 중이 아닐 때)
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key === "Escape" && view !== "news") go("news");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, go]);

  const panels: Record<View, ReactNode> = {
    news: (
      <section className="h-full overflow-y-auto px-6 py-4 md:px-10 md:py-6 lg:px-(--page-gutter) lg:py-8">
        <NewsHome />
      </section>
    ),
    tips: <TipsPanel active={view === "tips"} />,
    game: gameOpened && <GamePanel active={view === "game"} onCompare={() => go("compare")} />,
    diagnosis: <DiagnosisPanel onCompare={() => go("compare")} />,
    compare: <ComparePanel onDiagnose={() => go("diagnosis")} />,
  };

  return (
    // 대시보드 main의 여백을 상쇄하고 헤더(48px, 좁은 화면은 메뉴 줄까지 84px) 아래를 꽉 채운다. 패널마다 자기 스크롤.
    <div className="relative -mx-6 -my-4 md:-mx-10 md:-my-6 lg:mx-[calc(var(--page-gutter)*-1)] lg:-my-8 h-[calc(100vh-84px)] lg:h-[calc(100vh-48px)] overflow-hidden">
      {VIEWS.map((v, i) => {
        const offset = i - VIEWS.indexOf(view);
        return (
          <motion.div
            key={v}
            className="absolute inset-0"
            style={{ visibility: v === view || v === seen.previous ? "visible" : "hidden" }}
            initial={false}
            animate={{ x: offset === 0 ? "0%" : offset < 0 ? "-100%" : "100%" }}
            transition={SLIDE}
            aria-hidden={v !== view}
            inert={v !== view}
          >
            {panels[v]}
          </motion.div>
        );
      })}

      {/* 전환 버튼 — 슬라이드 바깥에 둔다 (움직이는 부모 안에선 위치가 같이 밀린다).
          뉴스에선 오른쪽 가장자리에 서비스 탭들, 서비스 화면에선 왼쪽 가장자리 "← 뉴스" (같은 모양, 좌우 반전) */}
      <AnimatePresence mode="wait">
        {view === "news" ? (
          <motion.div
            key="to-services"
            className="absolute right-4 top-1/2 z-10 flex -translate-y-1/2 flex-col gap-3"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.25 }}
          >
            {SERVICES.map((s) => (
              <SlideTab key={s.view} direction="right" icon={s.icon} label={m.home[s.label]} theme={s.theme} onClick={() => go(s.view)} />
            ))}
          </motion.div>
        ) : (
          <motion.div
            key="to-news"
            className="absolute left-4 top-1/2 z-10 -translate-y-1/2"
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 40 }}
            transition={{ duration: 0.25, delay: 0.15 }}
          >
            <SlideTab direction="left" icon={Newspaper} label={m.home.toNews} onClick={() => go("news")} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
