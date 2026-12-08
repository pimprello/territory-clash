// atmos.js: the light over the battlefield (Rellz, 2026-12-01: "make everything more realistic in every aspect"). The same file in
// all three games. Drawn in the world's weather pass (over the troops and buildings, under the names, bars and the UI), in the
// world's own coordinates so it moves with the camera:
//   - the shadows of a few high clouds drifting slowly across the ground with the wind
//   - one sun, high on the upper left, where every shadow in the three games already falls from (trees, rocks, creatures,
//     people: down and to the right): its warm light on that side, a cool shade on the other, and soft shafts of light
//     slanting down across the field from it, breathing slowly
//   - a pale haze over the far (top) edge of the field
//   - motes of dust drifting through the sunlit side
// The seed picks the wind, the clouds and the shafts. Looks only: no dice of the battle, nothing the battle reads.
// Speed: the clouds and the light are soft, so they're painted at a quarter of the size into a layer of their own (again only
// when they've moved, every few frames) and laid over the field in one go.
'use strict';
const { createCanvas } = require('canvas');

// (2026-12-08, render time) node-canvas stretches the whole destination of a scaled picture, even where it falls off the canvas, so
// the light layer laid over a zoomed-in field cost ~0.4 s a frame at 4K: lay only the part that can land on the canvas (its corners
// mapped back through the transform, with a little spare so the cut's filtering stays off-screen). The same pixels, far faster
function visImg(g, img, dx, dy, dw, dh) {
  const sw = img.width, sh = img.height, m = g.getTransform(), cv = g.canvas, det = m.a * m.d - m.b * m.c;
  if (!cv || !det || !(dw > 0) || !(dh > 0)) { g.drawImage(img, dx, dy, dw, dh); return; }
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const px of [0, cv.width]) for (const py of [0, cv.height]) {
    const qx = px - m.e, qy = py - m.f, ux = (m.d * qx - m.c * qy) / det, uy = (m.a * qy - m.b * qx) / det;
    if (ux < x0) x0 = ux; if (ux > x1) x1 = ux; if (uy < y0) y0 = uy; if (uy > y1) y1 = uy;
  }
  const ex = 2 * dw / sw + 2 / Math.hypot(m.a, m.b), ey = 2 * dh / sh + 2 / Math.hypot(m.c, m.d);
  const ix0 = Math.max(dx, x0 - ex), iy0 = Math.max(dy, y0 - ey), ix1 = Math.min(dx + dw, x1 + ex), iy1 = Math.min(dy + dh, y1 + ey);
  if (!(ix1 > ix0 && iy1 > iy0)) return;
  if (ix0 <= dx && iy0 <= dy && ix1 >= dx + dw && iy1 >= dy + dh) { g.drawImage(img, dx, dy, dw, dh); return; }
  const kx = sw / dw, ky = sh / dh;
  g.drawImage(img, (ix0 - dx) * kx, (iy0 - dy) * ky, (ix1 - ix0) * kx, (iy1 - iy0) * ky, ix0, iy0, ix1 - ix0, iy1 - iy0);
}

