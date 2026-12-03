import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// 마지막으로 새 기사가 저장된 시각 (새 기사가 없던 크롤은 DB에 흔적이 없어 반영되지 않는다)
export async function GET() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("articles")
      .select("created_at")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: "Failed to fetch last update" }, { status: 500 });
    }

    const response = NextResponse.json({ data: data?.created_at ?? null });
    response.headers.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=120");
    return response;
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
