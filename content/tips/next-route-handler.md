---
title: Route Handler로 API 만들기
date: 2026-12-03
topic: Next.js
summary: 폴더와 파일 이름으로 결정되는 주소
---

`src/app/api/tips/route.ts` 파일은 `/api/tips` 주소에 대응.

```ts
export async function GET() {
  return Response.json({ data: [] });
}
```

## 만들 때 확인할 것

1. **입력 검사:** 길이와 형식의 적합 여부
2. **권한:** 로그인 필요 여부
3. **횟수 제한:** 과도한 호출 방지
4. **오류:** 내부 정보 유출 방지
