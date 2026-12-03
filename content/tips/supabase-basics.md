---
title: Supabase의 개념
date: 2026-12-03
topic: Supabase
summary: PostgreSQL에 로그인과 API를 더한 서비스
---

Supabase: **PostgreSQL 데이터베이스**를 중심으로 로그인, 파일 저장, API를 함께 제공하는 서비스

```ts
const { data, error } = await supabase
  .from("articles")
  .select("id, title")
  .order("published_at", { ascending: false })
  .limit(10);
```

- 오류를 던지지 않고 **`error`로 반환**하므로 확인 필수
- 필요한 열만 선택하여 전송량 감소
- 한 번에 받는 행 수에 **한도** 존재
