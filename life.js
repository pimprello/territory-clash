// life.js: the living world over the battlefield (Rellz, 2026-12-06: "make it more realistic in terms of graphics ... add more
// elements and aspects"). The same file in all three games. Small things that live on the map whatever the battle does: birds
// crossing with their shadows, butterflies, fireflies, falling leaves, embers, snow, blowing sand, shooting stars, the wind
// over the grass, dandelion seeds, bats, magic motes, heat haze, ground mist, seagulls and dragonflies. Each map gets the ones
// that belong to it (KINDS below; a game can hand over its own list).
// Drawn in the world's weather pass, right after atmos.js (over the troops, buildings and the clouds' shadows, under the world's
// words), in the world's own units so it moves with the camera. Every creature's place is worked out from the clock alone (no
// state is kept), so a frame drawn twice, or out of order (the Shorts' cold open rewinds), is always the same.
// Looks only: its own dice (from the seed), nothing the battle reads. Shadows fall down and to the right, from the sun on the
// upper left, like every other shadow in the three games.
'use strict';

const TAU = Math.PI * 2;
// what lives where: map name -> the kinds of life on it
const GRASS = ['birds', 'butterflies', 'grass', 'seeds'];
const KINDS = {
  forest: ['birds', 'butterflies', 'leaves', 'grass'], enchanted: ['butterflies', 'leaves', 'motes', 'grass'], jungle: ['birds', 'leaves', 'butterflies', 'grass'],
  overgrown: ['birds', 'leaves', 'butterflies'], temple: ['birds', 'leaves', 'grass'], garden: ['butterflies', 'seeds', 'grass', 'birds'], castle: ['birds', 'seeds', 'grass'],
  open: GRASS, ruins: ['birds', 'grass', 'seeds'], rocks: ['birds', 'grass'], rainbow: ['butterflies', 'motes', 'grass'], candy: ['butterflies', 'motes'], sweets: ['butterflies', 'motes'],
  shroom: ['fireflies', 'motes', 'mist'], crystal: ['motes', 'birds'], clouds: ['motes', 'birds'], cloud: ['motes', 'birds'], airship: ['birds', 'motes'],
  snow: ['snow', 'birds'], frozen: ['snow'], beach: ['gulls', 'dragonflies'], island: ['gulls', 'birds', 'butterflies', 'grass', 'seeds', 'dragonflies'], sea: ['gulls'],
  desert: ['sand', 'birds', 'haze'], dunes: ['sand', 'haze'], pyramid: ['sand', 'birds'], canyon: ['sand', 'birds'],
  bombed: ['embers'], city: ['embers', 'birds'], furnace: ['embers', 'haze'], trenches: ['embers'], volcano: ['embers', 'haze'], lava: ['embers', 'haze'],
  swamp: ['fireflies', 'mist', 'dragonflies'], grave: ['fireflies', 'bats', 'mist'], graveyard: ['fireflies', 'bats', 'mist'], haunted: ['bats', 'fireflies', 'mist'],
  moon: ['stars'], galaxy: ['stars', 'motes'], neon: ['stars', 'motes'], clockwork: ['motes'], godboard: ['stars', 'motes'], shattered: ['stars'], mirror: ['motes'],
};
// what comes out as night falls (dusk, a night battle, an eclipse): the day's creatures fade out and these fade in
const NIGHT_SWAP = { birds: 'bats', butterflies: 'fireflies', dragonflies: 'fireflies', gulls: null, seeds: null, grass: null };
const DAY = new Set(['birds', 'butterflies', 'seeds', 'dragonflies', 'grass', 'gulls']);
function kindsFor(map, o = {}) {
  let ks = (o.kinds || KINDS[String(map || '').toLowerCase()] || ['birds', 'grass']).slice();
  if (o.add) for (const k of o.add) if (!ks.includes(k)) ks.unshift(k);
  if (o.drop) ks = ks.filter(k => !o.drop.includes(k));
  return [...new Set(ks)].slice(0, o.max || 5);
}

