---
title: JSON 스키마로 답의 형식 고정
date: 2026-12-03
topic: Claude
summary: "JSON으로 답해줘"라는 부탁 대신, 나올 수 있는 값까지 지정
---

AI의 답을 프로그램에서 쓰려면 매번 같은 형식이 필요. 말로 부탁하는 방식보다 **스키마 지정**이 안정적.

```json
{
  "type": "object",
  "properties": {
    "category": { "type": "string", "enum": ["writing", "coding", "study"] },
    "valid": { "type": "boolean" }
  },
  "required": ["category", "valid"],
  "additionalProperties": false
}
```

- `enum`으로 **나올 수 있는 값을 제한**하여 "글쓰기", "작문"처럼 표현이 달라지는 상황 방지
- 스키마가 맞아도 **내용의 정확성은 별개.** 없는 번호나 중복은 코드에서 추가 검사
