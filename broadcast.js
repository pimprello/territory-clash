// broadcast.js: the long-form video's own look (Rellz, 2026-12-01: "dont make it 7 battles 1 vid long make it 1 long battle
// with visible and understandable progression it should be a different style video to shorts"). The same file in all three
// games. render.js (LONG_ONE=1) draws the battle on its usual 1080x1920 canvas, and every frame this turns it into a 1920x1080
// broadcast frame:
//
//   - the battlefield big in the middle (cut from the vertical frame), in a glass frame
//   - across the top: the channel, a LIVE pill, the progress timeline (one segment per phase, the finished ones filled, a glowing
//     playhead on the battle's clock) and the time
//   - each side's live card (two sides: one down each column; more: a ranked list on the left)
//   - the strength graph: the whole battle's story as one line (two sides: who's on top, filled in their colours; more: each
//     kingdom's share stacked), drawn as it happens
//   - the event log: what just happened, newest on top, with the battle's clock
//   - a chapter card at each new phase, recap and prediction cards along the way, and a results card at the end
//   - before the battle (the face-off), the vertical frame in a window between two side panels
//
// Looks only: it only reads what render.js hands it. Every card glides or fades in and out; nothing jumps.
// Speed (a long battle is 30 000 frames): everything that never moves (the background, the cards' glass, their shadows, the
// titles) is drawn once into a layer; each frame only draws what changes. No shadow blurs per frame (soft shadows are a few
// stacked shapes), text sizes are worked out once per text.
'use strict';
const { createCanvas } = require('canvas');

