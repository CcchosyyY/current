import { TIP_SCENES } from "./tip-scenes";
import { TOPIC_LOGOS } from "./topic-logos";

// 주제 그림 320×132. 기술은 공식 로고, 개념은 직접 그린 그림. 바탕색은 팔레트를 따르고 주제 색(c)을 얹는다.

type Scene = { color: string; draw: (c: string) => React.ReactNode };
const soft = (c: string, n: number) => `color-mix(in srgb, ${c} ${n}%, var(--pn))`;
const line = { fill: "none", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const SCENES: Record<string, Scene> = {
  프롬프트: {
    color: "#b594ee",
    draw: (c) => (
      <g>
        <rect x="70" y="24" width="122" height="42" rx="14" fill={soft(c, 45)} />
        <path d="M92 64v16l18-16z" fill={soft(c, 45)} />
        <path d="M88 40h84M88 51h52" stroke="var(--pn)" {...line} strokeWidth={5} />
        <rect x="126" y="76" width="126" height="38" rx="14" fill={c} />
        <path d="M228 110v14l-20-14z" fill={c} />
        <path d="M146 90h84M146 101h58" stroke="var(--pn)" {...line} strokeWidth={5} />
        <path d="M222 22l4 12 12 4-12 4-4 12-4-12-12-4 12-4z" fill={c} />
      </g>
    ),
  },
  아키텍처: {
    color: "#6fa8dc",
    draw: (c) => (
      <g>
        <path d="M160 48v14M100 84V70h120v14M160 62v22" stroke={c} {...line} />
        <rect x="124" y="18" width="72" height="30" rx="7" fill={c} />
        <path d="M140 33h40" stroke="var(--pn)" {...line} strokeWidth={4} />
        {[72, 132, 192].map((x, i) => (
          <g key={x}>
            <rect x={x} y="84" width="56" height="30" rx="7" fill={soft(c, 30 + i * 15)} stroke={c} strokeWidth="2" />
            <path d={`M${x + 14} 99h28`} stroke={c} {...line} strokeWidth={4} />
          </g>
        ))}
      </g>
    ),
  },
  "도메인 스토리텔링": {
    color: "#e0a45e",
    draw: (c) => (
      <g>
        {[[78, 0], [242, 1]].map(([x, k]) => (
          <g key={x} fill={k ? soft(c, 55) : c}>
            <circle cx={x} cy="52" r="14" />
            <path d={`M${x - 24} 100a24 28 0 0 1 48 0z`} />
          </g>
        ))}
        <rect x="136" y="46" width="48" height="56" rx="5" fill="var(--pn)" stroke={c} strokeWidth="3" />
        <path d="M147 62h26M147 74h26M147 86h16" stroke={c} {...line} />
        <path d="M108 74h16m-6-6l6 6-6 6M192 74h16m-6-6l6 6-6 6" stroke={c} {...line} />
        <path d="M134 30q26-18 52 0" stroke={soft(c, 60)} {...line} strokeDasharray="2 8" />
      </g>
    ),
  },
  UML: {
    color: "#5cb8b2",
    draw: (c) => (
      <g>
        {[[54, 22], [194, 22], [124, 78]].map(([x, y]) => (
          <g key={`${x}${y}`}>
            <rect x={x} y={y} width="72" height="40" rx="4" fill="var(--pn)" stroke={c} strokeWidth="2.5" />
            <path d={`M${x} ${y + 4}a4 4 0 0 1 4-4h64a4 4 0 0 1 4 4v10h-72z`} fill={c} />
            <path d={`M${x + 10} ${y + 23}h40M${x + 10} ${y + 32}h28`} stroke={soft(c, 65)} {...line} />
          </g>
        ))}
        <path d="M126 42h68M90 62v36h34M230 62v36h-34" stroke={c} {...line} strokeDasharray="5 6" strokeWidth={2.5} />
      </g>
    ),
  },
  "디자인·애니메이션": {
    color: "#e28bb0",
    draw: (c) => (
      <g>
        <rect x="64" y="34" width="62" height="62" rx="12" fill={soft(c, 25)} />
        <rect x="98" y="34" width="62" height="62" rx="12" fill={soft(c, 50)} />
        <rect x="134" y="34" width="62" height="62" rx="12" fill={c} />
        <path d="M212 52h30M212 66h42M212 80h24" stroke={soft(c, 55)} {...line} />
        <circle cx="154" cy="56" r="7" fill="var(--pn)" />
        <path d="M142 88l16-18 11 11 9-8 10 15z" fill="var(--pn)" />
      </g>
    ),
  },
  크롤링: {
    color: "#64b5d9",
    draw: (c) => (
      <g>
        <rect x="62" y="22" width="134" height="90" rx="9" fill="var(--pn)" stroke={c} strokeWidth="3" />
        <path d="M62 31a9 9 0 0 1 9-9h116a9 9 0 0 1 9 9v11H62z" fill={c} />
        <path d="M76 58h60M76 72h86M76 86h48M76 98h70" stroke={soft(c, 50)} {...line} strokeWidth={5} />
        <circle cx="214" cy="80" r="23" fill={soft(c, 22)} stroke={c} strokeWidth="5" />
        <path d="M231 97l21 21" stroke={c} {...line} strokeWidth={8} />
        <path d="M204 74a13 13 0 0 1 14-7" stroke="var(--pn)" {...line} />
      </g>
    ),
  },
  보안: {
    color: "#73bf8c",
    draw: (c) => (
      <g>
        <path d="M160 14l50 16v34c0 30-24 46-50 56-26-10-50-26-50-56V30z" fill={soft(c, 30)} stroke={c} strokeWidth="3" />
        <rect x="138" y="62" width="44" height="34" rx="6" fill={c} />
        <path d="M146 62V52a14 14 0 0 1 28 0v10" stroke={c} {...line} strokeWidth={6} />
        <circle cx="160" cy="76" r="5" fill="var(--pn)" />
        <path d="M160 78v8" stroke="var(--pn)" {...line} strokeWidth={4} />
      </g>
    ),
  },
  운영체제: {
    color: "#8fa3e8",
    draw: (c) => (
      <g>
        <rect x="84" y="20" width="130" height="78" rx="8" fill={soft(c, 25)} stroke={c} strokeWidth="3" />
        <rect x="100" y="34" width="64" height="44" rx="4" fill="var(--pn)" stroke={c} strokeWidth="2" />
        <path d="M100 38a4 4 0 0 1 4-4h56a4 4 0 0 1 4 4v7h-64z" fill={c} />
        <rect x="142" y="48" width="58" height="40" rx="4" fill="var(--pn)" stroke={c} strokeWidth="2" />
        <path d="M142 52a4 4 0 0 1 4-4h50a4 4 0 0 1 4 4v7h-58z" fill={c} />
        <path d="M152 68l7 6-7 6M166 80h14" stroke={c} {...line} />
        <path d="M149 98v12M122 114h54" stroke={c} {...line} strokeWidth={5} />
        <circle cx="240" cy="64" r="11" {...line} stroke={soft(c, 70)} strokeWidth={5} />
        <path d="M240 46v6M240 76v6M222 64h6M252 64h6M227 51l5 5M248 72l5 5M253 51l-5 5M232 72l-5 5" stroke={soft(c, 70)} {...line} strokeWidth={5} />
      </g>
    ),
  },
  그래픽카드: {
    color: "#86bd63",
    draw: (c) => (
      <g>
        <path d="M58 22v92M58 26h14M58 108h14" stroke={soft(c, 70)} {...line} strokeWidth={5} />
        <rect x="70" y="30" width="196" height="68" rx="9" fill={soft(c, 32)} stroke={c} strokeWidth="3" />
        {[122, 214].map((x) => (
          <g key={x}>
            <circle cx={x} cy="64" r="26" fill="var(--pn)" stroke={c} strokeWidth="3" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
              <path key={a} d={`M${x} 64q9-5 6-19`} stroke={c} {...line} strokeWidth={4} transform={`rotate(${a} ${x} 64)`} />
            ))}
            <circle cx={x} cy="64" r="7" fill={c} />
          </g>
        ))}
        <path d="M92 98v12h84V98" fill={c} />
        <path d="M104 100v8M116 100v8M128 100v8M140 100v8M152 100v8M164 100v8" stroke="var(--pn)" strokeWidth="3" />
      </g>
    ),
  },
  메모리: {
    color: "#dfb45a",
    draw: (c) => (
      <g>
        <path d="M60 32h200v66h-92l-5-8-5 8H60z" fill={soft(c, 32)} stroke={c} strokeWidth="3" strokeLinejoin="round" />
        {[74, 119, 164, 209].map((x) => (
          <g key={x}>
            <rect x={x} y="44" width="36" height="30" rx="4" fill={c} />
            <path d={`M${x + 9} 54h18M${x + 9} 64h12`} stroke="var(--pn)" {...line} />
          </g>
        ))}
        {[70, 82, 94, 106, 118, 130, 142, 178, 190, 202, 214, 226, 238, 248].map((x) => (
          <rect key={x} x={x} y="84" width="7" height="14" fill={c} />
        ))}
      </g>
    ),
  },
};

