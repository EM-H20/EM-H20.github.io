// Scroll-driven entrance of the home page. The markup comes from Intro.tsx and the hero it wraps; this file only reads
// it, draws on the two canvases and sets inline styles. Scrolling turns one cloud of dots through character → phone →
// browser → robot → vault (vault3d.ts: opens into 3D, its icons can be pressed) → character; the character then says a line, the line pops as a firework, and the dots burst and
// gather again as the hero, which has been waiting behind the stage.
import { PICTURES } from "./pictures";
import { mountVault } from "./vault3d";

type Box = { x: number; y: number; half: number };
type Cloud = {
  ready: Promise<unknown>;
  setStep(position: number, instant?: boolean): void;
  setDrip(amount: number): void;
  moveTo(amount: number, box: Box, options: Record<string, number>): void;
  destroy(): void;
};
/** `window.AnamorphicCloud`, set by src/lib/anamorphic-cloud.js. */
export type Engine = { create(canvas: HTMLCanvasElement, options: Record<string, unknown>): Cloud };
export type IntroOptions = { labels: readonly string[] };

// Lengths in screens of scrolling.
const TURNS = 5;
const VAULT = 4; // the step at which the vault is whole
const TURN_LEN = 0.7;
const PROFILE_HOLD = 0.6; // the returning character is held whole (and speaks) before it bursts
const VAULT_HOLD = 0.7; // the vault is held so its projects can be read and pressed
const INTRO_LEN = TURNS * TURN_LEN + VAULT_HOLD + PROFILE_HOLD;
const DIVE_LEN = 2.2; // the burst and the gathering
const FIREWORK_END = 0.3; // share of the dive the firework lasts
const SPARKS = ["#0f1010", "#f5b800", "#6fbf7f", "#f29a8e"]; // ink, the site's yellow, the leaf, the blush

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

type Source = { x: number; y: number; w: number; h: number };
type Targets = { P: Float32Array; n: number };
type Unit = { el: HTMLElement; source: () => Source; progress: () => number; cache: Targets | null };
type Spark = { a: number; reach: number; delay: number; c: number; i: number };

function buildSparks(): Spark[] {
  const list: Spark[] = [];
  const ring = (n: number, reach: number, delay: number, colours: number[], turn: number) => {
    for (let i = 0; i < n; i++)
      list.push({
        a: ((i + turn) / n) * 6.283 + (Math.random() - 0.5) * 0.1,
        reach: reach * (0.93 + Math.random() * 0.14),
        delay,
        c: colours[i % colours.length],
        i,
      });
  };
  ring(22, 1, 0, [1, 0], 0);
  ring(12, 0.56, 0.1, [3, 2], 0.5);
  ring(9, 1.22, 0.16, [1], 0.25);
  return list;
}

const shown = (el: Element) => el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true;

