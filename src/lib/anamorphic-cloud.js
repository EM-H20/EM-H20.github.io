/*
 * anamorphic-cloud.js — one cloud of dots that is picture A seen from the front and picture B seen
 * from the side; at every angle in between it is only scattered dots. No dependencies, one canvas.
 *
 * How it works: both pictures are rasterized onto the same square grid. Every dot gets
 *   x  from a drawn pixel of the front picture,
 *   z  from a drawn pixel of the side picture taken from the SAME ROW,
 *   y  the shared row.
 * The cloud is drawn without perspective, so at 0 degrees you see exactly (x, y) = the front picture and
 * at 90 degrees exactly (z, y) = the side picture. A dot needs a partner in its row, so the two pictures
 * must both have something drawn in every row they share (see the skill's SKILL.md, "Pairing rule").
 *
 * Usage:
 *   const cloud = AnamorphicCloud.create(canvas, { front: { image: "/me.png" }, side: { draw(ctx, size) {...} } });
 *   await cloud.ready; cloud.setView(90); await cloud.enter();
 */
(function (global) {
  "use strict";

  const DEFAULTS = {
    sequence: null,          // instead of front/side: [picture, picture, …]. Each neighbouring pair shares one cloud, so the
                             // chain reads picture 0 → dots → picture 1 → dots → picture 2 … Drive it with setStep(). A picture
                             // may carry its own { color, edgeBoost, turn, share } next to image / draw. share is this picture's
                             // part of the dots in the pair it starts (default frontShare): lower it when the NEXT picture is the
                             // detailed one, or that picture comes out thin and striped. turn is how the cloud moves on
                             // from that picture: "side" (default, pairs the two pictures row by row) or "up" (column by column).
                             // Alternating them walks the faces of a cube instead of spinning the same way for ever.
    count: 11000,            // dots; use ~7000 on phone widths
    grid: 440,               // rows and columns both pictures are sampled on
    color: "image",          // "image": each dot takes its picture's pixel colour · "ink": one colour + accents
    sideColor: null,         // colour mode of the side picture (default: same as color). Every dot carries two colours, one per
                             // picture, and changes from the first to the second at its own moment during the turn.
    frontShare: 0.6,         // share of dots chosen from the front picture first (the rest start from the side picture)
    edgeBoost: 0,            // 0: every drawn pixel is equally likely (line art) · 4–8: outlines and small details win over flat fills (coloured illustrations)
    accentShare: 0.07,       // "ink" mode only
    dot: [1.25, 2.15],       // dot size range in CSS px
    center: [0.5, 0.45],     // cloud centre as a share of the canvas box
    fit: [0.34, 0.52],       // half-height of the cloud: min(height * fit[0], width * fit[1])
    views: [0, 90],          // resting angles; a released drag snaps to the nearest
    tilt: [9, 7],            // degrees a resting mouse may tilt the cloud (x, y); 0 turns it off
    sway: 1.6,               // degrees of slow idle sway
    layerTint: null,         // () => colour or null. When it returns a colour, the crisp pictures of "ink"-mode pictures are drawn in that
                             // colour (a dark theme: return the light ink). Pictures in "image" mode keep their own colours.
    reveal: 0,               // 0..1 (or a function returning it, e.g. per theme): at an exact viewpoint the dots give way to the real picture at this opacity (1 = crisp picture at rest)
    revealWithin: [3, 9],    // degrees off the viewpoint: fully revealed inside the first, gone beyond the second
    keys: true,              // ArrowLeft / ArrowRight switch views
    wheel: true,
    drag: true,              // false when something else drives the angle (scroll): set keys and wheel to false too
    touch: false,            // the dots shy away from the pointer or finger, and a tap sends a ripple through them
    drip: 0,                 // 0..1: a share of the dots trickles downward — a wordless "scroll down"; change later with setDrip()
    intro: true,             // dots fall into place on first paint
    isInk: (r, g, b, a) => a > 110 && Math.min(r, g, b) < 242,   // works for transparent and for white backgrounds
    ink: () => "#0f1010",
    accent: () => "#f5b800",
    onAngle: null,           // (degrees, { settled, entered }) every frame — drive captions and overlay buttons from it
    onResize: null,          // (api) after every resize — re-place overlays with api.place()
  };

  const reducedMotion = () => global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function loadImage(src) {
    if (typeof src !== "string") return Promise.resolve(src);
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("anamorphic-cloud: cannot load " + src));
      image.src = src;
    });
  }

  function boundsOf(data, G, isInk) {
    let x0 = G, x1 = -1, y0 = G, y1 = -1;
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      const i = (y * G + x) * 4;
      if (isInk(data[i], data[i + 1], data[i + 2], data[i + 3])) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    return x1 < 0 ? null : { x0, x1, y0, y1 };
  }

  // A picture becomes: the drawn pixels of each row, the same pixels as flat lists, and the pixel colours.
  async function rasterize(source, G, isInk, edgeBoost = 0) {
    if (source.solid) isInk = (r, g, b, a) => a > 110;      // solid: every opaque pixel is part of the picture, white ones too (needs a transparent background)
    const canvas = document.createElement("canvas"); canvas.width = canvas.height = G;
    const g = canvas.getContext("2d", { willReadFrequently: true });
    let paint;                                              // paints the same picture into a square of any pixel size (for reveal)
    if (typeof source.draw === "function") {
      source.draw(g, G);                                    // the author places it; nothing is trimmed
      paint = (c, size) => { c.save(); c.scale(size / G, size / G); source.draw(c, G); c.restore(); };
    } else {
      const image = await loadImage(source.image);
      const s = Math.min(G / image.naturalWidth, G / image.naturalHeight), w = image.naturalWidth * s, h = image.naturalHeight * s;
      const ox = (G - w) / 2, oy = (G - h) / 2;
      let place = [ox, oy, w, h];
      g.drawImage(image, ox, oy, w, h);
      const b = boundsOf(g.getImageData(0, 0, G, G).data, G, isInk);
      if (b) {                                              // redraw so the drawn part fills the full height, centred
        const k = Math.min(G / (b.y1 - b.y0 + 1), G / (b.x1 - b.x0 + 1));
        const bw = (b.x1 - b.x0 + 1) * k, bh = (b.y1 - b.y0 + 1) * k;
        g.clearRect(0, 0, G, G);
        g.drawImage(image, (G - bw) / 2 - (b.x0 - ox) * k, (G - bh) / 2 - (b.y0 - oy) * k, w * k, h * k);
        place = [(G - bw) / 2 - (b.x0 - ox) * k, (G - bh) / 2 - (b.y0 - oy) * k, w * k, h * k];
      }
      paint = (c, size) => {                                // the image at full resolution, background pixels cleared
        const f = size / G; c.drawImage(image, place[0] * f, place[1] * f, place[2] * f, place[3] * f);
        const px = c.getImageData(0, 0, size, size), d = px.data;
        for (let i = 0; i < d.length; i += 4) if (!isInk(d[i], d[i + 1], d[i + 2], d[i + 3])) d[i + 3] = 0;
        c.putImageData(px, 0, 0);
      };
    }
    const data = g.getImageData(0, 0, G, G).data, rows = Array.from({ length: G }, () => []), fx = [], fy = [];
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
      const i = (y * G + x) * 4;
      if (isInk(data[i], data[i + 1], data[i + 2], data[i + 3])) { rows[y].push(x); fx.push(x); fy.push(y); }
    }
    if (!fx.length) throw new Error("anamorphic-cloud: a picture has nothing drawn in it");
    // weight of each grid cell: 1 on flat areas, up to 1 + edgeBoost where the picture changes (outlines, eyes)
    const lum = (x, y) => { const i = (Math.min(G - 1, Math.max(0, y)) * G + Math.min(G - 1, Math.max(0, x))) * 4, a = data[i + 3] / 255; return (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) * a + 255 * (1 - a); };
    const weight = new Float32Array(G * G), cumulative = new Float32Array(fx.length);
    let total = 0;
    for (let n = 0; n < fx.length; n++) {
      const x = fx[n], y = fy[n], edge = Math.abs(lum(x + 2, y) - lum(x - 2, y)) + Math.abs(lum(x, y + 2) - lum(x, y - 2));
      const w = 1 + edgeBoost * Math.min(1, edge / 110);
      weight[y * G + x] = w; total += w; cumulative[n] = total;
    }
    return { rows, fx, fy, data, weight, cumulative, total, paint };
  }

  // index of a drawn pixel, likelier where the weight is high
  function pickWeighted(picture) {
    const r = Math.random() * picture.total, c = picture.cumulative;
    let lo = 0, hi = c.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (c[mid] < r) lo = mid + 1; else hi = mid; }
    return lo;
  }
  // partner pixel in a row: best of three random tries, so partners also favour outlines
  function pickInRow(picture, row, y, G) {
    let best = row[(Math.random() * row.length) | 0];
    for (let t = 0; t < 2; t++) { const x = row[(Math.random() * row.length) | 0]; if (picture.weight[y * G + x] > picture.weight[y * G + best]) best = x; }
    return best;
  }

  // The same picture with x and y swapped, so the row-by-row pairing code can pair column by column ("up" turns).
  function transposed(picture, G) {
    const rows = Array.from({ length: G }, () => []), weight = new Float32Array(G * G);
    for (let n = 0; n < picture.fx.length; n++) { const x = picture.fx[n], y = picture.fy[n]; rows[x].push(y); weight[x * G + y] = picture.weight[y * G + x]; }
    return { rows, fx: picture.fy, fy: picture.fx, weight, cumulative: picture.cumulative, total: picture.total, data: picture.data };
  }

  function nearestRow(rows, y) {
    for (let k = 0; k < rows.length; k++) {
      if (rows[y - k] && rows[y - k].length) return rows[y - k];
      if (rows[y + k] && rows[y + k].length) return rows[y + k];
    }
    return [rows.length / 2];
  }

  function buildCloud(front, side, o, mode, axis, sideMode, share = o.frontShare) {
    const N = o.count, G = o.grid, half = G / 2, up = axis === "x";
    if (up) { front = transposed(front, G); side = transposed(side, G); }   // from here "row" means column, "x" means y
    const P = new Float32Array(N * 3), SC = new Float32Array(N * 3), SZ = new Float32Array(N), key = new Uint16Array(N);
    const lone = new Uint8Array(N);                        // 1: belongs to the first picture only · 2: to the second only
    const key2 = new Uint16Array(N), turnAt = new Float32Array(N);   // the dot's colour in the second picture, and when it changes
    const pack = (d, q) => ((d[q] >> 4) << 8) | ((d[q + 1] >> 4) << 4) | (d[q + 2] >> 4);
    const jitter = () => Math.random() - 0.5, unit = (v) => (v - half) / half;
    let borrowed = 0;
    for (let i = 0; i < N; i++) {
      const fromFront = i < N * share, src = fromFront ? front : side, other = fromFront ? side : front;
      const j = pickWeighted(src), y = src.fy[j], row = nearestRow(other.rows, y), q = pickInRow(other, row, y, G);
      if (!other.rows[y].length) { borrowed++; lone[i] = fromFront ? 1 : 2; }   // no partner on its line: it fades out on the way to the other picture
      const xf = fromFront ? src.fx[j] : q, xs = fromFront ? q : src.fx[j];
      // y is the shared line, xf the position along it in the front picture, xs in the side picture
      P[i * 3 + (up ? 1 : 0)] = unit(xf + jitter()); P[i * 3 + (up ? 0 : 1)] = unit(y + jitter()); P[i * 3 + 2] = unit(xs + jitter());
      SC[i * 3] = jitter() * 2; SC[i * 3 + 1] = jitter() * 2; SC[i * 3 + 2] = jitter() * 2;
      SZ[i] = o.dot[0] + Math.random() * (o.dot[1] - o.dot[0]);
      if (mode === "image") {                                // colour of the front picture where this dot sits in the front view
        const p = (up ? xf * G + y : y * G + xf) * 4;
        key[i] = ((front.data[p] >> 4) << 8) | ((front.data[p + 1] >> 4) << 4) | (front.data[p + 2] >> 4);
      } else key[i] = Math.random() < o.accentShare ? 1 : 0;
      if (sideMode === "image") key2[i] = pack(side.data, (up ? xs * G + y : y * G + xs) * 4);   // colour of the second picture where the dot lands
      else key2[i] = mode === "image" ? (Math.random() < o.accentShare ? 1 : 0) : key[i];
      turnAt[i] = 0.3 + Math.random() * 0.4;                // spread over the middle of the turn, so colour drifts instead of flipping
    }
    // draw order grouped by colour, so fillStyle changes a few hundred times a frame instead of N times
    const grouped = (keys, m) => {
      const order = Uint32Array.from({ length: N }, (_, i) => i).sort((a, b) => keys[a] - keys[b]), ranges = [];
      for (let n = 0; n < N; n++) {
        const k = keys[order[n]], last = ranges[ranges.length - 1];
        if (last && last.key === k) { last.end = n + 1; continue; }
        const color = m === "image" ? `rgb(${((k >> 8) & 15) * 17},${((k >> 4) & 15) * 17},${(k & 15) * 17})` : null;
        ranges.push({ key: k, start: n, end: n + 1, color, boost: m === "ink" && k === 1 ? 1.5 : 1 });
      }
      return { order, ranges };
    };
    const { order, ranges } = grouped(key, mode), second = grouped(key2, sideMode);
    const span = (picture) => { const ys = picture.rows.map((r, y) => (r.length ? y : -1)).filter((y) => y >= 0); return [ys[0], ys[ys.length - 1]]; };
    const report = { dots: N, borrowed, borrowedShare: borrowed / N, frontRows: span(front), sideRows: span(side), grid: G, turn: up ? "up" : "side" };   // for "up" the spans are columns
    if (report.borrowedShare > 0.25 && typeof console !== "undefined") console.warn(`anamorphic-cloud: ${(report.borrowedShare * 100).toFixed(1)}% of the dots have no partner in their row (${up ? "columns" : "rows"}: first picture ${report.frontRows}, second ${report.sideRows}). They fade in and out instead of carrying over, so the turn looks less like one object — let the pictures share more ${up ? "columns" : "rows"}.`);
    return { N, P, SC, SZ, order, ranges, order2: second.order, ranges2: second.ranges, turnAt, report, up, lone };
  }

  function create(canvas, options) {
    const o = Object.assign({}, DEFAULTS, options);
    const ctx = canvas.getContext("2d"), reduced = reducedMotion();
    const st = { th: o.intro && !reduced ? o.views[0] + 58 : o.views[0], target: o.views[0], scatter: o.intro && !reduced ? 1.1 : 0, zoom: 1, tiltX: 0, tiltY: 0, drag: null, entered: false, busy: false, drip: 0, dripTarget: o.drip, pos: 0, posTarget: 0, burst: 0, move: null };
    let cloud = null, W = 0, H = 0, S = 1, dpr = 1, raf = 0, alive = true, pictures = null, layers = null, layerSize = 0;
    let clouds = null, seg = 0;                            // sequence mode: one cloud per neighbouring pair, and the pair in view
    let tinted = [], tintColor = null, modes = [];
    function layerFor(i) {                                 // the crisp picture, recoloured for the current theme when it is a line drawing
      const colour = o.layerTint ? o.layerTint() : null;
      if (!colour || modes[i] !== "ink") return layers[i];
      if (colour !== tintColor) { tintColor = colour; tinted = []; }
      if (!tinted[i]) {
        const c = document.createElement("canvas"); c.width = c.height = layers[i].width; const g = c.getContext("2d");
        g.drawImage(layers[i], 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = colour; g.fillRect(0, 0, c.width, c.height); tinted[i] = c;
      }
      return tinted[i];
    }
    function buildLayers() {                               // real pictures at screen resolution, shown only at the exact viewpoints
      if (!o.reveal || !pictures) return;
      const size = Math.max(64, Math.min(1800, Math.round(2 * S * dpr)));
      if (size === layerSize) return; layerSize = size;
      tinted = [];
      layers = pictures.map((picture) => { const c = document.createElement("canvas"); c.width = c.height = size; picture.paint(c.getContext("2d", { willReadFrequently: true }), size); return c; });
    }
    const offs = [];
    const on = (target, type, fn, opts) => { target.addEventListener(type, fn, opts); offs.push(() => target.removeEventListener(type, fn, opts)); };

    function resize() {
      const r = canvas.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(2, global.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(W * dpr)); canvas.height = Math.max(1, Math.round(H * dpr));
      S = Math.min(H * o.fit[0], W * o.fit[1]);
      buildLayers();
      if (o.onResize) o.onResize(api);
    }

    function tween(ms, step) {
      return new Promise((resolve) => {
        const t0 = performance.now(), dur = reduced ? 1 : ms;
        (function run(now) {
          const p = Math.min(1, (now - t0) / dur); step(1 - Math.pow(1 - p, 3));
          if (p < 1 && alive) requestAnimationFrame(run); else resolve();
        })(t0);
      });
    }

    // touch: a smoothed pointer the dots move away from, and ripples from taps (all stateless, so dots return by themselves)
    const hand = { x: 0, y: 0, tx: 0, ty: 0, on: 0, target: 0 }, ripples = [];
    let scratch = null;
    function frame(now) {
      hand.x += (hand.tx - hand.x) * 0.25; hand.y += (hand.ty - hand.y) * 0.25; hand.on += (hand.target - hand.on) * 0.12;
      while (ripples.length && now - ripples[0].t > 1400) ripples.shift();
      const touching = o.touch && !reduced && !st.entered && st.burst < 0.01 && !st.move && (hand.on > 0.01 || ripples.length);
      const R = S * 0.42;
      if (!alive) return;
      if (clouds) {                                        // position 2.4 = pair 2 (pictures 2 and 3), turned 40% of the way
        st.pos += (st.posTarget - st.pos) * 0.1;
        seg = Math.max(0, Math.min(clouds.length - 1, Math.floor(st.pos)));
        cloud = clouds[seg]; st.th = Math.max(0, Math.min(1, st.pos - seg)) * 90;
      } else if (!st.drag && !st.entered) st.th += (st.target - st.th) * 0.085;
      const idle = reduced ? 0 : Math.sin(now / 1900) * o.sway;
      const up = cloud.up;                                   // "up" pairs turn about the horizontal axis
      const th = (((up ? 0 : st.th) + st.tiltX + idle) * Math.PI) / 180, ph = (((up ? st.th : 0) + st.tiltY) * Math.PI) / 180;
      // how much of each real picture shows: 1 at its exact viewpoint, 0 a few degrees away, never while scattered or zoomed
      const shown = [0, 0];
      if (layers && st.zoom === 1) for (let v = 0; v < 2; v++) {
        const off = Math.hypot(st.th - (clouds ? v * 90 : o.views[v]) + (up ? st.tiltY : st.tiltX + idle), up ? st.tiltX + idle : st.tiltY), t = Math.max(0, Math.min(1, (o.revealWithin[1] - off) / (o.revealWithin[1] - o.revealWithin[0])));
        shown[v] = t * t * (3 - 2 * t) * (typeof o.reveal === "function" ? o.reveal() : o.reveal) * Math.max(0, 1 - st.scatter * 25) * Math.max(0, 1 - st.burst * 8) * Math.max(0, 1 - (st.move ? st.move.loose : 0) * 25);
      }
      const c = Math.cos(th), s = Math.sin(th), cp = Math.cos(ph), sp = Math.sin(ph);
      const mv = st.move, x0 = W * o.center[0], y0 = H * o.center[1];   // moveTo(): the cloud travels to a box and gathers there
      const cx = mv ? x0 + (mv.x - x0) * mv.e : x0, cy = mv ? y0 + (mv.y - y0) * mv.e : y0;
      const shrink = mv ? 1 + (mv.half / S - 1) * mv.e : 1, k = S * st.zoom * shrink, sc = st.scatter + (mv ? mv.loose : 0), dotScale = Math.sqrt(shrink);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      st.drip += (st.dripTarget - st.drip) * 0.06;
      const dripping = !reduced && st.drip > 0.01;
      // burst: the dots first draw in a little (anticipation), then shoot outward from the centre, each one stretched into a line
      const bursting = !reduced && st.burst > 0.004;
      const bA = st.burst < 0.18 ? -0.1 * Math.sin((Math.PI * st.burst) / 0.18) : 0, bE = Math.max(0, (st.burst - 0.18) / 0.82), bT = Math.max(0, bE - 0.035);   // the tail trails a little: short streaks, not spokes
      if (bursting) ctx.lineCap = "round";
      const { P, SC, SZ, order, ranges, lone } = cloud;
      // dots that belong to one picture only shrink to nothing before the other picture comes into view
      const turned = Math.max(0, Math.min(1, st.th / 90)), fade = [1, Math.max(0, 1 - turned * 1.7), Math.max(0, 1 - (1 - turned) * 1.7)];
      ctx.globalAlpha = 1 - 0.92 * Math.max(shown[0], shown[1]);
      for (let half = 0; half < 2; half++) {
        const list = half ? cloud.order2 : order;
        for (const range of half ? cloud.ranges2 : ranges) {
          ctx.fillStyle = range.color || (range.key === 1 ? o.accent() : o.ink());
          if (bursting) { ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = range.boost > 1 ? 1.5 : 1.15; ctx.globalAlpha = Math.max(0.12, 1 - bE * 1.1); ctx.beginPath(); }
          for (let n = range.start; n < range.end; n++) {
            const dot = list[n];
            if ((cloud.turnAt[dot] <= turned) !== (half === 1)) continue;   // each dot is drawn once, in its current colour
            const i = dot * 3;
            const x = P[i] + SC[i] * sc, y = P[i + 1] + SC[i + 1] * sc, z = P[i + 2] + SC[i + 2] * sc;
            let xr, yr, depth;
            if (up) { const y1 = y * cp + z * sp, z1 = -y * sp + z * cp; xr = x * c + z1 * s; yr = y1; depth = -x * s + z1 * c; }   // turn up, then the small sideways tilt
            else { const zr = -x * s + z * c; xr = x * c + z * s; yr = y * cp - zr * sp; depth = y * sp + zr * cp; }              // turn sideways, then the small tilt
            let size = SZ[dot] * (1 + 0.3 * depth) * range.boost * fade[lone[dot]] * dotScale, px = cx + xr * k, py = cy + yr * k;
            if (size < 0.06) continue;
            if (mv && (mv.blast || mv.flow)) {               // each dot leaves and arrives at its own moment and rides a slow, shared current
              // snap: the dots leave almost together and fast, after a short pull inward, then take their time coming back
              const stagger = 0.00045 * (1 - 0.6 * mv.snap), d = Math.max(0, Math.min(1, mv.a * (1 + 450 * stagger) - (((dot * 2654435761) >>> 0) % 1000) * stagger));
              const ei = d * d * (3 - 2 * d), dd = Math.pow(d, 1 - 0.6 * mv.snap), li = Math.sin(Math.PI * dd) - (mv.snap && d < 0.06 ? 0.22 * mv.snap * Math.sin((Math.PI * d) / 0.06) : 0);
              const ax = x0 + xr * S * st.zoom, ay = y0 + yr * S * st.zoom, bx = mv.x + xr * mv.half, by = mv.y + yr * mv.half, amp = li * S * mv.flow;
              const fx = ax + (bx - ax) * ei + (ax - x0) * li * mv.blast, fy = ay + (by - ay) * ei + (ay - y0) * li * mv.blast, ph = (dot % 5) * 0.25;
              px = fx + (Math.sin(fy * 0.011 + now * 0.0013 + ph) + Math.sin(fy * 0.024 - now * 0.0008)) * amp;
              py = fy + (Math.cos(fx * 0.011 + now * 0.0011 + ph) + Math.cos(fx * 0.02 + now * 0.0006)) * amp;
            }
            if (dripping && dot % 9 === 0) {              // every 9th dot falls from its place, shrinking, then starts again
              const t = (now / 2100 + (dot % 97) / 97) % 1;
              py += t * t * 1.05 * S * st.drip; px += Math.sin(dot) * 0.05 * S * t; size *= 1.5 - t * 1.1;
            }
            if (bursting) {                                  // a streak from where the dot was a moment ago to where it is now
              const dx = px - cx, dy = py - cy, len = Math.hypot(dx, dy) || 1, speed = 0.35 + ((dot * 7919) % 100) / 77, push = (S * 0.5 * speed) / len;
              const kh = bA + bE * bE * (9 * speed + push), kt = bA + bT * bT * (9 * speed + push);
              ctx.moveTo(px + dx * kt, py + dy * kt); ctx.lineTo(px + dx * kh + 0.01, py + dy * kh);
            } else {
              if (touching) {
                if (hand.on > 0.01) {                          // pushed away from the pointer, more strongly the closer it is
                  const dx = px - hand.x, dy = py - hand.y, dist = Math.hypot(dx, dy) || 1;
                  if (dist < R) { const f = (1 - dist / R) ** 2 * R * 0.55 * hand.on * (0.7 + ((dot * 13) % 10) / 20); px += (dx / dist) * f; py += (dy / dist) * f; }
                }
                for (const rp of ripples) {                     // a ring that runs outward from the tap and lifts dots as it passes
                  const age = (now - rp.t) / 1400, ring = age * S * 1.9, dx = px - rp.x, dy = py - rp.y, dist = Math.hypot(dx, dy) || 1;
                  const band = Math.exp(-(((dist - ring) / (S * 0.12)) ** 2)) * (1 - age) ** 1.5 * S * 0.22;
                  px += (dx / dist) * band; py += (dy / dist) * band;
                }
              }
              ctx.fillRect(px - size / 2, py - size / 2, size, size);
            }
          }
          if (bursting) ctx.stroke();
        }
      }
      if (touching && (shown[0] > 0.004 || shown[1] > 0.004)) {
        // The crisp picture stays, except where the dots are being pushed: there a soft hole is cut in it, so no still copy
        // shows behind the moved dots and the rest of the picture keeps its full colour.
        if (!scratch) scratch = document.createElement("canvas");
        if (scratch.width !== canvas.width || scratch.height !== canvas.height) { scratch.width = canvas.width; scratch.height = canvas.height; }
        const g = scratch.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, W, H);
        for (let v = 0; v < 2; v++) if (shown[v] > 0.004) { g.globalAlpha = shown[v]; g.drawImage(layerFor(seg + v), cx - k, cy - k, k * 2, k * 2); }
        g.globalAlpha = 1; g.globalCompositeOperation = "destination-out";
        if (hand.on > 0.01) {
          const r = R * 1.25, gr = g.createRadialGradient(hand.x, hand.y, 0, hand.x, hand.y, r);
          gr.addColorStop(0, `rgba(0,0,0,${hand.on})`); gr.addColorStop(0.62, `rgba(0,0,0,${hand.on})`); gr.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = gr; g.fillRect(hand.x - r, hand.y - r, r * 2, r * 2);
        }
        for (const rp of ripples) {
          const age = (now - rp.t) / 1400, ring = age * S * 1.9, bw = S * 0.3, r0 = Math.max(0, ring - bw), r1 = ring + bw, gr = g.createRadialGradient(rp.x, rp.y, r0, rp.x, rp.y, r1);
          gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.5, `rgba(0,0,0,${Math.max(0, 1 - age)})`); gr.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = gr; g.fillRect(rp.x - r1, rp.y - r1, r1 * 2, r1 * 2);
        }
        ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(scratch, 0, 0); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      } else for (let v = 0; v < 2; v++) if (shown[v] > 0.004) { ctx.globalAlpha = shown[v]; ctx.drawImage(layerFor(seg + v), cx - k, cy - k, k * 2, k * 2); }
      ctx.globalAlpha = 1;
      if (o.onAngle) o.onAngle(st.th, { settled: st.scatter < 0.02, entered: st.entered, step: clouds ? st.pos : st.th / 90 });
      raf = requestAnimationFrame(frame);
    }

    const nearestView = (deg) => o.views.reduce((best, v) => (Math.abs(v - deg) < Math.abs(best - deg) ? v : best), o.views[0]);
    const lo = () => Math.min(...o.views) - 25, hi = () => Math.max(...o.views) + 25;

    const api = {
      ready: null,
      /** After ready: { dots, borrowed, borrowedShare, frontRows, sideRows } — borrowedShare above ~3% means the pictures do not cover the same rows. */
      report: null,
      /** Sequence mode: one report per neighbouring pair. */
      reports: null,
      /** Turn to a resting angle (one of options.views). */
      setView(deg) { st.target = deg; },
      /** Current angle in degrees. */
      angle: () => st.th,
      /** Sequence mode: 0 = first picture, 1 = second, 1.5 = halfway between the second and third (scattered dots). */
      setStep(position, instant = false) { st.posTarget = Math.max(0, Math.min(clouds ? clouds.length : 1, position)); if (instant) st.pos = st.posTarget; },   // instant: jump without turning (for cuts and zooms)
      step: () => st.pos,
      /** 0..1: the cloud loosens, travels to a box on the canvas ({ x, y, half }: centre and half-height in CSS px) and gathers there
       *  at that size — for handing the picture over to a real element on the page (a shared-element move). 0 puts it back. */
      moveTo(amount, box, { loosen = 0.3, blast = 0, flow = 0, snap = 0 } = {}) {   // blast: how far the dots are thrown out first · flow: how much they drift like smoke · snap 0..1: a sharper, more sudden explosion
        const a = Math.max(0, Math.min(1, amount));
        st.move = a > 0 && box ? { x: box.x, y: box.y, half: box.half, a, blast, flow, snap, e: a * a * (3 - 2 * a), loose: loosen * Math.sin(Math.PI * a) } : null;
      },
      /** 0..1: the dots draw in, then burst outward from the centre as streaks toward the viewer, and the canvas fades. For scroll-driven entrances; 0 restores the cloud. */
      burst(amount) { st.burst = Math.max(0, Math.min(1, amount)); const t = Math.max(0, Math.min(1, (st.burst - 0.6) / 0.4)); canvas.style.opacity = String(1 - t * t * (3 - 2 * t)); },
      /** 0..1: how far the camera has dived through the dots, for scroll-driven entrances. 0 restores the cloud. */
      dive(amount) { const v = Math.max(0, Math.min(1, amount)); st.zoom = 1 + v * v * 6; st.scatter = v * 0.9; canvas.style.opacity = String(1 - v); },
      /** 0..1: let a share of the dots trickle downward. */
      setDrip(amount) { st.dripTarget = Math.max(0, Math.min(1, amount)); },
      /** Dots fly past the camera and the canvas fades out. Show your page when the promise resolves. */
      async enter() {
        if (st.entered || st.busy) return; st.entered = st.busy = true;
        await tween(620, (e) => { st.zoom = 1 + e * e * 6; st.scatter = e * 0.9; canvas.style.opacity = String(1 - e); });
        st.busy = false;
      },
      /** Reverse of enter(). Hide your page first. */
      async leave() {
        if (!st.entered || st.busy) return; st.busy = true;
        await tween(620, (e) => { st.zoom = 7 - e * 6; st.scatter = 0.9 * (1 - e); canvas.style.opacity = String(e); });
        st.entered = st.busy = false;
      },
      /** Position an overlay element over a box given in grid units (0..grid), as seen in either resting view. */
      place(element, box, pad = 0) {
        const u = (v) => ((v - o.grid / 2) / (o.grid / 2)) * S, cx = W * o.center[0], cy = H * o.center[1];
        Object.assign(element.style, { left: cx + u(box.x0) - pad + "px", top: cy + u(box.y0) - pad + "px", width: u(box.x1) - u(box.x0) + pad * 2 + "px", height: u(box.y1) - u(box.y0) + pad * 2 + "px" });
      },
      resize,
      destroy() { alive = false; cancelAnimationFrame(raf); offs.forEach((off) => off()); observer.disconnect(); },
    };

    const toCanvas = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    if (o.touch) {
      on(canvas, "pointermove", (e) => { [hand.tx, hand.ty] = toCanvas(e); if (hand.on < 0.01) { hand.x = hand.tx; hand.y = hand.ty; } hand.target = 1; });
      on(canvas, "pointerdown", (e) => { const [x, y] = toCanvas(e); ripples.push({ x, y, t: performance.now() }); if (ripples.length > 4) ripples.shift(); [hand.tx, hand.ty] = [x, y]; hand.target = 1; });
      for (const type of ["pointerleave", "pointercancel"]) on(canvas, type, () => { hand.target = 0; });
      on(canvas, "pointerup", (e) => { if (e.pointerType !== "mouse") hand.target = 0; });   // a finger lifts; a mouse stays
    }
    on(canvas, "pointerdown", (e) => { if (st.entered || !o.drag) return; st.drag = { x: e.clientX, th: st.th }; canvas.setPointerCapture(e.pointerId); canvas.classList.add("dragging"); });
    on(canvas, "pointermove", (e) => {
      if (st.drag) { st.th = Math.max(lo(), Math.min(hi(), st.drag.th + ((e.clientX - st.drag.x) / Math.max(320, W)) * 150)); return; }
      if (e.pointerType !== "mouse" || reduced) return;
      const r = canvas.getBoundingClientRect();
      st.tiltX = ((e.clientX - r.left) / r.width - 0.5) * o.tilt[0]; st.tiltY = ((e.clientY - r.top) / r.height - 0.5) * -o.tilt[1];
    });
    const release = () => { if (!st.drag) return; st.drag = null; canvas.classList.remove("dragging"); st.target = nearestView(st.th); };
    on(canvas, "pointerup", release); on(canvas, "pointercancel", release);
    on(canvas, "pointerleave", () => { st.tiltX = st.tiltY = 0; });
    if (o.wheel) on(canvas, "wheel", (e) => { if (st.entered) return; e.preventDefault(); const i = o.views.indexOf(st.target), step = e.deltaY > 0 || e.deltaX > 0 ? 1 : -1; st.target = o.views[Math.max(0, Math.min(o.views.length - 1, i + step))]; }, { passive: false });
    if (o.keys) on(global, "keydown", (e) => {
      if (st.entered || (e.key !== "ArrowRight" && e.key !== "ArrowLeft")) return;
      const i = o.views.indexOf(st.target), step = e.key === "ArrowRight" ? 1 : -1; st.target = o.views[Math.max(0, Math.min(o.views.length - 1, i + step))];
    });
    const observer = new ResizeObserver(resize); observer.observe(canvas);

    api.ready = (async () => {
      if (o.sequence) {
        pictures = await Promise.all(o.sequence.map((source) => rasterize(source, o.grid, o.isInk, source.edgeBoost ?? 0)));
        modes = o.sequence.map((source) => source.color || o.color);
        clouds = pictures.slice(0, -1).map((front, i) => buildCloud(front, pictures[i + 1], o, o.sequence[i].color || o.color, o.sequence[i].turn === "up" ? "x" : "y", o.sequence[i + 1].color || o.color, o.sequence[i].share ?? o.frontShare));
        cloud = clouds[0]; api.reports = clouds.map((c) => c.report);
      } else {
        const [front, side] = await Promise.all([rasterize(o.front, o.grid, o.isInk, o.edgeBoost), rasterize(o.side, o.grid, o.isInk, 0)]);
        cloud = buildCloud(front, side, o, o.color, "y", o.sideColor || o.color);
        pictures = [front, side]; modes = [o.color, o.sideColor || o.color];
      }
      api.report = cloud.report;
      resize(); raf = requestAnimationFrame(frame);
      if (st.scatter > 0) tween(1900, (e) => { st.scatter = 1.1 * (1 - e); });
      return api;
    })();
    return api;
  }

  global.AnamorphicCloud = { create, rasterize };
})(typeof window !== "undefined" ? window : globalThis);
