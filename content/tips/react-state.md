---
title: 상태(state)의 개념
date: 2026-12-03
topic: React
summary: 값의 변경에 따른 화면 갱신
---

```tsx
function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

- 일반 변수를 바꿔도 화면은 유지
- `setCount` 호출 시 React가 **새 값으로 화면 갱신**

## 계산 가능한 값은 상태에서 제외

```tsx
const [items, setItems] = useState<string[]>([]);
const total = items.length; // 상태가 아니다
```

같은 정보를 두 곳에 두면 한쪽만 바뀌는 문제가 발생한다.
