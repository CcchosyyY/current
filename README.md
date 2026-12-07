<div align="center">
  <h1>🌊 Current <sub>by Jyos</sub></h1>

  <p>
    <b>AI 소식을 자동으로 모아 한국어로 보여주고,</b><br/>
    <b>내 작업에 맞는 AI 모델을 직접 비교해 고르게 돕는 서비스</b>
  </p>

  <!-- BADGES -->
  <p>
    <img src="https://img.shields.io/badge/Next.js-16-000000?style=flat&logo=next.js&logoColor=white" alt="Next.js" />
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat&logo=react&logoColor=black" alt="React" />
    <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/Supabase-Postgres-3FCF8E?style=flat&logo=supabase&logoColor=white" alt="Supabase" />
    <img src="https://img.shields.io/badge/Claude_API-Haiku-D4A574?style=flat&logo=anthropic&logoColor=white" alt="Claude API" />
  </p>

  <p>
    <a href="https://current-rho.vercel.app/"><b>🔗 서비스 바로가기</b></a>
    &nbsp;·&nbsp;
    <a href="#-주요-기능"><b>✨ 주요 기능</b></a>
    &nbsp;·&nbsp;
    <a href="#-로드맵"><b>🗺 로드맵</b></a>
  </p>
</div>

---

## 📖 소개

본 프로젝트는 건국대학교 컴퓨터공학부 졸업프로젝트1 결과물입니다.

**Current**는 AI를 잘 모르는 사람도 "그래서 나는 어떤 AI를 쓰면 되지?"에 답할 수 있게 돕는 서비스입니다.

- **뉴스** — Claude, ChatGPT, Gemini 등 AI 모델 기사를 RSS로 자동 수집하고, **Claude API**로 분류·한국어 번역해
  카드형 UI로 정리합니다. 새 모델 출시·긴급 소식은 **Hot**으로 홈 상단에 보여줍니다.
- **비교** — 내 질문 하나를 **OpenRouter**로 여러 모델에 동시에 보내고, 이름을 가린 채(블라인드) 답을 비교해
  가장 마음에 드는 답을 고릅니다. 고른 뒤에 모델 이름·비용이 공개됩니다.

➡️ **https://current-rho.vercel.app/** — 설치 없이 바로 사용할 수 있습니다. (뉴스는 로그인 없이, 비교·북마크는 Google 로그인 후)

> 💡 1인 개발

<br/>

<!-- SCREENSHOTS -->
<div align="center">
  <img src="docs/screenshots/dashboard.png" alt="홈 — Hot과 오늘의 AI 뉴스" width="80%" />
  <br/><br/>
  <table>
    <tr>
      <td><img src="docs/screenshots/compare.png" alt="모델 비교" /></td>
      <td><img src="docs/screenshots/models.png" alt="모델 페이지" /></td>
      <td><img src="docs/screenshots/article.png" alt="한국어로 번역된 기사" /></td>
    </tr>
  </table>
</div>

---

## ✨ 주요 기능

### 📰 뉴스
- **자동 수집** — AI 매체·공식 블로그 RSS 13곳을 12시간마다 수집
- **분류·번역** — Claude Haiku로 카테고리(12개)·모델을 태깅하고 한국어로 번역 (키워드 + LLM 하이브리드)
- **Hot** — 새 모델 출시·긴급 뉴스를 사건 단위로 묶어 홈 상단에 표시
- **News** — 날짜별 전체 기사 (카테고리·기간 필터, 한국어/원문 검색)
- **Models** — AI 모델·도구 79개 소개와 관련 기사
- **Newsletter** — 매일 아침 중요한 기사만 골라 요약
- **Saved** — Google 로그인 후 관심 기사 북마크
- **다국어** — 사이트 한국어·영어 전환

