// 글별 썸네일 (320×132, 주제 색 c 하나로). 여기 없는 글은 주제 썸네일이 나온다.
const s = { fill: "none", strokeWidth: 4, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const t = { textAnchor: "middle", fontWeight: 800 } as const;
const soft = (c: string, n: number) => `color-mix(in srgb, ${c} ${n}%, var(--pn))`;

export const TIP_SCENES: Record<string, (c: string) => React.ReactNode> = {
  // 막대가 1000 선에서 잘림
  "count-in-the-database": (c) => (
    <g transform="translate(-24 0)">
      {[[92, 74], [128, 58], [164, 44], [200, 44]].map(([x, y]) => (
        <rect key={x} x={x} y={y} width="24" height={108 - y} rx="3" fill={c} />
      ))}
      <rect x="200" y="20" width="24" height="20" rx="3" fill="none" stroke={soft(c, 60)} strokeWidth="2" strokeDasharray="4 4" />
      <path d="M76 42h160" stroke="var(--tx)" {...s} strokeWidth={2} strokeDasharray="6 6" />
      <text x="264" y="47" fontSize="15" fill="var(--tx)" {...t}>1000</text>
    </g>
  ),
  // 하나에서 여러 모델로
  "openrouter-basics": (c) => (
    <g>
      <path d="M128 66h30M158 66c24 0 18-38 46-38M158 66h46M158 66c24 0 18 38 46 38" stroke={c} {...s} />
      <rect x="72" y="42" width="56" height="48" rx="10" fill={c} />
      <text x="100" y="73" fontSize="17" fill="var(--pn)" {...t}>API</text>
      {[28, 66, 104].map((y, i) => <circle key={y} cx="222" cy={y} r="15" fill={soft(c, 50 + i * 20)} />)}
    </g>
  ),
  // 이름을 가린 A·B·C
  "openrouter-fair-compare": (c) =>
    ["A", "B", "C"].map((l, i) => (
      <g key={l}>
        <rect x={76 + i * 60} y="26" width="48" height="80" rx="8" fill={i === 1 ? c : soft(c, 35)} />
        <text x={100 + i * 60} y="64" fontSize="26" fill={i === 1 ? "var(--pn)" : c} {...t}>{l}</text>
        <path d={`M${88 + i * 60} 86h24`} stroke={i === 1 ? "var(--pn)" : c} {...s} />
      </g>
    )),
  // 요청 → 답
  "claude-api-basics": (c) => (
    <g>
      <rect x="52" y="40" width="76" height="52" rx="9" fill={soft(c, 35)} />
      <text x="90" y="74" fontSize="24" fill={c} {...t}>{"{ }"}</text>
      <path d="M142 58h36m-9-9l9 9-9 9M178 78h-36m9-9l-9 9 9 9" stroke={c} {...s} />
      <rect x="192" y="40" width="76" height="52" rx="9" fill={c} />
      <path d="M208 58h44M208 74h28" stroke="var(--pn)" {...s} />
    </g>
  ),
  // 상황·목표·형식 체크
  "prompt-basics": (c) =>
    [34, 66, 98].map((y, i) => (
      <g key={y}>
        <circle cx="106" cy={y} r="11" fill={c} />
        <path d={`M101 ${y}l4 4 7-8`} stroke="var(--pn)" {...s} strokeWidth={3} />
        <path d={`M132 ${y}h${[84, 60, 72][i]}`} stroke={soft(c, 60)} {...s} strokeWidth={8} />
      </g>
    )),
  // 블록 나누기
  "architecture-modules": (c) => (
    <g>
      <rect x="104" y="24" width="52" height="38" rx="6" fill={c} />
      <rect x="164" y="24" width="52" height="38" rx="6" fill={soft(c, 45)} />
      <rect x="104" y="70" width="52" height="38" rx="6" fill={soft(c, 45)} />
      <rect x="172" y="78" width="52" height="38" rx="6" fill={soft(c, 75)} />
    </g>
  ),
  // 누가 → 무엇을 → 어떻게
  "domain-storytelling-basics": (c) => (
    <g>
      <circle cx="90" cy="48" r="13" fill={c} />
      <path d="M68 94a22 26 0 0 1 44 0z" fill={c} />
      <path d="M124 70h26m-8-8l8 8-8 8" stroke={c} {...s} />
      <path d="M164 38h70a8 8 0 0 1 8 8v34a8 8 0 0 1-8 8h-38l-14 14V88h-18z" fill={soft(c, 45)} />
      <path d="M178 56h48M178 70h30" stroke={c} {...s} />
    </g>
  ),
  // 상자 세 개
  "uml-basics": (c) => (
    <g>
      <path d="M160 52v14M96 84V66h128v18" stroke={c} {...s} strokeWidth={3} />
      {[[130, 20], [66, 82], [194, 82]].map(([x, y]) => (
        <rect key={x} x={x} y={y} width="60" height="32" rx="4" fill={y === 20 ? c : soft(c, 40)} stroke={c} strokeWidth="2" />
      ))}
    </g>
  ),
  // 도는 고리
  "js-event-loop": (c) => (
    <g>
      <path d="M120 52a44 44 0 0 1 80 0m4-18l-4 20-19-5M200 84a44 44 0 0 1-80 0m-4 18l4-20 19 5" stroke={c} {...s} strokeWidth={6} />
      <circle cx="160" cy="68" r="10" fill={c} />
    </g>
  ),
  // 한국어와 영어 짝 맞추기
  "ts-same-shape": (c) => (
    <g>
      <rect x="70" y="32" width="72" height="68" rx="9" fill={c} />
      <text x="106" y="76" fontSize="28" fill="var(--pn)" {...t}>가</text>
      <path d="M152 58h16M152 74h16" stroke={c} {...s} strokeWidth={5} />
      <rect x="178" y="32" width="72" height="68" rx="9" fill={soft(c, 40)} />
      <text x="214" y="76" fontSize="28" fill={c} {...t}>A</text>
    </g>
  ),
  // 숫자가 바뀜
  "react-state": (c) => (
    <g>
      <rect x="74" y="36" width="60" height="60" rx="12" fill={soft(c, 35)} />
      <text x="104" y="77" fontSize="32" fill={c} {...t}>0</text>
      <path d="M146 66h28m-9-9l9 9-9 9" stroke={c} {...s} />
      <rect x="186" y="36" width="60" height="60" rx="12" fill={c} />
      <text x="216" y="77" fontSize="32" fill="var(--pn)" {...t}>1</text>
    </g>
  ),
  // 한 행만 열림
  "supabase-rls": (c) =>
    [22, 54, 86].map((y, i) => (
      <g key={y}>
        <rect x="80" y={y} width="160" height="26" rx="5" fill={i === 1 ? c : soft(c, 25)} />
        {i === 1 ? (
          <path d={`M208 ${y + 13}l6 6 12-12`} stroke="var(--pn)" {...s} />
        ) : (
          <g>
            <rect x="209" y={y + 11} width="16" height="11" rx="2" fill={soft(c, 70)} />
            <path d={`M213 ${y + 11}v-3a4 4 0 0 1 8 0v3`} stroke={soft(c, 70)} {...s} strokeWidth={2.5} />
          </g>
        )}
      </g>
    )),
  // 403 표지판
  "crawling-403": (c) => (
    <g>
      <path d="M160 88v28" stroke={soft(c, 60)} {...s} strokeWidth={8} />
      <rect x="102" y="22" width="116" height="66" rx="10" fill={c} />
      <text x="160" y="69" fontSize="38" fill="var(--pn)" {...t}>403</text>
    </g>
  ),
  // 로컬 ○ 배포 ×
  "vercel-env": (c) => (
    <g>
      <rect x="66" y="30" width="78" height="52" rx="6" fill={soft(c, 30)} stroke={c} strokeWidth="3" />
      <path d="M58 96h94M92 56l9 9 18-18" stroke={c} {...s} />
      <path d="M194 88a20 20 0 0 1 2-40 28 28 0 0 1 52 6 18 18 0 0 1-2 34z" fill={c} />
      <path d="M212 62l16 16m0-16l-16 16" stroke="var(--pn)" {...s} />
    </g>
  ),
  // 로컬과 원격의 차이
  "git-behind": (c) => (
    <g>
      <path d="M80 48h164M80 88h72" stroke={soft(c, 60)} {...s} />
      {[80, 134, 188, 244].map((x) => <circle key={x} cx={x} cy="48" r="10" fill={c} />)}
      {[80, 134].map((x) => <circle key={x} cx={x} cy="88" r="10" fill={soft(c, 70)} />)}
      <path d="M176 88h60" stroke={soft(c, 45)} {...s} strokeDasharray="2 10" />
    </g>
  ),
  // 갈라졌다 합쳐짐
  "git-basics": (c) => (
    <g>
      <path d="M70 84h180M112 84c16 0 16-40 34-40h40c18 0 18 40 34 40" stroke={c} {...s} />
      {[[84, 84], [148, 44], [184, 44], [236, 84]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="10" fill={c} stroke="var(--pn)" strokeWidth="3" />)}
    </g>
  ),
  // 글을 상자에 담기
  "user-text-is-data": (c) => (
    <g>
      <rect x="132" y="18" width="56" height="62" rx="5" fill={soft(c, 40)} />
      <path d="M144 34h32M144 48h22" stroke={c} {...s} />
      <path d="M98 62h124l-10 50H108z" fill={c} />
      <path d="M136 86h48" stroke="var(--pn)" {...s} strokeWidth={6} />
    </g>
  ),
  // 프로세스 안의 스레드
  "os-process-thread": (c) => (
    <g>
      <rect x="84" y="22" width="152" height="88" rx="12" fill={soft(c, 22)} stroke={c} strokeWidth="3" />
      {[46, 66, 86].map((y) => <path key={y} d={`M104 ${y}q14-14 28 0t28 0 28 0 28 0`} stroke={c} {...s} />)}
    </g>
  ),
  // 동시에 처리하는 칸
  "gpu-why-ai": (c) => (
    <g>
      {[0, 1, 2, 3, 4, 5].flatMap((x) =>
        [0, 1, 2].map((y) => <rect key={`${x}${y}`} x={84 + x * 26} y={28 + y * 27} width="20" height="21" rx="4" fill={(x + y) % 3 ? soft(c, 50) : c} />),
      )}
    </g>
  ),
  // 피라미드
  "memory-hierarchy": (c) => (
    <g>
      <path d="M160 18l21 28h-42z" fill={c} />
      <path d="M136 51h48l21 28h-90z" fill={soft(c, 70)} />
      <path d="M112 84h96l21 28H91z" fill={soft(c, 42)} />
    </g>
  ),
};
