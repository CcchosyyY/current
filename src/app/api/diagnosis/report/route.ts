import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, toErrorResponse } from "@/lib/api-error";
import { createRateLimiter, verifyOrigin } from "@/lib/security";
import { writeReport } from "@/modules/diagnosis/service";
import { MAX_QUESTIONS, MIN_QUESTIONS, QUESTION_MAX, TYPE_KEYS, CATEGORY_KEYS } from "@/modules/diagnosis/types";

export const maxDuration = 60;

// 1차 진단(../route.ts)과 같은 제한. 한 번에 판정 AI를 두 번 부른다
const perIp = createRateLimiter({ windowMs: 10 * 60_000, max: 10 });
const perInstance = createRateLimiter({ windowMs: 24 * 60 * 60_000, max: 300 });

const label = z.object({
  index: z.number().int().min(0).max(MAX_QUESTIONS - 1),
  valid: z.boolean(),
  category: z.enum(CATEGORY_KEYS),
  style: z.enum(["result", "process"]),
  mode: z.enum(["delegate", "collab"]),
  context: z.boolean(),
  goal: z.boolean(),
  format: z.boolean(),
  specific: z.boolean(),
  engage: z.boolean(),
});

const BodySchema = z.object({
  questions: z.array(z.string().trim().min(1).max(QUESTION_MAX)).min(MIN_QUESTIONS).max(MAX_QUESTIONS),
  type: z.enum(TYPE_KEYS),
  labels: z.array(label).min(MIN_QUESTIONS).max(MAX_QUESTIONS),
  locale: z.enum(["ko", "en"]).default("ko"),
});

// POST /api/diagnosis/report — 질문 목록 + 유형 → 자세한 리포트. 질문은 저장하지 않는다
export async function POST(request: Request) {
  try {
    if (!verifyOrigin(request)) throw new ApiError("forbidden", 403, "Forbidden");
    const parsed = BodySchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      throw new ApiError(
        "invalid_body",
        400,
        `질문 ${MIN_QUESTIONS}~${MAX_QUESTIONS}개를 각각 ${QUESTION_MAX}자 안으로 넣어 주세요`,
      );
    }
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    if (!perIp.check(ip)) throw new ApiError("rate_limited", 429, "잠시 후 다시 시도해 주세요");
    if (!perInstance.check("all")) throw new ApiError("service_budget", 503, "오늘 진단이 모두 끝났어요. 내일 다시 해 주세요");

    const { questions, type, locale } = parsed.data;
    const labels = parsed.data.labels.filter((l) => l.valid && l.index < questions.length);
    const data = await writeReport(questions, labels, type, locale);
    return NextResponse.json({ data }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return toErrorResponse(err);
  }
}
