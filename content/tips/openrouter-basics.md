---
title: 모델 여러 개를 API 하나로 연결하는 OpenRouter
date: 2026-12-03
topic: OpenRouter
summary: 개념과 요청 방법부터 오류, 비용, 개인정보, 공정한 비교까지 한 번에 정리
---

여러 회사의 AI를 서비스에 넣으려면 회사마다 가입하고, 키를 관리하고, 서로 다른 요청 형식을 맞추는 과정이 필요. **OpenRouter는 이 과정을 하나로 모은 중개 서비스**이며, Current의 모델 비교 기능도 OpenRouter를 사용.

## 1. 직접 연결과의 차이

| 항목 | 회사별 직접 연결 | OpenRouter |
|---|---|---|
| 가입과 결제 | 회사마다 따로 | 한 곳에서 통합 |
| API 키 | 회사 수만큼 | 하나 |
| 요청 형식 | 회사마다 다름 | 하나로 통일 (OpenAI와 유사한 형식) |
| 모델 변경 | 코드 수정이 필요한 경우가 많음 | `model` 값 변경 |
| 장애 대응 | 직접 구현 | 다른 제공사로 자동 전환 가능 |
| 각 회사 고유 기능 | 가장 빠르게 사용 | 일부 기능은 지원이 늦거나 제한 |

여러 모델을 **비교하거나 자주 바꾸는 서비스**에는 OpenRouter, 한 회사의 고유 기능을 깊게 쓰는 서비스에는 직접 연결이 적합.

## 2. 요청이 처리되는 과정

```text
내 서버
  │  ① 모델 이름과 메시지 전송
  ▼
OpenRouter
  │  ② 모델을 제공하는 회사(provider) 선택
  ▼
제공사 (OpenAI, Google, Anthropic, Azure …)
  │  ③ 답 생성
  ▼
OpenRouter
  │  ④ 같은 형식으로 정리 + 토큰 수와 비용 기록
  ▼
내 서버
```

여기서 구분할 두 가지 개념.

- **모델:** 답을 만드는 AI. 예: `anthropic/claude-haiku-5.5`
- **제공사(provider):** 그 모델을 실제로 실행하는 곳. 같은 모델이라도 제공사가 여러 곳일 수 있음

## 3. 첫 요청

```ts
const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "openai/gpt-5-nano",
    messages: [{ role: "user", content: "도메인 스토리텔링을 한 문장으로 설명해줘" }],
  }),
});

const data = await res.json();
console.log(data.choices[0].message.content);
```

- 모델 이름은 `회사/모델` 형식
- 사용 가능한 모델 목록은 `GET https://openrouter.ai/api/v1/models`에서 조회
- API 키는 **서버에서만** 사용. 브라우저 코드에 넣으면 누구나 볼 수 있는 상황이 발생한다.

## 4. 응답에서 확인할 값

| 값 | 의미 |
|---|---|
| `choices[0].message.content` | 모델의 답 |
| `choices[0].finish_reason` | 답이 끝난 이유 |
| `usage.prompt_tokens` | 입력 토큰 수 |
| `usage.completion_tokens` | 출력 토큰 수 |
| `usage.cost` | 사용한 비용 (크레딧 단위) |
| `id` | 이 요청의 번호. 나중에 사용량 조회에 사용 |

`finish_reason`은 회사마다 다른 값을 OpenRouter가 다섯 가지로 통일.

| 값 | 의미 | 대응 |
|---|---|---|
| `stop` | 정상 종료 | 그대로 사용 |
| `length` | 길이 제한 도달 | 답이 잘린 상태. 제한을 늘려 재요청 |
| `tool_calls` | 도구 호출 요청 | 도구 실행 후 결과 전달 |
| `content_filter` | 내용 필터에 의한 중단 | 사용자에게 안내 |
| `error` | 생성 중 오류 | 실패로 처리 |

> 답이 왔다고 성공으로 처리하면 **잘린 답이나 빈 답**을 정상 결과로 저장하는 상황이 발생한다.

## 5. 오류 처리

| 코드 | 의미 | 대응 |
|---|---|---|
| 400 | 잘못된 요청 | 요청 내용 수정. 재시도 무의미 |
| 401 | 잘못된 키 | 키 확인 |
| 402 | 크레딧 부족 | 충전 또는 한도 확인 |
| 403 | 권한 없음 또는 정책에 의한 차단 | 설정과 내용 확인 |
| 408 | 시간 초과 | 잠시 후 재시도 |
| 429 | 요청이 너무 많음 | 간격을 두고 재시도 |
| 502 | 모델 중단 또는 잘못된 응답 | 재시도 또는 다른 모델 |
| 503 | 조건에 맞는 제공사 없음 | 조건 완화 또는 다른 모델 |

