// 왼쪽 메뉴의 묶음과 순서. 글이 없는 주제는 화면에 나오지 않고, 여기에 없는 주제는 "기타"로 간다.
export const TOPIC_GROUPS: { key: "ai" | "design" | "web" | "data" | "basics" | "computer"; topics: string[] }[] = [
  { key: "ai", topics: ["OpenRouter", "Claude", "프롬프트"] },
  { key: "design", topics: ["아키텍처", "도메인 스토리텔링", "UML"] },
  { key: "web", topics: ["JavaScript", "TypeScript", "React", "Next.js", "디자인·애니메이션"] },
  { key: "data", topics: ["Supabase", "크롤링", "Vercel"] },
  { key: "basics", topics: ["Git", "보안"] },
  { key: "computer", topics: ["운영체제", "그래픽카드", "메모리"] },
];
