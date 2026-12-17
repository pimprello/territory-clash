// iemoji.js: emojis drawn in the glossy iPhone style (Rellz, 2026-12-17: "That's are android make the emojis hearts like instagram
// live and iPhone so basically many hearts burts and sometimes one or multiple and use realistic iPhone emojis"). The same file in
// all three games. Apple's own emoji pictures are licensed only for Apple's devices, so these are drawn here, in that style: a
// warm sphere lit from above with a soft shine across the top, deep shading round the lower edge, glossy tears and hearts with a
// bright highlight. Each is painted once at 256 px (2x and then halved, for clean edges) and reused. Looks only, no dice.
'use strict';
const { createCanvas } = require('canvas');
const TAU = Math.PI * 2, S = 256, cache = new Map();

// the heart's outline, centred, about 2r wide
function heartPath(g, x, y, r) {
  g.beginPath();
  g.moveTo(x, y + r * 0.92);
  g.bezierCurveTo(x - r * 0.25, y + r * 0.7, x - r * 1.02, y + r * 0.25, x - r * 1.02, y - r * 0.28);
  g.bezierCurveTo(x - r * 1.02, y - r * 0.82, x - r * 0.42, y - r * 1.02, x, y - r * 0.56);
  g.bezierCurveTo(x + r * 0.42, y - r * 1.02, x + r * 1.02, y - r * 0.82, x + r * 1.02, y - r * 0.28);
  g.bezierCurveTo(x + r * 1.02, y + r * 0.25, x + r * 0.25, y + r * 0.7, x, y + r * 0.92);
  g.closePath();
}
const HEART = { red: ['#FF6B7A', '#F2253A', '#B5081F'], pink: ['#FFA3C7', '#FF4F95', '#C81E63'], purple: ['#D9A6FF', '#A64DFF', '#6A1FB5'], orange: ['#FFC07A', '#FF8A1F', '#C85A00'],
  yellow: ['#FFF08A', '#FFD21F', '#D19A00'], blue: ['#9FD4FF', '#3A9BFF', '#1458B5'], green: ['#A8F0A0', '#3FCB4A', '#1E8A28'] };
// a glossy heart
function heart(g, x, y, r, col = 'red') {
  const c = HEART[col] || HEART.red;
  heartPath(g, x, y, r);
  const rg = g.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r * 1.25);
  rg.addColorStop(0, c[0]); rg.addColorStop(0.5, c[1]); rg.addColorStop(1, c[2]);
  g.fillStyle = rg; g.fill();
  // the shine on its upper left lobe, and a softer one on the right
  g.save(); heartPath(g, x, y, r); g.clip();
  const hl = g.createRadialGradient(x - r * 0.5, y - r * 0.5, 0, x - r * 0.5, y - r * 0.5, r * 0.45);
  hl.addColorStop(0, 'rgba(255,255,255,0.85)'); hl.addColorStop(0.5, 'rgba(255,255,255,0.3)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = hl; g.beginPath(); g.ellipse(x - r * 0.5, y - r * 0.5, r * 0.4, r * 0.28, -0.6, 0, TAU); g.fill();
  const h2 = g.createRadialGradient(x + r * 0.55, y - r * 0.55, 0, x + r * 0.55, y - r * 0.55, r * 0.25);
  h2.addColorStop(0, 'rgba(255,255,255,0.45)'); h2.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = h2; g.fillRect(x, y - r, r, r);
  // a darker rim along its lower edge
  g.lineWidth = r * 0.12; g.strokeStyle = 'rgba(80,0,10,0.18)'; heartPath(g, x, y + r * 0.04, r * 1.02); g.stroke();
  g.restore();
}

