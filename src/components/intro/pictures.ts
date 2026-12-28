import { FIELDS, LINES, ME } from "@/content/vault";

// The line drawings the intro's dot cloud turns into, one per kind of work; section headings reuse them as marks. Each is only the object itself, drawn on the
// engine's 440-line grid inside one shared box so neighbours pair row by row and column by column.
// Nothing is added to help the dots pair: dots with no partner on their line fade during the turn.
export const G = 440;
const TOP = 0.08 * G;
const BOT = 0.92 * G;
const CX = G / 2;
const LEFT = CX - 150;
const RIGHT = CX + 150;

type Ctx = CanvasRenderingContext2D;
export type Draw = (g: Ctx) => void;

// Stroke multiplier, raised only while drawCropped draws a small mark.
let weight = 1;
const pen = (g: Ctx, width: number) => {
  g.lineJoin = g.lineCap = "round";
  g.strokeStyle = g.fillStyle = "#000";
  g.lineWidth = width * weight;
};
const box = (g: Ctx, x: number, y: number, w: number, h: number, r: number, fill = false) => {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (fill) g.fill();
  else g.stroke();
};
const line = (g: Ctx, ...pts: number[]) => {
  g.beginPath();
  g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.stroke();
};
const dot = (g: Ctx, x: number, y: number, r: number, fill = true) => {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  if (fill) g.fill();
  else g.stroke();
};
// Four-point star: the usual mark for AI.
const spark = (g: Ctx, x: number, y: number, r: number) => {
  g.beginPath();
  g.moveTo(x, y - r);
  g.quadraticCurveTo(x, y, x + r, y);
  g.quadraticCurveTo(x, y, x, y + r);
  g.quadraticCurveTo(x, y, x - r, y);
  g.quadraticCurveTo(x, y, x, y - r);
  g.fill();
};

/** 앱: a phone showing its home screen — icon grid, dock, home bar. */
export const drawPhone: Draw = (g) => {
  const w = 176;
  const x = CX - w / 2;
  pen(g, 5);
  box(g, x, TOP, w, BOT - TOP, 30);
  box(g, CX - 22, TOP + 14, 44, 11, 6, true);
  pen(g, 4);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) box(g, x + 24 + c * 48, TOP + 46 + r * 50, 32, 32, 8);
  box(g, x + 16, BOT - 62, w - 32, 42, 16);
  box(g, CX - 30, BOT - 53, 24, 24, 7, true);
  box(g, CX + 6, BOT - 53, 24, 24, 7, true);
  pen(g, 5);
  line(g, CX - 24, BOT - 10, CX + 24, BOT - 10);
};

/** 웹: a browser window — tab dots, address bar, a picture, text, two cards. */
export const drawBrowser: Draw = (g) => {
  const w = RIGHT - LEFT;
  const x = LEFT;
  const y = TOP + 8;
  const h = BOT - TOP - 16;
  pen(g, 5);
  box(g, x, y, w, h, 22);
  pen(g, 4);
  line(g, x, y + 46, x + w, y + 46);
  for (let i = 0; i < 3; i++) dot(g, x + 24 + i * 22, y + 23, 6);
  pen(g, 3);
  box(g, x + 96, y + 12, 178, 22, 11);
  pen(g, 4);
  box(g, x + 22, y + 66, w - 44, 110, 12);
  line(g, x + 40, y + 160, x + 100, y + 100, x + 140, y + 140, x + 176, y + 112, x + 260, y + 160);
  dot(g, x + 218, y + 98, 12, false);
  pen(g, 5);
  line(g, x + 22, y + 200, x + 278, y + 200);
  line(g, x + 22, y + 222, x + 240, y + 222);
  line(g, x + 22, y + 244, x + 190, y + 244);
  pen(g, 4);
  box(g, x + 22, y + 268, 120, 66, 10);
  box(g, x + 158, y + 268, 120, 66, 10);
};

/** AX-Native: a robot with the AI spark on its chest. */
export const drawAgent: Draw = (g) => {
  const y = TOP + 8;
  pen(g, 5);
  dot(g, CX, y + 9, 9);
  line(g, CX, y + 9, CX, y + 40);
  box(g, CX - 120, y + 40, 240, 170, 40);
  pen(g, 4);
  box(g, CX - 140, y + 100, 20, 46, 8);
  box(g, CX + 120, y + 100, 20, 46, 8);
  dot(g, CX - 48, y + 112, 17, false);
  dot(g, CX + 48, y + 112, 17, false);
  dot(g, CX - 48, y + 112, 6);
  dot(g, CX + 48, y + 112, 6);
  g.beginPath();
  g.arc(CX, y + 150, 34, 0.15 * Math.PI, 0.85 * Math.PI);
  g.stroke();
  pen(g, 5);
  line(g, CX - 18, y + 210, CX - 18, y + 236);
  line(g, CX + 18, y + 210, CX + 18, y + 236);
  box(g, CX - 104, y + 236, 208, BOT - TOP - 16 - 236, 26);
  spark(g, CX, y + 294, 30);
  spark(g, CX + 96, y + 18, 15);
  spark(g, CX - 100, y + 22, 9);
};

/** 발자취: the vault seen flat — me, the fields and every project, joined by lines. vault3d.ts takes over from it. */
export const drawVault: Draw = (g) => {
  for (const { a, b, cross } of LINES) {
    pen(g, cross ? 1.2 : 2.4);
    line(g, a.x, a.y, b.x, b.y);
  }
  pen(g, 3.5);
  // Circles sit on the lines, so each is emptied before its ring is drawn.
  const ring = (x: number, y: number, r: number) => {
    g.save();
    g.globalCompositeOperation = "destination-out";
    dot(g, x, y, r);
    g.restore();
    dot(g, x, y, r, false);
  };
  for (const field of FIELDS) {
    ring(field.x, field.y, 14);
    for (const p of field.projects) ring(p.x, p.y, 17);
  }
  ring(ME.x, ME.y, 29);
};

export const PICTURES = { phone: drawPhone, browser: drawBrowser, agent: drawAgent, vault: drawVault } as const;
export type PictureName = keyof typeof PICTURES;

/** Draws a picture into `canvas`, cropped to the drawing itself so it lines up with the text beside it. */
export function drawCropped(canvas: HTMLCanvasElement, draw: Draw, strokeWeight = 1) {
  const scale = 2;
  const size = G * scale;
  const full = document.createElement("canvas");
  full.width = full.height = size;
  const fg = full.getContext("2d", { willReadFrequently: true });
  if (!fg) return;
  fg.scale(scale, scale);
  weight = strokeWeight;
  try {
    draw(fg);
  } finally {
    weight = 1;
  }
  const px = fg.getImageData(0, 0, size, size).data;
  let x0 = size, x1 = 0, y0 = size, y1 = 0;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++)
      if (px[(y * size + x) * 4 + 3] > 40) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
  if (x1 < x0) return;
  canvas.width = x1 - x0 + 1;
  canvas.height = y1 - y0 + 1;
  canvas.getContext("2d")?.drawImage(full, x0, y0, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
}