function create(seed, o = {}) {
  const hh = k => { let x = ((seed >>> 0) ^ 0x51F3A7 ^ Math.imul(k + 1, 0x9E3779B9)) >>> 0; x = Math.imul(x ^ (x >>> 16), 0x45D9F3B); x = Math.imul(x ^ (x >>> 16), 0x45D9F3B); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
  const kinds = kindsFor(o.map, o), nightKinds = o.dusk === false ? [] : [...new Set(kinds.map(k => NIGHT_SWAP[k]).filter(k => k && !kinds.includes(k)))];
  const S = o.scale || 1, dens = o.density ?? 1;
  const wa = o.wind ? Math.atan2(o.wind.y, o.wind.x) : (hh(1) - 0.5) * 1.2;   // the wind (atmos.js's, when the game hands it over)
  const wx = Math.cos(wa), wy = Math.sin(wa);
  const sun = { x: 1, y: 1.3 };                                                // shadows go down and to the right
  const N = n => Math.max(1, Math.round(n * dens));
  const wrap = (v, a, w) => a + ((((v - a) % w) + w) % w);
  // the creatures, each from its own dice
  const flocks = { period: 15 + 9 * hh(2), off: hh(3) * 30 };
  const flies = Array.from({ length: N(5) }, (_, i) => ({ u: hh(40 + i), v: hh(50 + i), ax: 40 + 70 * hh(60 + i), ay: 30 + 60 * hh(70 + i), fx: 0.21 + 0.25 * hh(80 + i), fy: 0.17 + 0.3 * hh(90 + i), ph: hh(100 + i) * TAU, col: ['#FFFFFF', '#FFD84A', '#FF9F3D', '#7EC8FF', '#E58CFF'][Math.floor(hh(110 + i) * 5)] }));
  const bugs = Array.from({ length: N(22) }, (_, i) => ({ u: hh(120 + i), v: hh(150 + i), ax: 20 + 50 * hh(180 + i), ay: 20 + 50 * hh(210 + i), fx: 0.1 + 0.2 * hh(240 + i), fy: 0.08 + 0.2 * hh(270 + i), ph: hh(300 + i) * TAU, pf: 0.6 + 1.1 * hh(330 + i) }));
  const leaves = Array.from({ length: N(12) }, (_, i) => ({ u: hh(360 + i), v: hh(380 + i), sp: 0.55 + 0.6 * hh(400 + i), ph: hh(420 + i) * TAU, sz: 0.8 + 0.5 * hh(440 + i), col: (o.leafCols || ['#D9822B', '#C4482F', '#E8B23A', '#8E5A2B', '#B7652A'])[Math.floor(hh(460 + i) * 5)] }));
  const embers = Array.from({ length: N(18) }, (_, i) => ({ u: hh(480 + i), v: hh(500 + i), sp: 0.5 + 0.8 * hh(520 + i), ph: hh(540 + i) * TAU, ash: hh(560 + i) < 0.3 }));
  const flakes = Array.from({ length: N(54) }, (_, i) => ({ u: hh(580 + i), v: hh(640 + i), z: hh(700 + i), ph: hh(760 + i) * TAU }));
  const grains = Array.from({ length: N(14) }, (_, i) => ({ u: hh(820 + i), v: hh(840 + i), sp: 0.8 + 0.8 * hh(860 + i), len: 40 + 70 * hh(880 + i), ph: hh(900 + i) }));
  const seeds = Array.from({ length: N(9) }, (_, i) => ({ u: hh(920 + i), v: hh(940 + i), sp: 0.3 + 0.4 * hh(960 + i), ph: hh(980 + i) * TAU }));
  const bats = Array.from({ length: N(5) }, (_, i) => ({ u: hh(1000 + i), v: hh(1010 + i), a: 90 + 120 * hh(1020 + i), f1: 0.35 + 0.4 * hh(1030 + i), f2: 0.7 + 0.8 * hh(1040 + i), ph: hh(1050 + i) * TAU }));
  const motes = Array.from({ length: N(20) }, (_, i) => ({ u: hh(1060 + i), v: hh(1090 + i), ph: hh(1120 + i) * TAU, sp: 0.5 + 1.2 * hh(1150 + i), col: ['#FFFFFF', '#FFE9A8', '#A8F0FF', '#FFB3EC', '#C9B6FF'][Math.floor(hh(1180 + i) * 5)] }));
  const mists = Array.from({ length: 5 }, (_, i) => ({ u: hh(1200 + i), v: hh(1210 + i), r: 0.18 + 0.14 * hh(1220 + i), sq: 0.35 + 0.2 * hh(1230 + i), a: 0.07 + 0.05 * hh(1240 + i) }));
  const gulls = Array.from({ length: N(3) }, (_, i) => ({ u: hh(1260 + i), v: hh(1270 + i), rx: 120 + 160 * hh(1280 + i), ry: 70 + 110 * hh(1290 + i), w: (0.12 + 0.1 * hh(1300 + i)) * (hh(1310 + i) < 0.5 ? 1 : -1), ph: hh(1320 + i) * TAU, flap: hh(1330 + i) * 9 }));
  const drag = Array.from({ length: N(3) }, (_, i) => ({ u: hh(1340 + i), v: hh(1350 + i), ph: hh(1360 + i) * 9 }));
  const stars = { period: 5.5 + 4 * hh(1370), off: hh(1371) * 9 };

  // a flying bird seen from above: two wings that beat (a flatter M when they're up), a small body
  function bird(g, x, y, s, beat, col, a) {
    const up = Math.sin(beat), span = s * (0.75 + 0.25 * Math.abs(up)), lift = s * 0.38 * up;
    g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = Math.max(1.4, s * 0.17); g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(x - span, y - lift); g.quadraticCurveTo(x - span * 0.45, y - s * 0.5 - lift * 0.4, x, y); g.quadraticCurveTo(x + span * 0.45, y - s * 0.5 - lift * 0.4, x + span, y - lift); g.stroke();
    g.fillStyle = col; g.beginPath(); g.ellipse(x, y + s * 0.05, s * 0.13, s * 0.22, 0, 0, TAU); g.fill();
  }
  function shadow(g, x, y, s, h, a) { g.globalAlpha = a; g.fillStyle = '#0A0F1C'; g.beginPath(); g.ellipse(x + sun.x * h, y + sun.y * h, s, s * 0.45, 0.35, 0, TAU); g.fill(); }

  const draws = {
    birds(g, R, t, K) {
      const P = flocks.period, tt = t + flocks.off, i = Math.floor(tt / P), tau = tt - i * P, D = 9.5;
      if (tau > D) return;
      const ang = wa + (hh(2000 + i) - 0.5) * 1.6, dx = Math.cos(ang), dy = Math.sin(ang), L = Math.hypot(R.w, R.h) + 300;
      const cx = R.x + R.w * (0.25 + 0.5 * hh(2100 + i)), cy = R.y + R.h * (0.2 + 0.6 * hh(2200 + i)), n = 3 + Math.floor(hh(2300 + i) * 5);
      const p = tau / D - 0.5, sp = 1.4 * S;
      for (const pass of [0, 1]) for (let j = 0; j < n; j++) {
        const row = Math.ceil(j / 2), side = j % 2 ? 1 : -1, ox = -dx * row * 34 * sp + -dy * side * row * 26 * sp, oy = -dy * row * 34 * sp + dx * side * row * 26 * sp;
        const x = cx + dx * L * p + ox + Math.sin(t * 1.3 + j) * 6, y = cy + dy * L * p + oy + Math.cos(t * 1.1 + j * 2) * 6, s = (9.5 + 2.5 * hh(2400 + i * 9 + j)) * sp;
        if (pass === 0) shadow(g, x, y, s * 0.6, 70 * S, 0.12 * K);
        else bird(g, x, y, s, t * 9.5 + j * 1.7, '#1A1E26', 0.82 * K);
      }
    },
    bats(g, R, t, K) {
      for (const b of bats) {
        const x = R.x + wrap(b.u * R.w + Math.sin(t * b.f1 + b.ph) * b.a + Math.sin(t * b.f2 * 1.7) * 30, 0, R.w) - 0, y = R.y + R.h * (0.1 + 0.8 * b.v) + Math.cos(t * b.f1 * 1.3 + b.ph) * b.a * 0.6 + Math.sin(t * b.f2 * 2.3) * 20;
        const s = 11 * S, fl = Math.sin(t * 18 + b.ph);
        shadow(g, x, y, s * 0.5, 50 * S, 0.1 * K);
        g.globalAlpha = 0.85 * K; g.fillStyle = '#14101C';
        g.beginPath(); g.moveTo(x, y - s * 0.2);
        for (const sd of [-1, 1]) { g.moveTo(x, y); g.lineTo(x + sd * s * 1.1, y - s * 0.45 * fl); g.lineTo(x + sd * s * 0.75, y + s * 0.1); g.lineTo(x + sd * s * 0.5, y - s * 0.05 * fl); g.lineTo(x + sd * s * 0.25, y + s * 0.2); g.lineTo(x, y); }
        g.fill(); g.beginPath(); g.ellipse(x, y, s * 0.16, s * 0.28, 0, 0, TAU); g.fill();
      }
    },
    butterflies(g, R, t, K) {
      for (const f of flies) {
        const x = R.x + R.w * (0.08 + 0.84 * f.u) + Math.sin(t * f.fx + f.ph) * f.ax + Math.sin(t * f.fx * 3.1) * 12, y = R.y + R.h * (0.08 + 0.84 * f.v) + Math.sin(t * f.fy + f.ph * 1.7) * f.ay + Math.cos(t * f.fy * 2.7) * 10;
        const s = 8 * S, fl = 0.25 + 0.75 * Math.abs(Math.sin(t * 13 + f.ph)), dir = Math.cos(t * f.fx + f.ph) >= 0 ? 0.4 : -0.4;
        shadow(g, x, y, s * 0.55, 16 * S, 0.12 * K);
        g.save(); g.translate(x, y); g.rotate(dir); g.globalAlpha = 0.95 * K; g.fillStyle = f.col; g.strokeStyle = 'rgba(30,20,20,0.55)'; g.lineWidth = 0.8;
        for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * s * 0.55 * fl, -s * 0.2, s * 0.55 * fl, s * 0.5, sd * 0.4, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.ellipse(sd * s * 0.42 * fl, s * 0.35, s * 0.36 * fl, s * 0.32, -sd * 0.3, 0, TAU); g.fill(); g.stroke(); }
        g.fillStyle = '#2A1E18'; g.beginPath(); g.ellipse(0, 0, s * 0.1, s * 0.55, 0, 0, TAU); g.fill(); g.restore();
      }
    },
    fireflies(g, R, t, K) {
      g.globalCompositeOperation = 'lighter';
      for (const b of bugs) {
        const x = R.x + R.w * (0.04 + 0.92 * b.u) + Math.sin(t * b.fx + b.ph) * b.ax, y = R.y + R.h * (0.04 + 0.92 * b.v) + Math.sin(t * b.fy + b.ph * 1.3) * b.ay;
        const glow = Math.max(0, Math.sin(t * b.pf + b.ph)) ** 2; if (glow < 0.04) continue;
        g.globalAlpha = 0.16 * glow * K; g.fillStyle = '#C9FF6A'; g.beginPath(); g.arc(x, y, 9 * S, 0, TAU); g.fill();
        g.globalAlpha = 0.32 * glow * K; g.beginPath(); g.arc(x, y, 4 * S, 0, TAU); g.fill();
        g.globalAlpha = 0.95 * glow * K; g.fillStyle = '#F4FFD0'; g.beginPath(); g.arc(x, y, 1.6 * S, 0, TAU); g.fill();
      }
      g.globalCompositeOperation = 'source-over';
    },
    leaves(g, R, t, K) {
      for (const l of leaves) {
        const v = 38 * S * l.sp, x = R.x + wrap(l.u * R.w + wx * v * t + Math.sin(t * 1.3 + l.ph) * 22, -40, R.w + 80), y = R.y + wrap(l.v * R.h + wy * v * t + v * 0.45 * t + Math.cos(t * 0.9 + l.ph) * 14, -40, R.h + 80);
        const s = 7.2 * S * l.sz, spin = t * 2.4 * l.sp + l.ph, flip = Math.cos(spin * 1.7);
        shadow(g, x, y, s * 0.5, 22 * S, 0.1 * K);
        g.save(); g.translate(x, y); g.rotate(spin); g.scale(1, 0.35 + 0.65 * Math.abs(flip)); g.globalAlpha = 0.92 * K; g.fillStyle = l.col;
        g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.75, s, 0); g.quadraticCurveTo(0, s * 0.75, -s, 0); g.fill();
        g.strokeStyle = 'rgba(60,30,10,0.55)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-s * 1.15, 0); g.lineTo(s * 0.9, 0); g.stroke(); g.restore();
      }
    },
    embers(g, R, t, K) {
      g.globalCompositeOperation = 'lighter';
      for (const e of embers) {
        if (e.ash) continue;
        const v = 30 * S * e.sp, life = ((t * 0.22 * e.sp + e.ph) % 1 + 1) % 1, x = R.x + wrap(e.u * R.w + wx * v * t + Math.sin(t * 2 + e.ph) * 10, 0, R.w), y = R.y + wrap(e.v * R.h + wy * v * t - v * 0.9 * t, 0, R.h);
        const a = Math.sin(life * Math.PI) * (0.6 + 0.4 * Math.sin(t * 17 + e.ph)) * K; if (a < 0.03) continue;
        g.globalAlpha = 0.25 * a; g.fillStyle = '#FF6A1A'; g.beginPath(); g.arc(x, y, 5 * S, 0, TAU); g.fill();
        g.globalAlpha = a; g.fillStyle = '#FFD27A'; g.beginPath(); g.arc(x, y, 1.5 * S, 0, TAU); g.fill();
      }
      g.globalCompositeOperation = 'source-over';
      for (const e of embers) {
        if (!e.ash) continue;
        const v = 26 * S * e.sp, x = R.x + wrap(e.u * R.w + wx * v * t + Math.sin(t * 1.4 + e.ph) * 16, 0, R.w), y = R.y + wrap(e.v * R.h + wy * v * t - v * 0.4 * t, 0, R.h);
        g.save(); g.translate(x, y); g.rotate(t * 1.5 + e.ph); g.globalAlpha = 0.5 * K; g.fillStyle = '#8B8682'; g.fillRect(-2.2 * S, -1.2 * S, 4.4 * S, 2.4 * S); g.restore();
      }
    },
    snow(g, R, t, K) {
      g.fillStyle = '#FFFFFF';
      for (const f of flakes) {
        const near = f.z > 0.7, v = (near ? 62 : 34) * S, x = R.x + wrap(f.u * R.w + wx * v * 0.6 * t + Math.sin(t * 1.1 + f.ph) * 9, 0, R.w), y = R.y + wrap(f.v * R.h + v * t + wy * v * 0.3 * t, 0, R.h);
        g.globalAlpha = (near ? 0.9 : 0.55) * K; g.beginPath(); g.arc(x, y, (near ? 2.6 : 1.5) * S, 0, TAU); g.fill();
      }
    },
    sand(g, R, t, K) {
      g.lineCap = 'round';
      for (const s of grains) {
        const v = 220 * S * s.sp, life = ((t * 0.5 * s.sp + s.ph) % 1 + 1) % 1, a = Math.sin(life * Math.PI) * K;
        const x = R.x + wrap(s.u * R.w + wx * v * t, 0, R.w), y = R.y + wrap(s.v * R.h + wy * v * t, 0, R.h), L = s.len * S;
        const lg = g.createLinearGradient(x - wx * L, y - wy * L, x, y); lg.addColorStop(0, 'rgba(238,214,160,0)'); lg.addColorStop(1, `rgba(244,224,176,${(0.42 * a).toFixed(3)})`);
        g.globalAlpha = 1; g.strokeStyle = lg; g.lineWidth = 2.2 * S; g.beginPath(); g.moveTo(x - wx * L, y - wy * L); g.lineTo(x, y); g.stroke();
      }
    },
    grass(g, R, t, K) {
      // a soft bright wave rolling across the field with the wind, every few seconds (the wind flattening the grass)
      const P = 6.5, ph = ((t / P) % 1 + 1) % 1, L = Math.abs(wx) * R.w + Math.abs(wy) * R.h + 600 * S;
      const c0x = R.x + R.w / 2 - wx * L / 2, c0y = R.y + R.h / 2 - wy * L / 2, cx = c0x + wx * L * ph, cy = c0y + wy * L * ph, W = 260 * S;
      const lg = g.createLinearGradient(cx - wx * W, cy - wy * W, cx + wx * W, cy + wy * W);
      lg.addColorStop(0, 'rgba(255,255,220,0)'); lg.addColorStop(0.5, `rgba(255,255,220,${(0.045 * K).toFixed(3)})`); lg.addColorStop(1, 'rgba(255,255,220,0)');
      g.globalAlpha = 1; g.fillStyle = lg;
      // (2026-12-08, render time) only the band the wave covers (the gradient is clear past its ends), cut to the field: a fill of
      // the whole field at 4K was a fifth of a second's work every few frames for nothing
      const D = Math.hypot(R.w, R.h);
      let P4 = [[cx - wx * W - wy * D, cy - wy * W + wx * D], [cx + wx * W - wy * D, cy + wy * W + wx * D], [cx + wx * W + wy * D, cy + wy * W - wx * D], [cx - wx * W + wy * D, cy - wy * W - wx * D]];
      for (const [ax, sg, v] of [[0, 1, R.x], [0, -1, R.x + R.w], [1, 1, R.y], [1, -1, R.y + R.h]]) {
        const out = [], inn = q => (q[ax] - v) * sg >= 0;
        for (let i = 0; i < P4.length; i++) { const A = P4[i], B = P4[(i + 1) % P4.length];
          if (inn(A)) out.push(A);
          if (inn(A) !== inn(B)) { const f = (v - A[ax]) / (B[ax] - A[ax]); out.push([A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f]); } }
        P4 = out; if (P4.length < 3) return;
      }
      g.beginPath(); g.moveTo(P4[0][0], P4[0][1]); for (let i = 1; i < P4.length; i++) g.lineTo(P4[i][0], P4[i][1]); g.closePath(); g.fill();
    },
    seeds(g, R, t, K) {
      g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 0.7;
      for (const s of seeds) {
        const v = 24 * S * s.sp, x = R.x + wrap(s.u * R.w + wx * v * t + Math.sin(t * 0.8 + s.ph) * 20, 0, R.w), y = R.y + wrap(s.v * R.h + wy * v * t + Math.cos(t * 0.6 + s.ph) * 16, 0, R.h), r = 5 * S;
        shadow(g, x, y, 2 * S, 26 * S, 0.08 * K);
        g.globalAlpha = 0.85 * K; g.beginPath();
        for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + t * 0.6 + s.ph; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
        g.stroke(); g.fillStyle = '#E9E2C8'; g.beginPath(); g.arc(x, y, 0.9 * S, 0, TAU); g.fill();
      }
    },
    motes(g, R, t, K) {
      g.globalCompositeOperation = 'lighter';
      for (const m of motes) {
        const x = R.x + R.w * (0.03 + 0.94 * m.u) + Math.sin(t * 0.3 * m.sp + m.ph) * 26, y = R.y + R.h * (0.03 + 0.94 * m.v) + Math.cos(t * 0.25 * m.sp + m.ph) * 22 - ((t * 6 * m.sp) % 40);
        const tw = Math.max(0, Math.sin(t * m.sp * 2.2 + m.ph)) ** 3; if (tw < 0.05) continue;
        const r = 5 * S * (0.6 + 0.4 * tw);
        g.globalAlpha = 0.85 * tw * K; g.fillStyle = m.col; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r * 0.22, y - r * 0.22); g.lineTo(x + r, y); g.lineTo(x + r * 0.22, y + r * 0.22); g.lineTo(x, y + r); g.lineTo(x - r * 0.22, y + r * 0.22); g.lineTo(x - r, y); g.lineTo(x - r * 0.22, y - r * 0.22); g.closePath(); g.fill();
      }
      g.globalCompositeOperation = 'source-over';
    },
    haze(g, R, t, K) {
      // heat rising: faint bright and dark bands drifting up and wavering (cheap, and it reads as the air shimmering)
      for (let k = 0; k < 4; k++) {
        const y = R.y + wrap(R.h * k / 4 - t * 22 * S, 0, R.h), hgt = 70 * S, off = Math.sin(t * 2.1 + k * 1.7) * 0.5 + 0.5, A = (0.035 + 0.025 * off) * K;
        const c = k % 2 ? '255,242,220' : '42,22,8', lg = g.createLinearGradient(0, y - hgt / 2, 0, y + hgt / 2);
        lg.addColorStop(0, `rgba(${c},0)`); lg.addColorStop(0.5, `rgba(${c},${A.toFixed(3)})`); lg.addColorStop(1, `rgba(${c},0)`);
        g.globalAlpha = 1; g.fillStyle = lg; g.fillRect(R.x, y - hgt / 2, R.w, hgt);
      }
    },
    mist(g, R, t, K) {
      const span = Math.max(R.w, R.h);
      for (const m of mists) {
        const rad = m.r * span, W2 = R.w + rad * 2, H2 = R.h + rad * 2;
        const x = R.x - rad + wrap(m.u * W2 + wx * 9 * S * t, 0, W2), y = R.y - rad + wrap(m.v * H2 + wy * 9 * S * t, 0, H2);
        g.save(); g.translate(x, y); g.scale(1, m.sq);
        const gr = g.createRadialGradient(0, 0, rad * 0.05, 0, 0, rad); gr.addColorStop(0, `rgba(226,232,240,${(m.a * K).toFixed(3)})`); gr.addColorStop(1, 'rgba(226,232,240,0)');
        g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(-rad, -rad, rad * 2, rad * 2); g.restore();
      }
    },
    gulls(g, R, t, K) {
      for (const q of gulls) {
        const a = t * q.w * TAU / 6 + q.ph, cx = R.x + R.w * (0.15 + 0.7 * q.u), cy = R.y + R.h * (0.12 + 0.76 * q.v), x = cx + Math.cos(a) * q.rx, y = cy + Math.sin(a) * q.ry;
        const s = 15 * S, beat = ((t + q.flap) % 4) < 0.9 ? t * 8 : Math.PI * 0.08;
        shadow(g, x, y, s * 0.6, 90 * S, 0.1 * K);
        bird(g, x, y, s, beat, '#F4F6F8', 0.95 * K);
        g.globalAlpha = 0.9 * K; g.fillStyle = '#5C6670'; g.beginPath(); g.arc(x - s * 0.95, y, s * 0.12, 0, TAU); g.arc(x + s * 0.95, y, s * 0.12, 0, TAU); g.fill();
      }
    },
    dragonflies(g, R, t, K) {
      for (const d of drag) {
        // dart, hover, dart: a new spot every 1.6 s, reached in a quick dash
        const P = 1.6, i = Math.floor((t + d.ph) / P), f = Math.min(1, ((t + d.ph) - i * P) / 0.35), e = f * f * (3 - 2 * f);
        const px = hh(3000 + i * 7 + d.ph * 100), py = hh(3001 + i * 7 + d.ph * 100), qx = hh(3000 + (i - 1) * 7 + d.ph * 100), qy = hh(3001 + (i - 1) * 7 + d.ph * 100);
        const bx = R.x + R.w * (0.1 + 0.8 * d.u), by = R.y + R.h * (0.1 + 0.8 * d.v), x = bx + ((qx + (px - qx) * e) - 0.5) * 220 * S, y = by + ((qy + (py - qy) * e) - 0.5) * 160 * S;
        const s = 9.5 * S, ang = Math.atan2(py - qy, px - qx), fl = 0.5 + 0.5 * Math.sin(t * 60);
        shadow(g, x, y, s * 0.4, 18 * S, 0.1 * K);
        g.save(); g.translate(x, y); g.rotate(ang); g.globalAlpha = 0.55 * K * (0.6 + 0.4 * fl); g.fillStyle = '#D8F4FF';
        for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(s * 0.15, sd * s * 0.42, s * 0.18, s * 0.45, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(-s * 0.12, sd * s * 0.38, s * 0.15, s * 0.4, 0, 0, TAU); g.fill(); }
        g.globalAlpha = 0.95 * K; g.fillStyle = '#1E8FA8'; g.fillRect(-s * 0.9, -s * 0.07, s * 1.2, s * 0.14); g.fillStyle = '#0F4F5E'; g.beginPath(); g.arc(s * 0.38, 0, s * 0.15, 0, TAU); g.fill(); g.restore();
      }
    },
    stars(g, R, t, K) {
      const P = stars.period, tt = t + stars.off, i = Math.floor(tt / P), tau = tt - i * P, D = 0.75; if (tau > D) return;
      const p = tau / D, x0 = R.x + R.w * (0.1 + 0.8 * hh(4000 + i)), y0 = R.y + R.h * (0.05 + 0.6 * hh(4100 + i)), ang = 0.35 + 0.5 * hh(4200 + i), dir = hh(4300 + i) < 0.5 ? 1 : -1;
      const L = 420 * S, x = x0 + Math.cos(ang) * dir * L * p, y = y0 + Math.sin(ang) * L * p, tl = 160 * S * Math.min(1, p * 3), a = Math.sin(p * Math.PI) * K;
      g.globalCompositeOperation = 'lighter';
      const lg = g.createLinearGradient(x - Math.cos(ang) * dir * tl, y - Math.sin(ang) * tl, x, y); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(1, `rgba(255,255,255,${(0.9 * a).toFixed(3)})`);
      g.globalAlpha = 1; g.strokeStyle = lg; g.lineWidth = 2.4 * S; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - Math.cos(ang) * dir * tl, y - Math.sin(ang) * tl); g.lineTo(x, y); g.stroke();
      g.globalAlpha = 0.9 * a; g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x, y, 2.4 * S, 0, TAU); g.fill();
      g.globalCompositeOperation = 'source-over';
    },
  };
  // rain on the ground: rings spreading where drops land (a world-space touch under the screen's own rain streaks)
  draws.ripples = (g, R, t, K) => {
    g.lineWidth = 1.2 * S;
    for (let i = 0; i < 26; i++) {
      const P = 0.75 + 0.5 * hh(5000 + i), tt = t + hh(5100 + i) * P, c = Math.floor(tt / P), f = (tt - c * P) / P;
      const x = R.x + R.w * hh(5200 + i * 131 + c * 7), y = R.y + R.h * hh(5300 + i * 131 + c * 7), r = (2 + 11 * f) * S;
      g.globalAlpha = 0.35 * (1 - f) * K; g.strokeStyle = '#DCEBFF'; g.beginPath(); g.ellipse(x, y, r, r * 0.6, 0, 0, TAU); g.stroke();
    }
  };
  // the sea round an island (op.box: the land's box, so nothing sails through it): little sailing ships with wakes, fish that
  // jump now and then, and whitecaps that come and go
  const lanes = box => box ? [{ y: box.y0 - 95, dir: 1 }, { y: box.y1 + 95, dir: -1 }, { y: box.y0 - 210, dir: -1 }] : [{ y: 0.15, dir: 1, f: true }, { y: 0.85, dir: -1, f: true }];
  const outside = (box, x, y, m = 70) => !box || x < box.x0 - m || x > box.x1 + m || y < box.y0 - m || y > box.y1 + m;
  draws.ships = (g, R, t, K, op) => {
    const L = lanes(op.box);
    for (let i = 0; i < Math.min(3, L.length); i++) {
      const ln = L[i], sp = (9 + 7 * hh(5400 + i)) * S, W2 = R.w + 300, x = R.x - 150 + wrap(hh(5410 + i) * W2 + ln.dir * sp * t, 0, W2), y = (ln.f ? R.y + R.h * ln.y : ln.y) + Math.sin(t * 0.5 + i) * 6;
      const s = (20 + 6 * hh(5420 + i)) * S, bob = Math.sin(t * 2.2 + i * 2) * 0.06, d = ln.dir;
      g.save(); g.translate(x, y); g.rotate(bob);
      // the wake: two widening lines behind the stern, fading
      g.globalAlpha = 0.5 * K; g.strokeStyle = '#F2FBFF'; g.lineWidth = 2 * S; g.lineCap = 'round';
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(-d * s * 0.9, sd * s * 0.12); g.quadraticCurveTo(-d * s * 2.2, sd * s * 0.35, -d * s * 3.6, sd * s * 0.75); g.stroke(); }
      g.globalAlpha = 0.25 * K; g.beginPath(); g.moveTo(-d * s * 1.1, 0); g.lineTo(-d * s * 2.8, 0); g.stroke();
      // the shadow, the hull, the deck, the sail (seen from above, leaning a little with the wind)
      g.globalAlpha = 0.22 * K; g.fillStyle = '#04121C'; g.beginPath(); g.ellipse(s * 0.18, s * 0.3, s * 1.05, s * 0.36, 0, 0, TAU); g.fill();
      g.globalAlpha = K; g.fillStyle = '#6B4426'; g.beginPath(); g.moveTo(d * s * 1.1, 0); g.quadraticCurveTo(d * s * 0.4, -s * 0.42, -d * s * 0.95, -s * 0.3); g.lineTo(-d * s * 0.95, s * 0.3); g.quadraticCurveTo(d * s * 0.4, s * 0.42, d * s * 1.1, 0); g.fill();
      g.fillStyle = '#A9773F'; g.beginPath(); g.ellipse(0, 0, s * 0.7, s * 0.2, 0, 0, TAU); g.fill();
      g.fillStyle = hh(5430 + i) < 0.5 ? '#FFFDF4' : '#F3E3C3'; g.strokeStyle = 'rgba(60,40,20,0.5)'; g.lineWidth = 1;
      g.beginPath(); g.moveTo(d * s * 0.05, -s * 0.05); g.quadraticCurveTo(-d * s * 0.2 + wx * s * 0.2, -s * 0.95, -d * s * 0.62, -s * 0.12); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#4A2E18'; g.beginPath(); g.arc(d * s * 0.05, 0, s * 0.07, 0, TAU); g.fill();
      g.restore();
    }
  };
  draws.fish = (g, R, t, K, op) => {
    const P = 3.4, i = Math.floor(t / P), f = (t - i * P) / 0.9; if (f > 1.6) return;
    let x = R.x + R.w * hh(5500 + i), y = R.y + R.h * hh(5600 + i);
    for (let k = 0; k < 6 && !outside(op.box, x, y, 90); k++) { x = R.x + R.w * hh(5700 + i * 11 + k); y = R.y + R.h * hh(5800 + i * 11 + k); }
    if (!outside(op.box, x, y, 90)) return;
    const s = 9 * S, d = hh(5900 + i) < 0.5 ? 1 : -1;
    if (f <= 1) {   // the leap: an arc out of the water and back in
      const px = x + d * (f - 0.5) * 50 * S, py = y - Math.sin(f * Math.PI) * 26 * S, ang = Math.atan2(-Math.cos(f * Math.PI) * 26, d * 50) ;
      g.globalAlpha = 0.18 * K; g.fillStyle = '#04121C'; g.beginPath(); g.ellipse(px + 6 * S, y + 4 * S, s * 0.8, s * 0.3, 0, 0, TAU); g.fill();
      g.save(); g.translate(px, py); g.rotate(ang); g.globalAlpha = K; g.fillStyle = '#C8D6DE';
      g.beginPath(); g.ellipse(0, 0, s, s * 0.36, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-s * 0.8, 0); g.lineTo(-s * 1.35, -s * 0.38); g.lineTo(-s * 1.35, s * 0.38); g.closePath(); g.fill();
      g.fillStyle = '#7F98A8'; g.beginPath(); g.ellipse(s * 0.1, -s * 0.12, s * 0.7, s * 0.12, 0, 0, TAU); g.fill(); g.restore();
    }
    // the splashes where it left the water and where it went back in
    g.strokeStyle = '#F2FBFF'; g.lineWidth = 1.6 * S;
    for (const [sx, at] of [[x - d * 25 * S, 0], [x + d * 25 * S, 1]]) {
      const q = (f - at) / 0.6; if (q < 0 || q > 1) continue;
      g.globalAlpha = 0.6 * (1 - q) * K; g.beginPath(); g.ellipse(sx, y, (4 + 14 * q) * S, (2 + 6 * q) * S, 0, 0, TAU); g.stroke();
    }
  };
  draws.whitecaps = (g, R, t, K, op) => {
    g.strokeStyle = '#FFFFFF'; g.lineCap = 'round'; g.lineWidth = 2.4 * S;
    for (let i = 0; i < 16; i++) {
      const P = 2.2 + 1.4 * hh(6000 + i), tt = t + hh(6100 + i) * P, c = Math.floor(tt / P), f = (tt - c * P) / P;
      const x = R.x + R.w * hh(6200 + i * 37 + c * 5), y = R.y + R.h * hh(6300 + i * 37 + c * 5); if (!outside(op.box, x, y, 110)) continue;
      const a = Math.sin(f * Math.PI) * 0.5 * K, L = (10 + 14 * hh(6400 + i)) * S;
      g.globalAlpha = a; g.beginPath(); g.moveTo(x - wx * L, y - wy * L * 0.4); g.quadraticCurveTo(x, y - 3 * S, x + wx * L, y + wy * L * 0.4); g.stroke();
    }
  };
  // the order things sit in: what's on or near the ground first, then what flies low, then what flies high
  const ORDER = ['whitecaps', 'fish', 'ships', 'ripples', 'grass', 'mist', 'haze', 'sand', 'snow', 'leaves', 'seeds', 'dragonflies', 'butterflies', 'fireflies', 'motes', 'embers', 'bats', 'gulls', 'birds', 'stars'];
  // R: the field { x, y, w, h } in world units; t: the clock (s); k: 0..1 (how much to show); op.clip false: no edge
  // op.night: 0..1 (or true), how far night has fallen: the day's creatures fade out and the night's fade in
  // op.only: draw only these kinds (Territory draws the land's creatures inside the coast and the sea's under the land)
  function draw(g, R, t, k = 1, op = {}) {
    const K = Math.max(0, Math.min(1, k)); if (K <= 0.01) return;
    const n = op.night === true ? 1 : Math.max(0, Math.min(1, +op.night || 0));
    g.save();
    if (op.clip !== false) { g.beginPath(); g.rect(R.x, R.y, R.w, R.h); g.clip(); }
    for (const name of ORDER) {
      if (op.only && !op.only.includes(name)) continue;
      const kk = kinds.includes(name) ? K * (DAY.has(name) ? 1 - n : 1) : nightKinds.includes(name) ? K * n : 0;
      if (kk < 0.02 || !draws[name]) continue;
      try { draws[name](g, R, t, kk, op); } catch (e) { /* a creature never stops a frame */ }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    g.restore();
  }
  return { draw, kinds, nightKinds };
}

module.exports = { create, KINDS, kindsFor };