/** slug를 주면 그 글의 그림 (없으면 주제 그림) */
export default function TopicArt({ topic, slug }: { topic: string; slug?: string }) {
  const own = slug ? TIP_SCENES[slug] : undefined;
  const logo = TOPIC_LOGOS[topic];
  const scene = SCENES[topic];
  const color = logo?.color ?? scene?.color ?? "var(--ac)";
  return (
    <svg viewBox="0 0 320 132" preserveAspectRatio="xMidYMid slice" aria-hidden className="h-full w-full" style={{ background: soft(color, 16) }}>
      <circle cx="292" cy="8" r="66" fill={soft(color, 23)} />
      <circle cx="22" cy="134" r="50" fill={soft(color, 21)} />
      {own ? (
        own(color)
      ) : logo ? (
        <g>
          <rect x="117" y="23" width="86" height="86" rx="22" fill="var(--pn)" stroke={soft(color, 45)} strokeWidth="2" />
          <path d={logo.path} fill={soft(color, 100)} transform="translate(136 42) scale(2)" />
        </g>
      ) : scene ? (
        scene.draw(color)
      ) : (
        <text x="160" y="76" textAnchor="middle" fontSize="28" fontWeight="800" fill={color}>
          {topic}
        </text>
      )}
    </svg>
  );
}

/** 주제 이름 + 작은 로고 (기술 주제만) */
export function TopicLabel({ topic, className = "" }: { topic: string; className?: string }) {
  const logo = TOPIC_LOGOS[topic];
  return (
    <span className={`flex items-center gap-1.5 ${className}`}>
      {logo && (
        <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden className="shrink-0">
          <path d={logo.path} fill={logo.color} />
        </svg>
      )}
      {topic}
    </span>
  );
}
