---
title: 이벤트 루프의 기본 원리
date: 2026-12-03
topic: JavaScript
summary: 한 번에 하나씩 처리해도 멈추지 않는 이유
---

JavaScript 코드는 기본적으로 **한 번에 하나씩** 실행. 네트워크처럼 대기가 필요한 작업은 브라우저나 Node.js에 위임하고, 완료되면 대기열에 추가.

```js
console.log("1");
setTimeout(() => console.log("4"), 0);
Promise.resolve().then(() => console.log("3"));
console.log("2");
// 1, 2, 3, 4
```

1. 현재 실행 중인 코드 완료
2. Promise의 다음 작업(**마이크로태스크**) 처리
3. `setTimeout` 같은 작업(**태스크**) 처리

오래 걸리는 계산을 그대로 실행하면 이 순서가 막혀 화면이 멈추는 상황이 발생한다.
