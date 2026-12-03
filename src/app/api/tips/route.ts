import { NextResponse } from "next/server";
import { listTips } from "@/modules/tips/service";

// 빌드할 때 한 번 만들어 둔다 (팁은 배포할 때만 바뀐다)
export const dynamic = "force-static";

// GET /api/tips — 개발자의 AI 팁 전체
export async function GET() {
  return NextResponse.json({ data: await listTips() });
}
