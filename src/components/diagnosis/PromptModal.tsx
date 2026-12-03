"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Check, Copy, X } from "lucide-react";
import { useToast } from "@/lib/hooks/useToast";
import { useMessages } from "@/lib/i18n/LocaleProvider";

/** 쓰던 AI에게 보낼 요청문을 보여주고 복사하는 창. 슬라이드(transform) 안이라 body에 그린다 */
export default function PromptModal({ onClose }: { onClose: () => void }) {
  const t = useMessages().diagnosis;
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    copyRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        // 홈의 Esc(뉴스로 이동)보다 먼저 받아 창만 닫는다
        e.stopPropagation();
        closeRef.current();
      } else if (e.key === "Tab") {
        const items = [...(boxRef.current?.querySelectorAll<HTMLElement>("button, [tabindex]") ?? [])];
        if (items.length === 0) return;
        const i = items.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
      }
    }
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      opener?.focus();
    };
  }, []);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(id);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(t.extractPrompt);
      setCopied(true);
    } catch {
      showToast(t.copyFailed, "error");
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4 py-8 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="prompt-title"
    >
      <div
        ref={boxRef}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-full w-full max-w-[680px] flex-col rounded-3xl border border-white/15 bg-[#101018] p-8 shadow-2xl"
      >
        <div className="flex shrink-0 items-start justify-between gap-4">
          <div>
            <h2 id="prompt-title" className="font-heading text-[22px] font-bold text-white">
              {t.promptTitle}
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-text-secondary">{t.promptHow}</p>
          </div>
          <button
            onClick={onClose}
            aria-label={t.close}
            className="shrink-0 rounded-full border border-white/10 p-2 text-text-secondary hover:border-white/30 hover:text-white cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <p tabIndex={0} className="mt-6 min-h-0 overflow-y-auto whitespace-pre-line break-keep rounded-2xl border border-white/10 bg-black/40 p-5 text-[13px] leading-[1.7] text-[#D4D4D8] [scrollbar-width:thin]">
          {t.extractPrompt}
        </p>

        <div className="mt-6 flex shrink-0 justify-end">
          <button
            ref={copyRef}
            onClick={copy}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-violet-500 px-6 py-3 text-[15px] font-semibold text-white cursor-pointer"
          >
            {copied ? <Check size={17} /> : <Copy size={17} />}
            <span aria-live="polite">{copied ? t.copied : t.copyPrompt}</span>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
