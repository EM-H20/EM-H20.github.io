// The vault once the dots have drawn it: the flat picture opens into depth and sways, with real icons (Vault.tsx) at the
// nodes and thin lines on a canvas. At `open` 0 it lies exactly on the dots' picture, so the two can cross-fade.
import { LINES, type Spot } from "@/content/vault";
import { G } from "./pictures";

const SWAY = 0.6; // radians to each side on a wide screen
const PERSPECTIVE = 0.34;
const DEPTH = 0.75; // how far z reaches, in halves of the picture

type Place = { x: number; y: number; k: number; near: number };

export function mountVault(root: HTMLElement) {
  const canvas = root.querySelector("canvas")!;
  const g = canvas.getContext("2d")!;
  const nodes = [...root.querySelectorAll<HTMLElement>("[data-spot]")].map((el) => {
    const [x, y, z] = el.dataset.spot!.split(",").map(Number);
    return { el, spot: { x, y, z } };
  });
  let W = 0;
  let H = 0;
  let time = 0;
  let speed = 1;
  let last = 0;

  function resize() {
    W = root.clientWidth;
    H = root.clientHeight;
    const dpr = Math.min(2, devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(now: number, open: number) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    root.style.opacity = String(Math.min(1, open * 2));
    root.inert = open < 0.6;
    if (open < 0.002) {
      time = 0;
      return;
    }
    // Holds still under the pointer or keyboard focus, so a moving icon can be pressed.
    speed += ((root.querySelector("a:hover, a:focus-visible") ? 0 : 1) - speed) * Math.min(1, dt * 6);
    time += dt * speed;

    const half = Math.min(H * 0.32, W * 0.6); // the engine's `fit`, as in mount.ts
    const wide = Math.min(1, Math.max(0, (W - 390) / 500));
    const room = (W / 2 - 52) / half; // keeps the outermost icon and name on screen
    const spread = 1 + (Math.min(1.75, room / (0.8 + 0.25 * wide)) - 1) * open;
    const yaw = Math.sin(time * 0.42) * (0.26 + (SWAY - 0.26) * wide) * open;
    const pitch = Math.sin(time * 0.31) * 0.12 * open;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const place = (s: Spot): Place => {
      const x0 = (s.x / G) * 2 - 1;
      const y0 = (s.y / G) * 2 - 1;
      const z0 = s.z * DEPTH * open;
      const x = x0 * cy + z0 * sy;
      const z1 = z0 * cy - x0 * sy;
      const y = y0 * cp - z1 * sp;
      const z = z1 * cp + y0 * sp;
      const k = 1 / (1 - z * PERSPECTIVE * open);
      return { x: W / 2 + x * k * half * spread, y: H * 0.42 + y * k * half * (1 + 0.06 * open), k, near: Math.min(1, Math.max(0, (z / DEPTH + 1) / 2)) };
    };

    for (const { el, spot } of nodes) {
      const p = place(spot);
      const size = p.k ** (1 + 0.5 * wide) * (1 + 0.15 * wide * open);
      el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -50%) scale(${size.toFixed(3)})`;
      el.style.zIndex = String(1 + Math.round(p.near * 100));
      el.style.setProperty("--near", (1 - open * 0.55 * (1 - p.near) ** 1.3).toFixed(3));
    }

    g.clearRect(0, 0, W, H);
    LINES.forEach(({ a, b, cross }, i) => {
      const p = place(a);
      const q = place(b);
      const near = (p.near + q.near) / 2;
      g.strokeStyle = "#0f1010";
      g.globalAlpha = (cross ? 0.16 : 0.3) + 0.35 * near * (cross ? 0.5 : 1);
      g.lineWidth = 0.8 + near * 0.8;
      g.beginPath();
      g.moveTo(p.x, p.y);
      g.lineTo(q.x, q.y);
      g.stroke();
      // A yellow dot travels each line, away from me.
      const t = (time * (cross ? 0.12 : 0.2) + i * 0.381) % 1;
      g.fillStyle = "#f5b800";
      g.globalAlpha = Math.sin(Math.PI * t) * (0.45 + 0.55 * near);
      g.beginPath();
      g.arc(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t, 2 + 1.6 * near, 0, 6.283);
      g.fill();
    });
    g.globalAlpha = 1;
  }

  return { resize, draw };
}
