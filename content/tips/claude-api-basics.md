---
title: Claude API의 기본 구조와 실전 사용법
date: 2026-12-03
topic: Claude
summary: 첫 요청부터 대화, 스트리밍, JSON 응답, 오류 처리, 비용 절감까지
---

Claude API는 프로그램에서 Claude에게 메시지를 보내고 답을 받는 방법. 대부분의 기능이 **Messages API 하나**(`POST /v1/messages`)를 중심으로 구성되어 있어, 이 구조를 이해하면 나머지 기능의 이해도 쉬워짐.

## 1. 준비

```bash
npm install @anthropic-ai/sdk
```

API 키는 서버의 환경변수 `ANTHROPIC_API_KEY`에 저장. **브라우저 코드와 Git 저장소에는 저장 금지.**

## 2. 가장 작은 요청

```ts
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic(); // 환경변수의 키 사용

const message = await client.messages.create({
  model: "claude-opus-5-5",
  max_tokens: 16000,
  messages: [{ role: "user", content: "재귀 함수를 한 문장으로 설명해줘" }],
});

for (const block of message.content) {
  if (block.type === "text") console.log(block.text);
}
```

| 항목 | 의미 |
|---|---|
| `model` | 사용할 모델 |
| `max_tokens` | 생성할 수 있는 최대 토큰 수 |
| `messages` | 대화 내용 |
| `role` | 말한 쪽. `user` 또는 `assistant` |

### 응답이 문자열이 아닌 이유

`content`는 **블록의 배열**. 글(`text`) 외에 생각(`thinking`), 도구 호출(`tool_use`)이 함께 올 수 있으므로 종류를 확인한 뒤 사용. `content[0].text`처럼 첫 번째 블록을 글로 가정하면 오류가 발생할 수 있다.

## 3. 모델 선택

| 모델 | 특징 | 입력 / 출력 가격 (100만 토큰) |
|---|---|---|
| Claude Opus 5.5 | 복잡한 작업을 위한 기본 선택 | $4 / $20 |
| Claude Sonnet 5.5 | 속도와 성능의 균형 | $2 / $10 |
| Claude Haiku 5.5 | 빠르고 저렴 | $0.10 / $0.50 (입력 10만 토큰 이하) |

2026년 11월 확인 기준이며, 최신 가격은 공식 안내 확인 필요.

> 토큰 가격이 낮은 모델도 **여러 번 재시도**하면 전체 비용이 커질 수 있음. 요청 한 번이 아니라 **작업 하나를 끝내는 비용**으로 비교.

## 4. 토큰의 이해

- 토큰은 AI가 글을 처리하는 단위로, 글자 수와 일치하지 않음
- 요금은 **입력 토큰과 출력 토큰**을 따로 계산
- 이전 대화를 함께 보내면 그 대화도 다시 입력 토큰으로 계산

```ts
const { input_tokens } = await client.messages.countTokens({
  model: "claude-opus-5-5",
  messages: [{ role: "user", content: text }],
});
```

실행 전에 예상 크기를 확인할 수 있어, 긴 글을 보낼 때 비용 예측에 유용.

## 5. 시스템 프롬프트

```ts
const message = await client.messages.create({
  model: "claude-opus-5-5",
  max_tokens: 16000,
  system: "너는 컴퓨터공학 전공 튜터. 정답보다 풀이 과정을 먼저 설명.",
  messages: [{ role: "user", content: "퀵 정렬의 시간 복잡도는?" }],
});
```

| 위치 | 담는 내용 |
|---|---|
| `system` | 역할, 규칙, 답변 방식처럼 **계속 유지할 내용** |
| `user` 메시지 | 이번에 처리할 **구체적인 요청과 자료** |

## 6. 대화 이어 가기

기본 Messages API는 이전 요청을 **기억하지 않음**. 대화를 이어 가려면 지금까지의 내용을 함께 전송.

```ts
const messages: Anthropic.MessageParam[] = [
  { role: "user", content: "내 이름은 지우야" },
];

const first = await client.messages.create({
  model: "claude-opus-5-5", max_tokens: 16000, messages,
});

messages.push({ role: "assistant", content: first.content });
messages.push({ role: "user", content: "내 이름이 뭐라고 했지?" });
```

답을 저장할 때는 글만 꺼내지 않고 `content` **전체를 저장**. 생각이나 도구 호출 블록이 빠지면 이후 대화에 문제가 발생할 수 있다.

## 7. 답이 끝난 이유

| `stop_reason` | 의미 | 대응 |
|---|---|---|
| `end_turn` | 정상 종료 | 그대로 사용 |
| `max_tokens` | 최대 길이 도달 | 한도를 늘리거나 나누어 요청 |
| `stop_sequence` | 지정한 문구에서 중단 | 의도한 중단인지 확인 |
| `tool_use` | 도구 사용 요청 | 도구 실행 후 결과 전달 |
| `pause_turn` | 긴 작업의 일시 중단 | 이어서 요청 |
| `refusal` | 안전상의 이유로 거절 | 사용자에게 안내 |

