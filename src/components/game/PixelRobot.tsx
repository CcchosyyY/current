// 32×32 격자의 픽셀 로봇. 색만 바꿔 A·B·C와 모델을 나타낸다.
type Rect = [x: number, y: number, w: number, h: number, tone: "o" | "b" | "l" | "d" | "s" | "e" | "w" | "h" | "H"];

const BODY: Rect[] = [
  [15, 2, 2, 5, "o"], [14, 1, 4, 3, "o"], [15, 1, 2, 2, "e"], // 안테나
  [6, 7, 20, 15, "o"], [5, 9, 22, 11, "o"], // 머리 윤곽
  [7, 8, 18, 13, "b"], [6, 10, 20, 9, "b"], [8, 8, 15, 1, "l"], [7, 9, 2, 8, "l"], [8, 20, 17, 1, "d"], [24, 11, 2, 8, "d"],
  [3, 12, 2, 5, "o"], [27, 12, 2, 5, "o"], [4, 13, 1, 3, "d"], [27, 13, 1, 3, "d"], // 귀
  [9, 11, 14, 8, "o"], [10, 12, 12, 6, "s"], // 화면
  [10, 22, 12, 9, "o"], [11, 23, 10, 7, "b"], [11, 23, 10, 1, "l"], [11, 29, 10, 1, "d"], // 몸
  [14, 25, 4, 3, "o"], [15, 26, 2, 1, "e"],
  [7, 24, 3, 5, "o"], [8, 25, 1, 3, "b"], [22, 24, 3, 5, "o"], [23, 25, 1, 3, "b"], // 팔
];
const FACES: Record<"idle" | "happy" | "sad", Rect[]> = {
  idle: [[12, 13, 2, 3, "e"], [18, 13, 2, 3, "e"], [12, 13, 1, 1, "w"], [18, 13, 1, 1, "w"], [14, 17, 4, 1, "e"]],
  happy: [[11, 14, 1, 1, "e"], [12, 13, 2, 1, "e"], [14, 14, 1, 1, "e"], [17, 14, 1, 1, "e"], [18, 13, 2, 1, "e"], [20, 14, 1, 1, "e"], [14, 16, 4, 1, "e"], [15, 17, 2, 1, "e"]],
  sad: [[12, 14, 2, 1, "e"], [18, 14, 2, 1, "e"], [15, 16, 2, 1, "e"], [14, 17, 1, 1, "e"], [17, 17, 1, 1, "e"]],
};
const HAT: Rect[] = [
  [9, 1, 14, 7, "o"], [10, 2, 12, 5, "h"], [10, 2, 12, 1, "H"], [10, 5, 12, 1, "o"], [4, 7, 24, 3, "o"], [5, 8, 22, 1, "h"],
];

export default function PixelRobot({
  color,
  face = "idle",
  hat = false,
  size = 64,
  className = "",
}: {
  color: string;
  face?: "idle" | "happy" | "sad";
  hat?: boolean;
  size?: number;
  className?: string;
}) {
  const tones = {
    o: "#0b0820", b: color, l: `color-mix(in srgb, ${color} 55%, white)`, d: `color-mix(in srgb, ${color} 65%, #14103a)`,
    s: "#161238", e: "#7df9e9", w: "#ffffff", h: "#8a5a3c", H: "#b98259",
  };
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden className={className}>
      {[...BODY, ...FACES[face], ...(hat ? HAT : [])].map(([x, y, w, h, t], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} fill={tones[t]} />
      ))}
    </svg>
  );
}
