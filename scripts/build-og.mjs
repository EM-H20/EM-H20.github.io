// Draws the link-preview image (public/images/og.png, 1200×630) from the site's own content, fonts and character.
// Run `pnpm og` after changing the name or role in src/content/profile.ts, then commit the PNG.
// Needs network once: the hand-written face (Gaegu) comes from Google Fonts, as it does on the site.
import { readFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";
import { hero } from "../src/content/profile.ts";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT = path.join(ROOT, "public/images/og.png");
const dataUrl = async (file, type) => `data:${type};base64,${(await readFile(path.join(ROOT, file))).toString("base64")}`;
const esc = (text) => String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const [light, bold, body, character] = await Promise.all([
  dataUrl("src/fonts/display-light.woff2", "font/woff2"),
  dataUrl("src/fonts/display-bold.woff2", "font/woff2"),
  dataUrl("node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2", "font/woff2"),
  dataUrl("public/images/profile-illustration.png", "image/png"),
]);

const html = `<!doctype html><html lang="ko"><head><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gaegu:wght@700&display=block">
<style>
@font-face { font-family: Display; src: url(${light}) format("woff2"); font-weight: 300; }
@font-face { font-family: Display; src: url(${bold}) format("woff2"); font-weight: 700; }
@font-face { font-family: Body; src: url(${body}) format("woff2-variations"); font-weight: 45 920; }
* { box-sizing: border-box; margin: 0; }
body { width: 1200px; height: 630px; display: flex; align-items: center; justify-content: space-between; padding: 0 104px 0 96px; background: #fff; color: #0f1010; font-family: Body, sans-serif; word-break: keep-all; overflow: hidden; }
.name { display: flex; align-items: baseline; gap: 22px; font-family: Display, Body; line-height: 1; }
.name b { font-size: 104px; font-weight: 700; background: linear-gradient(transparent 62%, #ffe14d 62%); padding: 0 8px; margin-left: -8px; }
.name span { font-size: 46px; font-weight: 300; }
.role { margin-top: 30px; font-family: Display, Body; font-size: 38px; font-weight: 300; line-height: 1.2; text-wrap: balance; }
.url { margin-top: 56px; font-size: 26px; color: #6b6b6b; }
.art { position: relative; flex: none; width: 300px; height: 520px; }
.art img { position: absolute; left: 20px; bottom: 30px; width: 260px; }
.bubble { position: absolute; z-index: 1; left: 150px; top: 6px; padding: 12px 22px 9px; border: 4px solid #0f1010; border-radius: 30px 28px 32px 28px / 28px 32px 28px 30px; background: #fff; font-family: Gaegu, Body; font-weight: 700; font-size: 40px; line-height: 1.1; white-space: nowrap; }
.bubble::after { content: ""; position: absolute; left: 30px; bottom: -14px; width: 20px; height: 20px; background: #fff; border-right: 4px solid #0f1010; border-bottom: 4px solid #0f1010; transform: rotate(52deg) skew(14deg); }
</style></head><body>
<div>
  <p class="name"><b>${esc(hero.name)}</b><span>${esc(hero.alias)}</span></p>
  <p class="role">${esc(hero.eyebrow)}</p>
  <p class="url">em-h20.github.io</p>
</div>
<div class="art"><div class="bubble">어서오고~</div><img src="${character}" alt=""></div>
</body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: "networkidle" });
  const hand = await page.evaluate(async () => {
    await document.fonts.load('700 40px "Gaegu"', "어서오고~");
    await document.fonts.ready;
    await document.querySelector("img").decode();
    return document.fonts.check('700 40px "Gaegu"', "어서오고~");
  });
  if (!hand) throw new Error("build-og: the Gaegu font did not load (network?) — the bubble would use a fallback face");
  await page.screenshot({ path: OUT, type: "png" });
  console.log(`build-og: wrote ${OUT}`);
} finally {
  await browser.close();
}
