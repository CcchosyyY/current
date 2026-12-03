---
title: useEffect의 사용 시점
date: 2026-12-03
topic: React
summary: 외부 시스템과의 동기화
---

`useEffect`는 서버 요청, 이벤트, 타이머처럼 **React 외부**와 연결할 때 사용.

```tsx
useEffect(() => {
  const timer = setInterval(tick, 1000);
  return () => clearInterval(timer); // 정리
}, []);
```

- **정리 함수**가 없으면 화면을 떠나도 타이머가 남는 상황 발생
- 두 번째 배열은 **재실행 조건**을 지정
- 화면에 표시할 값의 계산에는 대체로 불필요