### ⚖️ 모델 비교
- **병렬 실행** — 보낼 내용만 입력하면 모델 3개(GPT-5 Nano · Gemini 2.5 Flash Lite · Claude Haiku 5.5)에 동시에 전송
- **블라인드 선택** — 고르기 전에는 모델 이름·로고·비용을 서버가 보내지 않고, 고른 뒤에 공개
- **작업 유형 자동 분류** — 판정 AI가 입력 내용으로 작업 이름과 유형을 결정
- **무료 하루 5회** — API 키 없이 로그인만으로 사용

---

## 🛠 기술 스택

| 영역 | 기술 |
|------|------|
| **프론트엔드** | Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS v4, framer-motion |
| **백엔드** | Next.js Route Handlers (REST API), zod, Node 크롤러 (rss-parser) |
| **DB / 인증** | Supabase (PostgreSQL, Auth + Google OAuth, RLS), 검색(원문+한국어 부분 일치, pg_trgm) |
| **AI** | Claude API (Anthropic) — 기사 분류·번역·Hot 판정·뉴스레터·작업 유형 묶기 / OpenRouter — 비교 대상 모델 실행 |
| **인프라** | Vercel (배포), GitHub Actions (크롤러 cron, 12시간 주기) |

---

## 🏗 아키텍처

```
                      ┌──────────────────────────┐
   RSS 피드 ───────▶  │  크롤러 (Node, cron 12h)  │ ── Claude Haiku 분류·번역·Hot
                      │  scripts/crawl-articles   │
                      └────────────┬─────────────┘
                                   │ upsert (service_role)
                                   ▼
   ┌──────────────┐        ┌──────────────┐        ┌─────────────────┐
   │   브라우저    │ ◀────▶ │  Next.js App  │ ◀────▶ │    Supabase      │
   │  (대시보드)   │  HTTP  │  /app, /api   │  SQL   │ Postgres+Auth+RLS │
   └──────────────┘        └──────┬───────┘        └─────────────────┘
                                   │ 비교 실행 (서버 키 / 블라인드)
                                   ▼
                          ┌──────────────┐
                          │  OpenRouter   │  GPT · Gemini · Claude 등 344개 모델
                          └──────────────┘
```

**디렉터리 구조 (요약)**

```
src/
├─ app/
│  ├─ (dashboard)/      # 홈(뉴스↔비교)·news·models·article·saved·newsletter
│  ├─ api/              # articles · ai-models · bookmarks · hot · newsletter · catalog · tasks · comparisons
│  └─ auth/callback/    # Google OAuth 콜백
├─ components/          # NewsCard · ModelCard · Sidebar · Header · compare/* 등
├─ modules/             # account · catalog · task · execution · comparison · evaluation (비교 도메인 로직)
└─ lib/
   ├─ supabase/         # client / server / middleware / schema.sql
   ├─ hooks/            # useArticles · useBookmarks · useAuth …
   └─ constants.ts · types.ts · transforms.ts · security.ts
scripts/crawl-articles.mjs   # RSS 크롤러 (키워드 + Claude 분류·번역·Hot)
scripts/newsletter.mjs       # 아침 뉴스레터 생성
```

> 자세한 설계: [도메인 스토리](docs/domain-stories.md) · [아키텍처](docs/architecture.md)

---

## 🗺 로드맵

- [x] AI 뉴스 대시보드 (수집·분류·번역·UI·북마크·Hot·뉴스레터)
- [x] 비교 1단계 — 블라인드 비교 (실행·선택·공개·작업 유형 자동 분류)
- [ ] 비교 1단계 마무리 — 내 비교 기록, 비용·RLS 검증
- [ ] 비교 2단계 — 작업 유형별 전체/내 순위 → 추천
- [ ] 비교 3단계 — 일관성 측정 · 비용 시뮬레이터 · 개인 키
- [ ] 비교 4단계 — 새 모델 출시 뉴스 → "내 작업으로 비교해 보기"
- [ ] AI 취향 테스트 → 취향 리포트, AI 맞히기 게임 *(설계 중)*

---

<div align="center">
  <sub>Built by <b>Jyos</b> · Current 🌊</sub>
</div>
