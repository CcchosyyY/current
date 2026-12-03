---
title: 번역 누락 시 빌드 실패 처리
date: 2026-12-03
topic: TypeScript
summary: 한국어 사전의 형식을 영어 사전에 강제
---

```ts
const ko = { start: "시작", count: (n: number) => `${n}개` };

type Messages = typeof ko;

const en: Messages = { start: "Start" };
// 오류: count가 없다
```

`typeof`로 한국어 사전의 **형식을 타입으로** 정의. 새 문구의 번역이 누락되면 타입 검사 실패가 발생한다.

> 사람이 기억해야 하는 규칙은 **도구의 검사**로 전환하는 방식을 권장.
