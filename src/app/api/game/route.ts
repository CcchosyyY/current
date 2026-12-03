import { NextRequest, NextResponse } from "next/server";
import { ApiError, toErrorResponse } from "@/lib/api-error";
import { createRateLimiter } from "@/lib/security";
import { drawRounds } from "@/modules/game/service";

const limiter = createRateLimiter({ windowMs: 60_000, max: 30 });

// GET /api/game?seen=id,id — 새 게임 5판 (정답 없음)
export async function GET(request: NextRequest) {
  try {
    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
    if (!limiter.check(ip)) throw new ApiError("rate_limited", 429, "잠시 후 다시 시도해 주세요");
    const seen = new Set((request.nextUrl.searchParams.get("seen") ?? "").slice(0, 2000).split(",").filter(Boolean));
    return NextResponse.json({ data: drawRounds(seen) }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return toErrorResponse(err);
  }
}
