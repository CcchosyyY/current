---
title: Vercel 배포의 흐름
date: 2026-12-03
topic: Vercel
summary: push 이후의 빌드와 공개 과정
---

```text
git push → 빌드 → 배포 → 주소로 접속
```

- **Production:** 보통 `main` 브랜치. 실제 사용자가 보는 사이트
- **Preview:** 다른 브랜치. 미리 확인하는 사이트

API 코드는 요청이 올 때 **서버 함수**로 실행. 여러 곳에서 따로 실행될 수 있으므로, 메모리에 둔 값의 **유지와 공유를 보장할 수 없음.**