// A block's ink — its text at the real position and font, button fills, highlights, pictures — as dot targets.
function buildTargets(el: HTMLElement): Targets {
  const box = el.getBoundingClientRect();
  const W = Math.max(1, Math.ceil(box.width));
  const H = Math.max(1, Math.ceil(box.height));
  const layer = () => {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    return canvas.getContext("2d", { willReadFrequently: true })!;
  };
  const tg = layer();
  const pg = layer();
  for (const m of el.querySelectorAll("mark.hl")) {
    const r = m.getBoundingClientRect();
    tg.fillStyle = "#ffe14d";
    tg.fillRect(r.left - box.left, r.top - box.top + r.height * 0.62, r.width, r.height * 0.38);
  }
  // Filled shapes (button faces), in document order so a face covers what lies under it.
  for (const b of el.querySelectorAll<HTMLElement>("*")) {
    const cs = getComputedStyle(b);
    if (cs.backgroundColor === "rgba(0, 0, 0, 0)" || !shown(b)) continue;
    const r = b.getBoundingClientRect();
    tg.fillStyle = cs.backgroundColor;
    tg.beginPath();
    tg.roundRect(r.left - box.left, r.top - box.top, r.width, r.height, parseFloat(cs.borderTopLeftRadius) || 0);
    tg.fill();
  }
  const pictures = [el, ...el.querySelectorAll("img, canvas")].filter((node) => node.matches("img, canvas"));
  for (const im of pictures as (HTMLImageElement | HTMLCanvasElement)[]) {
    const r = im.getBoundingClientRect();
    try {
      pg.drawImage(im, r.left - box.left, r.top - box.top, r.width, r.height);
    } catch {
      // an image that has not loaded yet has no pixels to sample
    }
  }
  const probe = document.createRange();
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.parentElement || !shown(node.parentElement)) continue; // e.g. the letter inside an envelope button
    const cs = getComputedStyle(node.parentElement);
    tg.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    tg.fillStyle = cs.color;
    tg.textBaseline = "alphabetic";
    const text = node.textContent ?? "";
    for (let i = 0; i < text.length; i++) {
      if (/\s/.test(text[i])) continue;
      probe.setStart(node, i);
      probe.setEnd(node, i + 1);
      const r = probe.getBoundingClientRect();
      if (!r.width) continue;
      const m = tg.measureText(text[i]);
      tg.fillText(text[i], r.left - box.left, r.top - box.top + (m.fontBoundingBoxAscent || r.height * 0.8));
    }
  }
  const pts: number[] = [];
  const take = (g: CanvasRenderingContext2D, step: number) => {
    const d = g.getImageData(0, 0, W, H).data;
    for (let y = 0; y < H; y += step)
      for (let x = 0; x < W; x += step) {
        const i = (y * W + x) * 4;
        if (d[i + 3] < 110 || Math.min(d[i], d[i + 1], d[i + 2]) > 238) continue;
        pts.push(x, y, (d[i] >> 3) << 3, (d[i + 1] >> 3) << 3, (d[i + 2] >> 3) << 3);
      }
  };
  take(tg, 1);
  take(pg, 3);
  const count = pts.length / 5;
  if (!count) return { P: new Float32Array(0), n: 0 };
  const n = Math.max(60, Math.min(2600, Math.round(count / 4)));
  const P = new Float32Array(n * 7); // target x, y, r, g, b, delay, phase
  for (let k = 0; k < n; k++) {
    const j = ((Math.random() * count) | 0) * 5;
    P.set([pts[j], pts[j + 1], pts[j + 2], pts[j + 3], pts[j + 4], Math.random() * 0.5, Math.random() * 6.283], k * 7);
  }
  return { P, n };
}