// the yellow face: a lit sphere
function face(g, top) {
  const cx = 128, cy = 128, R = 116;
  const rg = g.createRadialGradient(cx, cy - 46, 10, cx, cy, R * 1.05);
  rg.addColorStop(0, '#FFE873'); rg.addColorStop(0.55, '#FFCD2E'); rg.addColorStop(0.85, '#F7A81B'); rg.addColorStop(1, '#E98A12');
  g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fillStyle = rg; g.fill();
  g.save(); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.clip();
  if (top) { const tg = g.createLinearGradient(0, cy - R, 0, cy + 10); tg.addColorStop(0, top); tg.addColorStop(1, 'rgba(120,180,255,0)'); g.fillStyle = tg; g.fillRect(0, 0, S, cy + 10); }
  // the shine across the top
  const hl = g.createRadialGradient(cx, cy - 78, 4, cx, cy - 70, 72);
  hl.addColorStop(0, 'rgba(255,255,255,0.75)'); hl.addColorStop(0.6, 'rgba(255,255,255,0.18)'); hl.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = hl; g.beginPath(); g.ellipse(cx, cy - 72, 74, 36, 0, 0, TAU); g.fill();
  // shade round the lower edge
  const sh = g.createRadialGradient(cx, cy - 20, R * 0.75, cx, cy - 20, R * 1.25); sh.addColorStop(0, 'rgba(200,90,0,0)'); sh.addColorStop(1, 'rgba(170,70,0,0.35)');
  g.fillStyle = sh; g.fillRect(0, 0, S, S);
  g.restore();
}
function tear(g, x, y, s, flip) {
  g.save(); g.translate(x, y); g.scale(flip ? -1 : 1, 1); g.rotate(0.5);
  g.beginPath(); g.moveTo(0, -s * 1.3); g.bezierCurveTo(s * 0.9, -s * 0.2, s * 0.95, s, 0, s); g.bezierCurveTo(-s * 0.95, s, -s * 0.9, -s * 0.2, 0, -s * 1.3); g.closePath();
  const tg = g.createLinearGradient(0, -s, 0, s); tg.addColorStop(0, '#BFE6FF'); tg.addColorStop(0.5, '#5DB8FF'); tg.addColorStop(1, '#1E7FE0');
  g.fillStyle = tg; g.fill();
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(-s * 0.28, -s * 0.1, s * 0.18, s * 0.32, 0.2, 0, TAU); g.fill();
  g.restore();
}
function mouthOpen(g, x, y, w, h, teeth = true, tongue = true) {
  g.save(); g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y - h * 0.18, x + w, y); g.bezierCurveTo(x + w * 0.9, y + h * 1.1, x - w * 0.9, y + h * 1.1, x - w, y); g.closePath();
  g.fillStyle = '#4A1A06'; g.fill(); g.clip();
  if (teeth) { g.fillStyle = '#FFFFFF'; g.fillRect(x - w, y - h * 0.3, w * 2, h * 0.42); }
  if (tongue) { const tg = g.createRadialGradient(x, y + h * 0.95, 2, x, y + h * 0.95, w * 0.8); tg.addColorStop(0, '#FF7A8A'); tg.addColorStop(1, '#D63451'); g.fillStyle = tg; g.beginPath(); g.ellipse(x, y + h * 0.95, w * 0.65, h * 0.45, 0, 0, TAU); g.fill(); }
  g.restore();
}
const BROWN = '#5B3210';

