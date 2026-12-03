---
title: 커밋, 브랜치, push의 차이
date: 2026-12-03
topic: Git
summary: 저장, 갈래, 올리기
---

| 말 | 뜻 |
|---|---|
| commit | 변경을 **내 컴퓨터의 기록**으로 저장 |
| branch | 기록의 갈래 분리 |
| merge | 갈래 병합 |
| push | 원격 저장소(GitHub)에 업로드 |

커밋만 한 상태에서는 GitHub에 반영되지 않음.

```bash
git switch -c feat/tips
git add content/tips
git commit -m "feat: AI 팁 추가"
```

커밋에 **한 가지 작업**만 담으면 이후 복구가 용이.
