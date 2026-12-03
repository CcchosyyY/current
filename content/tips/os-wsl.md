---
title: WSL과 커널
date: 2026-12-03
topic: 운영체제
summary: Windows 안에서 Linux를 쓰는 방법
---

**커널**: 운영체제의 핵심. 프로그램에 CPU와 메모리를 배분하고 파일과 장치를 관리.

**WSL 2**는 Windows에서 가벼운 가상 머신으로 **실제 Linux 커널**을 실행하는 방식.

```bash
uname -r    # Linux 커널 버전
ps aux      # 실행 중인 프로세스
```

개발 서버처럼 Linux 환경을 쓰면서 Windows 프로그램도 함께 사용 가능. Linux 도구로 작업할 파일은 **Linux 쪽 폴더**에 두는 편이 대체로 빠름.
