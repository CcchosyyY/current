---
title: TypeScript를 쓰는 이유
date: 2026-12-03
topic: TypeScript
summary: 실행 전 오류 발견
---

```ts
interface Tip {
  title: string;
  date: string;
}

function show(tip: Tip) {
  return tip.titel; // 오류: titel은 없다
}
```

JavaScript는 실행한 뒤 `undefined`가 나오지만, TypeScript는 **실행 전 타입 검사**에서 오류를 표시.

## 꼭 기억할 점

타입은 실행 시점에 사라지는 정보. 사용자가 보낸 값처럼 **외부에서 온 데이터**는 별도 검사 필요.

```ts
const Body = z.object({ questions: z.array(z.string()).min(3) });
const parsed = Body.safeParse(input);
```
