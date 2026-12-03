export interface Tip {
  slug: string;
  title: string;
  date: string; // YYYY-MM-DD
  topic: string; // 목록에서 묶는 주제
  summary: string;
  draft: boolean;
  featured: boolean; // 전체 글 맨 위 대표 글
  body: string; // 마크다운
}
