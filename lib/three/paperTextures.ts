import { CanvasTexture, SRGBColorSpace } from "three";

const W = 840;
const H = 1188;
const PAPER = "#f4f0e6";
const INK = "#1d2433";

type Painter = (ctx: CanvasRenderingContext2D) => void;

export interface PaperSpec {
  title: string;
  accent: string;
  paint: Painter;
}

/** 志望理由書：原稿用紙のマス目 */
const manuscript: Painter = (ctx) => {
  const cols = 14;
  const cell = 46;
  const gap = 6;
  const x0 = (W - cols * cell - (cols - 1) * gap) / 2;
  ctx.strokeStyle = "rgba(59,130,246,0.5)";
  ctx.lineWidth = 1.5;
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < 18; r++) {
      ctx.strokeRect(x0 + c * (cell + gap), 260 + r * cell, cell, cell);
    }
  }
};

/** 活動報告書：年月と内容の表 */
const table: Painter = (ctx) => {
  ctx.strokeStyle = "rgba(29,36,51,0.35)";
  ctx.lineWidth = 2;
  for (let r = 0; r < 9; r++) {
    const y = 260 + r * 92;
    ctx.strokeRect(70, y, 160, 92);
    ctx.strokeRect(230, y, W - 300, 92);
    ctx.fillStyle = "rgba(34,197,94,0.55)";
    ctx.fillRect(98, y + 39, 90, 12);
    ctx.fillStyle = "rgba(29,36,51,0.22)";
    ctx.fillRect(262, y + 26, 330 + ((r * 83) % 170), 11);
    ctx.fillRect(262, y + 54, 200 + ((r * 131) % 240), 11);
  }
};

/** 自由記述：図で考えを組み立てた紙面 */
const diagram: Painter = (ctx) => {
  const nodes: [number, number, number][] = [
    [420, 470, 118],
    [205, 770, 84],
    [430, 850, 70],
    [650, 740, 96],
    [660, 330, 58],
  ];
  ctx.strokeStyle = "rgba(29,36,51,0.5)";
  ctx.lineWidth = 4;
  for (const [x, y] of nodes.slice(1)) {
    ctx.beginPath();
    ctx.moveTo(nodes[0][0], nodes[0][1]);
    ctx.lineTo(x, y);
    ctx.stroke();
  }
  nodes.forEach(([x, y, r], i) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = i === 0 ? "#f97316" : PAPER;
    ctx.fill();
    ctx.strokeStyle = i === 0 ? "#f97316" : INK;
    ctx.stroke();
  });
  ctx.fillStyle = "rgba(29,36,51,0.22)";
  for (let r = 0; r < 4; r++) ctx.fillRect(90, 985 + r * 32, r === 3 ? 380 : 660, 11);
};

/** 任意提出資料：写真とグラフを並べた資料 */
const portfolio: Painter = (ctx) => {
  ctx.fillStyle = "rgba(168,85,247,0.28)";
  ctx.fillRect(70, 260, 440, 330);
  ctx.fillStyle = "rgba(168,85,247,0.6)";
  ctx.beginPath();
  ctx.moveTo(70, 590);
  ctx.lineTo(230, 400);
  ctx.lineTo(340, 510);
  ctx.lineTo(410, 440);
  ctx.lineTo(510, 590);
  ctx.fill();
  ctx.fillStyle = "rgba(29,36,51,0.22)";
  for (let r = 0; r < 8; r++) ctx.fillRect(545, 270 + r * 40, r % 3 === 2 ? 150 : 225, 11);
  [150, 230, 205, 310, 390].forEach((h, i) => {
    ctx.fillStyle = i === 4 ? "#a855f7" : "rgba(29,36,51,0.3)";
    ctx.fillRect(110 + i * 132, 1080 - h, 84, h);
  });
  ctx.fillStyle = INK;
  ctx.fillRect(70, 1080, W - 140, 4);
};

export const papers: PaperSpec[] = [
  { title: "志望理由書", accent: "#3b82f6", paint: manuscript },
  { title: "活動報告書", accent: "#22c55e", paint: table },
  { title: "自由記述", accent: "#f97316", paint: diagram },
  { title: "任意提出資料", accent: "#a855f7", paint: portfolio },
];

export function createPaperTexture(spec: PaperSpec, fontFamily: string) {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  canvas.lang = "ja";
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = spec.accent;
  ctx.fillRect(0, 0, W, 22);
  ctx.fillStyle = INK;
  ctx.font = `700 84px ${fontFamily}`;
  ctx.textBaseline = "middle";
  ctx.fillText(spec.title, 66, 138);
  spec.paint(ctx);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
