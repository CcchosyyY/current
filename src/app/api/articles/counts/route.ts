import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();

    const { data: categories, error: catError } = await supabase.from("categories").select("id, slug");
    if (catError) {
      return NextResponse.json({ error: "Failed to fetch counts" }, { status: 500 });
    }

    // 기사 행을 받아서 세면 Supabase의 응답 한도(1,000행)에서 잘린다 → 개수는 DB가 세고
    // 행은 가장 최근 1건만 받는다 (카테고리마다 한 번 + 전체 한 번)
    const newest = () =>
      supabase
        .from("articles")
        .select("created_at", { count: "exact" })
        .order("created_at", { ascending: false })
        .limit(1);
    const [all, ...perCategory] = await Promise.all([
      newest(),
      ...categories.map((c) => newest().eq("category_id", c.id)),
    ]);

    if (all.error || perCategory.some((r) => r.error)) {
      return NextResponse.json({ error: "Failed to fetch counts" }, { status: 500 });
    }

    const counts: Record<string, number> = {};
    // 카테고리별 가장 최근에 수집된 시각 — 사이드바 "새 글" 점 (마지막으로 본 시각과 비교)
    const latest: Record<string, string> = {};
    categories.forEach((c, i) => {
      const { count, data } = perCategory[i];
      if (!count) return;
      counts[c.slug] = count;
      if (data?.[0]) latest[c.slug] = data[0].created_at;
    });

    const response = NextResponse.json({
      data: counts,
      total: all.count ?? 0,
      latest,
      latestAll: all.data?.[0]?.created_at ?? "",
    });
    response.headers.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=120");
    return response;
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
