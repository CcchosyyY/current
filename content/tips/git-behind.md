---
title: 내 코드의 최신 여부 확인
date: 2026-12-03
topic: Git
summary: 로컬만 보고 판단할 때 생기는 오류
---

`git status`의 "최신" 표시는 **마지막으로 가져온 정보** 기준.

```bash
git fetch
git status
```

`fetch`는 원격의 새 기록만 가져오고 **내 파일은 유지.** `pull`은 가져온 뒤 병합까지 수행.

여러 작업이 **같은 폴더**를 쓰면 브랜치도 함께 바뀌는 상황이 발생한다. 분리가 필요하면 `git worktree`로 별도 폴더 생성 가능.
