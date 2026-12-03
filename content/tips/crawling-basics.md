---
title: RSS로 기사 모으기
date: 2026-12-03
topic: 크롤링
summary: 화면 수집보다 공식 통로를 우선 확인
---

RSS: 사이트가 **새 글 목록을 정해진 형식으로** 제공하는 통로

```ts
const feed = await new Parser().parseURL("https://example.com/feed");
for (const item of feed.items) console.log(item.title, item.link);
```

## 순서

1. 피드 읽기
2. **주소로 중복 여부 확인**
3. 관련 있는 글만 선별
4. 출처와 함께 저장

RSS 제공이 자유로운 사용 허가를 의미하지는 않음. 이용 약관과 저작권 확인 및 **원문 링크 표기** 필요.