const LW = 1920, LH = 1080;
const FONT = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
const font = (size, weight = 800, italic = true) => `${italic ? 'italic ' : ''}${weight} ${size}px ${FONT}`;
const INK = '#05070D', WHITE = '#F4F6FB', GOLD = '#FFD23F';
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = x => { x = cl(x); return x * x * (3 - 2 * x); };
const easeOut = x => 1 - Math.pow(1 - cl(x), 3);
const back = x => { x = cl(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const mmss = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const rgba = (hex, a) => { const h = String(hex || '#888888').replace('#', ''), v = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h.slice(0, 6), 16); return `rgba(${(v >> 16) & 255},${(v >> 8) & 255},${v & 255},${a})`; };
const mix = (a, b, k) => { const p = h => { const x = parseInt(String(h).replace('#', '').slice(0, 6), 16); return [(x >> 16) & 255, (x >> 8) & 255, x & 255]; }; const A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',')})`; };

// each channel's colours (its profile picture and banner: brand.js), as in long.js
const THEMES = {
  'army-clash': { burst: ['#1B4E86', '#23609E', '#2E74B8'], deep: '#0D3B73', mid: '#2C84D6', glow: '#7CC4FF', name: 'ARMY CLASH' },
  'tower-clash': { burst: ['#3A2394', '#4630A8', '#5640BE'], deep: '#341C86', mid: '#6C48DE', glow: '#B7A2FF', name: 'TOWER CLASH' },
  'territory-clash': { burst: ['#0B6646', '#0F7752', '#168A61'], deep: '#08513A', mid: '#17946A', glow: '#7EE6BD', name: 'TERRITORY CLASH' },
};

function rr(g, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
// the biggest size (down from size) at which the text fits in max: worked out once per text, then remembered
const FITS = new Map();
function fit(g, text, max, size, weight = 800, italic = true, min = 12) {
  const key = `${text}\u0001${max}|${size}|${weight}|${italic}|${min}`;
  let z = FITS.get(key);
  if (z === undefined) {
    z = size; g.font = font(z, weight, italic);
    while (z > min && g.measureText(text).width > max) { z -= 1; g.font = font(z, weight, italic); }
    if (FITS.size > 6000) FITS.clear();
    FITS.set(key, z);
  } else g.font = font(z, weight, italic);
  return z;
}
function out(g, text, x, y, fill, lw = 6, stroke = INK) { g.lineJoin = 'round'; if (lw > 0) { g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(text, x, y); } g.fillStyle = fill; g.fillText(text, x, y); }
// a soft drop shadow from a few stacked shapes (a real shadow blur costs a lot per frame)
function soft(g, x, y, w, h, r, a = 0.34, spread = 18, dy = 9) {
  for (let i = 4; i >= 1; i--) { const e = spread * i / 4; rr(g, x - e / 2, y - e / 2 + dy, w + e, h + e, r + e / 2); g.fillStyle = `rgba(0,0,0,${a / 5})`; g.fill(); }
}
// a dark glass card with a light rim, a drop shadow (blur: a real one, for the layers drawn once; soft: the cheap one) and a
// faint shine along the top
function glass(g, x, y, w, h, r = 20, a = 0.82, rim = 'rgba(255,255,255,0.9)', shadow = 'soft') {
  if (shadow === 'blur') { g.save(); g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 28; g.shadowOffsetY = 9; rr(g, x, y, w, h, r); g.fillStyle = `rgba(8,11,24,${a})`; g.fill(); g.restore(); }
  else { if (shadow) soft(g, x, y, w, h, r); rr(g, x, y, w, h, r); g.fillStyle = `rgba(8,11,24,${a})`; g.fill(); }
  g.save(); rr(g, x, y, w, h, r); g.clip();
  const sh = g.createLinearGradient(0, y, 0, y + Math.min(h, 110)); sh.addColorStop(0, 'rgba(255,255,255,0.11)'); sh.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = sh; g.fillRect(x, y, w, Math.min(h, 110));
  g.restore();
  rr(g, x + 1.5, y + 1.5, w - 3, h - 3, r - 1); g.lineWidth = 3; g.strokeStyle = rim; g.stroke();
  rr(g, x + 5, y + 5, w - 10, h - 10, r - 4); g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,0.08)'; g.stroke();
}
// a glossy bar: the track, the fill (with a lighter end) and a shine along its top half
function bar(g, x, y, w, h, v, col, trail) {
  rr(g, x, y, w, h, h / 2); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fill();
  if (trail > v) { rr(g, x, y, Math.max(h, w * cl(trail)), h, h / 2); g.fillStyle = 'rgba(255,255,255,0.72)'; g.fill(); }
  if (v > 0) {
    const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, col); gr.addColorStop(1, mix(col, '#FFFFFF', 0.35));
    rr(g, x, y, Math.max(h, w * cl(v)), h, h / 2); g.fillStyle = gr; g.fill();
    rr(g, x + 3, y + 2, Math.max(h, w * cl(v)) - 6, h * 0.42, h * 0.21); g.fillStyle = 'rgba(255,255,255,0.22)'; g.fill();
  }
  rr(g, x, y, w, h, h / 2); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,0.45)'; g.stroke();
}

function create(o) {
  const game = o.game || 'army-clash', TH = THEMES[game] || THEMES['army-clash'];
  const src = Object.assign({ W: 1080, H: 1920, RS: 1 }, o.src || {});
  const A = o.arena;                       // the battlefield's box in the vertical frame [x, y, w, h]
  const sides = o.sides || [];             // [{ name, short, sub, col }]
  const phases = o.phases || [];           // [{ name, sub, t0, t1 }] in battle seconds
  const T = Math.max(1, o.T || 60);        // the battle's length in battle seconds (known from the headless run)
  const many = sides.length > 2;
  const cv = createCanvas(LW, LH), g = cv.getContext('2d');
  // the arena's place: as big as fits in the middle column (never blown up: a battlefield that fits is copied pixel for pixel)
  const MID = { x: 480, y: 104, w: 960, h: 960 };
  const sc = Math.min(1, MID.w / A[2], MID.h / A[3]), aw = Math.round(A[2] * sc), ah = Math.round(A[3] * sc), ax = Math.round(MID.x + (MID.w - aw) / 2), ay = Math.round(MID.y + (MID.h - ah) / 2);
  const ARN = { x: ax, y: ay, w: aw, h: ah };
  const one = sc === 1 && src.RS === 1;
  // where everything goes
  const TL = { x: 24, y: 16, w: LW - 48, h: 70 };
  const LAY = many
    ? { list: [24, 104, 432, 960], graph: [1464, 104, 432, 440], events: [1464, 560, 432, 504] }
    : { cards: [[24, 104, 432, 470], [1464, 104, 432, 470]], graph: [24, 590, 432, 474], events: [1464, 590, 432, 474] };

  // ----- the background, made once: the channel's ray burst, darkened, with a soft spotlight behind the battlefield -----
  const bgc = createCanvas(LW, LH);
  {
    const b = bgc.getContext('2d');
    const gr = b.createLinearGradient(0, 0, 0, LH); gr.addColorStop(0, TH.deep); gr.addColorStop(1, '#04060E'); b.fillStyle = gr; b.fillRect(0, 0, LW, LH);
    b.save(); b.translate(LW / 2, LH * 0.56);
    for (let i = 0; i < 28; i++) { b.rotate(Math.PI * 2 / 28); b.beginPath(); b.moveTo(0, 0); b.lineTo(1500, -95); b.lineTo(1500, 95); b.closePath(); b.fillStyle = rgba(TH.burst[i % 3], i % 2 ? 0.16 : 0.09); b.fill(); }
    b.restore();
    const sp = b.createRadialGradient(LW / 2, LH * 0.56, 60, LW / 2, LH * 0.56, 900); sp.addColorStop(0, rgba(TH.glow, 0.28)); sp.addColorStop(0.5, rgba(TH.mid, 0.08)); sp.addColorStop(1, 'rgba(0,0,0,0)');
    b.fillStyle = sp; b.fillRect(0, 0, LW, LH);
    const vg = b.createRadialGradient(LW / 2, LH / 2, LH * 0.45, LW / 2, LH / 2, LW * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)');
    b.fillStyle = vg; b.fillRect(0, 0, LW, LH);
    // a few sparkles, like the channel art
    for (let i = 0; i < 40; i++) { const x = (i * 467) % LW, y = (i * 283 + 91) % LH, s = 1 + (i % 4); b.fillStyle = `rgba(255,255,255,${0.12 + (i % 5) * 0.05})`; b.beginPath(); b.arc(x, y, s, 0, Math.PI * 2); b.fill(); }
  }

  // ----- the live layout's still parts, made once -----
  const TK = {};                                   // the timeline's track (worked out with the layer)
  const liveBg = createCanvas(LW, LH);
  {
    const b = liveBg.getContext('2d');
    b.drawImage(bgc, 0, 0);
    // a glow in each side's colour behind its card (under everything else)
    if (!many) LAY.cards.forEach((r, i) => {
      const s = sides[i] || {}, [x, y, w, h] = r, R = w * 0.95, cx = x + w / 2, cy = y + 70;
      const gl = b.createRadialGradient(cx, cy, 10, cx, cy, R); gl.addColorStop(0, rgba(s.col, 0.3)); gl.addColorStop(1, rgba(s.col, 0)); b.fillStyle = gl; b.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    });
    // the battlefield's frame: a deep shadow, a dark mat, a white rim and a glow line
    b.save(); b.shadowColor = 'rgba(0,0,0,0.62)'; b.shadowBlur = 42; b.shadowOffsetY = 12; rr(b, ARN.x - 8, ARN.y - 8, ARN.w + 16, ARN.h + 16, 26); b.fillStyle = INK; b.fill(); b.restore();
    rr(b, ARN.x - 4, ARN.y - 4, ARN.w + 8, ARN.h + 8, 24); b.lineWidth = 4; b.strokeStyle = 'rgba(255,255,255,0.92)'; b.stroke();
    rr(b, ARN.x - 9, ARN.y - 9, ARN.w + 18, ARN.h + 18, 28); b.lineWidth = 2; b.strokeStyle = rgba(TH.glow, 0.5); b.stroke();
    // the timeline's glass, the channel and the LIVE pill
    glass(b, TL.x, TL.y, TL.w, TL.h, 22, 0.86, 'rgba(255,255,255,0.9)', 'blur');
    b.textBaseline = 'middle'; b.textAlign = 'left';
    fit(b, TH.name, 210, 30); out(b, TH.name, TL.x + 22, TL.y + TL.h / 2 + 1, WHITE, 5);
    const nw = b.measureText(TH.name).width, px = TL.x + 22 + nw + 14;
    rr(b, px, TL.y + 20, 70, 30, 15); b.fillStyle = '#E0262B'; b.fill();
    b.font = font(20, 800); b.fillStyle = WHITE; b.fillText('LIVE', px + 28, TL.y + 36);
    TK.px = px; TK.lx = px + 88; TK.tx = TK.lx + 350; TK.tw = TL.x + TL.w - 230 - TK.tx; TK.ty = TL.y + TL.h / 2 - 9; TK.th = 18;
    // the empty track, one segment per phase
    const segs = phases.length ? phases : [{ name: '', t0: 0, t1: T }];
    TK.segs = segs.map((s, i) => { const sx = TK.tx + TK.tw * cl(s.t0 / T), ex = TK.tx + TK.tw * cl((s.t1 ?? T) / T); return { sx, sw: Math.max(4, ex - sx - (i < segs.length - 1 ? 6 : 0)), t0: s.t0, t1: s.t1 ?? T, col: s.col, col2: s.col2 }; });
    for (const s of TK.segs) { rr(b, s.sx, TK.ty, s.sw, TK.th, 9); b.fillStyle = 'rgba(255,255,255,0.12)'; b.fill(); rr(b, s.sx, TK.ty, s.sw, TK.th, 9); b.lineWidth = 2; b.strokeStyle = 'rgba(255,255,255,0.35)'; b.stroke(); }
    // each card's glass, with its title
    const titled = (r, title) => { glass(b, r[0], r[1], r[2], r[3], 22, 0.84, 'rgba(255,255,255,0.9)', 'blur'); b.textBaseline = 'middle'; b.textAlign = 'left'; fit(b, title, r[2] - 40, 28); out(b, title, r[0] + 20, r[1] + 32, GOLD, 5); };
    if (!many) {
      LAY.cards.forEach((r, i) => {
        const s = sides[i] || {}, [x, y, w, h] = r;
        glass(b, x, y, w, h, 22, 0.84, rgba(s.col, 0.95), 'blur');
        b.save(); rr(b, x, y, w, h, 22); b.clip();
        const hb = b.createLinearGradient(x, y, x + w, y); hb.addColorStop(0, rgba(s.col, 0.95)); hb.addColorStop(1, rgba(s.col, 0.5)); b.fillStyle = hb; b.fillRect(x, y, w, 74);
        b.globalAlpha = 0.09; b.strokeStyle = '#FFFFFF'; b.lineWidth = 10; for (let k = -2; k < 14; k++) { b.beginPath(); b.moveTo(x + k * 40, y + 74); b.lineTo(x + k * 40 + 74, y); b.stroke(); } b.globalAlpha = 1;
        const sh = b.createLinearGradient(0, y + 74, 0, y + 86); sh.addColorStop(0, 'rgba(0,0,0,0.35)'); sh.addColorStop(1, 'rgba(0,0,0,0)'); b.fillStyle = sh; b.fillRect(x, y + 74, w, 12);
        b.restore();
        b.textAlign = 'left'; b.textBaseline = 'middle'; fit(b, s.name || '', w - 44, 44); out(b, s.name || '', x + 22, y + 40, WHITE, 7);
        // the stats' rows
        for (let k = 0; k < 3; k++) { b.fillStyle = 'rgba(255,255,255,0.08)'; b.fillRect(x + 24, y + 318 + k * 40 + 20, w - 48, 1); }
      });
    } else titled(LAY.list, o.listTitle || 'THE KINGDOMS');
    titled(LAY.graph, o.graphTitle || 'THE STORY SO FAR');
    titled(LAY.events, 'WHAT JUST HAPPENED');
    // the graph's still parts: its well, the phase lines and their numerals, which side is which
    const [x, y, w, h] = LAY.graph, gx = x + 22, gy = y + 62, gw = w - 44, gh = h - 84;
    rr(b, gx, gy, gw, gh, 10); b.fillStyle = 'rgba(0,0,0,0.28)'; b.fill();
    b.strokeStyle = 'rgba(255,255,255,0.06)'; b.lineWidth = 1; for (let k = 1; k < 4; k++) { b.beginPath(); b.moveTo(gx + 4, gy + gh * k / 4); b.lineTo(gx + gw - 4, gy + gh * k / 4); b.stroke(); }
    phases.forEach((p, i) => { if (i === 0) return; const px2 = gx + gw * cl(p.t0 / T); b.strokeStyle = 'rgba(255,255,255,0.2)'; b.setLineDash([6, 6]); b.lineWidth = 2; b.beginPath(); b.moveTo(px2, gy + 4); b.lineTo(px2, gy + gh - 4); b.stroke(); b.setLineDash([]); });
    b.font = font(16, 700, false); b.fillStyle = 'rgba(255,255,255,0.45)'; b.textAlign = 'center';
    phases.forEach((p, i) => { const a = gx + gw * cl(p.t0 / T), e = gx + gw * cl((p.t1 ?? T) / T); b.fillText(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][i] || String(i + 1), (a + e) / 2, gy + gh - 12); });
    LAY.G = { gx, gy, gw, gh };
  }
  // the face-off's still parts: the window's shadow and edges
  const ww = Math.round(LH * src.W / src.H), wx = Math.round((LW - ww) / 2);
  const winBg = createCanvas(LW, LH);
  {
    const b = winBg.getContext('2d');
    b.drawImage(bgc, 0, 0);
    b.save(); b.shadowColor = 'rgba(0,0,0,0.6)'; b.shadowBlur = 40; b.fillStyle = '#000'; b.fillRect(wx - 6, 0, ww + 12, LH); b.restore();
    b.fillStyle = 'rgba(255,255,255,0.85)'; b.fillRect(wx - 4, 0, 4, LH); b.fillRect(wx + ww, 0, 4, LH);
  }

  // ----- what the frame remembers -----
  const hist = [];                  // [{ t, s: [shares] }] every 0.5 battle seconds
  const log = [];                   // [{ t (battle s), text, col, at (video s) }]
  const disp = {};                  // rolling numbers
  let phaseShown = -1, phaseAt = -9, modeWas = null, modeAt = 0, callQ = [], callNow = null, callIds = new Set();
  // (2026-12-02, Rellz: "more enjoyable and entertaining ... more professional") the big moments get a lower third, the way a
  // broadcast marks them: a chief or a titan falling, a last stand, a betrayal, a boss, a capital taken, overtime. An event is big
  // when the game says so (e.big) or its words do (BIG); one at a time, 7 s or more apart, only while it is still news (3 s), never
  // over a chapter card, a callout or the result
  const BIG = /\b(FALLS|HAS FALLEN|LAST STAND|OVERTIME|TRAITORS?|BETRAY\w*|WIPED OUT|IS OUT|CAPITAL|THE BOSS|BOSS WAVE|SLAYER|MATCH POINT|BELOW 25)\b/;
  let bigQ = [], bigNow = null, bigLast = -99, replaying = false;
  // (2026-12-06) the graph's changes of lead, and the mid-roll subscribe reminder (once, at about 40% of the battle)
  const flips = []; let leadNow = -1, subAt = null;
  const roll = (key, v, vt) => { const d = disp[key]; if (d === undefined || !isFinite(d)) { disp[key] = v; disp[key + '@'] = vt; return v; } const k = 1 - Math.exp(-(vt - (disp[key + '@'] ?? vt)) * 9); disp[key] = d + (v - d) * (isFinite(k) ? cl(k) : 1); disp[key + '@'] = vt; return disp[key]; };
  // a sharp drop in a side's number (a tenth or more, and 3 or more, within about a second): 1 at the drop, fading over 0.8 s
  const hitPulse = (key, v, vt) => {
    if (v === undefined || !isFinite(v)) return 0;
    const P = disp['hp' + key] || (disp['hp' + key] = { q: [], hit: -9 });
    if (!P.q.length || vt - P.q[P.q.length - 1][0] >= 0.2) { P.q.push([vt, v]); if (P.q.length > 8) P.q.shift(); }
    const old = P.q.find(([a]) => vt - a <= 1.05) || P.q[0];
    if (old && vt - P.hit > 1.2 && old[1] - v >= Math.max(3, old[1] * 0.1)) P.hit = vt;
    return cl(1 - (vt - P.hit) / 0.8);
  };
  const phaseAt0 = t => { let k = 0; for (let i = 0; i < phases.length; i++) if (t >= phases[i].t0 - 1e-6) k = i; return k; };
  // (2026-12-07, UPGRADES A097/T097/R097) one colour per side everywhere: a line that names a side (its short name or its name)
  // takes that side's colour in WHAT JUST HAPPENED and on the BIG MOMENT band, the same colour as its card and its graph
  const SIDEK = sides.map((sd, i) => ({ i, keys: [sd.short, sd.name].filter(x => x && String(x).length >= 3).map(x => String(x).toUpperCase().replace(/^THE /, '')) }));
  const sideCol = txt => { const u = String(txt || '').toUpperCase(); let hit = null; for (const S of SIDEK) if (S.keys.some(k => u.includes(k))) { if (hit !== null && hit !== S.i) return null; hit = S.i; } return hit === null ? null : (sides[hit] || {}).col || null; };
  // (2026-12-07, UPGRADES A099/T099/R099) the replay: the battlefield's last 1.2 s is kept (small, 15 a second); when a big moment
  // comes, that and the next 1.2 s are saved, and the biggest moment of the first half plays again once, at half speed, in a window
  // over the battlefield's top-left corner after the halfway mark (never over a chapter band, a callout or another big moment)
  const RPS = 360, RPN = 18, ring = [], ringPool = []; let ringAt = -9, rec = null, best = null, replayAt = null;
  const scoreOf = txt => { const u = String(txt || '').toUpperCase(); return /CAPITAL|WIPED|IS OUT|THE BOSS|TITAN|HAS FALLEN|FALLS/.test(u) ? 3 : /LAST STAND|BETRAY|TRAITOR|MATCH POINT/.test(u) ? 2 : 1; };
  const grab = (srcCv, pool) => { const c = pool.pop() || createCanvas(RPS, RPS), b = c.getContext('2d'); b.imageSmoothingEnabled = true; b.drawImage(srcCv, A[0] * src.RS, A[1] * src.RS, A[2] * src.RS, A[3] * src.RS, 0, 0, RPS, RPS); return c; };
  function replayKeep(srcCv, vt, t) {
    if (vt - ringAt < 1 / 15 - 1e-4) return; ringAt = vt;
    if (t < T * 0.5) { ring.push(grab(srcCv, ringPool)); if (ring.length > RPN) ringPool.push(ring.shift()); }
    if (rec) { rec.frames.push(grab(srcCv, [])); if (rec.frames.length >= RPN * 2) { if (!best || rec.score >= best.score) best = rec; rec = null; } }
  }
  function replayStart(B, t) { if (t >= T * 0.5 || rec) return; const sc = scoreOf(B.text); if (best && sc < best.score) return; rec = { frames: ring.map(c => { const d = createCanvas(RPS, RPS); d.getContext('2d').drawImage(c, 0, 0); return d; }), text: B.text, t: B.t || t, col: B.col, score: sc }; }
  function replay(vt, t) {
    if (replayAt === null && best && t >= T * 0.52 && t < T * 0.85 && !bigNow && !callNow && vt - phaseAt > 3.4) replayAt = vt;
    if (replayAt === null) return false;
    const R = best, D = R.frames.length / 7.5 + 0.6, k = vt - replayAt; if (k < 0 || k > D) { if (k > D && R.frames.length) { R.frames.length = 0; } return false; }
    const a = Math.min(1, k / 0.3, (D - k) / 0.3), z = 0.9 + 0.1 * easeOut(k / 0.35), sz = 400, x = ARN.x + 24, y = ARN.y + 24;
    const fi = Math.min(R.frames.length - 1, Math.max(0, Math.floor((k - 0.3) * 7.5)));
    g.save(); g.globalAlpha = cl(a); g.translate(x, y); g.scale(z, z);
    soft(g, 0, 0, sz, sz + 56, 18); rr(g, -6, -6, sz + 12, sz + 68, 20); g.fillStyle = 'rgba(8,10,18,0.94)'; g.fill(); g.lineWidth = 4; g.strokeStyle = rgba(R.col || GOLD, 0.95); g.stroke();
    g.save(); rr(g, 0, 0, sz, sz, 14); g.clip(); if (R.frames[fi]) g.drawImage(R.frames[fi], 0, 0, sz, sz); g.fillStyle = 'rgba(40,20,0,0.12)'; g.fillRect(0, 0, sz, sz); g.restore();
    g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = font(20, 800); const pw = g.measureText('REPLAY · ½ SPEED').width + 28;
    rr(g, 12, 12, pw, 36, 18); g.fillStyle = '#E0262B'; g.fill(); g.fillStyle = WHITE; g.fillText('REPLAY · ½ SPEED', 26, 31);
    if (Math.floor(k * 2) % 2 === 0) { g.beginPath(); g.arc(sz - 22, 30, 8, 0, Math.PI * 2); g.fillStyle = '#E0262B'; g.fill(); }
    fit(g, R.text, sz - 84, 26); out(g, R.text, 12, sz + 30, WHITE, 5);
    g.textAlign = 'right'; g.font = font(18, 700, false); g.fillStyle = rgba(WHITE, 0.7); g.fillText(mmss(R.t), sz - 12, sz + 30);
    g.restore();
    return true;
  }

  // ----- the parts that change -----
  function timeline(t, vt) {
    g.textBaseline = 'middle'; g.textAlign = 'left';
    const pulse = 0.5 + 0.5 * Math.sin(vt * 5);
    g.beginPath(); g.arc(TK.px + 16, TL.y + 35, 6, 0, Math.PI * 2); g.fillStyle = `rgba(255,255,255,${0.45 + 0.55 * pulse})`; g.fill();
    const pi = phaseAt0(t), P = phases[pi] || { name: '' };
    g.font = font(20, 700, false); g.fillStyle = rgba(WHITE, 0.7);
    g.fillText(phases.length ? `PHASE ${pi + 1} / ${phases.length}` : 'THE BATTLE', TK.lx, TL.y + 22);
    fit(g, P.name || '', 320, 30); out(g, P.name || '', TK.lx, TL.y + 49, GOLD, 5);
    // (2026-12-06) the clock warms to gold in the last tenth of the battle's length (its length is on screen already)
    g.textAlign = 'right'; const ck = `${mmss(t)} / ${mmss(T)}`, late = cl((t / T - 0.9) / 0.03); fit(g, ck, 200, 34); out(g, ck, TL.x + TL.w - 22, TL.y + TL.h / 2 + 1, late > 0.5 ? GOLD : WHITE, 5);
    TK.segs.forEach((s, i) => {
      const f = cl((t - s.t0) / Math.max(0.01, s.t1 - s.t0));
      if (f > 0) {
        g.save(); rr(g, s.sx, TK.ty, s.sw, TK.th, 9); g.clip();
        const gr = g.createLinearGradient(s.sx, 0, s.sx + s.sw, 0); gr.addColorStop(0, s.col || TH.mid); gr.addColorStop(1, s.col2 || TH.glow);
        g.fillStyle = gr; g.fillRect(s.sx, TK.ty, s.sw * f, TK.th);
        g.fillStyle = 'rgba(255,255,255,0.22)'; g.fillRect(s.sx, TK.ty + 2, s.sw * f, TK.th * 0.38);
        g.restore();
      }
      if (i === pi) { rr(g, s.sx, TK.ty, s.sw, TK.th, 9); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,0.95)'; g.stroke(); }
    });
    const hx = TK.tx + TK.tw * cl(t / T), hy = TK.ty + TK.th / 2;
    const gl = g.createRadialGradient(hx, hy, 2, hx, hy, 24); gl.addColorStop(0, rgba(TH.glow, 0.85)); gl.addColorStop(1, rgba(TH.glow, 0)); g.fillStyle = gl; g.fillRect(hx - 24, hy - 24, 48, 48);
    g.beginPath(); g.arc(hx, hy, 11, 0, Math.PI * 2); g.fillStyle = WHITE; g.fill();
    g.beginPath(); g.arc(hx, hy, 5, 0, Math.PI * 2); g.fillStyle = TH.mid; g.fill();
  }
  // a side's card (two-sided layout): its glass, header and name are in the still layer
  function sideCard(r, s, S, i, vt) {
    const [x, y, w, h] = r;
    g.textAlign = 'left'; g.textBaseline = 'middle';
    const sub = S.sub || s.sub || ''; fit(g, sub, w - 44, 22, 700, false); g.fillStyle = rgba(WHITE, 0.78); g.fillText(sub, x + 22, y + 98);
    // the big number, rolling
    const num = S.num !== undefined ? roll('n' + i, S.num, vt) : null, big = num !== null ? `${Math.round(num)}${S.unit || ''}` : (S.value || '');
    fit(g, big, w * 0.62, 104); out(g, big, x + 20, y + 178, WHITE, 8);
    g.font = font(22, 700, false); g.fillStyle = rgba(WHITE, 0.72); g.fillText(S.label || '', x + 24, y + 238);
    // the bar, with a white trail that drains after a loss
    if (S.bar !== undefined) {
      const v = cl(S.bar), tr = disp['tr' + i] === undefined ? v : Math.max(v, disp['tr' + i] - 0.25 * Math.max(0, vt - (disp['tr@' + i] ?? vt)));
      disp['tr' + i] = tr; disp['tr@' + i] = vt;
      bar(g, x + 22, y + 262, w - 44, 22, v, s.col, tr);
    }
    (S.stats || []).slice(0, 4).forEach(([k, v], r2) => {
      const ry = y + 318 + r2 * 40; if (ry > y + h - 20) return;
      g.font = font(24, 700, false); g.fillStyle = rgba(WHITE, 0.7); g.textAlign = 'left'; g.fillText(k, x + 24, ry);
      g.font = font(28, 800); g.fillStyle = WHITE; g.textAlign = 'right'; g.fillText(String(v), x + w - 24, ry);
    });
    if (S.down) { rr(g, x, y, w, h, 22); g.fillStyle = 'rgba(0,0,0,0.45)'; g.fill(); }
    // (2026-12-06) a sharp loss (a tenth or more in a second): the card's rim flashes red and fades
    const hk = hitPulse('c' + i, S.num, vt); if (hk > 0) { rr(g, x - 3, y - 3, w + 6, h + 6, 24); g.lineWidth = 6; g.strokeStyle = `rgba(255,70,60,${(0.9 * hk).toFixed(3)})`; g.stroke(); }
  }
  // many sides: a ranked list (rows glide to their new place when the order changes)
  function rankList(r, st, vt) {
    const [x, y, w, h] = r, S = st.sides || [], n = S.length, rowH = Math.min(172, (h - 72) / Math.max(1, n));
    const order = S.map((q, i) => i).sort((p, q) => (S[p].down ? 1 : 0) - (S[q].down ? 1 : 0) || (S[q].num ?? 0) - (S[p].num ?? 0) || p - q);
    g.textBaseline = 'middle';
    const rows = order.map((i, rk) => {
      const key = 'ry' + i, want = y + 66 + rk * rowH;
      const yy = disp[key] === undefined ? want : disp[key] + (want - disp[key]) * cl(1 - Math.exp(-(vt - (disp[key + '@'] ?? vt)) * 6));
      disp[key] = yy; disp[key + '@'] = vt;
      return { i, rk, yy, mv: yy - want };   // (mv > 0: still on its way up)
    });
    // (2026-12-02) two kingdoms swapping places never print across each other: a row on its way down is drawn first, nudged a little
    // left; one on its way up is drawn last, nudged right and lifted on a shadow; and every row has a solid card under its tint
    rows.sort((a, b) => a.mv - b.mv);
    rows.forEach(({ i, rk, yy, mv }) => {
      const s = sides[i] || {}, Q = S[i], hh = rowH - 10, k = cl(Math.abs(mv) / Math.max(1, rowH)), xx = x + Math.sign(mv) * 12 * k;
      g.save(); if (Q.down) g.globalAlpha = 0.45;
      g.translate(xx - x, 0);
      if (mv > 1) { g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 22 * k; g.shadowOffsetY = 8 * k; }
      rr(g, x + 14, yy, w - 28, hh, 16); g.fillStyle = 'rgba(8,12,22,0.94)'; g.fill(); g.shadowColor = 'transparent';
      rr(g, x + 14, yy, w - 28, hh, 16); g.fillStyle = rgba(s.col, rk === 0 && !Q.down ? 0.3 : 0.2); g.fill(); g.lineWidth = rk === 0 && !Q.down ? 3 : 2; g.strokeStyle = rgba(s.col, 0.9); g.stroke();
      rr(g, x + 14, yy, 12, hh, 6); g.fillStyle = s.col; g.fill();
      g.font = font(22, 800); g.fillStyle = rk === 0 && !Q.down ? GOLD : rgba(WHITE, 0.6); g.textAlign = 'left'; g.fillText(`#${rk + 1}`, x + 36, yy + 26);
      fit(g, s.name || '', w - 200, 34); out(g, s.name || '', x + 80, yy + 28, WHITE, 5);
      const sub = Q.sub || ''; fit(g, sub, w - 200, 21, 700, false); g.fillStyle = rgba(WHITE, 0.78); g.fillText(sub, x + 80, yy + 60);
      const num = Q.num !== undefined ? roll('n' + i, Q.num, vt) : null, big = num !== null ? `${Math.round(num)}${Q.unit || ''}` : (Q.value || '');
      g.textAlign = 'right'; fit(g, big, 116, 48); out(g, big, x + w - 28, yy + 36, WHITE, 6);
      if (Q.bar !== undefined && hh > 84) bar(g, x + 80, yy + hh - 30, w - 122, 12, cl(Q.bar), s.col, 0);
      if (Q.tag && hh > 110) { g.font = font(19, 700, false); g.fillStyle = rgba(WHITE, 0.62); g.textAlign = 'left'; g.fillText(Q.tag, x + 80, yy + 88); }
      const hk = hitPulse('r' + i, Q.num, vt); if (hk > 0 && !Q.down) { rr(g, x + 12, yy - 2, w - 24, hh + 4, 17); g.lineWidth = 5; g.strokeStyle = `rgba(255,70,60,${(0.9 * hk).toFixed(3)})`; g.stroke(); }
      g.restore();
    });
  }
  // the strength graph (its well and phase lines are in the still layer)
  function graph(st, t) {
    const { gx, gy, gw, gh } = LAY.G;
    if (hist.length < 2) return;
    const X = tt => gx + gw * cl(tt / T);
    g.save(); rr(g, gx, gy, gw, gh, 10); g.clip();
    if (!many) {
      // two sides: side A's share; above the middle line in A's colour, below in B's
      const Y = v => gy + gh * (1 - cl(v)), mid = gy + gh / 2;
      for (const [sideI, sign] of [[0, 1], [1, -1]]) {
        g.beginPath(); g.moveTo(X(hist[0].t), mid);
        for (const p of hist) { const v = p.s[0]; g.lineTo(X(p.t), sign > 0 ? Math.min(mid, Y(v)) : Math.max(mid, Y(v))); }
        g.lineTo(X(hist[hist.length - 1].t), mid); g.closePath();
        g.fillStyle = rgba((sides[sideI] || {}).col || '#888', 0.55); g.fill();
      }
      g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(gx, mid); g.lineTo(gx + gw, mid); g.stroke();
      g.beginPath(); hist.forEach((p, k) => { const xx = X(p.t), yy = Y(p.s[0]); if (k) g.lineTo(xx, yy); else g.moveTo(xx, yy); });
      // (2026-12-06) the line glows, the live end pulses, and every change of lead is flagged
      g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = 'rgba(255,255,255,0.16)'; g.stroke();
      g.lineWidth = 4; g.strokeStyle = WHITE; g.stroke();
      for (const f of flips) {
        const fx = X(f.t), fy = mid, col = (sides[f.to] || {}).col || '#FFFFFF';
        g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx, fy - 26); g.stroke();
        g.beginPath(); g.moveTo(fx, fy - 26); g.lineTo(fx + 15, fy - 21); g.lineTo(fx, fy - 16); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 1.5; g.strokeStyle = WHITE; g.stroke();
      }
      const lp = hist[hist.length - 1], lx = X(lp.t), ly = Y(lp.s[0]), ring = (t * 0.9) % 1;
      g.beginPath(); g.arc(lx, ly, 7 + 14 * ring, 0, Math.PI * 2); g.lineWidth = 3 * (1 - ring); g.strokeStyle = `rgba(255,255,255,${(0.8 * (1 - ring)).toFixed(3)})`; g.stroke();
      g.beginPath(); g.arc(lx, ly, 7, 0, Math.PI * 2); g.fillStyle = WHITE; g.fill();
      // the momentum arrow: which way the war has swung over the last few seconds, in the gaining side's colour
      const back4 = hist.find(p => p.t >= lp.t - 4) || hist[0], dv = lp.s[0] - back4.s[0];
      if (Math.abs(dv) > 0.015 && lx < gx + gw - 30) {
        const up = dv > 0, col = (sides[up ? 0 : 1] || {}).col || '#FFFFFF', ax = Math.min(gx + gw - 20, lx + 26), ay = ly + (up ? -6 : 6);
        g.save(); g.translate(ax, ay); g.rotate(up ? -Math.PI / 4 : Math.PI / 4);
        g.beginPath(); g.moveTo(-12, -5); g.lineTo(4, -5); g.lineTo(4, -12); g.lineTo(16, 0); g.lineTo(4, 12); g.lineTo(4, 5); g.lineTo(-12, 5); g.closePath();
        g.fillStyle = col; g.fill(); g.lineWidth = 2; g.strokeStyle = WHITE; g.stroke(); g.restore();
      }
      const lf = flips[flips.length - 1];
      if (lf && t - lf.t < 4) {
        const a = Math.min(1, (t - lf.t) / 0.25, (4 - (t - lf.t)) / 0.5), fx = Math.min(gx + gw - 110, Math.max(gx + 110, X(lf.t)));
        g.save(); g.globalAlpha = cl(a); rr(g, fx - 100, mid - 74, 200, 40, 20); g.fillStyle = (sides[lf.to] || {}).col || GOLD; g.fill(); g.lineWidth = 3; g.strokeStyle = WHITE; g.stroke();
        g.font = font(24, 800); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = WHITE; g.fillText('LEAD CHANGE!', fx, mid - 53); g.restore();
      }
      g.font = font(18, 800); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = rgba(WHITE, 0.8);
      g.fillText(`${(sides[0] || {}).short || (sides[0] || {}).name || ''} AHEAD`, gx + 8, gy + 16);
      g.fillText(`${(sides[1] || {}).short || (sides[1] || {}).name || ''} AHEAD`, gx + 8, gy + gh - 34);
    } else {
      // many sides: each one's share, stacked
      const n = sides.length;
      for (let i = n - 1; i >= 0; i--) {
        g.beginPath();
        hist.forEach((p, k) => { let acc = 0; for (let j = 0; j <= i; j++) acc += p.s[j] || 0; const xx = X(p.t), yy = gy + gh * (1 - cl(acc)); if (k) g.lineTo(xx, yy); else g.moveTo(xx, yy); });
        g.lineTo(X(hist[hist.length - 1].t), gy + gh); g.lineTo(X(hist[0].t), gy + gh); g.closePath();
        g.fillStyle = rgba((sides[i] || {}).col || '#888', 0.85); g.fill();
        g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1.5; g.stroke();
      }
    }
    g.restore();
    const nx = X(t); g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 2; g.beginPath(); g.moveTo(nx, gy); g.lineTo(nx, gy + gh); g.stroke();
  }
  // the event log (newest on top; a new line slides in and the rest move down)
  function events(r, vt) {
    const [x, y, w, h] = r, rowH = 66, n = Math.floor((h - 70) / rowH);
    g.textBaseline = 'middle'; g.textAlign = 'left';
    g.save(); rr(g, x + 8, y + 56, w - 16, h - 64, 14); g.clip();
    const lst = log.slice(-n - 1).reverse(), k0 = easeOut((vt - (lst[0] ? lst[0].at : -9)) / 0.35);
    lst.forEach((e, r2) => {
      const yy = y + 62 + (r2 - (1 - k0)) * rowH;
      if (r2 >= n + (k0 < 1 ? 1 : 0)) return;
      g.globalAlpha = r2 === 0 ? k0 : r2 >= n ? 1 - k0 : 1 - r2 * 0.08;
      rr(g, x + 16, yy, w - 32, rowH - 10, 14); g.fillStyle = rgba(e.col || '#FFFFFF', 0.16); g.fill();
      rr(g, x + 16, yy, 8, rowH - 10, 4); g.fillStyle = e.col || '#FFFFFF'; g.fill();
      g.font = font(20, 800); g.fillStyle = rgba(WHITE, 0.65); g.fillText(mmss(e.t), x + 36, yy + (rowH - 10) / 2);
      fit(g, e.text, w - 140, 26, 800); g.fillStyle = WHITE; g.fillText(e.text, x + 96, yy + (rowH - 10) / 2);
    });
    g.restore(); g.globalAlpha = 1;
  }
  // the battlefield, cut from the vertical frame
  function arena(srcCv, vt) {
    g.save(); rr(g, ARN.x, ARN.y, ARN.w, ARN.h, 20); g.clip();
    // (2026-12-06) during a big moment's band the picture pushes in a touch (3%) and eases back out (looks only)
    const bk = bigNow ? vt - bigNow.at : -1, push = bk >= 0 && bk <= 3.3 ? 0.03 * Math.sin(Math.PI * Math.min(1, bk / 3.3)) : 0;
    if (push > 0.0005) { g.translate(ARN.x + ARN.w / 2, ARN.y + ARN.h / 2); g.scale(1 + push, 1 + push); g.translate(-(ARN.x + ARN.w / 2), -(ARN.y + ARN.h / 2)); }
    if (one && push <= 0.0005) { g.imageSmoothingEnabled = false; g.drawImage(srcCv, A[0], A[1], A[2], A[3], ARN.x, ARN.y, ARN.w, ARN.h); g.imageSmoothingEnabled = true; }
    else { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium'; g.drawImage(srcCv, A[0] * src.RS, A[1] * src.RS, A[2] * src.RS, A[3] * src.RS, ARN.x, ARN.y, ARN.w, ARN.h); }
    g.restore();
  }
  // a new phase: a band across the middle (slides in, holds, slides out)
  function chapter(vt) {
    const k = vt - phaseAt, D = 3.0; if (phaseShown < 0 || k < 0 || k > D) return;
    // (2026-12-06) a soft light sweeps across the battlefield as the new phase starts
    if (k < 0.8) { const q = ease(k / 0.8), sx = ARN.x - 200 + (ARN.w + 400) * q; g.save(); rr(g, ARN.x, ARN.y, ARN.w, ARN.h, 20); g.clip(); const sw = g.createLinearGradient(sx - 160, 0, sx + 160, 0); sw.addColorStop(0, 'rgba(255,255,255,0)'); sw.addColorStop(0.5, `rgba(255,250,235,${(0.2 * Math.sin(Math.PI * q)).toFixed(3)})`); sw.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sw; g.transform(1, 0, -0.4, 1, (ARN.y + ARN.h / 2) * 0.4, 0); g.fillRect(sx - 160, ARN.y, 320, ARN.h); g.restore(); }
    const P = phases[phaseShown] || {}, inK = easeOut(k / 0.4), outK = ease((k - (D - 0.45)) / 0.45), dx = (1 - inK) * -LW * 0.6 + outK * LW * 0.6;
    const a = Math.min(1, k / 0.15, (D - k) / 0.2);
    g.save(); g.globalAlpha = a; g.translate(dx, 0);
    const y = LH / 2 - 98, h = 196;
    const gr = g.createLinearGradient(0, 0, LW, 0); gr.addColorStop(0, 'rgba(5,7,13,0)'); gr.addColorStop(0.2, 'rgba(5,7,13,0.9)'); gr.addColorStop(0.8, 'rgba(5,7,13,0.9)'); gr.addColorStop(1, 'rgba(5,7,13,0)');
    g.fillStyle = gr; g.fillRect(0, y, LW, h);
    g.fillStyle = P.col || TH.mid; g.fillRect(LW * 0.2, y, LW * 0.6, 5); g.fillRect(LW * 0.2, y + h - 5, LW * 0.6, 5);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const fin = phases.length > 1 && phaseShown === phases.length - 1;
    g.font = font(30, 700, false); g.fillStyle = fin ? '#FF6A5A' : rgba(WHITE, 0.85); g.fillText(fin ? 'FINAL PHASE' : P.kick || `PHASE ${phaseShown + 1} OF ${phases.length}`, LW / 2, y + 36);
    fit(g, P.name || '', LW * 0.55, 84); out(g, P.name || '', LW / 2, y + 98, WHITE, 10);
    if (P.sub) { fit(g, P.sub, LW * 0.55, 27, 700, false); g.fillStyle = GOLD; g.fillText(P.sub, LW / 2, y + h - 30); }
    // (2026-12-06) a shine runs across the band as it lands
    const sk = (k - 0.35) / 0.6;
    if (sk > 0 && sk < 1) { const sx = LW * (0.15 + 0.7 * sk); g.save(); g.beginPath(); g.rect(0, y, LW, h); g.clip(); const sg = g.createLinearGradient(sx - 90, 0, sx + 90, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,0.22)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = sg; g.transform(1, 0, -0.35, 1, (y + h / 2) * 0.35, 0); g.fillRect(sx - 90, y, 180, h); g.restore(); }
    g.restore();
  }
  // a callout card over the bottom of the battlefield (recaps, predictions), one at a time
  function callout(vt) {
    if (!callNow && !bigNow && !replaying && callQ.length && (vt - phaseAt > 3.2 || phaseShown < 0)) { callNow = Object.assign({ at: vt }, callQ.shift()); }
    if (!callNow) return;
    const C = callNow, D = C.dur || 5, k = vt - C.at;
    if (k > D) { callNow = null; return; }
    const a = Math.min(1, k / 0.3, (D - k) / 0.35), up = easeOut(k / 0.45);
    const lines = C.lines || [], w = 760, h = 92 + lines.length * 44, x = ARN.x + (ARN.w - w) / 2, y = ARN.y + ARN.h - h - 34 + (1 - up) * 40;
    g.save(); g.globalAlpha = a;
    glass(g, x, y, w, h, 24, 0.9, rgba(C.col || GOLD, 0.95));
    g.textAlign = 'center'; g.textBaseline = 'middle';
    fit(g, C.title || '', w - 60, 46); out(g, C.title || '', x + w / 2, y + 44, C.col || GOLD, 7);
    lines.forEach((l, i) => { fit(g, l, w - 60, 30, 700, false); g.fillStyle = WHITE; g.fillText(l, x + w / 2, y + 96 + i * 44); });
    g.restore();
  }
  // the big moment's lower third: a dark glass band low on the battlefield with the side's colour down its edge, sliding in from
  // the left and back out
  function moment(vt, st) {
    while (bigQ.length && vt - bigQ[0].at > 3) bigQ.shift();
    if (!bigNow && bigQ.length && vt - phaseAt > 3.4 && !callNow && !replaying && vt - bigLast > 12) { bigNow = Object.assign({}, bigQ.shift(), { at: vt }); bigLast = vt; if (st.onMoment) st.onMoment(vt); replayStart(bigNow, st.t ?? 0); }
    if (!bigNow) return;
    const B = bigNow, D = 3.3, k = vt - B.at;
    if (k > D) { bigNow = null; return; }
    const kin = easeOut(k / 0.4), kout = k > D - 0.4 ? ease((k - (D - 0.4)) / 0.4) : 0, a = Math.min(1, k / 0.15, (D - k) / 0.25);
    const w = Math.min(ARN.w - 60, 760), h = 96, x = ARN.x + 30 - (1 - kin) * (w * 0.35) - kout * (w * 0.35), y = ARN.y + ARN.h - h - 36;
    g.save(); g.globalAlpha = cl(a);
    glass(g, x, y, w, h, 18, 0.9, rgba(B.col || GOLD, 0.9));
    rr(g, x + 10, y + 12, 8, h - 24, 4); g.fillStyle = B.col || GOLD; g.fill();
    g.textAlign = 'left'; g.textBaseline = 'middle';
    const ic = B.icon || iconOf(B.text); icon(g, ic, x + 46, y + 28, 13);
    g.font = font(22, 800); g.fillStyle = GOLD; g.fillText('BIG MOMENT', x + 66, y + 28);
    g.font = font(22, 700, false); g.textAlign = 'right'; g.fillStyle = rgba(WHITE, 0.7); g.fillText(mmss(B.t || 0), x + w - 24, y + 28);
    g.textAlign = 'left'; fit(g, B.text, w - 64, 40); out(g, B.text, x + 34, y + 64, WHITE, 6);
    g.restore();
  }
  // (2026-12-06) a small icon for a big moment's kind: a skull (something falls), a crown (capitals, match point), crossed swords
  // (a last stand, overtime), a dagger (traitors), horns (a boss)
  const iconOf = txt => { const u = String(txt || '').toUpperCase(); return /TRAITOR|BETRAY/.test(u) ? 'dagger' : /BOSS|SLAYER/.test(u) ? 'horns' : /CAPITAL|MATCH POINT|CROWN/.test(u) ? 'crown' : /LAST STAND|OVERTIME|BELOW 25/.test(u) ? 'swords' : 'skull'; };
  function icon(g2, kind, cx, cy, r) {
    g2.save(); g2.translate(cx, cy); g2.fillStyle = GOLD; g2.strokeStyle = INK; g2.lineWidth = 2; g2.lineJoin = 'round';
    if (kind === 'skull') { g2.beginPath(); g2.arc(0, -2, r * 0.85, 0, Math.PI * 2); g2.fill(); g2.stroke(); g2.fillRect(-r * 0.45, r * 0.45, r * 0.9, r * 0.5); g2.strokeRect(-r * 0.45, r * 0.45, r * 0.9, r * 0.5); g2.fillStyle = INK; g2.beginPath(); g2.arc(-r * 0.33, -2, r * 0.22, 0, Math.PI * 2); g2.arc(r * 0.33, -2, r * 0.22, 0, Math.PI * 2); g2.fill(); }
    else if (kind === 'crown') { g2.beginPath(); g2.moveTo(-r, r * 0.6); g2.lineTo(-r, -r * 0.5); g2.lineTo(-r * 0.45, 0); g2.lineTo(0, -r * 0.8); g2.lineTo(r * 0.45, 0); g2.lineTo(r, -r * 0.5); g2.lineTo(r, r * 0.6); g2.closePath(); g2.fill(); g2.stroke(); }
    else if (kind === 'swords') { for (const sd of [-1, 1]) { g2.save(); g2.rotate(sd * Math.PI / 4); g2.fillRect(-r * 0.13, -r * 1.05, r * 0.26, r * 1.6); g2.strokeRect(-r * 0.13, -r * 1.05, r * 0.26, r * 1.6); g2.fillRect(-r * 0.45, r * 0.4, r * 0.9, r * 0.2); g2.restore(); } }
    else if (kind === 'dagger') { g2.rotate(Math.PI / 5); g2.beginPath(); g2.moveTo(0, -r * 1.1); g2.lineTo(r * 0.22, r * 0.3); g2.lineTo(-r * 0.22, r * 0.3); g2.closePath(); g2.fill(); g2.stroke(); g2.fillRect(-r * 0.5, r * 0.3, r, r * 0.2); g2.fillRect(-r * 0.12, r * 0.5, r * 0.24, r * 0.5); }
    else { g2.beginPath(); g2.arc(0, r * 0.15, r * 0.6, 0, Math.PI * 2); g2.fill(); g2.stroke(); for (const sd of [-1, 1]) { g2.beginPath(); g2.moveTo(sd * r * 0.4, -r * 0.2); g2.quadraticCurveTo(sd * r * 1.05, -r * 0.4, sd * r * 0.95, -r * 1.1); g2.quadraticCurveTo(sd * r * 0.7, -r * 0.6, sd * r * 0.15, -r * 0.4); g2.closePath(); g2.fill(); g2.stroke(); } }
    g2.restore();
  }
  // (2026-12-06, retention) the mid-roll reminder: SUBSCRIBE FOR THE NEXT WAR, once, a small pill in the battlefield's top corner at
  // about 40% of the battle, 4.5 s, never over a big moment, a callout or a chapter band
  function subscribe(vt, t) {
    if (subAt === null && t >= T * 0.4 && t < T * 0.8 && !bigNow && !callNow && !replaying && vt - phaseAt > 3.2) subAt = vt;
    if (subAt === null) return;
    const k = vt - subAt, D = 4.5; if (k < 0 || k > D) return;
    const inK = back(k / 0.45), a = Math.min(1, k / 0.15, (D - k) / 0.35), w = 420, h = 64, x = ARN.x + ARN.w - w - 22, y = ARN.y + 22;
    const zs = Math.max(0.02, cl(inK));   // (never a zero scale: it would break the canvas for good)
    g.save(); g.globalAlpha = cl(a); g.translate(x + w, y + h / 2); g.scale(zs, zs); g.translate(-(x + w), -(y + h / 2));
    rr(g, x, y, w, h, 32); g.fillStyle = 'rgba(9,12,26,0.92)'; g.fill(); g.lineWidth = 3; g.strokeStyle = WHITE; g.stroke();
    rr(g, x + 8, y + 8, 128, h - 16, 24); g.fillStyle = '#E0262B'; g.fill();
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(22, 800); g.fillStyle = WHITE; g.fillText('SUBSCRIBE', x + 72, y + h / 2 + 1);
    const bell = Math.sin(k * 14) * Math.max(0, 1 - k / 1.4) * 0.35; g.save(); g.translate(x + 160, y + h / 2); g.rotate(bell);
    g.beginPath(); g.moveTo(-9, 7); g.quadraticCurveTo(-9, -9, 0, -10); g.quadraticCurveTo(9, -9, 9, 7); g.closePath(); g.fillStyle = GOLD; g.fill(); g.beginPath(); g.arc(0, 9, 3, 0, Math.PI * 2); g.fill(); g.restore();
    g.textAlign = 'left'; fit(g, 'FOR THE NEXT WAR', w - 200, 26); out(g, 'FOR THE NEXT WAR', x + 182, y + h / 2 + 1, WHITE, 4);
    g.restore();
  }
  // the results card
  function results(R, vt) {
    const k = vt - (R.at ?? vt), a = ease(k / 0.6), z = 0.85 + 0.15 * back(k / 0.5);
    rr(g, ARN.x, ARN.y, ARN.w, ARN.h, 20); g.fillStyle = `rgba(0,0,0,${0.62 * a})`; g.fill();
    if (k < 0.15) return;
    const ns = (R.stats || []).length, th = ns ? 140 : 0;
    const w = 820, h = (R.lines || []).length ? 360 + R.lines.length * 46 : 286, x = LW / 2 - w / 2, y = ARN.y + (ARN.h - h - th) / 2;
    g.save(); g.globalAlpha = a; g.translate(LW / 2, y + h / 2); g.scale(z, z); g.translate(-LW / 2, -(y + h / 2));
    glass(g, x, y, w, h, 28, 0.92, rgba(R.col || GOLD, 1));
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = font(34, 700, false); g.fillStyle = rgba(WHITE, 0.8); g.fillText(R.kicker || 'THE RESULT', LW / 2, y + 52);
    fit(g, R.text || '', w - 80, 112); out(g, R.text || '', LW / 2, y + 140, R.col || GOLD, 12);
    if (R.sub) { fit(g, R.sub, w - 80, 34, 800); out(g, R.sub, LW / 2, y + 226, WHITE, 6); }
    (R.lines || []).forEach((l, i) => { fit(g, l, w - 100, 30, 700, false); g.fillStyle = rgba(WHITE, 0.88); g.fillText(l, LW / 2, y + 292 + i * 46); });
    g.restore();
    // (2026-12-07, UPGRADES A106/T106/R106) FINAL STATS: a row of tiles under the result card, each popping in after the last,
    // with the war's true totals (render.js gives them: R.stats = [[label, value], ...])
    if (ns) { const tw = Math.min(200, (Math.min(ARN.w - 40, 960) - (ns - 1) * 16) / ns), tx0 = LW / 2 - (ns * tw + (ns - 1) * 16) / 2, ty = y + h + 26;
      g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
      R.stats.forEach(([lab, val], i) => { const p = back((k - 1.0 - i * 0.18) / 0.35); if (p <= 0.01) return; const cx = tx0 + i * (tw + 16) + tw / 2;
        g.save(); g.globalAlpha = Math.min(1, p); g.translate(cx, ty + 54); g.scale(Math.max(0.02, p), Math.max(0.02, p)); glass(g, -tw / 2, -54, tw, 108, 18, 0.9, rgba(R.col || GOLD, 0.9));
        fit(g, String(val), tw - 24, 50); out(g, String(val), 0, -14, R.col || GOLD, 7); fit(g, lab, tw - 20, 19, 700, false); g.fillStyle = rgba(WHITE, 0.85); g.fillText(lab, 0, 30); g.restore(); });
      g.restore(); }
  }
  // before the battle: the vertical frame in a window, with the stakes either side
  function windowMode(srcCv, st, vt) {
    g.drawImage(winBg, 0, 0);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'medium';
    g.drawImage(srcCv, 0, 0, src.W * src.RS, src.H * src.RS, wx, 0, ww, LH);
    const L = st.windowLeft || [], R = st.windowRight || [];
    // (each line takes its own height; the column is centred on the window's middle)
    const hOf = l => (l.big ? 112 : l.small ? 54 : 72);
    const col = (lines, cx, d) => { let y = LH / 2 - lines.reduce((a, l) => a + hOf(l), 0) / 2; lines.forEach((l, i) => {
      const h = hOf(l), yy = y + h / 2; y += h;
      const k = easeOut((vt - 0.3 - i * 0.18) / 0.5); if (k <= 0) return;
      g.save(); g.globalAlpha = k; g.translate(d * (1 - k) * 60, 0); g.textAlign = 'center'; g.textBaseline = 'middle';
      const size = l.big ? 84 : l.small ? 30 : 46; fit(g, l.text, Math.min(560, wx - 70), size, l.small ? 700 : 800, !l.small);
      out(g, l.text, cx, yy + (l.dy || 0), l.col || WHITE, l.big ? 10 : 6);
      g.restore();
    }); };
    col(L, wx / 2, -1); col(R, wx + ww + (LW - wx - ww) / 2, 1);
  }

  // ----- one frame -----
  function frame(srcCv, st) {
    const vt = st.vt ?? 0, t = st.t ?? 0;
    if (st.mode !== modeWas) { modeWas = st.mode; modeAt = vt; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.shadowBlur = 0;
    if (st.mode === 'window') windowMode(srcCv, st, vt);
    else {
      // what's new: the graph's history, the log, a new phase, callouts
      if (st.share && (!hist.length || t - hist[hist.length - 1].t >= 0.5)) {
        hist.push({ t, s: st.share.slice() });
        // (2026-12-06) a change of lead: the leader's share crosses the middle (two sides) and stays over it for a moment
        if (!many && hist.length > 2) { const lead = st.share[0] > 0.52 ? 0 : st.share[0] < 0.48 ? 1 : -1; if (lead >= 0) { if (leadNow >= 0 && lead !== leadNow && t > 6) flips.push({ t, to: lead }); leadNow = lead; } }
      }
      for (const e0 of st.events || []) { const e = Object.assign({}, e0, { col: sideCol(e0.text) || e0.col }); log.push({ t: e.t ?? t, text: e.text, col: e.col, at: vt }); if (st.mode === 'live' && !st.result && (e.big || BIG.test(String(e.text || '').toUpperCase()))) bigQ.push({ t: e.t ?? t, text: e.text, col: e.col, icon: e.icon, at: vt }); }
      if (log.length > 40) log.splice(0, log.length - 40);
      const pi = phases.length ? phaseAt0(t) : -1;
      // (st.hold: the battle hasn't started yet, e.g. Army Clash's charge: no chapter card or callout over it)
      if (st.mode === 'live' && !st.hold && pi !== phaseShown && pi >= 0) { phaseShown = pi; phaseAt = vt; if (st.onPhase) st.onPhase(pi, vt); }
      for (const c of st.callouts || []) if (!callIds.has(c.id)) { callIds.add(c.id); callQ.push(c); }
      g.drawImage(liveBg, 0, 0);
      arena(srcCv, vt);
      if (st.mode === 'live' && !st.hold && !st.result && o.replay !== false) replayKeep(srcCv, vt, t);
      timeline(t, vt);
      const S = st.sides || [];
      if (!many) LAY.cards.forEach((r, i) => sideCard(r, sides[i] || {}, S[i] || {}, i, vt));
      else rankList(LAY.list, st, vt);
      graph(st, t);
      events(LAY.events, vt);
      if (st.mode === 'live') { chapter(vt); if (!st.hold) { if (!st.result && o.replay !== false) replaying = replay(vt, t); else replaying = false; callout(vt); if (!st.result) { moment(vt, st); subscribe(vt, t); } } }
      if (st.result) results(st.result, vt);
    }
    // a quick fade from black at each change of layout (and at the very start)
    const fk = 1 - (vt - modeAt) / 0.45;
    if (fk > 0) { g.globalAlpha = 1; g.fillStyle = `rgba(0,0,0,${cl(fk)})`; g.fillRect(0, 0, LW, LH); }
    if (st.fadeOut) { g.globalAlpha = 1; g.fillStyle = `rgba(0,0,0,${cl(st.fadeOut)})`; g.fillRect(0, 0, LW, LH); }
    return cv;
  }
  return { frame, canvas: cv, W: LW, H: LH, ARN, hist, log, THEME: TH, phaseOf: phaseAt0 };
}

module.exports = { create, THEMES, mmss, glass, rr, fit, out, font, bar, soft };
