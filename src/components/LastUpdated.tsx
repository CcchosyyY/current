"use client";

import { useEffect, useState } from "react";
import { useLocale, useTimeAgo } from "@/lib/i18n/LocaleProvider";

/** "마지막 업데이트 3시간 전" — 마우스를 올리면 정확한 시각. 못 가져오면 아무것도 안 보인다 */
export default function LastUpdated({ className = "" }: { className?: string }) {
  const { locale, m } = useLocale();
  const { ago } = useTimeAgo();
  const [at, setAt] = useState<string | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch("/api/articles/last-updated", { signal: ctrl.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => setAt(json?.data ?? null))
      .catch(() => {});
    return () => ctrl.abort();
  }, []);

  if (!at) return null;
  return (
    <time
      dateTime={at}
      title={new Date(at).toLocaleString(locale === "ko" ? "ko-KR" : "en-US")}
      className={`whitespace-nowrap text-text-tertiary ${className}`}
    >
      {m.news.lastUpdated(ago(at))}
    </time>
  );
}