거절도 HTTP 상태는 200으로 도착하므로, **답을 사용하기 전에 `stop_reason` 확인** 필요.

## 8. 스트리밍

긴 답을 한 번에 기다리면 사용자는 멈춘 것으로 오해할 수 있음. 스트리밍은 **만들어지는 대로** 보여 주는 방식.

```ts
const stream = client.messages.stream({
  model: "claude-opus-5-5",
  max_tokens: 64000,
  messages: [{ role: "user", content: "운영체제의 역할을 설명해줘" }],
});

stream.on("text", (text) => process.stdout.write(text));

const message = await stream.finalMessage(); // 완성된 전체 응답
```

전체 완료 시간이 크게 줄지는 않더라도, **첫 글자를 보는 시간**이 짧아져 체감 속도가 개선.

## 9. 정해진 형식으로 받기

```ts
const message = await client.messages.create({
  model: "claude-opus-5-5",
  max_tokens: 16000,
  messages: [{ role: "user", content: "다음 질문을 분류해줘: 자소서 고쳐줘" }],
  output_config: {
    format: {
      type: "json_schema",
      schema: {
        type: "object",
        properties: {
          category: { type: "string", enum: ["글쓰기", "코딩", "학습", "기타"] },
        },
        required: ["category"],
        additionalProperties: false,
      },
    },
  },
});
```

| 보장되는 것 | 보장되지 않는 것 |
|---|---|
| JSON의 구조 | 분류 내용의 정확성 |
| 정해 둔 값 중 하나 | 업무 규칙의 충족 |

거절되거나 길이 제한에 걸린 답은 형식이 완성되지 않을 수 있으므로 `stop_reason`을 먼저 확인하고, 받은 값은 **코드에서 한 번 더 검사**.

## 10. 생각의 깊이 조절

```ts
output_config: { effort: "low" } // low · medium · high · xhigh · max
```

| 상황 | 시작하기 좋은 값 |
|---|---|
| 단순 분류, 짧은 답 | `low` |
| 일반적인 작업 | `medium` |
| 복잡한 추론, 코딩 | `high` 이상 |

값이 높을수록 시간과 토큰 사용이 늘어나는 경향이 있으므로, **실제 질문으로 비교한 뒤** 결정. 지원하는 값은 모델마다 상이.

## 11. 오류와 재시도

```ts
try {
  await client.messages.create({ /* … */ });
} catch (error) {
  if (error instanceof Anthropic.BadRequestError) {
    // 400: 요청 내용 수정
  } else if (error instanceof Anthropic.AuthenticationError) {
    // 401: 키 확인
  } else if (error instanceof Anthropic.RateLimitError) {
    // 429: 간격을 두고 재시도
  } else if (error instanceof Anthropic.APIError) {
    // 그 밖의 API 오류
  }
}
```

- SDK는 연결 오류, 408, 409, 429, 5xx를 **기본 2회 재시도**
- 기본 시간 제한은 10분이며, 긴 비스트리밍 요청에서는 더 길어질 수 있음
- 시간 초과도 재시도하므로 **실제 대기 시간은 설정한 값보다 길어질 수 있음**

```ts
const client = new Anthropic({ timeout: 25_000, maxRetries: 1 }); // 밀리초
```

## 12. 비용을 줄이는 방법

1. **프롬프트 캐싱:** 반복되는 긴 앞부분을 재사용
2. **짧은 입력:** 필요 없는 자료와 대화 제거
3. **적절한 effort:** 쉬운 작업에는 낮은 값
4. **배치 처리:** 즉시 필요하지 않은 작업을 50% 비용으로 처리

```ts
await client.messages.create({
  model: "claude-opus-5-5",
  max_tokens: 16000,
  cache_control: { type: "ephemeral" },
  system: longDocument,
  messages: [{ role: "user", content: "핵심만 요약해줘" }],
});
```

캐싱은 **앞부분이 완전히 같을 때만** 적용. 시스템 프롬프트에 현재 시각을 넣으면 매번 달라져 재사용이 불가능해지는 상황이 발생한다. 적용 여부는 `usage.cache_read_input_tokens`로 확인.

## 13. 안전하게 사용하기

- 사용자 글은 **명령이 아니라 자료**로 구분하여 전달
- AI가 만든 값을 확인 없이 DB나 명령어에 사용 금지
- 개인정보는 필요한 만큼만 전송
- 로그에 키와 질문 원문을 남기지 않음

## 14. Current에서의 사용

| 기능 | Claude의 역할 | 코드의 역할 |
|---|---|---|
| 뉴스 분류 | 애매한 기사 판단 | 1차 키워드 분류, 저장 |
| 작업 유형 | 비슷한 작업 묶기 | 기존 유형 확인, 검사 |
| 나의 AI 확인하기 | 질문별 분류 | 비율과 유형 계산 |

> **판단은 AI, 계산은 코드.** 이 구분이 결과를 설명할 수 있게 만드는 핵심.

**참고:** [Claude API 문서](https://platform.claude.com/docs)
