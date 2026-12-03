---
title: 화면 슬라이드 전환 효과
date: 2026-12-03
topic: 디자인·애니메이션
summary: 위치 변경과 중간 과정의 애니메이션 처리
---

여러 화면을 같은 자리에 겹친 뒤 **가로 위치만** 변경.

```tsx
<motion.div
  animate={{ x: active ? "0%" : "100%" }}
  transition={{ type: "spring", stiffness: 90, damping: 20 }}
/>
```

- `stiffness`가 클수록 빠른 이동
- `damping`이 클수록 흔들림 감소
- 위치는 `left`보다 **transform**(`x`)으로 움직이는 방식이 대체로 부드러움
- 움직임 줄이기를 설정한 사용자를 위해 `prefers-reduced-motion` 확인
