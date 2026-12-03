// AI 맞히기 게임 문제 만들기: 질문마다 모델 3개에 실제로 보내 답을 받아 저장한다 (R-30: 답은 고치지 않는다).
//   node scripts/generate-game-rounds.mjs    # 없는 답만 이어서 만든다
// 결과: src/modules/game/rounds.json (서버만 읽는다 — 정답이 들어 있다)
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

const OUT = new URL("../src/modules/game/rounds.json", import.meta.url);
const MODELS = ["openai/gpt-5-nano", "google/gemini-2.5-flash-lite", "anthropic/claude-haiku-5.5"];
const SUFFIX = "\n\n3문장 이내로 답해줘.";
const QUESTIONS = [
  "월요일 아침에 힘이 나는 한마디 해줘",
  "이별한 친구에게 보낼 위로 문자 써줘",
  "라면을 더 맛있게 끓이는 비법 알려줘",
  "고양이가 사람을 어떻게 생각할지 고양이 말투로 말해줘",
  "시험 전날 공부를 하나도 안 했는데 어떡하지?",
  "첫 데이트에서 할 만한 질문 추천해줘",
  "인공지능이 세상을 지배할까?",
  "무인도에 하나만 가져간다면 뭘 가져갈래?",
  "짜장면과 짬뽕 중 하나만 골라줘",
  "우주가 얼마나 큰지 초등학생에게 설명해줘",
  "늦잠 자서 지각했을 때 쓸 변명 만들어줘",
  "비 오는 날 듣고 싶은 노래 같은 짧은 글 써줘",
  "다이어트 중인데 치킨이 먹고 싶어. 설득해줘",
  "행복이 뭐라고 생각해?",
  "생일 축하 메시지를 웃기게 써줘",
  "친구가 약속에 자꾸 늦는데 뭐라고 말하지?",
  "겨울 바다를 한 편의 짧은 시로 표현해줘",
  "타임머신이 있다면 어느 시대로 갈래?",
  "커피를 끊고 싶은데 좋은 방법 있어?",
  "강아지 이름 하나 추천하고 이유도 말해줘",
  "면접에서 단점을 물어보면 뭐라고 답할까?",
  "아무도 모르는 재미있는 사실 하나 알려줘",
  "잠이 안 올 때 어떻게 하면 좋을까?",
  "탕수육은 부먹이야 찍먹이야?",
  "사랑을 과학자처럼 설명해줘",
  "썰렁한 아재개그 하나 해줘",
  "혼자 여행 가기 무서운데 용기를 줘",
  "좀비가 나타나면 가장 먼저 뭘 해야 해?",
  "월급날에 할 만한 작은 사치 추천해줘",
  "부모님께 감사 편지 첫 문장을 써줘",
  "블랙홀을 음식에 비유해줘",
  "팀플에서 무임승차하는 사람에게 보낼 메시지 써줘",
  "오늘 저녁 메뉴 하나만 정해줘",
  "초능력을 하나 고른다면?",
  "미루는 습관을 고치고 싶어",
  "짧은 공포 이야기 하나 해줘",
  "돈과 시간 중 뭐가 더 중요해?",
  "새해 다짐을 지키는 방법 알려줘",
  "로봇이 처음 바다를 봤을 때의 감상을 써줘",
  "카페 이름 하나 지어줘. 숲속 분위기야",
  "친구에게 만 원을 돌려달라고 자연스럽게 말하는 법?",
  "파란색을 앞이 안 보이는 사람에게 설명해줘",
  "외계인을 만나면 첫마디로 뭐라고 할까?",
  "운동을 시작하려는 사람에게 한마디 해줘",
  "민트초코를 싫어하는 사람을 설득해줘",
  "인생을 게임에 비유해줘",
  "SNS를 줄이고 싶은데 조언해줘",
  "떡볶이를 처음 먹는 외국인에게 설명해줘",
  "꿈이 없어서 고민이야",
  "마법 학교에 입학한 첫날 일기를 써줘",
];

if (!process.env.OPENROUTER_API_KEY) {
  const env = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
  process.env.OPENROUTER_API_KEY = env.match(/^OPENROUTER_API_KEY=["']?([^"'\r\n]+)/m)?.[1];
}
const id = () => randomBytes(6).toString("hex");
const rounds = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : [];

async function ask(model, prompt) {
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content: prompt }],
      usage: { include: true },
      reasoning: { exclude: true },
    }),
    signal: AbortSignal.timeout(90_000),
  });
  const b = await res.json();
  const text = b.choices?.[0]?.message?.content?.trim();
  if (!res.ok || b.error || !text) throw new Error(`${res.status} ${b.error?.message ?? "empty"}`);
  return { text, generationId: b.id, cost: b.usage?.cost ?? 0 };
}

const jobs = [];
for (const question of QUESTIONS) {
  let round = rounds.find((r) => r.question === question);
  if (!round) rounds.push((round = { id: id(), question, prompt: question + SUFFIX, answers: [] }));
  for (const model of MODELS) if (!round.answers.some((a) => a.model === model)) jobs.push({ round, model });
}
let cost = 0;
let failed = 0;
await Promise.all(
  Array.from({ length: 8 }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      try {
        const r = await ask(job.model, job.round.prompt);
        cost += r.cost;
        job.round.answers.push({
          id: id(), model: job.model, text: r.text, generationId: r.generationId, createdAt: new Date().toISOString(),
        });
      } catch (e) {
        failed++;
        console.log(`✗ ${job.model} · ${job.round.question}: ${e.message}`);
      }
    }
  }),
);
// 답의 저장 순서로 모델을 알 수 없게 id 순으로
for (const r of rounds) r.answers.sort((a, b) => a.id.localeCompare(b.id));
writeFileSync(OUT, JSON.stringify(rounds, null, 1) + "\n");
console.log(`rounds ${rounds.length}, complete ${rounds.filter((r) => r.answers.length === MODELS.length).length}, failed ${failed}, $${cost.toFixed(4)}`);
