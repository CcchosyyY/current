# TODO — Current

> AI 뉴스 수집 + **작업에 맞는 AI 모델 찾기**(OpenRouter 비교) 서비스 (Next.js 16 + Supabase)
> "한 일" → `git log --oneline` · 설계/맥락 → `docs/`
> 완료한 항목은 이 파일에서 **삭제**합니다 (git이 기록함)

---

## 📍 현황 (2026-10-15)

- **방향 전환**: 뉴스 대시보드 → 뉴스 파이프라인 위에 **모델 비교·평가 서비스**를 붙인다
  - 제거: B2 주가 연동·호재/악재, B3 ESP32 하드웨어, 요약·감성 판단(핵심 기능에서 제외)
  - 유지: 기사 수집 → 새 모델 출시 감지의 입력으로 사용
- **설계 완료**: `docs/domain-stories.md`(이야기 7·규칙 R-1~R-28) · `docs/architecture.md`(모듈 9·테이블) · `docs/architecture.puml`+`docs/uml/` · `docs/plan-stage1.md`(S1~S11)
- **비교 1단계: S1~S9 완료** (main 머지, 브라우저 확인 완료)
  - 백엔드: DB 7테이블+RLS, OpenRouter 어댑터, 카탈로그 344개, 작업 유형 묶기(판정 AI), 실행·비교·블라인드·한도 API — 실제 HTTP 26항목 검증
  - 화면: 홈 = 뉴스 ↔ 비교 **가로 슬라이드**. 비교는 모델 → 보낼 내용 → 실행, 끝난 모델부터 표시, 블라인드 선택 후 공개 (1·2차 UI)
- **Hot: 완료** (main 머지 → 크롤러가 12시간마다 Hot 판정) — 새 모델·긴급 뉴스를 사건 단위로 홈(뉴스 쪽) 상단에
- 뉴스: 메인/News(전체 기사)/Models/Newsletter/Saved, 크롤러 12시간 주기(KST 09/21시), 피드 6곳, 기사 568건+

## ✅ 결정된 것

- 프로젝트 이름 **Current** · 비교·북마크·Saved는 **로그인 필수** · NEW 표시 기준 **12시간** · 크롤러 keepalive **안 함**(60일 커밋 없으면 꺼지게 둠)
- OpenRouter: **서버 키**로 허용 목록 저가 모델 3개(`gpt-5-nano`·`gemini-2.5-flash-lite`·`claude-haiku-5.5`, 운영자 부담), 그 밖은 **개인 키**
- 서버 키 한도: 사용자 **하루 5회** + 서비스 하루 $1 + OpenRouter 키 $5. 반복 측정 하루 1회·샘플 2개까지 (R-26)
- 블라인드: 선택 전 이름·로고·비용 숨김(서버가 안 보냄), **속도는 보임**. 선택지 이게 낫다 / 셋 다 비슷함 / 전부 별로
- 모델 설정: **기본값**(아무것도 안 보냄) + 추론 강도·답변 길이 선택. 한 비교 안은 같은 설정 (R-27)
- 샘플을 그대로 전송(숨은 시스템 프롬프트 없음, R-28) · **작업 이름 칸 없음** → 판정 AI가 샘플로 작업·유형 결정
- 작업 유형: 씨앗 6개 출발점, AI가 묶고 새 유형은 넓은 범주로 늘림 · 순위는 전체+내 순위, 유형별
- 새 모델: 추천만, 실행은 사용자가 직접 · 알림 없음
- 보류: 개인 키 보관 방식 (3단계 전)

---

## 🔥 Now — 지금 (1~3개만)

- [ ] **비교 화면 UI 다듬기** — 3차 반영(마크다운 렌더링·숫자 키 선택·고급 설정 위치·문구). 사용자가 웹에서 확인 후 피드백 예정
  - 후보로 남은 것: 좁은 화면 대응(결과 3칸 고정), 선택 후 공개 연출 + 요약 줄

## ⏸️ 보류 (10/15 결정)

- [ ] **S10 기록 화면** — 내 비교 목록 / 비교 다시 보기 (`GET /api/comparisons?mine=1`)
- [ ] **S11 검증** — 비용 대조(runs 합계 vs OpenRouter 사용량), RLS 재확인

## ⏭️ Next — 다음