function create(seed, o = {}) {
  const hh = k => { let x = ((seed >>> 0) ^ Math.imul(k + 1, 0x9E3779B9)) >>> 0; x = Math.imul(x ^ (x >>> 16), 0x45D9F3B); x = Math.imul(x ^ (x >>> 16), 0x45D9F3B); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  const sun = o.sun ?? -1;                                            // the sun's side: -1 left (the shadows' side), 1 right
  const wa = (hh(2) - 0.5) * 1.4 + (hh(3) < 0.5 ? 0 : Math.PI);       // the wind's direction (mostly across the field)
  const wind = { x: Math.cos(wa), y: Math.sin(wa) * 0.6 }, speed = o.speed ?? 16;   // world units a second
  const strength = o.strength ?? 1;
  const clouds = Array.from({ length: o.clouds ?? 4 }, (_, i) => ({ u: hh(10 + i), v: hh(20 + i), r: 0.32 + 0.22 * hh(30 + i), sq: 0.5 + 0.3 * hh(40 + i), rot: (hh(50 + i) - 0.5) * 0.9, a: 0.1 + 0.05 * hh(60 + i) }));
  const motes = Array.from({ length: o.motes ?? 28 }, (_, i) => ({ u: hh(100 + i), v: hh(200 + i), r: 0.8 + 1.6 * hh(300 + i), a: 0.14 + 0.22 * hh(400 + i), ph: hh(500 + i) * 6.283, sp: 0.4 + 0.8 * hh(600 + i) }));
  const shafts = Array.from({ length: o.shafts ?? 4 }, (_, i) => ({ u: 0.08 + 0.84 * ((i + hh(700 + i) * 0.7) / Math.max(1, o.shafts ?? 4)), w: 0.05 + 0.07 * hh(710 + i), a: 0.05 + 0.04 * hh(720 + i), ph: hh(730 + i) * 6.283, sp: 0.15 + 0.2 * hh(740 + i) }));
  let layer = null, lc = null, lastT = -1e9, lastKey = '';
  // the clouds' shadows and the light, in world units (into the quarter-size layer)
  function paint(g, R, t, K, span) {
    for (const c of clouds) {
      const rad = c.r * span, W2 = R.w + rad * 2, H2 = R.h + rad * 2;
      let x = c.u * W2 + wind.x * speed * t, y = c.v * H2 + wind.y * speed * t;
      x = ((x % W2) + W2) % W2 + R.x - rad; y = ((y % H2) + H2) % H2 + R.y - rad;
      g.save(); g.translate(x, y); g.rotate(c.rot); g.scale(1, c.sq);
      const gr = g.createRadialGradient(0, 0, rad * 0.1, 0, 0, rad);
      gr.addColorStop(0, `rgba(8,14,32,${(c.a * K).toFixed(3)})`); gr.addColorStop(0.55, `rgba(8,14,32,${(c.a * 0.7 * K).toFixed(3)})`); gr.addColorStop(1, 'rgba(8,14,32,0)');
      g.fillStyle = gr; g.fillRect(-rad, -rad, rad * 2, rad * 2);
      g.restore();
    }
    const x0 = sun > 0 ? R.x + R.w : R.x, x1 = sun > 0 ? R.x : R.x + R.w;
    const lg = g.createLinearGradient(x0, R.y, x1, R.y + R.h * 0.35);
    lg.addColorStop(0, `rgba(255,196,120,${(0.11 * K).toFixed(3)})`); lg.addColorStop(0.45, 'rgba(255,196,120,0)');
    lg.addColorStop(0.7, 'rgba(40,70,150,0)'); lg.addColorStop(1, `rgba(40,70,150,${(0.08 * K).toFixed(3)})`);
    g.fillStyle = lg; g.fillRect(R.x, R.y, R.w, R.h);
    // the shafts of light: long soft bands slanting down from the sun's corner, each breathing slowly
    if (o.shafts !== 0) {
      const ang = Math.atan2(R.h, R.w * 0.9) * (sun > 0 ? -1 : 1), len = Math.hypot(R.w, R.h) * 1.2;
      for (const s of shafts) {
        const bw = s.w * span, br = 0.55 + 0.45 * Math.sin(t * s.sp + s.ph), A = s.a * br * K; if (A < 0.004) continue;
        const ox = sun > 0 ? R.x + R.w * (1 - s.u * 0.9) : R.x + R.w * s.u * 0.9 - R.w * 0.35, oy = R.y - R.h * 0.15;
        g.save(); g.translate(ox, oy); g.rotate(sun > 0 ? Math.PI - ang : ang);
        const sg = g.createLinearGradient(0, -bw / 2, 0, bw / 2);
        sg.addColorStop(0, 'rgba(255,240,205,0)'); sg.addColorStop(0.5, `rgba(255,240,205,${A.toFixed(3)})`); sg.addColorStop(1, 'rgba(255,240,205,0)');
        g.fillStyle = sg;
        for (let k = 0; k < 4; k++) { g.globalAlpha = 1 - k * 0.24; g.fillRect(len * 0.22 * k, -bw / 2, len * 0.22 + 1, bw); }   // (strong near the sun, fading away from it)
        g.globalAlpha = 1; g.restore();
      }
    }
    // the haze over the far edge
    const hz = g.createLinearGradient(0, R.y, 0, R.y + R.h * 0.3);
    hz.addColorStop(0, `rgba(214,226,244,${(0.1 * K).toFixed(3)})`); hz.addColorStop(1, 'rgba(214,226,244,0)');
    g.fillStyle = hz; g.fillRect(R.x, R.y, R.w, R.h * 0.3);
  }
  // R: the field { x, y, w, h } in world units; t: the clock (s); k: 0..1 (less at night, in a blackout...); op.span: the clouds'
  // scale (default the field's size); op.clip false: no edge (for a field that runs off the screen, so a cloud is never cut)
  function draw(g, R, t, k = 1, op = {}) {
    const K = Math.max(0, Math.min(1, k)) * strength; if (K <= 0.01) return;
    const span = op.span || Math.max(R.w, R.h), lw = Math.max(8, Math.round(R.w / 4)), lh = Math.max(8, Math.round(R.h / 4));
    if (!layer || layer.width !== lw || layer.height !== lh) { layer = createCanvas(lw, lh); lc = layer.getContext('2d'); lastT = -1e9; }
    const key = `${R.x},${R.y},${R.w},${R.h},${span},${K.toFixed(2)}`;
    if (Math.abs(t - lastT) >= 0.05 || key !== lastKey) {
      lc.setTransform(1, 0, 0, 1, 0, 0); lc.clearRect(0, 0, lw, lh);
      lc.setTransform(lw / R.w, 0, 0, lh / R.h, -R.x * lw / R.w, -R.y * lh / R.h);
      paint(lc, R, t, K, span);
      lastT = t; lastKey = key;
    }
    g.save();
    if (op.clip !== false) { g.beginPath(); g.rect(R.x, R.y, R.w, R.h); g.clip(); }
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'low';
    visImg(g, layer, R.x, R.y, R.w, R.h);
    // dust in the sunlight
    g.globalCompositeOperation = 'lighter';
    for (const m of motes) {
      const W2 = R.w * 0.6, H2 = R.h;
      let x = m.u * W2 + wind.x * speed * 0.6 * t * m.sp + Math.sin(t * 0.7 * m.sp + m.ph) * 14, y = m.v * H2 + wind.y * speed * 0.6 * t * m.sp + Math.cos(t * 0.5 * m.sp + m.ph) * 10;
      x = ((x % W2) + W2) % W2; y = ((y % H2) + H2) % H2;
      const px = sun > 0 ? R.x + R.w - W2 + x : R.x + x, py = R.y + y;
      const tw = 0.6 + 0.4 * Math.sin(t * 1.3 * m.sp + m.ph * 2);
      g.fillStyle = `rgba(255,236,200,${(m.a * tw * K).toFixed(3)})`; g.beginPath(); g.arc(px, py, m.r, 0, 6.2832); g.fill();
    }
    g.restore();
  }
  // (2026-12-06, Rellz: "make it more realistic in terms of graphics") the sun in the lens: a soft warm glare from the top-left
  // corner of the picture (where the sun is) and two faint lens ghosts along the diagonal, breathing very slowly. Screen space (the
  // camera's own lens, so it doesn't move with the world), under the world's words and the UI. R: the picture's box in screen units
  function glare(g, R, t, k = 1) {
    const K = Math.max(0, Math.min(1, k)) * strength * (o.glare ?? 1); if (K <= 0.01) return;
    const br = 0.85 + 0.15 * Math.sin(t * 0.35 + hh(9) * 6), cx = sun > 0 ? R.x + R.w + 40 : R.x - 40, cy = R.y - 60, rad = Math.max(R.w, R.h) * 0.62 * 0.75;
    g.save(); g.beginPath(); g.rect(R.x, R.y, R.w, R.h); g.clip(); g.globalCompositeOperation = 'screen';
    // (2026-12-08: the glow ends where it had all but faded (three quarters of the old radius), and only that corner is filled:
    // filling the whole picture with a gradient that was nearly clear over most of it cost a lot at 4K for nothing)
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
    gr.addColorStop(0, `rgba(255,236,200,${(0.2 * K * br).toFixed(3)})`); gr.addColorStop(0.47, `rgba(255,214,160,${(0.07 * K * br).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,214,160,0)');
    const bx0 = Math.max(R.x, cx - rad), by0 = Math.max(R.y, cy - rad), bx1 = Math.min(R.x + R.w, cx + rad), by1 = Math.min(R.y + R.h, cy + rad);
    g.fillStyle = gr; if (bx1 > bx0 && by1 > by0) g.fillRect(bx0, by0, bx1 - bx0, by1 - by0);
    // the ghosts: soft discs strung along the line from the sun through the middle of the picture
    const mx = R.x + R.w / 2, my = R.y + R.h / 2;
    for (const [f, r, c, a] of [[0.55, 70, '170,210,255', 0.05], [0.95, 38, '255,190,140', 0.06], [1.3, 110, '190,255,220', 0.035]]) {
      const x = cx + (mx - cx) * f, y = cy + (my - cy) * f, rr2 = r * (R.w / 1000), q = g.createRadialGradient(x, y, rr2 * 0.2, x, y, rr2);
      q.addColorStop(0, `rgba(${c},${(a * K * br).toFixed(3)})`); q.addColorStop(0.8, `rgba(${c},${(a * 0.6 * K * br).toFixed(3)})`); q.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = q; g.beginPath(); g.arc(x, y, rr2, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }
  return { draw, glare, sun, wind };
}

module.exports = { create };
