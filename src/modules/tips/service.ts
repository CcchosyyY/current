import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { Tip } from "./types";

/** content/tips/*.md 를 읽는다. 쓰는 법은 content/tips/README.md */

function parse(slug: string, raw: string): Tip | null {
  const m = raw.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return null;
  const meta: Record<string, string> = {};
  for (const line of m[1].split("\n")) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  if (!meta.title || !meta.topic || !/^\d{4}-\d{2}-\d{2}$/.test(meta.date ?? "")) return null;
  return {
    slug,
    title: meta.title,
    date: meta.date,
    topic: meta.topic,
    summary: meta.summary ?? "",
    draft: meta.draft === "true",
    featured: meta.featured === "true",
    body: m[2].trim(),
  };
}

/** 최신순. 초안은 로컬(개발 서버)에서만 보인다 */
export async function listTips(): Promise<Tip[]> {
  const dir = path.join(process.cwd(), "content", "tips");
  const files = (await readdir(dir)).filter((f) => /^[a-z0-9-]+\.md$/.test(f));
  const tips = await Promise.all(
    files.map(async (f) => {
      const tip = parse(f.slice(0, -3), await readFile(path.join(dir, f), "utf8"));
      if (!tip) console.error(`[tips] 머리말(title·topic·date)이 올바르지 않아 건너뜀: ${f}`);
      return tip;
    }),
  );
  return tips
    .filter((t): t is Tip => t !== null && (!t.draft || process.env.NODE_ENV === "development"))
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title, "ko"));
}
