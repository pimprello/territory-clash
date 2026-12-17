// intros.js: each Clash channel's own intro (the same file in all three repos; faceoff.js hands over to it).
// Rellz (2026-12-17): "Improve all intros they all like same make each channel have a different type and make it look better
// not just the boring lightning". Three styles, one per channel (rules.intro.style; 'lightning' = the old electric face-off):
//   banners (Army Clash)    : dusk over the battlefield, each army's war banner unrolls from its crossbar and waves in the wind,
//                             its champion in a heraldic shield; two swords swing in and clash in sparks under a steel VS buckler,
//                             embers and dust in the low sun; the banners are hauled up and away into the battle
//   tarot (Tower Clash)     : the oracle reads the cards: two tarot cards fly in face down over a turning magic circle and flip
//                             to show the towers and the boss, a crystal ball glows VS through its mist; the ball flares into the fight
//   map (Territory Clash)   : a war map unrolls on the table (the island itself, drawn on old parchment), each kingdom's wax seal
//                             stamps down with its champion, ink arrows march to a red VS stamp; the ink spreads into the real island
// Every style keeps the rules of the old one: the champions are alive (side.portrait as a function, or a canvas), the question sits
// at y 1480 left of the like/comment column, text stays in the phone-safe area, nothing teleports, the sun is on the upper left
// (shadows fall down and to the right), and the last moments open smoothly onto the battle's first frame. Looks and sound only,
// with its own dice (from the seed and the frame), never the battle's. Everything heavy is drawn once and laid 1:1 after that.
'use strict';
const { createCanvas } = require('canvas');

