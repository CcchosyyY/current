import { NextResponse } from "next/server";
import { z } from "zod";
import { ApiError, toErrorResponse } from "@/lib/api-error";
import { createRateLimiter } from "@/lib/security";
import { reveal } from "@/modules/game/service";

const limiter = createRateLimiter({ windowMs: 60_000, max: 60 });
const BodySchema = z.object({ roundId: z.string().max(40), guesses: z.record(z.string().max(40), z.string().max(80)) });

// POST /api/game/guess — 추측을 내면 정답 공개 (R-38)
export async function POST(request: Request) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    if (!limiter.check(ip)) throw new ApiError("rate_limited", 429, "잠시 후 다시 시도해 주세요");
    const parsed = BodySchema.safeParse(await request.json().catch(() => null));
    const data = parsed.success ? reveal(parsed.data.roundId, parsed.data.guesses) : null;
    if (!data) throw new ApiError("invalid_body", 400, "답 3개를 모두 짝지어 주세요");
    return NextResponse.json({ data }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return toErrorResponse(err);
  }
}
