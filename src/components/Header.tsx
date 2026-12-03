"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, Bell } from "lucide-react";
import { NAV_LINKS } from "@/lib/constants";
import SearchModal from "./SearchModal";
import UserMenu from "./UserMenu";
import LanguageSwitcher from "./LanguageSwitcher";
import { useMessages } from "@/lib/i18n/LocaleProvider";

export default function Header() {
  const pathname = usePathname();
  const m = useMessages();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  // Resolve the platform after mount so the keyboard hint matches reality
  // (Ctrl on Windows/Linux, ⌘ on Mac) without an SSR hydration mismatch.
  const [isMac, setIsMac] = useState(false);

  const openSearch = useCallback(() => setIsSearchOpen(true), []);
  const closeSearch = useCallback(() => setIsSearchOpen(false), []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 마운트 후 플랫폼 감지 (SSR 하이드레이션 불일치 방지 위해 의도적으로 effect에서 설정)
    setIsMac(/Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent));
  }, []);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const navLinks = NAV_LINKS.map((link) => {
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : // 경로 단위로 비교 — "/newsletter"가 "/news"로 잡히지 않게
                  pathname === link.href || pathname.startsWith(link.href + "/");

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-[12px] font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? "text-primary"
                    : "text-text-secondary hover:text-text-primary"
                }`}
              >
                {m.nav[link.key]}
              </Link>
            );
          });

  return (
    <>
      <header className="h-[48px] w-full bg-bg-page border-b border-border-subtle flex justify-between lg:grid lg:grid-cols-3 items-center pl-4 md:pl-6 lg:pl-10 pr-4 md:pr-28 lg:pr-40">
        {/* Left: Logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0 justify-self-start">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            className="text-primary"
          >
            <path
              d="M10.5 2L4 20h16L10.5 2z"
              fill="currentColor"
              opacity="0.9"
            />
          </svg>
          <span className="text-xl font-bold font-heading text-text-primary tracking-tight">
            Current
          </span>
        </Link>

        {/* Center: Navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center justify-center gap-7 translate-x-8">
          {navLinks}
        </nav>

        {/* Right: Search, Bell, Avatar */}
        <div className="flex items-center gap-2 md:gap-4 justify-self-end">
          {/* Search trigger - desktop */}
          <button
            onClick={openSearch}
            aria-label={m.header.searchLabel(isMac ? "Cmd+K" : "Ctrl+K")}
            className="hidden md:flex items-center gap-2 bg-bg-card border border-border-subtle rounded-md px-2.5 py-1.5 w-[180px] cursor-pointer hover:border-border-strong transition-colors"
          >
            <Search size={14} className="text-text-tertiary" aria-hidden="true" />
            <span className="text-sm text-text-tertiary flex-1 text-left">
              {m.header.searchPlaceholder}
            </span>
            <kbd className="bg-bg-surface border border-border-subtle rounded px-1.5 py-0.5 text-[10px] text-text-tertiary font-mono">
              {isMac ? "⌘K" : "Ctrl K"}
            </kbd>
          </button>

          {/* Search trigger - mobile */}
          <button
            onClick={openSearch}
            aria-label={m.header.search}
            className="md:hidden p-1.5 hover:bg-bg-surface rounded-lg transition-colors"
          >
            <Search size={20} className="text-text-secondary" />
          </button>

          {/* Notification bell */}
          <button
            aria-label={m.header.notifications}
            className="relative p-1.5 hover:bg-bg-surface rounded-lg transition-colors"
          >
            <Bell size={16} className="text-text-secondary" />
          </button>

          {/* 언어 (한국어 기본) */}
          <LanguageSwitcher />

          {/* User avatar + dropdown */}
          <UserMenu />
        </div>
      </header>

      {/* 좁은 화면: 메뉴를 헤더 아래 한 줄로 (헤더 안에 두면 로고·버튼과 겹친다) */}
      <nav
        aria-label="Main navigation"
        className="flex h-[36px] items-center gap-5 overflow-x-auto border-b border-border-subtle bg-bg-page px-4 lg:hidden"
      >
        {navLinks}
      </nav>

      <SearchModal isOpen={isSearchOpen} onClose={closeSearch} />
    </>
  );
}