const FONT = '"Barlow Condensed", "DejaVu Sans", sans-serif';
const font = (size, weight = 800, italic = true) => `${italic ? 'italic ' : ''}${weight} ${size}px ${FONT}`;
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const k01 = v => clamp(v, 0, 1);
const easeOutCubic = t => 1 - Math.pow(1 - k01(t), 3);
const easeInCubic = t => Math.pow(k01(t), 3);
const easeInOut = t => { t = k01(t); return t * t * (3 - 2 * t); };
const easeOutBack = t => { t = k01(t); const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const TAU = Math.PI * 2;
function rng(a) { return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function rgb(hex) { const n = parseInt(String(hex).slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function rgba(hex, a) { const [r, g, b] = rgb(hex); return `rgba(${r},${g},${b},${a})`; }
function shade(hex, k) { const c = rgb(hex).map(v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)); return `rgb(${c[0]},${c[1]},${c[2]})`; }
function textOut(ctx, s, x, y, fill, stroke, lw, maxW) {
  ctx.lineJoin = 'round';
  if (lw > 0) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; if (maxW) ctx.strokeText(s, x, y, maxW); else ctx.strokeText(s, x, y); }
  ctx.fillStyle = fill; if (maxW) ctx.fillText(s, x, y, maxW); else ctx.fillText(s, x, y);
}
const FIT = new Map();
function fitFont(ctx, s, size, maxW, min = 22, weight = 800, italic = true) {
  const key = `${size}|${maxW}|${min}|${weight}|${italic}|${s}`, hit = FIT.get(key);
  if (hit !== undefined) { ctx.font = font(hit, weight, italic); return hit; }
  let z = size; ctx.font = font(z, weight, italic); while (z > min && ctx.measureText(s).width > maxW) { z -= 2; ctx.font = font(z, weight, italic); }
  if (FIT.size > 600) FIT.clear(); FIT.set(key, z); return z;
}
// the taunts (as in faceoff.js): each champion lunges at the other in turn, then both at once just before the end
function taunts(dur, n, first = 0.95) {
  const gap = 0.42, last = Math.max(first + gap * n, dur - 1.0);
  return Array.from({ length: n }, (_, i) => [first + i * gap, last].filter(x => x < dur - 0.42));
}
const bump = (t, t0, len) => (t <= t0 || t >= t0 + len ? 0 : Math.sin((t - t0) / len * Math.PI));
const lungeOf = (TA, i, t) => Math.min(1, (TA[i] || []).reduce((a, t0) => Math.max(a, bump(t, t0, 0.46)), 0));
const cacheOf = o => o._intro || (o._intro = {});

// ---------------------------------------------------------------- shared pieces
// the battlefield behind, out of focus and graded: made once at full size (from the battle's first frame), then laid 1:1
function backdrop(ctx, o, grade) {
  const C = cacheOf(o), { W, H, RS } = o;
  if (!C.bd) {
    const cv = createCanvas(Math.round(W * RS), Math.round(H * RS)), c = cv.getContext('2d');
    c.fillStyle = '#05070D'; c.fillRect(0, 0, cv.width, cv.height);
    if (o.bg) {
      // a soft, deep blur (the depth of field of a real lens; words in it melt away): an eighth of the size, blurred there with
      // box passes added up (three passes are close to a Gaussian), then laid over the whole frame
      const a = createCanvas(Math.round(W / 4), Math.round(H / 4)), b = createCanvas(Math.round(W / 8), Math.round(H / 8));
      a.getContext('2d').drawImage(o.bg, 0, 0, a.width, a.height); b.getContext('2d').drawImage(a, 0, 0, b.width, b.height);
      const bl = boxBlur(b, 5, 3);
      c.imageSmoothingQuality = 'high'; c.drawImage(bl, 0, 0, cv.width, cv.height);
    }
    c.setTransform(RS, 0, 0, RS, 0, 0); grade(c, W, H);
    C.bd = cv;
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(C.bd, 0, 0); ctx.restore();
}
// a box blur of radius r, n passes each way, on a small canvas: copies added up with 'lighter' (each weighing 1/(2r+1))
function boxBlur(src, r, n) {
  let cur = src; const w = src.width, h = src.height;
  for (let p = 0; p < n * 2; p++) {
    const nx = createCanvas(w, h), c = nx.getContext('2d'), hor = p % 2 === 0;
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = 1 / (2 * r + 1);
    for (let k = -r; k <= r; k++) c.drawImage(cur, hor ? k : 0, hor ? 0 : k);
    // the edges lost what fell outside: fill them back from the nearest copy so the frame does not darken at its sides
    c.globalCompositeOperation = 'destination-over'; c.globalAlpha = 1; c.drawImage(cur, 0, 0);
    cur = nx;
  }
  return cur;
}
// shafts of light from the sun on the upper left
function rays(ctx, t, x0, y0, col, a, n, seed) {
  const R = rng(seed + 77);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const ang = 0.62 + (R() - 0.5) * 0.75 + Math.sin(t * 0.35 + i * 1.7) * 0.025, w = 0.018 + R() * 0.05, len = 2700;
    const al = a * (0.55 + 0.45 * Math.sin(t * (0.5 + R() * 0.7) + R() * 6));
    const g = ctx.createLinearGradient(x0, y0, x0 + Math.cos(ang) * len, y0 + Math.sin(ang) * len);
    g.addColorStop(0, rgba(col, al)); g.addColorStop(0.55, rgba(col, al * 0.35)); g.addColorStop(1, rgba(col, 0));
    ctx.beginPath(); ctx.moveTo(x0, y0);
    ctx.lineTo(x0 + Math.cos(ang - w) * len, y0 + Math.sin(ang - w) * len); ctx.lineTo(x0 + Math.cos(ang + w) * len, y0 + Math.sin(ang + w) * len);
    ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  }
  ctx.restore();
}
// floating specks: dust in the light, embers, sparkles; a fixed set moving with time (smooth), its own dice
function motes(ctx, t, o, m) {
  const { W, H } = o, R = rng((o.seed >>> 0) + m.salt);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < m.n; i++) {
    const x0 = R() * W, y0 = R() * H, sp = m.rise * (0.5 + R()), sw = 10 + R() * 30, f = 0.6 + R() * 1.4, ph = R() * TAU, r = m.size * (0.35 + R() * 0.9);
    const x = x0 + Math.sin(t * f + ph) * sw + (m.drift || 0) * t, y = ((y0 - sp * t) % (H + 80) + H + 80) % (H + 80) - 40;
    const tw = m.twinkle ? 0.35 + 0.65 * Math.max(0, Math.sin(t * (3 + R() * 5) + ph)) : 1, a = m.a * tw * (m.fade ? k01(t / m.fade) : 1);
    if (a < 0.01) continue;
    const col = m.cols[i % m.cols.length];
    if (m.star) {
      ctx.fillStyle = rgba(col, a); ctx.beginPath();
      for (let k = 0; k < 8; k++) { const ang = k * Math.PI / 4, rr = k % 2 ? r * 0.28 : r * 1.8; ctx.lineTo(x + Math.cos(ang) * rr, y + Math.sin(ang) * rr); }
      ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = rgba(col, a * 0.22); ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, TAU); ctx.fill();
      ctx.fillStyle = rgba(col, a); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}
// out-of-focus specks right in front of the lens (depth: they drift slower than the world and are blurred)
function bokeh(ctx, t, o, col, n, salt) {
  const { W, H } = o, R = rng((o.seed >>> 0) + salt);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const x = R() * W + Math.sin(t * 0.5 + i) * 30, y = R() * H - t * (12 + R() * 20), r = 26 + R() * 48, a = 0.05 + R() * 0.06;
    const g = ctx.createRadialGradient(x, y, r * 0.55, x, y, r);
    g.addColorStop(0, rgba(col, a)); g.addColorStop(0.85, rgba(col, a * 0.8)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// a champion inside a shape; side.portrait is a function (ctx, r, pose) drawn live, or a canvas
function portrait(ctx, side, cx, cy, r, pose, clipPath) {
  ctx.save(); clipPath(); ctx.clip();
  if (typeof side.portrait === 'function') { ctx.translate(cx, cy); try { side.portrait(ctx, r, pose); } catch (e) { /* no portrait */ } }
  else if (side.portrait) ctx.drawImage(side.portrait, cx - r, cy - r, r * 2, r * 2);
  ctx.restore();
}
// the question at y 1480: at most 680 wide, moved left just enough that even its pop stays left of x 860
function question(ctx, o, t, t0, paint) {
  if (!o.question) return;
  const k = easeOutBack((t - t0) / 0.35); if (k <= 0) return;
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  fitFont(ctx, o.question, 84, 680); const qw = ctx.measureText(o.question).width;
  ctx.translate(Math.min(o.W / 2, 858 - qw * 0.56), 1480); ctx.scale(k, k); ctx.rotate(-0.035);
  paint(ctx, o.question, qw); ctx.restore();
}
function poseOf(t, lunge, idx) { return { t, lunge, swing: lunge > 0.2 ? 1 - lunge : 0, lean: Math.sin(t * 2.3 + idx * 1.7) * 0.03 + lunge * 0.16 }; }
// the last moments: the battle's first frame fades in (each style draws its own move over it)
function into(ctx, o, t, len, flash) {
  const out = (t - (o.dur - len)) / len; if (out <= 0 || !o.battle0) return out;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = easeOutCubic(Math.min(1, out)); ctx.drawImage(o.battle0, 0, 0);
  const f = flash ? Math.max(0, flash[1] * (1 - Math.abs(out - 0.3) / 0.3)) : 0;
  if (f > 0) { ctx.globalAlpha = f; ctx.fillStyle = flash[0]; ctx.fillRect(0, 0, o.W * o.RS, o.H * o.RS); }
  ctx.restore(); return out;
}

// ================================================================ banners (Army Clash)
function shieldPath(c, cx, cy, w, h) {
  c.beginPath(); c.moveTo(cx - w / 2, cy - h / 2 + 10); c.quadraticCurveTo(cx, cy - h / 2 - 12, cx + w / 2, cy - h / 2 + 10);
  c.lineTo(cx + w / 2, cy + h * 0.02); c.bezierCurveTo(cx + w / 2, cy + h * 0.3, cx + w * 0.2, cy + h * 0.42, cx, cy + h / 2);
  c.bezierCurveTo(cx - w * 0.2, cy + h * 0.42, cx - w / 2, cy + h * 0.3, cx - w / 2, cy + h * 0.02); c.closePath();
}
function bannerShape(c, bw, L) { c.beginPath(); c.moveTo(0, 0); c.lineTo(bw, 0); c.lineTo(bw, L); c.lineTo(bw / 2, L - 92); c.lineTo(0, L); c.closePath(); }
// the cloth, its trim, chevrons and words: drawn once per side (the shield's champion is drawn live on top each frame)
function bannerStatic(o, side, i, bw, L, N) {
  const { RS } = o, cv = createCanvas(Math.ceil(bw * RS), Math.ceil(L * RS)), c = cv.getContext('2d'), col = side.col;
  c.scale(RS, RS); bannerShape(c, bw, L); c.save(); c.clip();
  const g = c.createLinearGradient(0, 0, bw, 0);
  g.addColorStop(0, shade(col.d, -0.25)); g.addColorStop(0.3, col.c); g.addColorStop(0.62, shade(col.c, 0.08)); g.addColorStop(1, shade(col.d, -0.15));
  c.fillStyle = g; c.fillRect(0, 0, bw, L);
  const v = c.createLinearGradient(0, 0, 0, L); v.addColorStop(0, 'rgba(0,0,0,0.35)'); v.addColorStop(0.12, 'rgba(0,0,0,0)'); v.addColorStop(0.8, 'rgba(0,0,0,0.05)'); v.addColorStop(1, 'rgba(0,0,0,0.4)');
  c.fillStyle = v; c.fillRect(0, 0, bw, L);
  // the weave
  c.fillStyle = 'rgba(255,255,255,0.045)'; for (let y = 3; y < L; y += 6) c.fillRect(0, y, bw, 1.4);
  c.fillStyle = 'rgba(0,0,0,0.05)'; for (let x = 2; x < bw; x += 7) c.fillRect(x, 0, 1.2, L);
  // chevrons below the words
  const cy0 = N === 2 ? 570 : 540;
  for (let k = 0; k < 2; k++) {
    const y = cy0 + k * 70; c.beginPath(); c.moveTo(-10, y); c.lineTo(bw / 2, y + 70); c.lineTo(bw + 10, y); c.lineTo(bw + 10, y + 30); c.lineTo(bw / 2, y + 100); c.lineTo(-10, y + 30); c.closePath();
    c.fillStyle = rgba(col.l, 0.85); c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(11,15,26,0.6)'; c.stroke();
  }
  c.restore();
  // gold trim along the edges and the swallowtail
  bannerShape(c, bw, L); c.lineWidth = 10; c.strokeStyle = '#0B0F1A'; c.stroke();
  c.save(); c.beginPath(); c.moveTo(9, 8); c.lineTo(bw - 9, 8); c.lineTo(bw - 9, L - 14); c.lineTo(bw / 2, L - 104); c.lineTo(9, L - 14); c.closePath();
  c.lineWidth = 4; c.strokeStyle = '#E9C46A'; c.setLineDash([16, 6]); c.stroke(); c.restore();
  // the shield's field (the champion and the rim go on top each frame)
  const sh = shieldOf(bw, N);
  shieldPath(c, sh.cx, sh.cy, sh.w, sh.h); const sg = c.createRadialGradient(sh.cx - sh.w * 0.2, sh.cy - sh.h * 0.25, 10, sh.cx, sh.cy, sh.h * 0.7);
  sg.addColorStop(0, shade(col.l, 0.2)); sg.addColorStop(0.6, col.c); sg.addColorStop(1, shade(col.d, -0.3)); c.fillStyle = sg; c.fill();
  // the words
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const z = N === 2 ? 1 : 0.8, ny = sh.cy + sh.h / 2 + 52 * z;
  const fz = fitFont(c, side.name || '', Math.round(66 * z), bw - 34, 24); textOut(c, side.name || '', bw / 2, ny, '#FFFFFF', '#0B0F1A', 12);
  if (side.sub) { fitFont(c, side.sub, Math.round(36 * z), bw - 44, 18); textOut(c, side.sub, bw / 2, ny + fz * 0.72, col.l, '#0B0F1A', 8); }
  if (side.count) { fitFont(c, side.count, Math.round(64 * z), bw - 40, 24); textOut(c, side.count, bw / 2, ny + fz * 0.72 + 62 * z, '#FFD23F', '#0B0F1A', 12); }
  return cv;
}
function shieldOf(bw, N) { const w = bw * (N === 2 ? 0.66 : 0.7), h = w * 1.18; return { cx: bw / 2, cy: N === 2 ? 200 : 170, w, h }; }
function drawSword(c, blade) {
  // grip at the origin, pointing up (-y); lit from the upper left
  c.fillStyle = '#3B2414'; c.fillRect(-9, -58, 18, 112); c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 2;
  for (let y = -50; y < 50; y += 12) { c.beginPath(); c.moveTo(-9, y); c.lineTo(9, y + 7); c.stroke(); }
  const pg = c.createRadialGradient(-5, 62, 2, 0, 66, 17); pg.addColorStop(0, '#FFF3C4'); pg.addColorStop(0.5, '#E2B24A'); pg.addColorStop(1, '#7A5216');
  c.fillStyle = pg; c.beginPath(); c.arc(0, 66, 16, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = '#0B0F1A'; c.stroke();
  const gg = c.createLinearGradient(0, -78, 0, -58); gg.addColorStop(0, '#FFF0B8'); gg.addColorStop(0.5, '#D9A441'); gg.addColorStop(1, '#6E4A12');
  c.fillStyle = gg; c.beginPath(); c.roundRect ? c.roundRect(-66, -78, 132, 20, 9) : c.rect(-66, -78, 132, 20); c.fill(); c.lineWidth = 3; c.strokeStyle = '#0B0F1A'; c.stroke();
  for (const sx of [-66, 66]) { c.beginPath(); c.arc(sx, -68, 12, 0, TAU); c.fillStyle = '#E2B24A'; c.fill(); c.stroke(); }
  const w = 30, tip = -78 - blade;
  c.beginPath(); c.moveTo(-w / 2, -78); c.lineTo(w / 2, -78); c.lineTo(w / 2 * 0.86, tip + 62); c.lineTo(0, tip); c.lineTo(-w / 2 * 0.86, tip + 62); c.closePath();
  const bg = c.createLinearGradient(-w / 2, 0, w / 2, 0);
  bg.addColorStop(0, '#F4F7FB'); bg.addColorStop(0.45, '#B9C3D0'); bg.addColorStop(0.5, '#6B7686'); bg.addColorStop(0.56, '#C9D2DD'); bg.addColorStop(1, '#5A6472');
  c.fillStyle = bg; c.fill(); c.lineWidth = 3.5; c.strokeStyle = '#0B0F1A'; c.stroke();
  c.beginPath(); c.moveTo(0, -84); c.lineTo(0, tip + 70); c.lineWidth = 4; c.strokeStyle = 'rgba(40,48,60,0.55)'; c.stroke();
  c.beginPath(); c.moveTo(-w / 2 + 3, -82); c.lineTo(-w / 2 * 0.86 + 3, tip + 64); c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,255,255,0.85)'; c.stroke();
}
function drawBanners(ctx, t, o) {
  const { W, H, RS, dur } = o, C = cacheOf(o), sides = o.sides, N = sides.length >= 3 ? 3 : 2;
  const hit = 0.66, OUT = 0.42, out = k01((t - (dur - OUT)) / OUT), R = rng((o.seed ^ Math.floor(t * 30) * 2654435761) >>> 0);
  const TA = taunts(dur, N);
  ctx.save(); ctx.setTransform(RS, 0, 0, RS, 0, 0);
  // 1) dusk over the battlefield: warm, low sun on the upper left, the field out of focus
  backdrop(ctx, o, (c, W, H) => {
    c.globalCompositeOperation = 'multiply'; c.fillStyle = '#9A7650'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(70,34,12,0.5)'); g.addColorStop(0.45, 'rgba(14,10,14,0.25)'); g.addColorStop(1, 'rgba(4,4,8,0.8)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const s = c.createRadialGradient(W * 0.12, H * 0.08, 20, W * 0.12, H * 0.08, H * 0.75); s.addColorStop(0, 'rgba(255,190,110,0.42)'); s.addColorStop(0.35, 'rgba(255,140,60,0.12)'); s.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = s; c.fillRect(0, 0, W, H);
    const v = c.createRadialGradient(W / 2, H * 0.48, H * 0.25, W / 2, H * 0.5, H * 0.78); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.65)');
    c.fillStyle = v; c.fillRect(0, 0, W, H);
  });
  rays(ctx, t, -160, -200, '#FFC47A', 0.085, 7, o.seed);
  motes(ctx, t, o, { n: 46, salt: 11, rise: 14, size: 2.2, a: 0.5, cols: ['#FFE3B0', '#FFD08A'], drift: 8, twinkle: true });
  const shake = t > hit ? Math.max(0, 1 - (t - hit) / 0.45) : 0;
  if (shake) ctx.translate((R() - 0.5) * 24 * shake, (R() - 0.5) * 24 * shake);
  const zoom = 1 + 0.04 * easeInOut(t / dur);
  ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H / 2);
  const lift = -easeInCubic(out) * 1700;
  ctx.translate(0, lift);
  // 2) the banners: unrolling from their crossbars, waving (strips of cloth swaying more towards the tail, folds lit from the sun)
  const bw = N === 2 ? 330 : 250, gap = N === 2 ? 90 : 60, L = N === 2 ? 900 : 860, top = 262;
  const xs0 = (W - (N * bw + (N - 1) * gap)) / 2;
  if (!C.bs) C.bs = sides.slice(0, N).map((sd, i) => bannerStatic(o, sd, i, bw, L, N));
  if (!C.bc) C.bc = C.bs.map(cv => createCanvas(cv.width, cv.height));
  const barY = top - 12 - (1 - easeOutCubic(t / 0.3)) * 460;
  for (let i = 0; i < N; i++) {
    const sd = sides[i], x0 = xs0 + i * (bw + gap), un = easeOutCubic((t - 0.1 - i * 0.09) / 0.5), vis = Math.max(0, L * un);
    const lunge = lungeOf(TA, i, t), ph = i * 2.1, A = 9 + 26 * lunge;
    const sway = y => A * Math.pow(y / L, 1.25) * Math.sin(t * 3.1 + ph - y * 0.0085) + (i === 0 ? 1 : -1) * lunge * 18 * Math.pow(y / L, 0.8);
    const yT = barY + 12;
    // its shadow on the field, down and to the right
    if (vis > 4) {
      ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.beginPath();
      for (let y = 0; y <= vis; y += 40) ctx.lineTo(x0 + 26 + sway(y), yT + 30 + y);
      for (let y = vis; y >= 0; y -= 40) ctx.lineTo(x0 + 26 + bw + sway(y), yT + 30 + y);
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    // the cloth this frame: the static banner, the champion in its shield, the rim, then the folds
    const c = C.bc[i].getContext('2d'), sh = shieldOf(bw, N);
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, C.bc[i].width, C.bc[i].height); c.drawImage(C.bs[i], 0, 0); c.setTransform(RS, 0, 0, RS, 0, 0);
    const pr = sh.w * 0.44 * (1 + lunge * 0.05);
    portrait(c, sd, sh.cx, sh.cy - sh.h * 0.03, pr, poseOf(t, lunge, i), () => { c.beginPath(); shieldPath(c, sh.cx, sh.cy, sh.w - 16, sh.h - 18); });
    const gl = c.createLinearGradient(sh.cx, sh.cy - sh.h / 2, sh.cx, sh.cy); gl.addColorStop(0, 'rgba(255,255,255,0.3)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
    c.save(); shieldPath(c, sh.cx, sh.cy, sh.w - 16, sh.h - 18); c.clip(); c.fillStyle = gl; c.beginPath(); c.ellipse(sh.cx - sh.w * 0.15, sh.cy - sh.h * 0.32, sh.w * 0.45, sh.h * 0.2, -0.3, 0, TAU); c.fill(); c.restore();
    shieldPath(c, sh.cx, sh.cy, sh.w, sh.h); c.lineWidth = 12; c.strokeStyle = '#0B0F1A'; c.stroke();
    shieldPath(c, sh.cx, sh.cy, sh.w - 10, sh.h - 11); c.lineWidth = 5; const rg = c.createLinearGradient(sh.cx - sh.w / 2, sh.cy - sh.h / 2, sh.cx + sh.w / 2, sh.cy + sh.h / 2);
    rg.addColorStop(0, '#FFF2C0'); rg.addColorStop(0.5, '#D9A441'); rg.addColorStop(1, '#7A5216'); c.strokeStyle = rg; c.stroke();
    if (lunge > 0.05) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5 * lunge; shieldPath(c, sh.cx, sh.cy, sh.w + 24 + 60 * (1 - lunge), sh.h + 28 + 70 * (1 - lunge)); c.lineWidth = 8; c.strokeStyle = sd.col.l; c.stroke(); c.restore(); }
    // folds: bands of light and shade across the cloth, travelling with the wind
    c.save(); c.globalCompositeOperation = 'source-atop'; const fg = c.createLinearGradient(0, 0, bw, 0);
    for (let k = 0; k <= 12; k++) { const x = k / 12, s = Math.sin(x * TAU * 1.7 + t * 2.6 + ph) * (0.6 + 0.4 * lunge); fg.addColorStop(x, s > 0 ? `rgba(255,240,210,${(s * 0.12).toFixed(3)})` : `rgba(0,0,0,${(-s * 0.3).toFixed(3)})`); }
    c.fillStyle = fg; c.fillRect(0, 0, bw, L); c.restore();
    // laid on the field in strips
    const STRIP = 16, bc = C.bc[i];
    for (let y = 0; y < vis; y += STRIP) {
      const h = Math.min(STRIP, vis - y);
      const sy = Math.floor(y * RS), sh = Math.min(bc.height - sy, Math.ceil((h + 1) * RS)); if (sh <= 0) break;
      ctx.drawImage(bc, 0, sy, bc.width, sh, x0 + sway(y + h / 2), yT + y, bw, sh / RS);
    }
    // the roll still to unfurl
    if (un < 0.999 && vis > 0) {
      const ry = yT + vis, rx = x0 + sway(vis) - 8, g = ctx.createLinearGradient(0, ry - 18, 0, ry + 18);
      g.addColorStop(0, shade(sd.col.c, 0.25)); g.addColorStop(0.45, sd.col.c); g.addColorStop(1, shade(sd.col.d, -0.45));
      ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(rx, ry - 18, bw + 16, 36, 18) : ctx.rect(rx, ry - 18, bw + 16, 36); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#0B0F1A'; ctx.stroke();
    }
    // the crossbar, its ropes and gold finials
    ctx.save(); ctx.strokeStyle = 'rgba(30,20,12,0.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0 - 14, barY); ctx.lineTo(x0 + bw / 2, barY - 300); ctx.lineTo(x0 + bw + 14, barY); ctx.stroke();
    const wg = ctx.createLinearGradient(0, barY - 13, 0, barY + 13); wg.addColorStop(0, '#9A6A3C'); wg.addColorStop(0.4, '#6B4422'); wg.addColorStop(1, '#2E1B0C');
    ctx.fillStyle = wg; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x0 - 26, barY - 13, bw + 52, 26, 12) : ctx.rect(x0 - 26, barY - 13, bw + 52, 26); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#0B0F1A'; ctx.stroke();
    for (const fx of [x0 - 30, x0 + bw + 30]) { const fgc = ctx.createRadialGradient(fx - 5, barY - 6, 2, fx, barY, 17); fgc.addColorStop(0, '#FFF3C4'); fgc.addColorStop(0.5, '#E2B24A'); fgc.addColorStop(1, '#6E4A12'); ctx.fillStyle = fgc; ctx.beginPath(); ctx.arc(fx, barY, 16, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.restore();
  }
  // 3) two swords swing in and clash; a steel buckler with VS slams onto the cross
  const Cx = W / 2, Cy = N === 2 ? 1105 : 1200, fin = 0.61, ss = N === 2 ? 1 : 0.8;
  const p = k01((t - (hit - 0.28)) / 0.28), e = p * p, since = t - hit;
  const wob = since > 0 ? Math.sin(since * 26) * 0.07 * Math.exp(-since * 6) : 0;
  if (p > 0) for (const s of [-1, 1]) {
    const ang = s * (fin + (1 - e) * 1.7) + s * wob, ux = Math.sin(ang), uy = -Math.cos(ang);
    // the sword's tip points along (ux, uy); its crossguard sits 100 back from the cross
    const gx = Cx - ux * 100 * ss - s * (1 - e) * 520, gy = Cy - uy * 100 * ss + (1 - e) * 260;
    ctx.save(); ctx.translate(gx + 18, gy + 22); ctx.rotate(ang); ctx.scale(ss, ss); ctx.globalAlpha = 0.3; ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.moveTo(-15, -78); ctx.lineTo(15, -78); ctx.lineTo(0, -78 - 380); ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(ang); ctx.scale(ss, ss); drawSword(ctx, 380); ctx.restore();
  }
  if (since > 0 && since < 0.9) {
    // the clash: a flash at the cross and sparks thrown off it
    const fk = Math.max(0, 1 - since / 0.25);
    if (fk > 0) { const g = ctx.createRadialGradient(Cx, Cy - 40, 4, Cx, Cy - 40, 260); g.addColorStop(0, `rgba(255,250,230,${0.9 * fk})`); g.addColorStop(0.3, `rgba(255,200,120,${0.4 * fk})`); g.addColorStop(1, 'rgba(255,160,60,0)');
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(Cx - 260, Cy - 300, 520, 520); ctx.restore(); }
    const S = rng((o.seed >>> 0) + 501); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let k = 0; k < 54; k++) {
      const ang = -Math.PI / 2 + (S() - 0.5) * 3.4, sp = 300 + S() * 900, life = 0.3 + S() * 0.55, age = since - S() * 0.08;
      if (age < 0 || age > life) continue;
      const a = 1 - age / life, x = Cx + Math.cos(ang) * sp * age, y = Cy - 40 + Math.sin(ang) * sp * age + 900 * age * age;
      const vx = Math.cos(ang) * sp, vy = Math.sin(ang) * sp + 1800 * age, vl = Math.hypot(vx, vy) || 1;
      ctx.strokeStyle = `rgba(255,${180 + Math.round(60 * a)},${90 + Math.round(100 * a)},${a})`; ctx.lineWidth = 3.2 * a + 1;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - vx / vl * 26 * a, y - vy / vl * 26 * a); ctx.stroke();
    }
    ctx.restore();
  }
  if (since > 0) {
    const k = easeOutBack(since / 0.3), s = (2.1 - 1.1 * k) * ss; ctx.save(); ctx.translate(Cx, Cy); ctx.scale(s, s); ctx.globalAlpha = k01(since / 0.08);
    ctx.beginPath(); ctx.arc(10, 14, 84, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
    const g = ctx.createRadialGradient(-26, -30, 6, 0, 0, 84); g.addColorStop(0, '#F4F7FB'); g.addColorStop(0.45, '#9AA6B6'); g.addColorStop(1, '#3B4452');
    ctx.beginPath(); ctx.arc(0, 0, 80, 0, TAU); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = '#0B0F1A'; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 62, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = '#D9A441'; ctx.stroke();
    for (let r = 0; r < 10; r++) { const a = r / 10 * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * 71, Math.sin(a) * 71, 4, 0, TAU); ctx.fillStyle = '#E9C46A'; ctx.fill(); }
    const cg = ctx.createRadialGradient(-12, -14, 4, 0, 0, 56); cg.addColorStop(0, '#E04848'); cg.addColorStop(1, '#7A0E0E');
    ctx.beginPath(); ctx.arc(0, 0, 56, 0, TAU); ctx.fillStyle = cg; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#0B0F1A'; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = font(78); textOut(ctx, 'VS', 0, 5, '#FFFFFF', '#0B0F1A', 12);
    ctx.beginPath(); ctx.ellipse(-18, -38, 34, 12, -0.4, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
    ctx.restore();
  }
  ctx.translate(0, -lift);
  // 4) the words round it: the tag, the logo (when it has a place), the question
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (o.title) { const k = easeOutBack((t - 0.2) / 0.35); if (k > 0) { ctx.save(); ctx.translate(W / 2, 222); ctx.scale(k, k); ctx.font = font(84); textOut(ctx, o.title, 0, 0, '#FFFFFF', '#0B0F1A', 14); ctx.restore(); } }
  if (o.tag) { const k = easeOutBack((t - hit - 0.1) / 0.35); if (k > 0) { ctx.save(); ctx.translate(W / 2 - 20, N === 2 ? 1372 : 1405); ctx.scale(k, k); fitFont(ctx, o.tag, 42, 640); textOut(ctx, o.tag, 0, 0, '#FFD23F', '#0B0F1A', 10); ctx.restore(); } }
  question(ctx, o, t, hit + 0.22, (c, q) => textOut(c, q, 0, 0, '#FFD23F', '#0B0F1A', 18));
  // 5) embers rising past the lens, and specks out of focus in front
  motes(ctx, t, o, { n: 30, salt: 23, rise: 120, size: 2.6, a: 0.85, cols: ['#FFB347', '#FF7A2E', '#FFD08A'], drift: 18, twinkle: true });
  bokeh(ctx, t, o, '#FFC98A', 7, 31);
  ctx.restore();
  // 6) out: the banners are hauled up and away, a warm flash opens onto the battle
  into(ctx, o, t, OUT, ['#FFE7C4', 0.45]);
}

// ================================================================ tarot (Tower Clash)
function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
const CW = 370, CH = 540, GOLD = ['#FFF2C0', '#E8C66A', '#B8872E', '#6E4A12'];
function goldGrad(c, x0, y0, x1, y1) { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, GOLD[0]); g.addColorStop(0.35, GOLD[1]); g.addColorStop(0.7, GOLD[2]); g.addColorStop(1, GOLD[3]); return g; }
function cardBack(o) {
  const { RS } = o, cv = createCanvas(Math.ceil(CW * RS), Math.ceil(CH * RS)), c = cv.getContext('2d'); c.scale(RS, RS);
  roundRect(c, 0, 0, CW, CH, 26); c.fillStyle = goldGrad(c, 0, 0, CW, CH); c.fill();
  roundRect(c, 12, 12, CW - 24, CH - 24, 18); const g = c.createRadialGradient(CW / 2, CH / 2, 20, CW / 2, CH / 2, CH * 0.6); g.addColorStop(0, '#4A2486'); g.addColorStop(1, '#14082C'); c.fillStyle = g; c.fill();
  c.strokeStyle = GOLD[1]; c.lineWidth = 3; roundRect(c, 26, 26, CW - 52, CH - 52, 12); c.stroke();
  c.save(); c.translate(CW / 2, CH / 2); c.globalAlpha = 0.9;
  for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 70, Math.sin(a) * 70); c.lineTo(Math.cos(a) * (k % 2 ? 120 : 150), Math.sin(a) * (k % 2 ? 120 : 150)); c.lineWidth = k % 2 ? 2 : 3.5; c.stroke(); }
  c.beginPath(); c.moveTo(0, -110); c.lineTo(110, 0); c.lineTo(0, 110); c.lineTo(-110, 0); c.closePath(); c.lineWidth = 4; c.stroke();
  // the eye
  c.beginPath(); c.moveTo(-72, 0); c.quadraticCurveTo(0, -58, 72, 0); c.quadraticCurveTo(0, 58, -72, 0); c.closePath(); c.fillStyle = '#F3E3B0'; c.fill(); c.lineWidth = 4; c.stroke();
  c.beginPath(); c.arc(0, 0, 26, 0, TAU); c.fillStyle = '#7B3FE4'; c.fill(); c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.fillStyle = '#0B0F1A'; c.fill();
  c.beginPath(); c.arc(-8, -8, 6, 0, TAU); c.fillStyle = '#FFFFFF'; c.fill();
  // the moon above, stars below
  c.beginPath(); c.arc(0, -200, 30, 0, TAU); c.fillStyle = GOLD[1]; c.fill(); c.beginPath(); c.arc(12, -208, 27, 0, TAU); c.fillStyle = '#2A1250'; c.fill();
  for (const [x, y, r] of [[0, 196, 14], [-60, 180, 8], [60, 180, 8], [-130, -200, 6], [130, -200, 6], [-130, 200, 6], [130, 200, 6]]) star(c, x, y, r, GOLD[1]);
  c.restore();
  return cv;
}
function star(c, x, y, r, col) { c.beginPath(); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 - Math.PI / 2, rr = k % 2 ? r * 0.38 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fillStyle = col; c.fill(); }
function archPath(c) { c.beginPath(); c.moveTo(42, 336); c.lineTo(42, 206); c.arc(CW / 2, 206, CW / 2 - 42, Math.PI, 0); c.lineTo(CW - 42, 336); c.closePath(); }
const NUMERALS = ['XVI', 'XIII', 'VII', 'XX'];
function cardFront(o, side, i, live) {
  const { RS } = o, cv = createCanvas(Math.ceil(CW * RS), Math.ceil(CH * RS)), c = cv.getContext('2d'), col = side.col; c.scale(RS, RS);
  roundRect(c, 0, 0, CW, CH, 26); c.fillStyle = goldGrad(c, 0, 0, CW, CH); c.fill();
  roundRect(c, 12, 12, CW - 24, CH - 24, 18); const g = c.createLinearGradient(0, 0, 0, CH); g.addColorStop(0, shade(col.d, -0.35)); g.addColorStop(0.55, shade(col.c, -0.1)); g.addColorStop(1, shade(col.d, -0.5)); c.fillStyle = g; c.fill();
  const lg = c.createRadialGradient(CW * 0.25, CH * 0.15, 10, CW * 0.25, CH * 0.15, CH * 0.8); lg.addColorStop(0, 'rgba(255,255,255,0.18)'); lg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = lg; c.fill();
  c.strokeStyle = GOLD[1]; c.lineWidth = 2.5; roundRect(c, 24, 24, CW - 48, CH - 48, 12); c.stroke();
  for (const [x, y] of [[40, 40], [CW - 40, 40], [40, CH - 40], [CW - 40, CH - 40]]) star(c, x, y, 11, GOLD[1]);
  // the window: its sky, the champion (unless drawn live), its frame
  archPath(c); const wg = c.createRadialGradient(CW / 2, 220, 20, CW / 2, 220, 190); wg.addColorStop(0, shade(col.l, 0.35)); wg.addColorStop(0.55, col.c); wg.addColorStop(1, shade(col.d, -0.4)); c.fillStyle = wg; c.fill();
  if (!live) portrait(c, side, CW / 2, 222, 132, { t: 0, lunge: 0, swing: 0, lean: 0 }, () => archPath(c));
  archPath(c); c.lineWidth = 9; c.strokeStyle = '#0B0F1A'; c.stroke(); archPath(c); c.lineWidth = 5; c.strokeStyle = GOLD[1]; c.stroke();
  // the numeral on its plate
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = 'rgba(11,8,26,0.85)'; roundRect(c, CW / 2 - 46, 26, 92, 34, 10); c.fill(); c.font = font(30, 700, false); c.fillStyle = GOLD[1]; c.fillText(NUMERALS[i % NUMERALS.length], CW / 2, 44);
  // the ribbon with the name, the line and the count
  c.beginPath(); c.moveTo(18, 360); c.lineTo(CW - 18, 360); c.lineTo(CW - 38, 386); c.lineTo(CW - 18, 412); c.lineTo(18, 412); c.lineTo(38, 386); c.closePath();
  c.fillStyle = goldGrad(c, 0, 360, 0, 412); c.fill(); c.lineWidth = 3; c.strokeStyle = '#3B2208'; c.stroke();
  fitFont(c, side.name || '', 44, CW - 96, 20); textOut(c, side.name || '', CW / 2, 388, '#24104A', '#FFF2C0', 3);
  if (side.sub) { fitFont(c, side.sub, 30, CW - 70, 16); textOut(c, side.sub, CW / 2, 440, col.l, '#0B0F1A', 7); }
  if (side.count) { fitFont(c, side.count, 46, CW - 60, 20); textOut(c, side.count, CW / 2, 490, '#FFD23F', '#0B0F1A', 10); }
  return cv;
}
function tarotFrame(c, live) { if (!live) return; archPath(c); c.lineWidth = 9; c.strokeStyle = '#0B0F1A'; c.stroke(); archPath(c); c.lineWidth = 5; c.strokeStyle = GOLD[1]; c.stroke(); }
function drawTarot(ctx, t, o) {
  const { W, H, RS, dur } = o, C = cacheOf(o), sides = o.sides, N = sides.length >= 3 ? 3 : 2;
  const OUT = 0.4, hit = Math.min(0.8, dur * 0.34), out = k01((t - (dur - OUT)) / OUT);
  const TA = taunts(dur, N);
  ctx.save(); ctx.setTransform(RS, 0, 0, RS, 0, 0);
  // 1) the oracle's room: the field far behind in violet shadow
  backdrop(ctx, o, (c, W, H) => {
    c.globalCompositeOperation = 'multiply'; c.fillStyle = '#5B4890'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
    const g = c.createRadialGradient(W / 2, H * 0.45, 80, W / 2, H * 0.48, H * 0.8); g.addColorStop(0, 'rgba(60,20,110,0.2)'); g.addColorStop(0.6, 'rgba(14,6,30,0.55)'); g.addColorStop(1, 'rgba(4,2,10,0.9)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  });
  const zoom = 1 + 0.035 * easeInOut(t / dur); ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H / 2);
  // 2) the magic circle turning behind, brightening when the ball wakes
  const mc = { x: W / 2, y: 860 }, ma = k01(t / 0.5) * (0.55 + 0.45 * Math.max(0, 1 - Math.abs(t - hit) / 0.5)) * (1 - out);
  if (ma > 0.01) {
    const Rr = rng((o.seed >>> 0) + 9); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(mc.x, mc.y);
    for (const [r, w, a] of [[430, 3, 0.5], [400, 1.6, 0.4], [300, 2.5, 0.45], [180, 2, 0.35]]) { ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.lineWidth = w; ctx.strokeStyle = `rgba(190,140,255,${a * ma})`; ctx.stroke(); }
    ctx.save(); ctx.rotate(t * 0.22);
    for (let k = 0; k < 48; k++) { // runes round the ring: little strokes of light
      const a = k / 48 * TAU; ctx.save(); ctx.rotate(a); ctx.translate(0, -415); ctx.beginPath();
      const m = 2 + Math.floor(Rr() * 3); for (let s = 0; s < m; s++) { const x1 = (Rr() - 0.5) * 16, y1 = (Rr() - 0.5) * 18, x2 = (Rr() - 0.5) * 16, y2 = (Rr() - 0.5) * 18; ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }
      ctx.lineWidth = 2.4; ctx.strokeStyle = `rgba(232,198,106,${0.75 * ma})`; ctx.stroke(); ctx.restore();
    }
    ctx.restore(); ctx.save(); ctx.rotate(-t * 0.35);
    for (let k = 0; k < 2; k++) { ctx.beginPath(); for (let v = 0; v <= 3; v++) { const a = (v / 3) * TAU + k * Math.PI / 3 - Math.PI / 2; ctx.lineTo(Math.cos(a) * 300, Math.sin(a) * 300); } ctx.lineWidth = 2.2; ctx.strokeStyle = `rgba(190,140,255,${0.45 * ma})`; ctx.stroke(); }
    ctx.restore(); ctx.restore();
  }
  // mist drifting low over everything behind the cards
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 6; k++) { const x = (k * 260 + t * (22 + k * 6)) % (W + 500) - 250, y = 1180 + Math.sin(k * 1.9 + t * 0.6) * 120 - k * 90, r = 260 + k * 30;
    const g = ctx.createRadialGradient(x, y, 10, x, y, r); g.addColorStop(0, 'rgba(150,100,230,0.09)'); g.addColorStop(1, 'rgba(150,100,230,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
  ctx.restore();
  // 3) the cards fly in face down, land, and turn over one after the other
  const lay = N === 2 ? [{ x: 410, y: 565, r: -0.06 }, { x: 668, y: 1150, r: 0.06 }] : [{ x: 330, y: 470, r: -0.05, s: 0.78 }, { x: 740, y: 760, r: 0.05, s: 0.78 }, { x: 330, y: 1150, r: -0.04, s: 0.78 }];
  if (!C.back) C.back = cardBack(o);
  if (!C.front) C.front = sides.slice(0, N).map((sd, i) => cardFront(o, sd, i, typeof sd.portrait === 'function'));
  const flipAt = i => 0.36 + i * 0.16, toBall = easeInCubic(out);
  const ball = { x: N === 2 ? 800 : 760, y: N === 2 ? 565 : 1160 };
  for (let i = 0; i < N; i++) {
    const L0 = lay[i], sc0 = L0.s || 1, e = easeOutCubic((t - i * 0.1) / 0.34), fromX = i % 2 ? W + 480 : -480, fromY = L0.y + (i % 2 ? 260 : -260);
    const lunge = lungeOf(TA, i, t), bob = Math.sin(t * 2.4 + i * 2) * 7 * e;
    let x = fromX + (L0.x - fromX) * e, y = fromY + (L0.y - fromY) * e + bob, rot = L0.r + (1 - e) * (i % 2 ? 1.4 : -1.4) + Math.sin(t * 1.7 + i) * 0.012 + (i % 2 ? -1 : 1) * lunge * 0.06;
    const f = k01((t - flipAt(i)) / 0.24), sx = Math.abs(Math.cos(Math.PI * f)), face = f >= 0.5, lift = 1 + 0.1 * Math.sin(Math.PI * f) + lunge * 0.05;
    if (toBall > 0) { x += (ball.x - x) * toBall; y += (ball.y - y) * toBall; }
    const sc = sc0 * lift * (1 - 0.85 * toBall);
    if (e <= 0) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    // its glow and its shadow (down and to the right)
    if (face) { const ga = 0.5 * Math.min(1, (t - flipAt(i) - 0.12) / 0.3) + 0.35 * lunge; if (ga > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.scale(sc * 1.1, sc * 1.45); const g = ctx.createRadialGradient(0, 0, 60, 0, 0, 300); g.addColorStop(0, rgba(sides[i].col.l, 0.35 * ga)); g.addColorStop(1, rgba(sides[i].col.l, 0)); ctx.fillStyle = g; ctx.fillRect(-300, -300, 600, 600); ctx.restore(); } }
    ctx.save(); ctx.scale(sx * sc, sc); ctx.globalAlpha = 0.4; roundRect(ctx, -CW / 2 + 16 / sc, -CH / 2 + 22 / sc, CW, CH, 26); ctx.fillStyle = '#000'; ctx.fill(); ctx.restore();
    ctx.scale(Math.max(0.001, sx) * sc, sc);
    ctx.drawImage(face ? C.front[i] : C.back, -CW / 2, -CH / 2, CW, CH);
    if (face && typeof sides[i].portrait === 'function') { ctx.save(); ctx.translate(-CW / 2, -CH / 2); portrait(ctx, sides[i], CW / 2, 222, 132, poseOf(t, lunge, i), () => archPath(ctx)); tarotFrame(ctx, true); ctx.restore(); }
    // a sheen sweeping across as it turns
    if (f > 0 && f < 1) { ctx.save(); roundRect(ctx, -CW / 2, -CH / 2, CW, CH, 26); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; const sx0 = -CW + f * CW * 2; const g = ctx.createLinearGradient(sx0 - 80, 0, sx0 + 80, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(-CW / 2, -CH / 2, CW, CH); ctx.restore(); }
    ctx.restore();
    // sparkles thrown off as it lands face up
    const since = t - flipAt(i) - 0.12;
    if (since > 0 && since < 0.7) { const S = rng((o.seed >>> 0) + 300 + i); ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 26; k++) { const a = S() * TAU, sp = 160 + S() * 420, life = 0.35 + S() * 0.35, age = since * (0.8 + S() * 0.4); if (age > life) continue;
        const px = x + Math.cos(a) * (CW * 0.4 + sp * age), py = y + Math.sin(a) * (CH * 0.35 + sp * age) * 0.8; star(ctx, px, py, 9 * (1 - age / life) + 2, k % 3 ? '#E8C66A' : '#FFFFFF'); }
      ctx.restore(); }
  }
  // 4) the crystal ball: it wakes, its mist turns, VS glows inside it
  const bA = easeOutCubic((t - 0.2) / 0.4);
  if (bA > 0) {
    const br = 100 * (0.7 + 0.3 * bA) * (1 + 0.04 * Math.sin(t * 3)), bx = ball.x, by = ball.y + Math.sin(t * 1.8) * 5;
    ctx.save(); ctx.globalAlpha = bA;
    ctx.beginPath(); ctx.ellipse(bx + 20, by + br + 30, br * 0.9, br * 0.22, 0, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
    // the stand
    ctx.beginPath(); ctx.moveTo(bx - br * 0.7, by + br * 0.78); ctx.lineTo(bx + br * 0.7, by + br * 0.78); ctx.lineTo(bx + br * 0.5, by + br * 1.15); ctx.lineTo(bx - br * 0.5, by + br * 1.15); ctx.closePath();
    ctx.fillStyle = goldGrad(ctx, bx - br, by + br * 0.8, bx + br, by + br * 1.15); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#0B0F1A'; ctx.stroke();
    // its glow
    const wake = Math.max(0, 1 - Math.abs(t - hit) / 0.35);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const hg = ctx.createRadialGradient(bx, by, br * 0.6, bx, by, br * (2.2 + 1.5 * wake)); hg.addColorStop(0, `rgba(190,130,255,${0.35 + 0.4 * wake})`); hg.addColorStop(1, 'rgba(190,130,255,0)');
    ctx.fillStyle = hg; ctx.fillRect(bx - br * 4, by - br * 4, br * 8, br * 8); ctx.restore();
    // the glass
    const gg = ctx.createRadialGradient(bx - br * 0.3, by - br * 0.35, br * 0.1, bx, by, br); gg.addColorStop(0, '#6E3BC4'); gg.addColorStop(0.6, '#2A1060'); gg.addColorStop(1, '#0E0524');
    ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.fillStyle = gg; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.arc(bx, by, br - 3, 0, TAU); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 4; k++) { ctx.beginPath(); const a0 = t * (1.4 + k * 0.5) * (k % 2 ? -1 : 1) + k; ctx.arc(bx + Math.cos(a0) * br * 0.2, by + Math.sin(a0) * br * 0.15, br * (0.45 + k * 0.1), a0, a0 + 2.2); ctx.lineWidth = br * 0.16; ctx.strokeStyle = `rgba(200,150,255,${0.18 + 0.1 * wake})`; ctx.stroke(); }
    const vk = easeOutBack((t - hit) / 0.3);
    if (vk > 0) { ctx.save(); ctx.translate(bx, by + 4); ctx.scale(vk, vk); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = font(84);
      ctx.fillStyle = 'rgba(210,160,255,0.55)'; ctx.fillText('VS', 0, 0); ctx.globalCompositeOperation = 'source-over'; textOut(ctx, 'VS', 0, 0, '#FFFFFF', 'rgba(120,60,220,0.9)', 8); ctx.restore(); }
    ctx.restore();
    ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = '#0B0F1A'; ctx.stroke();
    ctx.beginPath(); ctx.arc(bx, by, br - 6, Math.PI * 0.15, Math.PI * 0.85); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(220,190,255,0.6)'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(bx - br * 0.35, by - br * 0.45, br * 0.32, br * 0.15, -0.6, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
    ctx.restore();
  }
  // 5) the words: the tag beside its card, the question
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (o.tag && N === 2) { const k = easeOutBack((t - flipAt(1) - 0.2) / 0.35); if (k > 0) { const ts = o.tagSide === 1 ? 1 : 0, tx = ts ? 270 : 800, ty = ts ? 1010 : 790; ctx.save(); ctx.translate(tx, ty); ctx.scale(k, k); ctx.rotate(ts ? -0.06 : 0.05); fitFont(ctx, o.tag, 40, 300); textOut(ctx, o.tag, 0, 0, '#FFD23F', '#1A0B33', 10); ctx.restore(); } }
  question(ctx, o, t, hit + 0.15, (c, q) => { c.save(); c.globalCompositeOperation = 'lighter'; textOut(c, q, 0, 0, 'rgba(0,0,0,0)', 'rgba(170,110,255,0.45)', 34); c.restore(); textOut(c, q, 0, 0, '#FFE58A', '#1A0B33', 16); });
  motes(ctx, t, o, { n: 40, salt: 41, rise: 30, size: 5, a: 0.7, cols: ['#E8C66A', '#FFFFFF', '#C9A6FF'], twinkle: true, star: true });
  bokeh(ctx, t, o, '#B48CFF', 6, 43);
  // 6) out: the ball flares and swallows the cards, opening onto the fight
  if (out > 0) { const r = 100 + easeInCubic(out) * 1900; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(ball.x, ball.y, r * 0.2, ball.x, ball.y, r);
    g.addColorStop(0, `rgba(240,225,255,${0.9 * out})`); g.addColorStop(0.6, `rgba(170,110,255,${0.4 * out})`); g.addColorStop(1, 'rgba(170,110,255,0)'); ctx.fillStyle = g; ctx.fillRect(-100, -100, W + 200, H + 200); ctx.restore(); }
  ctx.restore();
  into(ctx, o, t, OUT, ['#F2E8FF', 0.5]);
}

// ================================================================ map (Territory Clash)
function mapLay(N) {
  if (N === 2) return { seals: [{ x: 330, y: 570, r: 150 }, { x: 750, y: 1060, r: 150 }], text: [{ x: 742, y: 530, w: 400 }, { x: 338, y: 1020, w: 400 }], z: 1, stamp: { x: 540, y: 815, s: 1 } };
  if (N === 3) return { seals: [{ x: 330, y: 430, r: 118 }, { x: 750, y: 800, r: 118 }, { x: 330, y: 1170, r: 118 }], text: [{ x: 712, y: 395, w: 380 }, { x: 350, y: 765, w: 380 }, { x: 690, y: 1135, w: 320 }], z: 0.82, stamp: { x: 700, y: 1360, s: 0.8 } };
  return { seals: [{ x: 324, y: 372, r: 98 }, { x: 756, y: 632, r: 98 }, { x: 324, y: 892, r: 98 }, { x: 756, y: 1152, r: 98 }], text: [{ x: 700, y: 342, w: 360 }, { x: 368, y: 602, w: 380 }, { x: 690, y: 862, w: 320 }, { x: 368, y: 1122, w: 380 }], z: 0.7, stamp: { x: 450, y: 1335, s: 0.8 } };
}
function mapTimes(N, dur) {
  const first = 0.3, step = N === 2 ? 0.2 : N === 3 ? 0.17 : 0.16, land = Array.from({ length: N }, (_, i) => first + i * step);
  const vs = Math.min(dur - 0.75, land[N - 1] + 0.2);
  return { land, vs, q: vs + 0.12 };
}
const P0 = { x: 64, y: 216, w: 952, h: 1330 };     // the parchment, between its two rods
function parchment(o, N) {
  const { RS } = o, cv = createCanvas(Math.ceil(P0.w * RS), Math.ceil(P0.h * RS)), c = cv.getContext('2d'); c.scale(RS, RS);
  c.fillStyle = '#E9D6A8'; c.fillRect(0, 0, P0.w, P0.h);
  // the island itself, inked onto the old paper: the battle's first frame in sepia, darkening the paper where land is
  if (o.bg) {
    // only the island's band of the frame (the scoreboard above it and the bar below stay off the map), faded at its edges
    const m = createCanvas(Math.ceil(P0.w * RS), Math.ceil(P0.h * RS)), mc = m.getContext('2d'); mc.scale(RS, RS);
    mc.drawImage(o.bg, -P0.x, -P0.y, o.W, o.H); mc.globalCompositeOperation = 'destination-in';
    const mg = mc.createLinearGradient(0, 0, 0, P0.h), at = y => k01((y - P0.y) / P0.h);
    mg.addColorStop(0, 'rgba(0,0,0,0)'); mg.addColorStop(at(462), 'rgba(0,0,0,0)'); mg.addColorStop(at(520), 'rgba(0,0,0,1)');
    mg.addColorStop(at(1420), 'rgba(0,0,0,1)'); mg.addColorStop(at(1490), 'rgba(0,0,0,0)'); mg.addColorStop(1, 'rgba(0,0,0,0)');
    mc.fillStyle = mg; mc.fillRect(0, 0, P0.w, P0.h);
    // and the sea's own colour under the rest, so the paper darkens evenly above and below the island
    let sea = [40, 90, 120];
    try { const g = o.bg.getContext('2d'), pts = [[40, 700], [o.W - 40, 700], [40, 1200], [o.W - 40, 1200]], acc = [0, 0, 0];
      for (const [x, y] of pts) { const d = g.getImageData(x, y, 1, 1).data; acc[0] += d[0]; acc[1] += d[1]; acc[2] += d[2]; }
      sea = acc.map(v => Math.round(v / pts.length)); } catch (e) { /* keep the default */ }
    mc.globalCompositeOperation = 'destination-over'; mc.fillStyle = `rgb(${sea[0]},${sea[1]},${sea[2]})`; mc.fillRect(0, 0, P0.w, P0.h);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 0.9; c.globalCompositeOperation = 'multiply'; c.drawImage(m, 0, 0); c.restore();
    c.save(); c.globalCompositeOperation = 'color'; c.fillStyle = '#9A7444'; c.fillRect(0, 0, P0.w, P0.h); c.restore();
    c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = '#F2E2B8'; c.fillRect(0, 0, P0.w, P0.h); c.restore();
  }
  // stains and age
  const R = rng((o.seed >>> 0) + 61);
  for (let k = 0; k < 26; k++) { const x = R() * P0.w, y = R() * P0.h, r = 40 + R() * 160, g = c.createRadialGradient(x, y, r * 0.2, x, y, r);
    g.addColorStop(0, `rgba(120,80,30,${0.05 + R() * 0.07})`); g.addColorStop(0.85, `rgba(120,80,30,${0.03 + R() * 0.04})`); g.addColorStop(1, 'rgba(120,80,30,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let k = 0; k < 1400; k++) { c.fillStyle = `rgba(90,60,25,${0.04 + R() * 0.08})`; c.fillRect(R() * P0.w, R() * P0.h, 1 + R() * 2, 1 + R() * 2); }
  // the edges burnt dark
  for (const [x0, y0, x1, y1] of [[0, 0, 70, 0], [P0.w, 0, P0.w - 70, 0], [0, 0, 0, 50], [0, P0.h, 0, P0.h - 50]]) {
    const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(70,40,12,0.55)'); g.addColorStop(1, 'rgba(70,40,12,0)'); c.fillStyle = g; c.fillRect(0, 0, P0.w, P0.h);
  }
  // ink: a frame, the lines of a chart, a compass rose (bottom left, clear of the seals and words)
  c.strokeStyle = 'rgba(60,36,14,0.7)'; c.lineWidth = 3; c.strokeRect(24, 24, P0.w - 48, P0.h - 48); c.lineWidth = 1.2; c.strokeRect(34, 34, P0.w - 68, P0.h - 68);
  c.strokeStyle = 'rgba(60,36,14,0.12)'; c.lineWidth = 1.5; for (let x = 34 + 119; x < P0.w - 34; x += 119) { c.beginPath(); c.moveTo(x, 34); c.lineTo(x, P0.h - 34); c.stroke(); }
  for (let y = 34 + 133; y < P0.h - 34; y += 133) { c.beginPath(); c.moveTo(34, y); c.lineTo(P0.w - 34, y); c.stroke(); }
  c.save(); c.translate(175 - P0.x, 1330 - P0.y); c.strokeStyle = 'rgba(60,36,14,0.75)'; c.fillStyle = 'rgba(60,36,14,0.75)';
  c.beginPath(); c.arc(0, 0, 58, 0, TAU); c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(0, 0, 50, 0, TAU); c.lineWidth = 1; c.stroke();
  for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 - Math.PI / 2, l = k % 2 ? 40 : 70; c.beginPath(); c.moveTo(Math.cos(a) * l, Math.sin(a) * l); c.lineTo(Math.cos(a + 0.35) * 12, Math.sin(a + 0.35) * 12); c.lineTo(0, 0); c.lineTo(Math.cos(a - 0.35) * 12, Math.sin(a - 0.35) * 12); c.closePath(); if (k % 2 === 0) c.fill(); else c.stroke(); }
  c.font = font(26, 700, false); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('N', 0, -86); c.restore();
  return cv;
}
function waxBlob(c, x, y, r, seed) {
  const R = rng(seed); c.beginPath();
  for (let k = 0; k <= 40; k++) { const a = k / 40 * TAU, j = 1 + 0.045 * Math.sin(a * 5 + seed) + 0.03 * Math.sin(a * 9 + seed * 2) + (R() - 0.5) * 0.02; c.lineTo(x + Math.cos(a) * r * j, y + Math.sin(a) * r * j); }
  c.closePath();
}
function drawSeal(ctx, o, sd, i, x, y, r, t, lunge) {
  const col = sd.col, seed = ((o.seed >>> 0) % 997) + i * 31;
  // the ribbon tails under it
  ctx.save(); ctx.lineJoin = 'round';
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * r * 0.18, y + r * 0.5); ctx.lineTo(x + s * r * 0.62, y + r * 1.45); ctx.lineTo(x + s * r * 0.46, y + r * 1.32); ctx.lineTo(x + s * r * 0.36, y + r * 1.5); ctx.lineTo(x + s * r * 0.02, y + r * 0.6); ctx.closePath();
    ctx.fillStyle = shade(col.d, -0.1); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(30,15,5,0.8)'; ctx.stroke(); }
  ctx.restore();
  // the wax: a lumpy disc with drips, lit from the upper left, a pressed rim
  waxBlob(ctx, x, y, r, seed); const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.05);
  g.addColorStop(0, shade(col.l, 0.15)); g.addColorStop(0.45, col.c); g.addColorStop(1, shade(col.d, -0.35)); ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = shade(col.d, -0.55); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, TAU); ctx.lineWidth = r * 0.07; ctx.strokeStyle = shade(col.d, -0.3); ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r * 0.8, Math.PI * 1.05, Math.PI * 1.6); ctx.lineWidth = r * 0.035; ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.stroke();
  for (let k = 0; k < 16; k++) { const a = k / 16 * TAU; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, r * 0.025, 0, TAU); ctx.fillStyle = shade(col.d, -0.25); ctx.fill(); }
  // the champion pressed into it
  const pr = r * 0.68;
  ctx.beginPath(); ctx.arc(x, y, pr, 0, TAU); const ig = ctx.createRadialGradient(x - pr * 0.3, y - pr * 0.3, 4, x, y, pr); ig.addColorStop(0, shade(col.l, 0.3)); ig.addColorStop(1, shade(col.c, -0.15)); ctx.fillStyle = ig; ctx.fill();
  portrait(ctx, sd, x, y, pr * (1 + lunge * 0.05), poseOf(t, lunge, i), () => { ctx.beginPath(); ctx.arc(x, y, pr - 2, 0, TAU); });
  ctx.beginPath(); ctx.arc(x, y, pr, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = shade(col.d, -0.5); ctx.stroke();
  ctx.save(); ctx.beginPath(); ctx.ellipse(x - r * 0.35, y - r * 0.55, r * 0.35, r * 0.12, -0.5, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fill(); ctx.restore();
  if (lunge > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45 * lunge; ctx.beginPath(); ctx.arc(x, y, r + 14 + 50 * (1 - lunge), 0, TAU); ctx.lineWidth = 8; ctx.strokeStyle = col.l; ctx.stroke(); ctx.restore(); }
}
function stampCanvas(o, word) {
  const { RS } = o, w = 360, h = 150, cv = createCanvas(Math.ceil(w * RS), Math.ceil(h * RS)), c = cv.getContext('2d'); c.scale(RS, RS);
  c.strokeStyle = 'rgba(176,24,20,0.92)'; c.fillStyle = 'rgba(176,24,20,0.92)';
  c.lineWidth = 9; roundRect(c, 10, 10, w - 20, h - 20, 18); c.stroke(); c.lineWidth = 3; roundRect(c, 24, 24, w - 48, h - 48, 10); c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle'; fitFont(c, word, 104, w - 80, 40); c.fillText(word, w / 2, h / 2 + 6);
  // worn ink: specks where the stamp did not take
  const R = rng((o.seed >>> 0) + 87); c.globalCompositeOperation = 'destination-out';
  for (let k = 0; k < 160; k++) { c.beginPath(); c.arc(R() * w, R() * h, 0.8 + R() * 3.2, 0, TAU); c.fillStyle = `rgba(0,0,0,${0.4 + R() * 0.6})`; c.fill(); }
  return { cv, w, h };
}
function drawMap(ctx, t, o) {
  const { W, H, RS, dur } = o, C = cacheOf(o), sides = o.sides, N = Math.min(4, Math.max(2, sides.length));
  const OUT = 0.4, out = k01((t - (dur - OUT)) / OUT), T = mapTimes(N, dur), Ly = mapLay(N), TA = taunts(dur, N, T.vs + 0.1);
  const R = rng((o.seed ^ Math.floor(t * 30) * 2654435761) >>> 0);
  ctx.save(); ctx.setTransform(RS, 0, 0, RS, 0, 0);
  // 1) the war table by candlelight
  backdrop(ctx, o, (c, W, H) => {
    c.globalCompositeOperation = 'multiply'; c.fillStyle = '#6E4A2A'; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
    c.fillStyle = 'rgba(18,10,4,0.55)'; c.fillRect(0, 0, W, H);
    const g = c.createRadialGradient(W * 0.2, H * 0.12, 30, W * 0.3, H * 0.3, H * 0.9); g.addColorStop(0, 'rgba(255,170,80,0.3)'); g.addColorStop(0.5, 'rgba(255,120,40,0.06)'); g.addColorStop(1, 'rgba(0,0,0,0.5)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  });
  const land = T.land[N - 1], stampT = T.vs, shake = Math.max(...T.land.map(l => t > l ? Math.max(0, 1 - (t - l) / 0.22) * 0.6 : 0), t > stampT ? Math.max(0, 1 - (t - stampT) / 0.3) : 0);
  if (shake) ctx.translate((R() - 0.5) * 14 * shake, (R() - 0.5) * 14 * shake);
  const zoom = 1 + 0.03 * easeInOut(t / dur); ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H / 2);
  // 2) the map unrolls from the middle, a rod at each edge
  if (!C.parch) C.parch = parchment(o, N);
  const half = P0.h / 2 * easeOutCubic(t / 0.34), mid = P0.y + P0.h / 2, yA = mid - half, yB = mid + half;
  if (half > 1) {
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(P0.x + 22, yA + 26, P0.w, yB - yA); ctx.restore();
    ctx.drawImage(C.parch, 0, Math.max(0, (yA - P0.y) * RS), C.parch.width, Math.max(1, (yB - yA) * RS), P0.x, yA, P0.w, yB - yA);
    // the paper curls a little towards the rods
    for (const [y0, d] of [[yA, 1], [yB, -1]]) { const g = ctx.createLinearGradient(0, y0, 0, y0 + d * 40); g.addColorStop(0, 'rgba(60,35,10,0.45)'); g.addColorStop(1, 'rgba(60,35,10,0)'); ctx.fillStyle = g; ctx.fillRect(P0.x, d > 0 ? y0 : y0 - 40, P0.w, 40); }
  }
  for (const y of [yA, yB]) {
    const g = ctx.createLinearGradient(0, y - 20, 0, y + 20); g.addColorStop(0, '#A8743F'); g.addColorStop(0.35, '#7A4E24'); g.addColorStop(1, '#2C180A');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(P0.x - 18, y - 20, P0.w + 36, 40, 20) : ctx.rect(P0.x - 18, y - 20, P0.w + 36, 40); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#140A03'; ctx.stroke();
    for (const x of [P0.x - 30, P0.x + P0.w + 30]) { const cg = ctx.createRadialGradient(x - 6, y - 7, 2, x, y, 22); cg.addColorStop(0, '#FFF3C4'); cg.addColorStop(0.5, '#D9A441'); cg.addColorStop(1, '#5E3E0E'); ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(x, y, 22, 0, TAU); ctx.fill(); ctx.stroke(); }
  }
  // 3) two kingdoms: ink arrows march from each seal at the other, bowing round the stamp, drawn as if by a quill
  const st = Ly.stamp;
  for (let i = 0; i < (N === 2 ? 2 : 0); i++) {
    const S0 = Ly.seals[i], S1 = Ly.seals[1 - i], a = k01((t - T.land[1] - 0.1) / 0.42); if (a <= 0) continue;
    const dx = S1.x - S0.x, dy = S1.y - S0.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    const x0 = S0.x + ux * (S0.r + 24), y0 = S0.y + uy * (S0.r + 24), x1 = S1.x - ux * (S1.r + 40), y1 = S1.y - uy * (S1.r + 40);
    const qx = (x0 + x1) / 2 - uy * 200, qy = (y0 + y1) / 2 + ux * 200;
    const pts = []; for (let s = 0; s <= 30 * a; s++) { const u = s / 30; pts.push([(1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * qx + u * u * x1, (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * qy + u * u * y1]); }
    if (pts.length < 2) continue;
    ctx.save(); ctx.strokeStyle = 'rgba(140,24,16,0.85)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.setLineDash([18, 12]);
    ctx.beginPath(); pts.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.stroke(); ctx.setLineDash([]);
    if (a >= 1) { const [xa, ya] = pts[pts.length - 2], [xb, yb] = pts[pts.length - 1], an = Math.atan2(yb - ya, xb - xa); ctx.translate(xb, yb); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-14, -14); ctx.lineTo(-8, 0); ctx.lineTo(-14, 14); ctx.closePath(); ctx.fillStyle = 'rgba(140,24,16,0.9)'; ctx.fill(); }
    ctx.restore();
  }
  // 4) the seals stamp down one after another, each kingdom's words written beside it
  ctx.textBaseline = 'middle';
  for (let i = 0; i < N; i++) {
    const sd = sides[i], S0 = Ly.seals[i], Tx = Ly.text[i], l = T.land[i], p = k01((t - (l - 0.16)) / 0.16); if (p <= 0) continue;
    const since = t - l, h = (1 - p) * (1 - p), sq = since > 0 ? 1 + 0.09 * Math.exp(-since * 14) * Math.cos(since * 30) : 1;
    const lunge = lungeOf(TA, i, t), sc = (1 + 1.3 * h) * sq;
    // its shadow, farther while it is still in the air
    ctx.save(); ctx.globalAlpha = 0.4 * p; ctx.fillStyle = '#1A0E04'; ctx.beginPath(); ctx.arc(S0.x + 10 + 46 * h, S0.y + 14 + 56 * h, S0.r * sc, 0, TAU); ctx.fill(); ctx.restore();
    ctx.save(); ctx.globalAlpha = Math.min(1, p * 1.6); ctx.translate(S0.x, S0.y); ctx.scale(sc, sc); ctx.translate(-S0.x, -S0.y);
    drawSeal(ctx, o, sd, i, S0.x, S0.y, S0.r, t, lunge); ctx.restore();
    // the puff of dust where it lands
    if (since > 0 && since < 0.4) { const a = since / 0.4; ctx.save(); ctx.globalAlpha = 0.4 * (1 - a); ctx.beginPath(); ctx.arc(S0.x, S0.y, S0.r * (1.05 + 0.9 * a), 0, TAU); ctx.lineWidth = 10 * (1 - a) + 2; ctx.strokeStyle = '#6E4A22'; ctx.stroke(); ctx.restore(); }
    // the words, written left to right
    const wr = k01((t - l - 0.05) / 0.3); if (wr <= 0) continue;
    ctx.save(); ctx.beginPath(); ctx.rect(Tx.x - Tx.w / 2 - 30, Tx.y - 80, (Tx.w + 60) * wr, 230); ctx.clip(); ctx.textAlign = 'center';
    const z = Ly.z, rows = 1 + (sd.sub ? 1 : 0) + (sd.count ? 1 : 0), lh = Math.round(70 * z) * 0.72 + (rows - 1) * 50 * z + 10;
    // a label of fresh paper under the words, so the map's drawings never fight them
    ctx.save(); roundRect(ctx, Tx.x - Tx.w / 2 - 18, Tx.y - 46 * z, Tx.w + 36, lh + 56 * z, 14); ctx.fillStyle = 'rgba(243,229,193,0.9)'; ctx.fill();
    ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(70,42,16,0.7)'; ctx.stroke(); ctx.restore();
    const fz = fitFont(ctx, sd.name || '', Math.round(70 * z), Tx.w, 22); textOut(ctx, sd.name || '', Tx.x, Tx.y, '#2A170A', 'rgba(244,230,196,0.85)', 8);
    let y = Tx.y + fz * 0.72;
    if (sd.sub) { fitFont(ctx, sd.sub, Math.round(34 * z), Tx.w, 16, 700, false); textOut(ctx, sd.sub, Tx.x, y, '#5A3A18', 'rgba(244,230,196,0.8)', 6); y += 50 * z; }
    if (sd.count) { fitFont(ctx, sd.count, Math.round(44 * z), Tx.w, 18); textOut(ctx, sd.count, Tx.x, y + 6, '#9A1C12', 'rgba(244,230,196,0.85)', 6); }
    ctx.restore();
  }
  // 5) the red stamp slams down: VS (two kingdoms) or WAR (more)
  if (t > stampT - 0.1) {
    if (!C.stamp) C.stamp = stampCanvas(o, N === 2 ? 'VS' : 'WAR');
    const p = k01((t - (stampT - 0.1)) / 0.1), s = st.s * (1 + 1.4 * (1 - p) * (1 - p)), sp = C.stamp;
    ctx.save(); ctx.translate(st.x, st.y); ctx.rotate(-0.13); ctx.scale(s, s); ctx.globalAlpha = p; ctx.drawImage(sp.cv, -sp.w / 2, -sp.h / 2, sp.w, sp.h); ctx.restore();
  }
  // 6) the question, inked on the bottom of the map
  question(ctx, o, t, T.q, (c, q) => textOut(c, q, 0, 0, '#2A170A', 'rgba(244,230,196,0.9)', 10));
  // candlelight flickering over it all, dust in the air
  { const fl = 0.07 + 0.025 * Math.sin(t * 11) + 0.015 * Math.sin(t * 23 + 1); ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(W * 0.15, H * 0.1, 40, W * 0.15, H * 0.1, H * 0.85);
    g.addColorStop(0, `rgba(255,170,80,${fl})`); g.addColorStop(1, 'rgba(255,170,80,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  motes(ctx, t, o, { n: 34, salt: 71, rise: 10, size: 2, a: 0.45, cols: ['#FFE3B0'], drift: 6, twinkle: true });
  bokeh(ctx, t, o, '#FFD9A0', 5, 73);
  ctx.restore();
  // 7) out: the ink spreads from the stamp and the map comes alive as the island itself
  if (out > 0 && o.battle0) {
    const rr = 40 + easeInCubic(out) * 2000, cx = st.x, cy = st.y, Rb = rng((o.seed >>> 0) + 5);
    const blob = c2 => { c2.beginPath(); for (let k = 0; k <= 48; k++) { const a = k / 48 * TAU, j = 1 + 0.12 * Math.sin(a * 6 + Rb() * 0.5) + 0.07 * Math.sin(a * 11 + 2); c2.lineTo((cx + Math.cos(a) * rr * j) * RS, (cy + Math.sin(a) * rr * j) * RS); } c2.closePath(); };
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); blob(ctx); ctx.save(); ctx.clip(); ctx.drawImage(o.battle0, 0, 0); ctx.restore();
    blob(ctx); ctx.lineWidth = 22 * RS * (1 - out * 0.6); ctx.strokeStyle = 'rgba(40,20,8,0.55)'; ctx.stroke(); ctx.restore();
    if (out > 0.85) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = (out - 0.85) / 0.15; ctx.drawImage(o.battle0, 0, 0); ctx.restore(); }
  }
}

// ---------------------------------------------------------------- the sounds of each, on the battle's synth
function sounds(style, synth, dur, at = 0, n = 2) {
  const P = (type, t, extra) => { if (t >= 0 && t < dur) synth.play(Object.assign({ type }, extra || {}), at + t); };
  if (style === 'banners') {
    P('wind', 0); P('drum', 0.04); P('whoosh', 0.1); P('drum', 0.4); P('whoosh', 0.52);
    P('clang', 0.66); P('shing', 0.67); P('boom', 0.68, { gain: 0.6 }); P('drum', 1.1); P('stomp', 1.5); P('drum', 1.9);
    P('whoosh', dur - 0.42);
  } else if (style === 'tarot') {
    const hit = Math.min(0.8, dur * 0.34);
    P('portal', 0); P('whoosh', 0.03); P('swish', 0.36); P('swish', 0.52); P('powerup', 0.6); P('bell', hit); P('zap', hit + 0.02);
    P('whoosh', dur - 0.42); P('portal', dur - 0.45);
  } else if (style === 'map') {
    const T = mapTimes(Math.min(4, Math.max(2, n)), dur);
    P('whoosh', 0.02);
    T.land.forEach((l, i) => P(i % 2 ? 'stomp' : 'thud', l, { gain: 0.8 }));
    P('bell', T.vs); P('drum', T.vs + 0.02);
    P('whoosh', dur - 0.4);
  }
}

const STYLES = { banners: drawBanners, tarot: drawTarot, map: drawMap };
function draw(style, ctx, t, o) { return STYLES[style](ctx, t, o); }
const has = style => !!STYLES[style];
module.exports = { draw, sounds, has, STYLES: Object.keys(STYLES), mapTimes };
