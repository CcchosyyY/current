import { AI_MODELS } from "@/lib/constants";
import { env } from "@/lib/env";

// 없는 기사·모델 주소에 404 상태 코드를 주기 위한 확인 (proxy.ts에서 사용).
// loading.tsx가 있으면 화면이 스트리밍으로 먼저 나가서, 페이지 안의 notFound()로는 이미 보낸 200을 바꿀 수 없다.

const MODEL_SLUGS = new Set<string>(AI_MODELS.map((m) => m.slug));
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function isMissingPage(pathname: string): Promise<boolean> {
  const [, section, id, extra] = pathname.split("/");
  if (!id || extra) return false;
  if (section === "models") return !MODEL_SLUGS.has(id);
  if (section !== "article") return false;
  if (!UUID.test(id)) return true;
  try {
    const key = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const res = await fetch(`${env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/articles?select=id&id=eq.${id}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(1500),
    });
    if (!res.ok) return false;
    const rows = await res.json();
    return Array.isArray(rows) && rows.length === 0;
  } catch {
    return false; // 확인 못 하면 평소처럼 페이지가 처리
  }
}