`429`와 `503`에는 몇 초 뒤 다시 요청할지 알려 주는 `Retry-After` 값이 포함될 수 있음.

### 놓치기 쉬운 점: 상태 코드 200의 오류

답을 만들기 시작한 뒤 문제가 생기면 이미 `200`을 보낸 상태이므로, **본문 안에 오류가 담겨** 도착.

```ts
const data = await res.json();

if (!res.ok || data.error || data.choices?.[0]?.error) {
  // 실패 처리
}
```

## 6. 제공사 선택과 자동 전환

기본 설정에서는 가격, 속도, 안정성 등을 함께 고려하여 제공사를 선택하고, 실패하면 남은 제공사로 재시도.

```json
{
  "model": "openai/gpt-5-nano",
  "models": ["openai/gpt-5-nano", "google/gemini-2.5-flash-lite"],
  "provider": { "sort": "price", "data_collection": "deny" }
}
```

| 설정 | 역할 |
|---|---|
| `models` | 실패했을 때 시도할 모델 목록 |
| `provider.sort` | 가격(`price`), 처리량(`throughput`), 지연(`latency`) 중 우선 기준 |
| `provider.order` | 시도할 제공사 순서 |
| `provider.allow_fallbacks` | `false`이면 다른 제공사로 전환 금지 |
| `provider.require_parameters` | 요청한 설정을 모두 지원하는 제공사만 사용 |
| `provider.data_collection` | `deny`이면 데이터를 수집하지 않는 제공사만 사용 |

지원하지 않는 설정은 오류 없이 **무시될 수 있음**. 반드시 적용해야 하는 설정이 있으면 `require_parameters` 사용.

## 7. 비용 구조

- **모델 사용료:** 제공사 가격 그대로 적용, 추가 마진 없음
- **크레딧 구매 수수료:** 5.5%, 최소 $0.80
- **무료 모델:** 이름 끝에 `:free`가 붙은 모델. 구매한 크레딧이 10 미만이면 하루 50회, 10 이상이면 하루 1,000회까지
- **내 키 연결(BYOK):** 회사에서 직접 받은 키를 연결하는 방식. 월 무료 한도를 넘으면 수수료 5%

가격과 한도는 바뀔 수 있으므로 사용 전 공식 안내 확인 필요. (2026년 12월 기준)

### 비용 사고를 막는 세 겹

1. **키 한도:** OpenRouter에서 키마다 사용 금액 제한
2. **서비스 한도:** 하루 전체 비용 제한
3. **사용자 한도:** 한 사람의 하루 사용 횟수 제한

Current는 키 $5, 서비스 하루 $1, 사용자 하루 5회로 설정.

## 8. 개인정보

- OpenRouter는 시간, 모델, 토큰 수 같은 **기본 정보**를 기록하고, 질문과 답의 내용은 **기본적으로 저장하지 않음**
- 질문은 실제 답을 만드는 **제공사에 전달**되므로, 제공사의 정책도 확인 필요
- 저장 기간이 없는 제공사만 쓰려면 `zdr` 설정 사용

> 사용자에게는 질문이 **외부 AI 회사로 전송된다는 사실**을 미리 안내.

## 9. 공정하게 비교하려면

| 조건 | 이유 |
|---|---|
| 같은 질문을 그대로 전송 | 숨은 지시의 영향 방지 |
| 같은 설정 사용 | 길이나 추론 강도의 차이 제거 |
| 이름을 서버에서 숨김 | 브랜드에 대한 선입견 감소 |
| 순서를 무작위로 변경 | 첫 번째 답이 유리해지는 상황 방지 |
| 실행한 제공사도 기록 | 같은 모델의 속도 차이 해석 |
| 실패도 기록 | 안정성까지 비교 |

속도는 모델뿐 아니라 **제공사, 시간대, 네트워크**의 영향도 받으므로 한 번의 측정으로 판단하지 않음.

## 10. 사용 전 점검 목록

- [ ] 키를 서버 환경변수에만 저장
- [ ] 키 사용 한도 설정
- [ ] 시간 제한 설정
- [ ] 본문 안의 오류까지 확인
- [ ] `finish_reason` 확인
- [ ] 토큰 수와 비용 기록
- [ ] 외부 전송 사실 안내

**참고:** [OpenRouter API 개요](https://openrouter.ai/docs/api-reference/overview) · [오류](https://openrouter.ai/docs/api-reference/errors) · [제공사 선택](https://openrouter.ai/docs/features/provider-routing) · [FAQ](https://openrouter.ai/docs/faq)
