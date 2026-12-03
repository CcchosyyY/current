import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, toErrorResponse } from "@/lib/api-error";
import { createRateLimiter, verifyOrigin } from "@/lib/security";
import { diagnose } from "@/modules/diagnosis/service";
import { MAX_QUESTIONS, MIN_QUESTIONS, QUESTION_MAX } from "@/modules/diagnosis/types";

export const maxDuration = 60;

// 로그인 없이 AI를 부르는 API라 횟수를 제한한다. 메모리 기반이라 서버 인스턴스마다 따로 센다
// → 정확한 하루 상한은 아니다. 최종 방어선은 Anthropic 콘솔의 지출 한도.
const perIp = createRateLimiter({ windowMs: 10 * 60_000, max: 10 });
const perInstance = createRateLimiter({ windowMs: 24 * 60 * 60_000, max: 300 });

const BodySchema = z.object({
  questions: z.array(z.string().trim().min(1).max(QUESTION_MAX)).min(MIN_QUESTIONS).max(MAX_QUESTIONS),
  locale: z.enum(["ko", "en"]).default("ko"),
});

// POST /api/diagnosis — 질문 목록 → 사용 유형·습관. 질문은 저장하지 않는다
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

    const data = await diagnose(parsed.data.questions, parsed.data.locale);
    return NextResponse.json({ data }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return toErrorResponse(err);
  }
}
