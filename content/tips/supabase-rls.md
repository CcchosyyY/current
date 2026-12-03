---
title: RLS를 이용한 행 단위 권한 설정
date: 2026-12-03
topic: Supabase
summary: 화면에서 숨기는 방식과 DB가 차단하는 방식의 차이
---

RLS(Row Level Security): **누가 어떤 행에 접근할 수 있는지** DB가 직접 확인하는 기능

```sql
alter table bookmarks enable row level security;

create policy "내 것만 보기" on bookmarks
  for select using (auth.uid() = user_id);
```

| 키 | 쓰는 곳 | RLS |
|---|---|---|
| anon 키 | 브라우저 | 적용됨 |
| service role 키 | 서버만 | **무시함** |

service role 키가 유출되면 모든 데이터가 위험해지는 상황이 발생한다. 브라우저 전송 금지.
