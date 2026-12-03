#!/usr/bin/env node
// 영어판이 없는 지난 뉴스레터 호를 번역해 채운다.
//   node scripts/newsletter-en.mjs        # en이 비어 있는 호 전부
//   node scripts/newsletter-en.mjs --dry  # 출력만
import { readFileSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import { translateIssue } from "./lib/newsletter-en.mjs";

const file = {};
try {
  for (const line of readFileSync(new URL("../.env.local", import.meta.url), "utf8").split("\n")) {
    const t = line.trim();
    if (t && !t.startsWith("#") && t.includes("=")) file[t.slice(0, t.indexOf("=")).trim()] = t.slice(t.indexOf("=") + 1).trim();
  }
} catch {}
const env = (k) => process.env[k] || file[k] || "";
const URL_ = env("SUPABASE_URL") || env("NEXT_PUBLIC_SUPABASE_URL");
const KEY = env("SUPABASE_SECRET_KEY") || env("SUPABASE_SERVICE_ROLE_KEY");
const DRY = process.argv.includes("--dry");
const sb = (path, init = {}) =>
  fetch(`${URL_}/rest/v1/${path}`, { ...init, headers: { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" } });

const client = new Anthropic({ apiKey: env("ANTHROPIC_API_KEY"), maxRetries: 4 });
const res = await sb("newsletter_issues?select=id,issue_date,title,intro,items&en=is.null&order=issue_date.desc");
if (!res.ok) throw new Error(`fetch failed: ${res.status} ${await res.text()}`);
const issues = await res.json();
console.log(`No English yet: ${issues.length}`);
let failed = 0;
for (const issue of issues) {
  try {
    const en = await translateIssue(client, issue);
    if (!DRY) {
      const r = await sb(`newsletter_issues?id=eq.${issue.id}`, { method: "PATCH", body: JSON.stringify({ en }) });
      if (!r.ok) throw new Error(`save ${r.status} ${await r.text()}`);
    }
    console.log(`✓ ${issue.issue_date} ${en.title}`);
  } catch (e) {
    failed++;
    console.error(`✗ ${issue.issue_date} ${e.message}`);
  }
}
if (failed) process.exitCode = 1;