export function mountIntro(root: HTMLElement, engine: Engine, { labels }: IntroOptions): () => void {
  const q = <T extends HTMLElement = HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const track = q(".intro-track");
  const stage = q(".intro-stage");
  const view = q(".intro-view"); // the stage's visible part: one small-viewport screen under the nav
  const cv = q<HTMLCanvasElement>(".intro-cloud");
  const cap = q(".intro-cap");
  const cue = q(".intro-cue");
  const bubble = q(".intro-bubble");
  const vault = mountVault(q(".intro-vault"));
  const first = q(".intro-first");
  const hello = q(".intro-hello");
  const heroImg = q<HTMLImageElement>(".intro-hello img"); // the profile: the same picture the dots draw
  const dust = q<HTMLCanvasElement>(".intro-dust");
  const dctx = dust.getContext("2d")!;

  let h = 1; // one screen of scrolling, in px
  let burst = 0;
  let shownLabel = -1;
  let alive = true;
  let vaultGoal = 0; // 1 while the vault is the picture in front
  let vaultOpen = 0; // follows it with a little inertia
  let landed = 0; // the real profile image has taken over from the dots
  let ready = false; // the cloud's pictures are rasterized
  let raf = 0;
  let DW = 0;
  let DH = 0;
  let ddpr = 1;

  // ---- the speech bubble: beside the head when there is room, otherwise above it ----
  const bub = { x: 0, y: 0 };
  function placeBubble() {
    const W = view.clientWidth;
    const H = view.clientHeight;
    const half = Math.min(H * 0.32, W * 0.6); // half the picture's height (the engine's `fit`)
    const cx = W * 0.5;
    const cy = H * 0.42;
    const bw = bubble.offsetWidth;
    const bh = bubble.offsetHeight;
    const beside = W - (cx + 0.6 * half) > bw + 24;
    bub.x = beside ? cx + 0.6 * half : Math.min(W - bw - 12, cx + 0.12 * half);
    bub.y = beside ? cy - 0.5 * half - bh : Math.max(8, cy - half - bh - 2);
    bubble.style.left = `${bub.x}px`;
    bubble.style.top = `${bub.y}px`;
  }
  function syncBubble(y: number) {
    const t = clamp((y / h - (INTRO_LEN - PROFILE_HOLD - 0.06)) / 0.22);
    const back = 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2; // pops in with a small overshoot
    bubble.style.transform = `scale(${t <= 0 ? 0 : back})`;
    bubble.style.opacity = String(reduced ? t * (1 - clamp(burst * 6)) : burst > 0.0005 ? 0 : Math.min(1, t * 3));
  }

  // ---- the firework: the bubble's outline swells and fades, and a few dozen sparks leave its centre on three rings ----
  const sparks = buildSparks();
  function drawFirework(now: number, base: DOMRect) {
    if (reduced || burst <= 0.0005) return;
    const p = clamp(burst / FIREWORK_END);
    if (p >= 1) return;
    const vr = view.getBoundingClientRect();
    const bw = bubble.offsetWidth;
    const bh = bubble.offsetHeight;
    const cx = vr.left - base.left + bub.x + bw / 2;
    const cy = vr.top - base.top + bub.y + bh / 2;
    const R = Math.min(vr.height, vr.width) * 0.27;
    const tick = (now / 90) | 0;
    dctx.lineCap = "round";
    if (p < 0.22) {
      const s = p / 0.22;
      dctx.globalAlpha = 1 - s;
      dctx.strokeStyle = SPARKS[0];
      dctx.lineWidth = 3 - 2.2 * s;
      dctx.beginPath();
      dctx.ellipse(cx, cy, (bw / 2) * (1 + 0.45 * s), (bh / 2) * (1 + 1.1 * s), 0, 0, 6.283);
      dctx.stroke();
    }
    for (const s of sparks) {
      const t = clamp((p - s.delay) / (1 - s.delay));
      if (t <= 0) continue;
      const t0 = Math.max(0, t - 0.17); // the stroke's tail
      const e = 1 - (1 - t) ** 3;
      const e0 = 1 - (1 - t0) ** 3;
      const dx = Math.cos(s.a) * R * s.reach;
      const dy = Math.sin(s.a) * R * s.reach;
      const x1 = cx + dx * e;
      const y1 = cy + dy * e + R * 0.2 * t * t; // a little gravity
      dctx.strokeStyle = dctx.fillStyle = SPARKS[s.c];
      dctx.globalAlpha = t < 0.55 ? 1 : 1 - (t - 0.55) / 0.45;
      dctx.lineWidth = 2.8 - 1.6 * t;
      dctx.beginPath();
      dctx.moveTo(cx + dx * e0, cy + dy * e0 + R * 0.2 * t0 * t0);
      dctx.lineTo(x1, y1);
      dctx.stroke();
      if (t > 0.6 && (s.i + tick) % 2) continue; // tips twinkle as they fade
      dctx.beginPath();
      dctx.arc(x1, y1, 1.2 + 2.4 * (1 - t), 0, 6.283);
      dctx.fill();
    }
  }

  // ---- dots that gather into blocks of the page ----
  const units: Unit[] = [];
  const addUnit = (el: HTMLElement, source: () => Source, progress: () => number) => {
    units.push({ el, source, progress, cache: null });
  };
  // The first screen is built from where the character burst.
  const burstSource = () => {
    const r = view.getBoundingClientRect();
    const reach = Math.min(r.width, r.height) * 0.42;
    return { x: r.left + r.width / 2, y: r.top + r.height * 0.42, w: reach, h: reach };
  };
  // The hero's blocks: the greeting, each info line, the buttons (Hero.tsx marks the first and the last).
  for (const el of hello.querySelectorAll<HTMLElement>("[data-intro-block], dl > div"))
    addUnit(el, burstSource, () => clamp((burst - 0.1) / 0.85));

  function sizeDust() {
    const r = dust.getBoundingClientRect();
    DW = r.width;
    DH = r.height;
    ddpr = Math.min(2, devicePixelRatio || 1);
    dust.width = Math.round(DW * ddpr);
    dust.height = Math.round(DH * ddpr);
    for (const u of units) u.cache = null;
  }

  function frame(now: number) {
    if (!alive) return;
    dctx.setTransform(ddpr, 0, 0, ddpr, 0, 0);
    dctx.clearRect(0, 0, DW, DH);
    const base = dust.getBoundingClientRect();
    for (const u of units) {
      const p = reduced ? 1 : u.progress();
      const built = smooth(clamp((p - 0.84) / 0.16));
      u.el.style.opacity = String(built);
      if (p <= 0 || built >= 1) continue;
      u.cache ??= buildTargets(u.el);
      const { P, n } = u.cache;
      const box = u.el.getBoundingClientRect();
      const src = u.source();
      const ox = box.left - base.left;
      const oy = box.top - base.top;
      for (let k = 0; k < n; k++) {
        const o = k * 7;
        const d = clamp(p * 1.5 - P[o + 5]);
        if (d <= 0) continue;
        const ph = P[o + 6];
        const spread = Math.sqrt((k * 0.618034) % 1); // each dot leaves from its own point of the source disc
        const sx = src.x - base.left + Math.cos(ph) * spread * src.w;
        const sy = src.y - base.top + Math.sin(ph) * spread * src.h;
        const ei = smooth(d);
        const amp = Math.sin(Math.PI * d) * 34; // drifts like smoke on the way, still at both ends
        const fx = sx + (ox + P[o] - sx) * ei;
        const fy = sy + (oy + P[o + 1] - sy) * ei;
        const px = fx + (Math.sin(fy * 0.011 + now * 0.0013 + ph) + Math.sin(fy * 0.023 - now * 0.0008)) * amp;
        const py = fy + (Math.cos(fx * 0.011 + now * 0.0011 + ph) + Math.cos(fx * 0.019 + now * 0.0006)) * amp;
        if (py < -10 || py > DH + 10) continue;
        dctx.globalAlpha = smooth(clamp(d * 5)) * (1 - built);
        dctx.fillStyle = `rgb(${P[o + 2]},${P[o + 3]},${P[o + 4]})`;
        dctx.fillRect(px - 0.8, py - 0.8, 1.6, 1.6);
      }
    }
    vaultOpen += (vaultGoal - vaultOpen) * 0.09;
    vault.draw(now, vaultOpen);
    cv.style.opacity = String((1 - landed) * (1 - clamp(vaultOpen * 2.5 - 0.4))); // the dots give way to the 3D vault
    drawFirework(now, base);
    dctx.globalAlpha = 1;
    raf = requestAnimationFrame(frame);
  }

  // ---- the cloud ----
  const picture = { image: heroImg.currentSrc || heroImg.src, color: "image", edgeBoost: 7 };
  const cloud = engine.create(cv, {
    // The vault keeps a small share of the last pair's dots, so the character that returns is as dense as the first one.
    sequence: [
      { ...picture, turn: "side" },
      { draw: PICTURES.phone, turn: "side" },
      { draw: PICTURES.browser, turn: "up" },
      { draw: PICTURES.agent, turn: "side" },
      { draw: PICTURES.vault, turn: "up", share: 0.12 },
      picture,
    ],
    count: navigator.maxTouchPoints > 0 && screen.width < 700 ? 12000 : 22000,
    color: "ink",
    ink: () => "#0f1010",
    accent: () => "#f5b800",
    dot: [1.2, 2.0],
    reveal: 0.5,
    tilt: [5, 4],
    sway: 0.8,
    fit: [0.32, 0.6],
    center: [0.5, 0.42],
    drag: false,
    wheel: false, // the engine's wheel handler would block page scrolling
    keys: false,
    drip: 1,
    // One word under each picture, only while it is in focus.
    onAngle(_deg: number, { settled, step }: { settled: boolean; step: number }) {
      const i = Math.round(step);
      if (i !== shownLabel && labels[i] !== undefined) {
        shownLabel = i;
        cap.textContent = labels[i];
      }
      cap.style.opacity = String(settled ? Math.max(0, 1 - Math.abs(step - i) / 0.14) * (1 - clamp(burst * 5)) : 0);
    },
  });

  function sync() {
    const y = scrollY;
    const held = VAULT * TURN_LEN;
    const at = y / h - Math.max(0, Math.min(VAULT_HOLD, y / h - held));
    const turn = Math.min(TURNS - 1, Math.floor(at / TURN_LEN));
    // Each turn has a hold at both ends so its picture can be read.
    const step = turn + smooth(clamp((clamp(at / TURN_LEN - turn) - 0.14) / 0.72));
    burst = clamp((y - h * INTRO_LEN) / (h * DIVE_LEN));
    if (ready) {
      cloud.setStep(step);
      cloud.setDrip(y < h * 0.03 ? 1 : 0); // the wordless cue stops at the first scroll
      // Thrown wide, then drifting in like smoke to where the profile sits on the page.
      const r = heroImg.getBoundingClientRect();
      const cr = cv.getBoundingClientRect();
      cloud.moveTo(
        clamp((burst - 0.08) / 0.78),
        { x: r.left + r.width / 2 - cr.left, y: r.top + r.height / 2 - cr.top, half: r.height / 2 },
        { loosen: 0.12, blast: 7, flow: 0.35, snap: 1 },
      );
    }
    stage.style.backgroundColor = `rgb(255 255 255 / ${1 - smooth(clamp((burst - 0.15) / 0.45))})`; // the page appears around the travelling dots
    landed = smooth(clamp((burst - 0.88) / 0.12));
    heroImg.style.opacity = String(landed);
    track.style.pointerEvents = burst > 0.3 ? "none" : "";
    cue.style.opacity = String(1 - clamp(y / (h * 0.08)));
    vaultGoal = smooth(clamp(1 - Math.abs(step - VAULT) / 0.2));
    syncBubble(y);
    root.dataset.step = step.toFixed(2);
    root.dataset.burst = burst.toFixed(2);
  }

  function fit() {
    h = view.offsetHeight; // from 100svh, so it does not change when a phone's address bar hides
    // The hero waits behind the stage and is in place when the burst starts.
    track.style.height = `calc(${h * (INTRO_LEN + DIVE_LEN)}px + var(--intro-stage))`;
    first.style.marginTop = `calc(${-h * DIVE_LEN}px - var(--intro-stage))`;
    first.style.height = `${hello.offsetHeight + h * DIVE_LEN}px`;
    placeBubble();
    vault.resize();
    sizeDust();
    sync();
  }

  const observer = new ResizeObserver(fit);
  observer.observe(view);
  observer.observe(hello);
  observer.observe(dust);
  fit();
  addEventListener("scroll", sync, { passive: true });
  document.fonts.ready.then(() => alive && fit());
  cloud.ready.then(() => {
    ready = true;
    if (alive) sync();
  });
  raf = requestAnimationFrame(frame);

  return () => {
    alive = false;
    cancelAnimationFrame(raf);
    removeEventListener("scroll", sync);
    observer.disconnect();
    cloud.destroy();
  };
}