- [ ] 결과 글자 단위 스트리밍 (지금은 모델별로 끝나면 표시)
- [ ] 비교 2단계: 유형별 전체/내 순위 (`ranking_*` DB 함수, Bradley-Terry 검토) → 추천 모델을 순위 기반으로
- [ ] 비교 3단계: 일관성 측정(반복 하루 1회) + 비용 시뮬레이터 + 개인 키
- [ ] 비교 4단계: Hot `model_release` 사건 ↔ 카탈로그 연결 → "내 작업으로 비교해 보기" (예: `google/gemini-4-argon`)
- [ ] 카탈로그 동기화 하루 1회 자동 (지금 수동: `POST /api/admin/catalog/sync`)
- [ ] 한국어 모델 비교 서비스가 이미 있는지 조사 (차별점 확인)
- [ ] 분류 정확도 점검 / 기존 DB 기사 재분류

## 🧹 정리 — 잡일

- [ ] **(나중에) 모바일·태블릿 화면** — 당분간 컴퓨터 화면만 본다(12/3 결정). 남은 것: 햄버거 버튼이 헤더 두 줄 사이에 어긋남, 떠 있는 이동 버튼이 내용을 가림
- [ ] 다국어(10/15): 영어 화면에서도 한국어로만 남는 것 — 서버 API 오류 문구(비교 화면은 코드로 영어 대체), 기사 태그(#slug).
- [ ] 기사 번역은 Haiku 5.5 + 이름 교정표(scripts/lib/translate.mjs NAME_FIXES). 음역된 이름이 또 보이면 표에 추가 후 `node scripts/translate-articles.mjs --all`
- [ ] 뉴스레터 메일 발송 켜기 — Resend 가입 + 도메인 인증 → GitHub secrets `RESEND_API_KEY`·`NEWSLETTER_FROM`, vars `SITE_URL`(배포 주소). 지금은 사이트에만 올라감
- [ ] 이 PC(WSL) 브라우저 테스트: `libasound2t64`가 없어 MCP 브라우저는 안 뜸 → `sudo apt install libasound2t64`. 임시로는 `apt-get download libasound2t64` + `dpkg -x`로 풀어 `LD_LIBRARY_PATH`를 주고 `~/.cache/ms-playwright`의 headless shell을 playwright-core 스크립트로 띄우면 됨 (11/13 확인)

## 💡 Someday — 백로그

**배포**
- [ ] Vercel 배포 (Auth·OpenRouter 콜백 URL도 배포 도메인으로 추가)

**모델 / 회사**
- [ ] Try 버튼: 밝은 브랜드색 대비 보정 (글자색 토글)
- [ ] 회사 로고 171→200 보완 + 큰 로고(.ico) 64px 최적화 + berkshire-hathaway 대체
- [ ] 모델→회사 명시 매핑(companySlug) / 회사 상세(시총·창립·본사) 데이터 확장

**페이지 / 기능**
- [ ] Profile / Settings 페이지, 알림 벨(드롭다운)
- [ ] 페이지별 SEO 메타데이터(generateMetadata)
- [ ] 대시보드 서버/클라이언트 컴포넌트 분리 (번들 최적화)
- [ ] 크롤러 Claude API 기사 요약 (현재 RSS snippet 그대로 사용)

**News 페이지** (Trending을 대체, 10/15)
- [ ] 실제 조회수 추적이 생기면 "많이 읽은 순" 정렬 추가 (가짜 view_count는 제거함)

**폴리싱 / 인프라**
- [ ] Nunito 한글 폴백(Noto Sans KR), 사이드바 반응형, 라이트/다크 토글
- [ ] CSP unsafe-inline/eval 제거(nonce 기반), 페이지 전환 애니메이션
- [ ] Rate limiter 인메모리 → Upstash Redis
- [ ] E2E 테스트(Playwright)

**Figma 디자인 시스템** (파일 `SwGySWU706nVMABEEK65hC`)
- [ ] 모델 모달 시안(node 46:2) 다듬기 → 코드 / 5개 페이지 컴포넌트 인스턴스화
- [ ] 화면 fill을 Color 변수 바인딩 / 모바일 프레임 / 아이콘 동기화 유지

**먼 미래**
- [ ] 대시보드 위젯 드래그 커스터마이징 / PWA / i18n