const DRAW = {
  // 😂 tears of joy
  laugh(g) {
    face(g);
    g.lineCap = 'round'; g.lineWidth = 13; g.strokeStyle = BROWN;
    for (const sx of [-1, 1]) { g.beginPath(); g.arc(128 + sx * 42, 104, 22, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
    mouthOpen(g, 128, 150, 66, 62);
    tear(g, 52, 128, 22, false); tear(g, 204, 128, 22, true);
  },
  // 🤣 rolling: the same, tipped over
  rofl(g) { g.translate(128, 128); g.rotate(-0.42); g.translate(-128, -128); DRAW.laugh(g); },
  // 😱 screaming
  shock(g) {
    face(g, 'rgba(120,190,255,0.95)');
    for (const sx of [-1, 1]) {
      g.beginPath(); g.ellipse(128 + sx * 40, 100, 24, 30, 0, 0, TAU); g.fillStyle = '#FFFFFF'; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(90,60,30,0.35)'; g.stroke();
      g.beginPath(); g.arc(128 + sx * 40, 104, 8, 0, TAU); g.fillStyle = '#2A1606'; g.fill();
    }
    g.beginPath(); g.ellipse(128, 178, 24, 36, 0, 0, TAU); g.fillStyle = '#4A1A06'; g.fill();
    // the hands on its cheeks
    for (const sx of [-1, 1]) {
      g.save(); g.translate(128 + sx * 92, 176); g.rotate(sx * 0.2);
      const hg = g.createLinearGradient(-30, -40, 30, 40); hg.addColorStop(0, '#FFD54A'); hg.addColorStop(1, '#F0A21A');
      g.beginPath(); g.ellipse(0, 0, 30, 46, 0, 0, TAU); g.fillStyle = hg; g.fill();
      g.lineWidth = 3; g.strokeStyle = 'rgba(180,100,10,0.6)'; for (let i = -1; i <= 1; i++) { g.beginPath(); g.moveTo(i * 10, -30); g.lineTo(i * 10, -8); g.stroke(); }
      g.restore();
    }
  },
  // 🤯 mind blown: the top of its head gone, a puff of smoke
  mindblown(g) {
    g.save(); g.beginPath(); g.rect(0, 96, S, S); g.clip(); face(g); g.restore();
    g.beginPath(); g.ellipse(128, 98, 110, 18, 0, 0, TAU); g.fillStyle = '#E58A10'; g.fill();
    for (const [x, y, r] of [[96, 70, 32], [140, 56, 40], [182, 78, 28], [118, 40, 26], [70, 90, 22]]) { const sg = g.createRadialGradient(x - r * 0.3, y - r * 0.4, 2, x, y, r); sg.addColorStop(0, '#FFFFFF'); sg.addColorStop(1, '#BFC4CF'); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = sg; g.fill(); }
    for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(128 + sx * 38, 146, 18, 22, 0, 0, TAU); g.fillStyle = '#FFFFFF'; g.fill(); g.beginPath(); g.arc(128 + sx * 38, 148, 8, 0, TAU); g.fillStyle = '#2A1606'; g.fill(); }
    g.beginPath(); g.ellipse(128, 200, 18, 14, 0, 0, TAU); g.fillStyle = '#4A1A06'; g.fill();
  },
  // 😍 heart eyes
  hearteyes(g) {
    face(g);
    heart(g, 86, 104, 30, 'red'); heart(g, 170, 104, 30, 'red');
    g.save(); g.beginPath(); g.moveTo(66, 150); g.quadraticCurveTo(128, 176, 190, 150); g.bezierCurveTo(184, 214, 72, 214, 66, 150); g.closePath(); g.fillStyle = '#4A1A06'; g.fill(); g.clip(); g.fillStyle = '#FFF'; g.fillRect(60, 140, 140, 22); g.restore();
  },
  // 💀 skull
  skull(g) {
    g.beginPath(); g.moveTo(52, 128); g.bezierCurveTo(44, 40, 212, 40, 204, 128); g.bezierCurveTo(202, 160, 186, 170, 178, 176); g.lineTo(176, 214); g.quadraticCurveTo(128, 232, 80, 214); g.lineTo(78, 176); g.bezierCurveTo(70, 170, 54, 160, 52, 128); g.closePath();
    const sg = g.createRadialGradient(108, 70, 6, 128, 128, 130); sg.addColorStop(0, '#FFFFFF'); sg.addColorStop(0.6, '#E2E2EA'); sg.addColorStop(1, '#A5A5B3');
    g.fillStyle = sg; g.fill();
    for (const sx of [-1, 1]) { const eg = g.createRadialGradient(128 + sx * 38, 132, 4, 128 + sx * 38, 128, 30); eg.addColorStop(0, '#0E0E14'); eg.addColorStop(1, '#3A3A48'); g.beginPath(); g.ellipse(128 + sx * 38, 128, 28, 26, sx * 0.15, 0, TAU); g.fillStyle = eg; g.fill(); }
    g.beginPath(); g.moveTo(128, 154); g.lineTo(118, 176); g.quadraticCurveTo(128, 182, 138, 176); g.closePath(); g.fillStyle = '#2C2C38'; g.fill();
    g.lineWidth = 3.5; g.strokeStyle = 'rgba(60,60,75,0.55)'; for (const x of [106, 128, 150]) { g.beginPath(); g.moveTo(x, 196); g.lineTo(x, 220); g.stroke(); }
    g.save(); g.beginPath(); g.moveTo(52, 128); g.bezierCurveTo(44, 40, 212, 40, 204, 128); g.lineTo(52, 128); g.clip();
    const hl = g.createRadialGradient(100, 70, 2, 100, 70, 46); hl.addColorStop(0, 'rgba(255,255,255,0.9)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.beginPath(); g.ellipse(100, 70, 46, 26, -0.4, 0, TAU); g.fill(); g.restore();
  },
  // 🔥 fire
  fire(g) {
    const flame = () => { g.beginPath(); g.moveTo(138, 24); g.bezierCurveTo(170, 70, 214, 110, 210, 162); g.bezierCurveTo(206, 214, 168, 238, 128, 238); g.bezierCurveTo(88, 238, 48, 214, 46, 164);
      g.bezierCurveTo(44, 128, 62, 100, 78, 82); g.bezierCurveTo(80, 110, 92, 124, 104, 128); g.bezierCurveTo(100, 90, 112, 52, 138, 24); g.closePath(); };
    flame(); let fg = g.createLinearGradient(0, 24, 0, 238); fg.addColorStop(0, '#FF3D1F'); fg.addColorStop(0.5, '#FF6A10'); fg.addColorStop(1, '#FF9F1A'); g.fillStyle = fg; g.fill();
    g.save(); g.translate(128, 238); g.scale(0.58, 0.6); g.translate(-128, -238); flame(); g.restore();
    fg = g.createLinearGradient(0, 110, 0, 238); fg.addColorStop(0, '#FFB52E'); fg.addColorStop(1, '#FFF27A'); g.fillStyle = fg; g.fill();
    g.save(); flame(); g.clip(); const hl = g.createRadialGradient(96, 150, 2, 96, 150, 44); hl.addColorStop(0, 'rgba(255,255,220,0.55)'); hl.addColorStop(1, 'rgba(255,255,220,0)'); g.fillStyle = hl; g.fillRect(40, 100, 120, 120); g.restore();
  },
  // 💯
  hundred(g) {
    g.save(); g.translate(128, 120); g.rotate(-0.12); g.font = 'italic 900 112px "Barlow Condensed", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const tg = g.createLinearGradient(0, -50, 0, 50); tg.addColorStop(0, '#FF5A5A'); tg.addColorStop(1, '#C8101E'); g.fillStyle = tg; g.fillText('100', 0, 0);
    g.lineWidth = 12; g.lineCap = 'round'; g.strokeStyle = '#E0141F'; g.beginPath(); g.moveTo(-86, 62); g.lineTo(86, 54); g.moveTo(-76, 82); g.lineTo(80, 74); g.stroke();
    g.restore();
  },
  // 👀
  eyes(g) {
    for (const sx of [-1, 1]) {
      const x = 128 + sx * 52, eg = g.createRadialGradient(x - 14, 98, 4, x, 128, 64); eg.addColorStop(0, '#FFFFFF'); eg.addColorStop(1, '#D4D6DE');
      g.beginPath(); g.ellipse(x, 128, 46, 70, 0, 0, TAU); g.fillStyle = eg; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(60,60,80,0.4)'; g.stroke();
      g.beginPath(); g.ellipse(x + 16, 136, 18, 26, 0, 0, TAU); g.fillStyle = '#1C1C24'; g.fill();
      g.beginPath(); g.arc(x + 10, 126, 6, 0, TAU); g.fillStyle = '#FFFFFF'; g.fill();
    }
  },
};
for (const c of Object.keys(HEART)) DRAW['heart_' + c] = g => heart(g, 128, 136, 104, c);

// the emoji's picture (256 px), made once; null if there is no such emoji
function get(kind) {
  if (cache.has(kind)) return cache.get(kind);
  const d = DRAW[kind]; if (!d) { cache.set(kind, null); return null; }
  const big = createCanvas(S * 2, S * 2), bg = big.getContext('2d'); bg.scale(2, 2); d(bg);
  const c = createCanvas(S, S), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(big, 0, 0, S, S);
  const sh = createCanvas(S, S), sg = sh.getContext('2d'); sg.drawImage(c, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = '#0B0602'; sg.fillRect(0, 0, S, S);
  // (2026-12-17) a soft shadow, not a hard sticker's edge: blurred once here by a few steps down and back up (made once, so free per frame)
  const sm = createCanvas(S / 8, S / 8), mg = sm.getContext('2d'); mg.imageSmoothingQuality = 'high'; mg.drawImage(sh, 0, 0, S / 8, S / 8);
  sg.globalCompositeOperation = 'copy'; sg.imageSmoothingQuality = 'high'; for (const o of [-3, 3, 0]) { sg.globalAlpha = o ? 0.5 : 1; sg.drawImage(sm, o, -o, S, S); } sg.globalAlpha = 1;
  const out = { img: c, shadow: sh }; cache.set(kind, out); return out;
}
// draw one at (x, y), about 2r across, with its shadow down and right from the sun
function draw(g, kind, x, y, r, rot = 0) {
  const e = get(kind); if (!e) return false;
  const s = r * 2.2;
  g.save(); g.translate(x, y); if (rot) g.rotate(rot);
  const a = g.globalAlpha; g.globalAlpha = a * 0.3; g.drawImage(e.shadow, -s / 2 + r * 0.08, -s / 2 + r * 0.14, s, s);
  g.globalAlpha = a; g.drawImage(e.img, -s / 2, -s / 2, s, s);
  g.restore(); return true;
}

// Instagram-Live-style hearts: a burst of n rising from (x, y) from time t, each popping in, swaying up and fading out
const COLS = ['red', 'red', 'red', 'pink', 'pink', 'purple', 'orange', 'yellow', 'blue', 'green'];
function burst(t, n, x, y, seed) {
  let h = (seed >>> 0) || 1; const R = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
  return Array.from({ length: n }, (_, i) => ({ t: t + (n > 1 ? i * (0.11 + R() * 0.12) : 0), x: x + (R() - 0.5) * 30, y, col: COLS[Math.floor(R() * COLS.length)], r: 19 + R() * 8, rise: 440 + R() * 160, life: 2.3 + R() * 0.7, sway: 10 + R() * 14, ph: R() * TAU, spin: (R() - 0.5) * 0.3, drift: (R() - 0.5) * 40 }));
}
// (Territory Clash, 2026-12-17, Rellz: "the emoji animations are horrible") smoother: each heart pops in a touch over size and
// settles, rises fast then slows (ease-out), sways gently with a sway that grows and then calms, shrinks a little as it fades out
function drawHearts(g, hearts, tv) {
  for (const h of hearts) {
    const k = (tv - h.t) / h.life; if (k < 0 || k > 1) continue;
    const pop = k < 0.07 ? Math.sin((k / 0.07) * Math.PI / 2) * 1.15 : k < 0.15 ? 1.15 - 0.15 * ((k - 0.07) / 0.08) : 1 - 0.18 * Math.max(0, (k - 0.6) / 0.4);
    const e = 1 - Math.pow(1 - k, 2.4), sw = Math.sin(Math.PI * Math.min(1, k * 1.2));
    const x = h.x + Math.sin(h.ph + k * 4.2) * h.sway * sw + h.drift * e, y = h.y - h.rise * e;
    g.save(); g.globalAlpha *= Math.min(1, k * 16, (1 - k) / 0.4);
    draw(g, 'heart_' + h.col, x, y, h.r * pop, h.spin * Math.sin(h.ph + k * 3));
    g.restore();
  }
}

module.exports = { get, draw, heart, burst, drawHearts, KINDS: Object.keys(DRAW) };
