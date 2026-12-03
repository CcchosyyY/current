---
title: 기사 수가 1000에서 멈췄던 이유
date: 2026-12-03
topic: Supabase
featured: true
summary: 전부 받아서 세면 응답 한도에서 잘리는 상황 발생. 개수는 DB에게 요청.
---

기사는 1,632건인데 사이드바에는 **정확히 1000**으로 표시되는 문제 발생. 오류 메시지는 없음.

## 원인

행을 모두 받아 개수를 세는 구조였으나, 한 번에 받는 행 수에 **1,000건 한도**가 존재.

```ts
// 전: 받은 만큼만 집계
const { data } = await supabase.from("articles").select("id");
const total = data.length;

// 후: 개수는 DB에게 요청
const { count } = await supabase
  .from("articles")
  .select("*", { count: "exact", head: true });
```

> 100, 1000처럼 **딱 떨어지는 숫자**가 나오면 한도 존재 여부부터 확인.
