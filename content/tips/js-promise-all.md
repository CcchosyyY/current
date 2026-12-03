---
title: Promise.all과 Promise.allSettled
date: 2026-12-03
topic: JavaScript
summary: 여러 작업의 동시 실행과 실패 처리
---

차례로 기다리면 시간이 누적되고, 함께 시작하면 **가장 느린 요청만큼**만 소요.

```js
const [models, remaining] = await Promise.all([getModels(), getRemaining()]);
```

`Promise.all`은 **하나라도 실패하면 전체를 실패**로 처리. 나머지 결과도 필요하면 `allSettled` 사용.

```js
const results = await Promise.allSettled([askA(), askB(), askC()]);
const ok = results.filter((r) => r.status === "fulfilled");
```

> 모델 하나가 실패해도 다른 답을 보여줘야 하는 경우 `allSettled`가 적합.
