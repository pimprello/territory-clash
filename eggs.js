// Easter eggs (Rellz, 2026-12-02: "duck should be placed in the map like easter egg not on the screen more easter eggs"). The same
// file in all three Clash games. The golden duck and a few more little secrets live IN the map: each game hands over the free
// places on its map (o.spot / o.free: never on a path, a pad, a rock, a fire or a castle; out at sea for Territory Clash) and calls
// draw() in its world pass, so an egg sits on the ground under the troops, in the map's own light (atmos.js and post.js go over
// it), with its shadow falling down and to the right from the sun, and it moves with the camera. Nothing here is ever drawn over
// the screen. Its own dice (seed ^ 0xE66E66), never the battle's; looks and one soft quack only.
//   the duck     always one: golden, or a rare rainbow one (one in ten). It floats in a puddle or out at sea where the map has
//                water, or sits on the ground, tucked beside a rock or a bush when one is near. Once the fight is on, the first
//                time it is on screen it wakes up: a hop, a flap and a soft quack (a clue for anyone listening)
//   the others   two more in a Short, four in a long battle, from what the map can hide: a sleeping cat, a fairy ring, buried
//                treasure, a very slow snail (it crosses a little of the map over the whole video), a garden gnome, a message in a
//                bottle, a frog on a lily pad (in a puddle), a sea monster's tentacle, a sea turtle (it swims), a sunken ship (at
//                sea), a crashed UFO (rare), a visitor from another Clash channel, and on a holiday that holiday's egg
//   the truth    the description lists only the eggs that were really on screen, in the part of the frame every phone shows, for
//                a second or more (seen()); a title that names the duck asks seen('duck') first
'use strict';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function rng(s) { s = s >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function stir(x) { let h = x >>> 0; h = Math.imul(h ^ (h >>> 16), 0x85EBCA6B) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35) >>> 0; return (h ^ (h >>> 16)) >>> 0; }
// a hump from 0 to 1 and back, `len` seconds long, once every `every` seconds (ph shifts it, so no two eggs move together)
const pulse = (t, ph, every, len) => { const k = ((t + ph / TAU * every) % every + every) % every / len; return k <= 1 ? Math.sin(k * Math.PI) : 0; };

// what can be hidden, where (in order of preference), and what the description calls it
const EGG = {
  duck: { hab: ['puddle', 'sea', 'land'] },
  cat: { hab: ['land'], name: 'a sleeping cat' },
  shrooms: { hab: ['land'], name: 'a fairy ring' },
  chest: { hab: ['land'], name: 'buried treasure' },
  snail: { hab: ['land'], name: 'a very slow snail', moves: 70 },
  gnome: { hab: ['land'], name: 'a garden gnome' },
  bottle: { hab: ['sea', 'puddle', 'land'], name: 'a message in a bottle' },
  frog: { hab: ['puddle'], name: 'a frog on a lily pad' },
  tentacle: { hab: ['sea'], name: 'a sea monster\'s tentacle' },
  turtle: { hab: ['sea'], name: 'a sea turtle', moves: 120 },
  wreck: { hab: ['sea'], name: 'a sunken ship' },
  ufo: { hab: ['land'], name: 'a crashed UFO' },
  visitor: { hab: ['land', 'sea'] },
  holiday: { hab: ['land', 'sea'] },
  // (2026-12-06, Rellz: "add more elements") more secrets; `when` keeps an egg to the battles it fits (o: create's options)
  fox: { hab: ['land'], name: 'a fox peeking out of a bush' },
  mole: { hab: ['land'], name: 'a mole popping out of its molehill' },
  snowman: { hab: ['land'], name: 'a little snowman', when: o => o.month === 11 || /^(snow|frozen|frostwild)$/.test(o.map || '') },
  campfire: { hab: ['land'], name: 'a campfire with a toasting marshmallow' },
  picnic: { hab: ['land'], name: 'a picnic' },
  ghost: { hab: ['land', 'sea'], name: 'a friendly ghost', when: o => !!o.night },
  pebbles: { hab: ['land'], name: 'GG spelled out in pebbles' },
  whale: { hab: ['sea'], name: 'a whale' },
  ring: { hab: ['sea', 'puddle'], name: 'a rubber ring' },
  lighthouse: { hab: ['sea'], name: 'a tiny lighthouse' },
  ghostship: { hab: ['sea'], name: 'a ghost ship', when: o => !!o.night },
  fin: { hab: ['sea'], name: 'a shark fin', moves: 140 },
  // (2026-12-07, UPGRADES R058) the snowman's floating version, for an island whose eggs are all at sea
  berg: { hab: ['sea'], name: 'a snowman on an iceberg', when: o => o.month === 11 || /^(snow|frozen|frostwild)$/.test(o.map || '') },
};
const POOL = [['cat', 3], ['shrooms', 3], ['chest', 3], ['snail', 2.2], ['gnome', 2.2], ['bottle', 1.8], ['frog', 3], ['tentacle', 3], ['turtle', 2.6], ['wreck', 2.6], ['ufo', 0.6], ['visitor', 1.5],
  ['fox', 2.4], ['mole', 2.2], ['snowman', 3], ['campfire', 2], ['picnic', 2], ['ghost', 3], ['pebbles', 1.4], ['whale', 2.6], ['ring', 2], ['lighthouse', 2], ['ghostship', 2.4], ['fin', 2.6], ['berg', 3]];
// the other channels' visitors: Tower Clash's little tower (violet), Territory Clash's keep (emerald), Army Clash's toy soldier (sky blue)
const VISIT = { tower: ['soldier', 'castle'], army: ['tower', 'castle'], territory: ['soldier', 'tower'] };
const VNAME = { tower: 'a tiny tower from Tower Clash', castle: 'a tiny castle from Territory Clash', soldier: 'a toy soldier from Army Clash' };
// a holiday's egg, on its days only (holiday.js keys); the ones that float can hide at sea too
const HOLI = { christmas: 'present', halloween: 'pumpkin', easter: 'nest', valentine: 'heart', stpatrick: 'clover', newyear: 'hat', newyearseve: 'hat', bonfire: 'sparkler', aprilfools: 'cushion', eidfitr: 'lantern', eidadha: 'lantern', summer: 'icecream' };
const HNAME = { present: 'a Christmas present', pumpkin: 'a jack-o\'-lantern', nest: 'a nest of Easter eggs', heart: 'a heart balloon', clover: 'a four-leaf clover', hat: 'a party hat', sparkler: 'a sparkler', cushion: 'a whoopee cushion', lantern: 'a festive lantern', icecream: 'a dropped ice cream' };
const FLOATS = new Set(['present', 'pumpkin', 'heart', 'hat', 'lantern']);

function create(o = {}) {
  const R = rng(stir((o.seed >>> 0) ^ 0xE66E66)), list = [], T = Math.max(10, o.T || 60), rs = o.rs || 1;
  const font = o.font || ((s, w = 800) => `${w} ${s}px sans-serif`);
  const A = Object.assign({ x0: 100, y0: 200, x1: 980, y1: 1540 }, o.area || {}), column = o.column !== false, minSeen = o.minSeen ?? 1;
  const D = Object.assign({ from: 8, to: T * 0.8 }, o.duck || {});
  let lastTv = null;
  const nameOf = e => e.kind === 'duck' ? (e.rainbow ? 'a RARE rainbow duck' : 'a golden duck') : e.kind === 'visitor' ? VNAME[e.who] : e.kind === 'holiday' ? HNAME[e.which] : EGG[e.kind].name;
  // a place for an egg: the game's, not too close to another egg (or to where a moving one is going)
  function place(kind, extra = {}) {
    for (const hab of EGG[kind].hab) {
      if (kind === 'holiday' && hab === 'sea' && !FLOATS.has(extra.which)) continue;
      for (let tries = 0; tries < 8; tries++) {
        const p = o.spot && o.spot(hab, R); if (!p) break;
        if (list.some(q => Math.hypot(q.x0 - p.x, q.y0 - p.y) < (o.apart ?? 150) || (q.x1 !== undefined && Math.hypot(q.x1 - p.x, q.y1 - p.y) < (o.apart ?? 150)))) continue;
        const e = Object.assign({ kind, hab, x0: p.x, y0: p.y, x: p.x, y: p.y, s: (o.scale ?? 1) * (p.s ?? 1), ph: R() * TAU, flip: R() < 0.5, seen: 0, firstSeen: null }, extra);
        const mv = EGG[kind].moves;
        if (mv) {   // a slow traveller: a way whose middle and far end are free too
          let ok = false;
          for (let i = 0; i < 10 && !ok; i++) {
            const a = R() * TAU, x1 = p.x + Math.cos(a) * mv * e.s, y1 = p.y + Math.sin(a) * mv * e.s * 0.75;
            if (!o.free || (o.free(hab, x1, y1) && o.free(hab, (p.x + x1) / 2, (p.y + y1) / 2))) { e.x1 = x1; e.y1 = y1; ok = true; }
          }
          if (!ok) continue;
        }
        return e;
      }
    }
    return null;
  }
  if (o.on !== false && o.spot) {
    const want = Math.max(1, o.n ?? 3), used = new Set(['duck', 'holiday']);
    const duck = place('duck', { rainbow: !o.golden && R() < (o.rainbow ?? 0.1), kids: R() < (o.ducklings ?? 0.5) ? 2 + Math.floor(R() * 3) : 0 });
    if (duck) list.push(duck);
    const hk = HOLI[o.holiday];
    if (hk) { const e = place('holiday', { which: hk }); if (e) list.push(e); }
    for (let guard = 0; list.length < want && guard < 30; guard++) {
      const avail = POOL.filter(([k]) => !used.has(k) && (!EGG[k].when || EGG[k].when(o)));
      if (!avail.length) break;
      let r = R() * avail.reduce((s, [, w]) => s + w, 0), kind = avail[avail.length - 1][0];
      for (const [k, w] of avail) { r -= w; if (r <= 0) { kind = k; break; } }
      used.add(kind);
      const extra = kind === 'visitor' ? { who: (VISIT[o.self] || VISIT.army)[Math.floor(R() * 2)] } : {};
      const e = place(kind, extra); if (e) list.push(e);
    }
  }

  // drawn in the game's world pass, under the troops, with the world's transform on (the egg's place is in world units).
  // opt.track false: a picture that isn't the video's running battle (a cold open's flash-forward): drawn, but not counted as seen;
  // opt.hide(x, y): true where the ground is covered (lava), and the egg there is neither drawn nor counted
  function draw(g, tv, opt = {}) {
    if (!list.length) return;
    const track = opt.track !== false, dt = !track || lastTv == null ? 0 : clamp(tv - lastTv, 0, 0.1); if (track) lastTv = tv;
    const m = g.getTransform ? g.getTransform() : null;
    for (const e of list) {
      if (e.x1 !== undefined) { const k = clamp(tv / T, 0, 1); e.x = e.x0 + (e.x1 - e.x0) * k; e.y = e.y0 + (e.y1 - e.y0) * k; }
      // (2026-12-08) opt.hide(x, y): an egg under something that covers the ground (lava) is neither drawn nor counted as seen
      if (opt.hide && opt.hide(e.x, e.y)) continue;
      // where it is on screen (1080x1920 units): counted as seen only inside the part of the frame every phone shows
      if (m && track) {
        const sx = (m.a * e.x + m.c * e.y + m.e) / rs, sy = (m.b * e.x + m.d * e.y + m.f) / rs, z = Math.hypot(m.a, m.b) / rs;
        const vis = sx > A.x0 && sx < A.x1 && sy > A.y0 && sy < A.y1 && !(column && sx > 860 && sy > 900) && z > 0.4;
        if (vis) { e.seen += dt; if (e.firstSeen == null) e.firstSeen = tv; }
        // the duck wakes up the first time it is on screen once the fight is on (and not in the last seconds)
        if (e.kind === 'duck' && e.wakeAt == null && vis && tv >= D.from && tv <= D.to) e.wakeAt = tv;
      }
      g.save(); g.translate(e.x, e.y); g.scale(e.s, e.s);
      try { ART[e.kind === 'holiday' ? e.which : e.kind](g, tv, e, font); } finally { g.restore(); }
    }
  }

  return {
    list,
    draw,
    // the time the duck may wake up in (video seconds), once the game knows when its fight starts and ends
    duckWindow(from, to) { D.from = from; D.to = to; },
    seen: kind => list.some(e => e.kind === kind && e.seen >= minSeen),
    // the description's line: only what was really on screen long enough to spot
    line(long = false) {
      const s = list.filter(e => e.seen >= minSeen).sort((a, b) => (a.kind === 'duck' ? -1 : 0) - (b.kind === 'duck' ? -1 : 0));
      if (!s.length) return '';
      const n = s.map(nameOf), join = n.length === 1 ? n[0] : `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}`;
      const where = long ? 'this battlefield' : 'this map';
      return s.length === 1 ? `🥚 Easter egg: ${join} is hidden on ${where}. Spotted it? Comment the time!`
        : `🥚 ${s.length} Easter eggs are hidden on ${where}: ${join}. Found them all? Comment the times you spotted them!`;
    },
    // a soft quack as the duck wakes up (commentary.js mixes it like the fun layer's stings)
    stings() { const d = list.find(e => e.kind === 'duck' && e.wakeAt != null); return d ? [{ t: d.wakeAt + 0.12, file: 'fun/quack.wav', gain: 0.45 }] : []; },
    meta() { return list.map(e => ({ kind: e.kind === 'holiday' ? e.which : e.kind === 'visitor' ? `visitor:${e.who}` : e.kind, rainbow: e.rainbow || undefined, at: [Math.round(e.x0), Math.round(e.y0)], seen: +e.seen.toFixed(1), first: e.firstSeen == null ? undefined : +e.firstSeen.toFixed(1), wake: e.wakeAt == null ? undefined : +e.wakeAt.toFixed(1) })); },
  };
}

// ---------- the art: each drawn round (0, 0), where it meets the ground or the water, about 30 px across ----------
// a soft shadow, cast down and to the right by the sun on the upper left (atmos.js)
function shade(g, rx, ry, a = 0.3) { g.fillStyle = `rgba(12,9,4,${a})`; g.beginPath(); g.ellipse(rx * 0.25, ry * 0.45, rx, ry, 0, 0, TAU); g.fill(); }
// rings spreading on the water round something afloat
function ripples(g, t, r, ph) {
  g.lineWidth = 1.5;
  for (let i = 0; i < 2; i++) {
    const k = ((t * 0.42 + ph / TAU + i * 0.5) % 1 + 1) % 1, z = 0.85 + k * 0.9;
    g.strokeStyle = `rgba(235,250,255,${(0.5 * (1 - k)).toFixed(3)})`; g.beginPath(); g.ellipse(0, 1, r * z, r * 0.36 * z, 0, 0, TAU); g.stroke();
  }
}
function glint(g, x, y, r, a) {
  if (a <= 0) return;
  g.save(); g.globalAlpha *= a; g.fillStyle = '#FFFFFF'; g.beginPath();
  for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.28 : r, an = i / 8 * TAU; g.lineTo(x + Math.cos(an) * q, y + Math.sin(an) * q); }
  g.closePath(); g.fill(); g.restore();
}
function rrp(g, x, y, w, h, r) { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
// a little pennant on a pole, waving
function pennant(g, x, y, h, col, t, ph) {
  g.strokeStyle = '#2B2118'; g.lineWidth = 1.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke();
  const w = Math.sin(t * 4 + ph) * 1.6;
  g.beginPath(); g.moveTo(x, y - h); g.quadraticCurveTo(x + 5, y - h + 1 + w, x + 10, y - h + 3 + w * 1.3); g.quadraticCurveTo(x + 5, y - h + 5 + w, x, y - h + 6.5); g.closePath();
  g.fillStyle = col; g.fill(); g.lineWidth = 0.9; g.stroke();
}

const ART = {
  duck(g, t, e) {
    const water = e.hab !== 'land', k = e.wakeAt != null ? (t - e.wakeAt) / 1.1 : -1, waking = k >= 0 && k <= 1;
    const hop = waking ? Math.sin(k * Math.PI) * 11 : 0, flap = waking ? Math.sin(k * Math.PI * 7) : 0;
    if (water) ripples(g, t, 17, e.ph); else shade(g, 13 - hop * 0.3, 4.5, 0.3 - hop * 0.012);
    g.save();
    g.translate(0, water ? Math.sin(t * 1.8 + e.ph) * 1.1 - hop : -7 - hop);
    if (e.flip) g.scale(-1, 1);
    g.scale(0.6, 0.6); if (water) g.rotate(Math.sin(t * 1.2 + e.ph) * 0.05);
    if (water) { g.save(); g.beginPath(); g.rect(-40, -60, 80, 70); g.clip(); }   // (the water line: it floats, half in)
    g.lineJoin = 'round'; g.lineWidth = 3; g.strokeStyle = '#2A1A05';
    const body = e.rainbow ? `hsl(${Math.round((t * 90 + e.ph * 50) % 360)},92%,62%)` : '#FFC93C';
    g.beginPath(); g.ellipse(0, 4, 20, 13, 0, 0, TAU); g.fillStyle = body; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-18, 0); g.quadraticCurveTo(-27, -8, -21, 6); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.arc(9, -10, 10, 0, TAU); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(17, -11); g.quadraticCurveTo(28, -10, 26, -5); g.quadraticCurveTo(21, -3, 17, -6); g.closePath(); g.fillStyle = '#FB923C'; g.fill(); g.stroke();
    g.beginPath(); g.arc(11, -12, 2.2, 0, TAU); g.fillStyle = '#2A1A05'; g.fill();
    g.save(); g.translate(-3, 2); g.rotate(-0.3 - Math.max(0, flap) * 0.9); g.beginPath(); g.ellipse(-2, 0, 10, 5.5, 0, 0, TAU); g.fillStyle = e.rainbow ? 'rgba(255,255,255,0.55)' : '#FFE08A'; g.fill(); g.lineWidth = 2; g.stroke(); g.restore();
    if (water) { g.restore(); g.strokeStyle = 'rgba(235,250,255,0.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-22, 10); g.lineTo(20, 10); g.stroke(); }
    g.restore();
    glint(g, 4, -20, 6, pulse(t, e.ph, 3.1, 0.55));   // now and then, so it reads as golden
    // (2026-12-06) her ducklings, in a little line behind her, each bobbing in its own time
    for (let i = 0; i < (e.kids || 0); i++) {
      const dx = (e.flip ? 1 : -1) * (19 + i * 12), dy = 4 + (i % 2) * 3, bob = water ? Math.sin(t * 2.4 + e.ph + i * 1.3) * 0.9 : -Math.abs(Math.sin(t * 5 + i * 1.7)) * 1.6;
      g.save(); g.translate(dx, dy + bob); if (e.flip) g.scale(-1, 1);
      if (water) ripples(g, t + i * 0.3, 7, e.ph + i); else shade(g, 5, 2, 0.25);
      g.translate(0, water ? 0 : -3); g.lineWidth = 1.2; g.strokeStyle = '#2A1A05';
      g.beginPath(); g.ellipse(0, 0, 6, 4, 0, 0, TAU); g.fillStyle = '#FFE36E'; g.fill(); g.stroke();
      g.beginPath(); g.arc(3.5, -3.5, 3.2, 0, TAU); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(6.4, -3.8); g.lineTo(9, -3.2); g.lineTo(6.4, -2.4); g.closePath(); g.fillStyle = '#FB923C'; g.fill();
      g.fillStyle = '#2A1A05'; g.beginPath(); g.arc(4.2, -4.2, 0.7, 0, TAU); g.fill();
      g.restore();
    }
  },
  cat(g, t, e, font) {
    shade(g, 17, 5.5);
    g.save(); if (e.flip) g.scale(-1, 1);
    g.lineCap = 'round'; g.lineJoin = 'round';
    const fl = pulse(t, e.ph, 5.5, 0.8);   // the tail flicks now and then
    g.beginPath(); g.moveTo(12, -4); g.quadraticCurveTo(18, 5, 4, 3.5); g.quadraticCurveTo(-5, 3, -9 + fl * 3, 0.5 - fl * 7);
    g.lineWidth = 6.5; g.strokeStyle = '#3B2414'; g.stroke(); g.lineWidth = 4.2; g.strokeStyle = '#EE9A45'; g.stroke();
    g.beginPath(); g.ellipse(2, -6.5, 13.5, 9.5, 0, 0, TAU); g.fillStyle = '#EE9A45'; g.fill(); g.lineWidth = 1.8; g.strokeStyle = '#3B2414'; g.stroke();
    g.strokeStyle = '#B85F1C'; g.lineWidth = 1.8;
    for (const sx of [1, 6, 11]) { g.beginPath(); g.moveTo(sx, -15.2); g.quadraticCurveTo(sx + 2, -11, sx + 0.5, -8); g.stroke(); }
    const hx = -9.5, hy = -7.5;
    g.fillStyle = '#EE9A45'; g.strokeStyle = '#3B2414'; g.lineWidth = 1.6;
    g.beginPath(); g.moveTo(hx - 6.5, hy - 2); g.lineTo(hx - 5.5, hy - 11); g.lineTo(hx - 0.5, hy - 6); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(hx + 1, hy - 6.5); g.lineTo(hx + 5, hy - 11.5); g.lineTo(hx + 6.5, hy - 2.5); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.arc(hx, hy, 7, 0, TAU); g.fill(); g.stroke();
    g.strokeStyle = '#3B2414'; g.lineWidth = 1.2;
    g.beginPath(); g.arc(hx - 2.7, hy - 0.6, 1.7, 0.15 * Math.PI, 0.85 * Math.PI); g.moveTo(hx + 4, hy - 0.4); g.arc(hx + 2.5, hy - 0.6, 1.7, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    g.fillStyle = '#F48FA0'; g.beginPath(); g.moveTo(hx - 1.3, hy + 2); g.lineTo(hx + 1.1, hy + 2); g.lineTo(hx - 0.1, hy + 3.4); g.closePath(); g.fill();
    g.restore();
    // a little z drifting up now and then (asleep)
    const zk = ((t + e.ph) % 3.6) / 3.6;
    if (zk < 0.8) {
      const a = Math.sin(zk / 0.8 * Math.PI), zx = (e.flip ? 9.5 : -9.5) + (e.flip ? 1 : -1) * (4 + zk * 6);
      g.save(); g.globalAlpha *= a * 0.9; g.font = font(10 + zk * 3, 800); g.textAlign = 'center'; g.lineJoin = 'round';
      g.lineWidth = 2.6; g.strokeStyle = '#1E293B'; g.strokeText('z', zx, -18 - zk * 14); g.fillStyle = '#FFFFFF'; g.fillText('z', zx, -18 - zk * 14); g.restore();
    }
  },
  shrooms(g, t, e) {
    const glow = 0.55 + 0.45 * Math.sin(t * 2.2 + e.ph);
    const rg = g.createRadialGradient(0, -3, 1, 0, -3, 24); rg.addColorStop(0, `rgba(200,255,190,${(0.4 * glow).toFixed(3)})`); rg.addColorStop(1, 'rgba(200,255,190,0)');
    g.fillStyle = rg; g.beginPath(); g.ellipse(0, -3, 24, 13, 0, 0, TAU); g.fill();
    const pts = [];
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + e.ph; pts.push({ x: Math.cos(a) * 17, y: Math.sin(a) * 8, s: 0.8 + ((i * 37) % 10) / 30 }); }
    pts.push({ x: 0, y: -1, s: 1.45, red: true }); pts.sort((a, b) => a.y - b.y);
    for (const p of pts) {
      g.save(); g.translate(p.x, p.y); g.scale(p.s, p.s);
      g.fillStyle = 'rgba(12,9,4,0.25)'; g.beginPath(); g.ellipse(1.2, 0.6, 4, 1.6, 0, 0, TAU); g.fill();
      g.lineWidth = 0.9; g.strokeStyle = '#3A2614';
      g.beginPath(); rrp(g, -1.6, -6, 3.2, 6, 1.2); g.fillStyle = '#F3E7CF'; g.fill(); g.stroke();
      g.beginPath(); g.ellipse(0, -6, 5, 3.8, 0, Math.PI, TAU); g.closePath(); g.fillStyle = p.red ? '#E23B3B' : '#B07A4A'; g.fill(); g.stroke();
      if (p.red) { g.fillStyle = '#FFFFFF'; for (const [dx, dy] of [[-2.4, -7.4], [1.5, -8.4], [2.9, -6.6]]) { g.beginPath(); g.arc(dx, dy, 0.8, 0, TAU); g.fill(); } }
      g.restore();
    }
  },
  chest(g, t, e) {
    g.save(); if (e.flip) g.scale(-1, 1);
    g.fillStyle = 'rgba(74,48,22,0.55)'; g.beginPath(); g.ellipse(2, 1, 21, 8, 0, 0, TAU); g.fill();
    g.strokeStyle = '#B91C1C'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-19, -3); g.lineTo(-11, 4); g.moveTo(-11, -3); g.lineTo(-19, 4); g.stroke();
    g.save(); g.translate(5, 0); g.rotate(-0.12);
    g.fillStyle = 'rgba(12,9,4,0.3)'; g.beginPath(); g.ellipse(3, 0, 11, 3.5, 0, 0, TAU); g.fill();
    g.strokeStyle = '#2E1C0E'; g.lineWidth = 1.5;
    g.beginPath(); g.rect(-9, -10, 18, 10); g.fillStyle = '#8B5A2B'; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-9, -10); g.quadraticCurveTo(0, -17.5, 9, -10); g.closePath(); g.fillStyle = '#A26A31'; g.fill(); g.stroke();
    g.fillStyle = '#F5C542'; g.fillRect(-6.2, -14.6, 2.2, 14.6); g.fillRect(4, -14.6, 2.2, 14.6); g.fillRect(-1.7, -11.5, 3.4, 4.2);
    g.fillStyle = '#5A3A1A'; g.beginPath(); g.ellipse(0, 1, 12, 3.6, 0, 0, TAU); g.fill();   // (the earth in front: half buried)
    g.restore(); g.restore();
    glint(g, e.flip ? -5 : 5, -13, 6, pulse(t, e.ph, 2.8, 0.5));
  },
  snail(g, t, e) {
    const dx = (e.x1 ?? e.x0) - e.x0;
    // its silver trail, from where it started to where it is now (in its own units)
    const bx = (e.x0 - e.x) / e.s, by = (e.y0 - e.y) / e.s;
    g.strokeStyle = 'rgba(225,238,248,0.38)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, by + 1); g.lineTo(0, 1); g.stroke();
    shade(g, 11, 3.4, 0.25);
    g.save(); if (dx < 0) g.scale(-1, 1);
    const st = Math.sin(t * 2.6 + e.ph) * 0.8;
    g.lineJoin = 'round'; g.fillStyle = '#A3B18A'; g.strokeStyle = '#3F4A2E'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(-11, 0); g.quadraticCurveTo(-12.5, -4, -6, -4.2); g.lineTo(8 + st, -5); g.quadraticCurveTo(13.5 + st, -5, 12.5 + st, -0.8); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(9 + st, -4.6); g.lineTo(10.5 + st, -11); g.moveTo(11.2 + st, -4.6); g.lineTo(14 + st, -10.2); g.stroke();
    g.fillStyle = '#1F2937'; g.beginPath(); g.arc(10.6 + st, -11.4, 1.3, 0, TAU); g.arc(14.2 + st, -10.6, 1.3, 0, TAU); g.fill();
    g.beginPath(); g.arc(-2, -9, 7.6, 0, TAU); g.fillStyle = '#C98B4B'; g.fill(); g.strokeStyle = '#5B3416'; g.lineWidth = 1.4; g.stroke();
    g.beginPath(); for (let a = 0; a < 3.3 * Math.PI; a += 0.25) { const r = 6.6 - a * 0.6; g.lineTo(-2 + Math.cos(a) * r, -9 + Math.sin(a) * r); } g.stroke();
    g.restore();
  },
  gnome(g, t, e) {
    shade(g, 9, 3.4);
    g.lineJoin = 'round'; g.strokeStyle = '#24160C'; g.lineWidth = 1.3;
    g.fillStyle = '#4A2E17'; g.beginPath(); g.ellipse(-3.5, -1, 3.4, 2, 0, 0, TAU); g.ellipse(3.5, -1, 3.4, 2, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-7, -2); g.lineTo(-5, -15); g.lineTo(5, -15); g.lineTo(7, -2); g.closePath(); g.fillStyle = '#2F6FD6'; g.fill(); g.stroke();
    g.fillStyle = '#1F2937'; g.fillRect(-6.3, -7.6, 12.6, 2); g.fillStyle = '#FACC15'; g.fillRect(-1.4, -7.9, 2.8, 2.6);
    g.beginPath(); g.arc(0, -19.5, 4.4, 0, TAU); g.fillStyle = '#F2C29B'; g.fill(); g.stroke();
    const bl = pulse(t, e.ph, 4.6, 0.14) > 0.3;
    g.fillStyle = '#24160C';
    if (bl) { g.fillRect(-2.6, -21, 1.8, 0.6); g.fillRect(0.8, -21, 1.8, 0.6); } else { g.beginPath(); g.arc(-1.7, -20.8, 0.8, 0, TAU); g.arc(1.7, -20.8, 0.8, 0, TAU); g.fill(); }
    g.beginPath(); g.moveTo(-5.2, -18.6); g.quadraticCurveTo(-5, -9.5, 0, -8.2); g.quadraticCurveTo(5, -9.5, 5.2, -18.6); g.quadraticCurveTo(0, -16.4, -5.2, -18.6); g.closePath(); g.fillStyle = '#F8FAFC'; g.fill(); g.stroke();
    g.fillStyle = '#E8837A'; g.beginPath(); g.arc(0, -18.4, 1.7, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(-5.6, -21.5); g.quadraticCurveTo(-2, -34, 3, -37); g.quadraticCurveTo(5.2, -36.2, 4.6, -33); g.quadraticCurveTo(3.6, -28, 5.6, -21.5); g.closePath(); g.fillStyle = '#DC2626'; g.fill(); g.stroke();
  },
  bottle(g, t, e) {
    const water = e.hab !== 'land';
    if (water) ripples(g, t, 13, e.ph); else shade(g, 12, 3.4);
    g.save();
    if (water) { g.translate(0, Math.sin(t * 1.9 + e.ph) * 1.3 - 1); g.rotate((e.flip ? -1 : 1) * (1.2 + Math.sin(t * 1.3 + e.ph) * 0.14)); }
    else { g.translate(0, -3); g.rotate((e.flip ? -1 : 1) * 1.45); }
    g.lineWidth = 1.3; g.strokeStyle = '#123524';
    g.beginPath(); rrp(g, -5, -9, 10, 17, 4); g.fillStyle = 'rgba(70,170,110,0.8)'; g.fill(); g.stroke();
    g.beginPath(); g.rect(-2.4, -14, 4.8, 5.5); g.fill(); g.stroke();
    g.fillStyle = '#B98550'; g.fillRect(-2.2, -17, 4.4, 3.4);
    g.fillStyle = '#F6EDD6'; g.fillRect(-2.4, -6, 4.8, 11); g.fillStyle = '#C2410C'; g.fillRect(-2.4, -1.2, 4.8, 1.4);
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-3.4, -6); g.lineTo(-3.4, 5); g.stroke();
    g.restore();
    if (water) { g.fillStyle = 'rgba(70,150,190,0.3)'; g.beginPath(); g.ellipse(0, 2, 12, 3.4, 0, 0, TAU); g.fill(); }
  },
  frog(g, t, e) {
    ripples(g, t, 15, e.ph);
    g.save(); g.scale(1, 0.56); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 14, 0.3 + e.ph, TAU - 0.12 + e.ph); g.closePath(); g.fillStyle = '#3E8E41'; g.fill(); g.restore();
    g.strokeStyle = 'rgba(200,245,180,0.45)'; g.lineWidth = 0.9; g.beginPath();
    for (let i = 0; i < 5; i++) { const a = e.ph + 0.9 + i * 1.1; g.moveTo(0, 0); g.lineTo(Math.cos(a) * 11, Math.sin(a) * 6); } g.stroke();
    const blink = pulse(t, e.ph, 4.2, 0.16) > 0.3, puff = pulse(t, e.ph + 1, 6.5, 0.9);
    g.fillStyle = '#6CBF45'; g.strokeStyle = '#1D4D20'; g.lineWidth = 1.3;
    g.beginPath(); g.ellipse(-6.5, -2, 3.6, 2.4, -0.4, 0, TAU); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(6.5, -2, 3.6, 2.4, 0.4, 0, TAU); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(0, -4.5, 7.2, 5.6, 0, 0, TAU); g.fill(); g.stroke();
    if (puff > 0) { g.fillStyle = 'rgba(250,245,200,0.95)'; g.beginPath(); g.ellipse(0, -1.6, 2.6 + 2.4 * puff, 1.8 + 1.6 * puff, 0, 0, TAU); g.fill(); }
    for (const sx of [-3.6, 3.6]) {
      g.beginPath(); g.arc(sx, -9.4, 2.8, 0, TAU); g.fillStyle = '#6CBF45'; g.fill(); g.stroke();
      if (blink) { g.beginPath(); g.moveTo(sx - 1.8, -9.4); g.lineTo(sx + 1.8, -9.4); g.stroke(); }
      else { g.fillStyle = '#111827'; g.beginPath(); g.arc(sx, -9.6, 1.3, 0, TAU); g.fill(); }
    }
  },
  tentacle(g, t, e) {
    ripples(g, t, 12, e.ph);
    const dir = e.flip ? -1 : 1, sw = Math.sin(t * 1.25 + e.ph) * 0.3, N = 16, len = 34;
    let x = 0, y = 0, a = -Math.PI / 2;
    const P = [{ x, y, a }];
    for (let i = 1; i <= N; i++) { const u = i / N; a = -Math.PI / 2 + dir * (sw * u * 1.3 + Math.pow(Math.max(0, u - 0.5), 1.4) * 7.5); x += Math.cos(a) * len / N; y += Math.sin(a) * len / N; P.push({ x, y, a }); }
    const W = u => 5.4 * Math.pow(1 - u, 0.85) + 0.7, L = [], Rr = [];
    P.forEach((p, i) => { const u = i / N, w = W(u), nx = -Math.sin(p.a), ny = Math.cos(p.a); L.push([p.x + nx * w, p.y + ny * w]); Rr.push([p.x - nx * w, p.y - ny * w]); });
    g.beginPath(); L.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); for (let i = Rr.length - 1; i >= 0; i--) g.lineTo(Rr[i][0], Rr[i][1]); g.closePath();
    g.fillStyle = '#8B5CF6'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#2E1065'; g.stroke();
    // suckers along the inside of the curl
    g.fillStyle = '#E9D5FF';
    for (let i = 2; i < N - 3; i += 2) { const p = P[i], u = i / N, w = W(u), nx = -Math.sin(p.a) * dir, ny = Math.cos(p.a) * dir; g.beginPath(); g.arc(p.x + nx * w * 0.55, p.y + ny * w * 0.55, Math.max(0.7, w * 0.32), 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(70,150,190,0.35)'; g.beginPath(); g.ellipse(0, 1.5, 9, 3, 0, 0, TAU); g.fill();
  },
  turtle(g, t, e) {
    const dx = (e.x1 ?? e.x0 + 1) - e.x0, dy = (e.y1 ?? e.y0) - e.y0;
    ripples(g, t, 14, e.ph);
    g.save(); g.rotate(Math.atan2(dy, dx));
    const pd = Math.sin(t * 3.2 + e.ph);
    g.fillStyle = '#8DB868'; g.strokeStyle = '#2F4A1C'; g.lineWidth = 1.2;
    for (const [fx, fy, rr, base] of [[4, -7.5, 1, -0.7], [4, 7.5, -1, 0.7], [-7, -5.5, 1, -2.3], [-7, 5.5, -1, 2.3]]) {
      g.save(); g.translate(fx, fy); g.rotate(base + rr * pd * (fx > 0 ? 0.45 : 0.25)); g.beginPath(); g.ellipse(fx > 0 ? 4.5 : 2.6, 0, fx > 0 ? 5.5 : 3.2, 2.1, 0, 0, TAU); g.fill(); g.stroke(); g.restore();
    }
    g.beginPath(); g.ellipse(12, 0, 4.2, 3.4, 0, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#111827'; g.beginPath(); g.arc(13.6, -1.5, 0.75, 0, TAU); g.arc(13.6, 1.5, 0.75, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(0, 0, 10.5, 8.2, 0, 0, TAU); g.fillStyle = '#5F7F3A'; g.fill(); g.strokeStyle = '#2F4A1C'; g.stroke();
    g.strokeStyle = '#9CC069'; g.lineWidth = 1;
    g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.lineTo(Math.cos(a) * 4.2, Math.sin(a) * 3.4); } g.closePath();
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.moveTo(Math.cos(a) * 4.2, Math.sin(a) * 3.4); g.lineTo(Math.cos(a) * 9.6, Math.sin(a) * 7.4); } g.stroke();
    g.restore();
  },
  wreck(g, t, e) {
    ripples(g, t, 17, e.ph);
    g.save(); g.rotate((e.flip ? 0.2 : -0.2) + Math.sin(t * 0.8 + e.ph) * 0.02);
    g.fillStyle = 'rgba(60,40,24,0.55)'; g.beginPath(); g.ellipse(0, 2, 18, 4.5, 0, 0, TAU); g.fill();
    // (the mast ends in its crow's nest and the yard is broken, hanging: a wreck, never a symbol)
    g.strokeStyle = '#4A2F18'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 2); g.lineTo(0, -30); g.moveTo(-10, -24); g.lineTo(3, -25.5); g.lineTo(9, -17); g.stroke();
    g.beginPath(); g.moveTo(-9, -23); g.lineTo(2.5, -24.5); g.lineTo(7, -18); g.lineTo(6, -12); g.lineTo(3, -14.5); g.lineTo(0.5, -10); g.lineTo(-3, -13.5); g.lineTo(-8, -11); g.closePath();
    g.fillStyle = '#EDE3C8'; g.fill(); g.strokeStyle = '#7A6A4A'; g.lineWidth = 1; g.stroke();
    g.fillStyle = '#5B3A1E'; g.beginPath(); g.moveTo(-4, -33.5); g.lineTo(4, -33.5); g.lineTo(3, -29.5); g.lineTo(-3, -29.5); g.closePath(); g.fill();
    g.restore();
    g.fillStyle = 'rgba(70,150,190,0.3)'; g.beginPath(); g.ellipse(0, 2.5, 14, 3.2, 0, 0, TAU); g.fill();
  },
  ufo(g, t, e) {
    g.fillStyle = 'rgba(38,26,14,0.5)'; g.beginPath(); g.ellipse(0, 1, 22, 8, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,240,210,0.25)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, 0, 22, 8, 0, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
    const gl = 0.5 + 0.5 * Math.sin(t * 3 + e.ph);
    const rg = g.createRadialGradient(0, -4, 2, 0, -4, 26); rg.addColorStop(0, `rgba(120,255,170,${(0.35 * gl).toFixed(3)})`); rg.addColorStop(1, 'rgba(120,255,170,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(0, -4, 26, 0, TAU); g.fill();
    g.save(); g.translate(1, -4); g.rotate(e.flip ? 0.38 : -0.38);
    g.beginPath(); g.ellipse(0, -5, 7.5, 6.5, 0, Math.PI, TAU); g.closePath(); g.fillStyle = 'rgba(150,240,220,0.85)'; g.fill(); g.strokeStyle = '#1F2937'; g.lineWidth = 1.3; g.stroke();
    g.beginPath(); g.ellipse(0, -2, 17, 6, 0, 0, TAU); g.fillStyle = '#C7CDD6'; g.fill(); g.stroke();
    g.beginPath(); g.ellipse(0, -3.6, 13, 2.4, 0, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fill();
    for (let i = 0; i < 5; i++) { const on = ((Math.floor(t * 3) + i) % 3) === 0; g.fillStyle = on ? ['#F87171', '#FDE047', '#60A5FA'][i % 3] : '#5B6270'; g.beginPath(); g.arc(-12 + i * 6, 0.5, 1.4, 0, TAU); g.fill(); }
    g.restore();
    for (let i = 0; i < 3; i++) { const k = ((t * 0.35 + i / 3 + e.ph / TAU) % 1 + 1) % 1; g.fillStyle = `rgba(200,205,210,${(0.32 * (1 - k)).toFixed(3)})`; g.beginPath(); g.arc(-7 + k * 4 + Math.sin(k * 6 + i) * 2, -10 - k * 22, 3 + k * 5, 0, TAU); g.fill(); }
  },
  visitor(g, t, e) {
    const sea = e.hab === 'sea';
    if (sea) {
      ripples(g, t, 17, e.ph);
      if (e.who === 'soldier') {   // in a little rowing boat
        g.fillStyle = '#8B5A2B'; g.strokeStyle = '#2E1C0E'; g.lineWidth = 1.3;
        g.beginPath(); g.moveTo(-15, -3); g.quadraticCurveTo(0, 8, 15, -3); g.closePath(); g.fill(); g.stroke();
        g.strokeStyle = '#6B4423'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-5, -4); g.lineTo(-17, 3 + Math.sin(t * 2.4 + e.ph) * 2); g.stroke();
      } else {   // on a rock out at sea
        g.fillStyle = '#6B7280'; g.strokeStyle = '#2B2F36'; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(-14, 1); g.quadraticCurveTo(-12, -5, -4, -4); g.quadraticCurveTo(4, -7, 13, -2); g.quadraticCurveTo(15, 2, 10, 3); g.lineTo(-12, 3); g.closePath(); g.fill(); g.stroke();
      }
      g.translate(0, -3);
    } else shade(g, 11, 4);
    g.lineJoin = 'round'; g.strokeStyle = '#2B2F36'; g.lineWidth = 1.3;
    if (e.who === 'tower') {   // Tower Clash's little stone tower with a violet pennant
      g.beginPath(); g.rect(-7, -24, 14, 24); g.fillStyle = '#A8ADB5'; g.fill(); g.stroke();
      g.strokeStyle = 'rgba(43,47,54,0.45)'; g.lineWidth = 0.8; g.beginPath();
      for (let r = 1; r <= 3; r++) { g.moveTo(-7, -r * 6); g.lineTo(7, -r * 6); g.moveTo(r % 2 ? -2 : 2, -r * 6); g.lineTo(r % 2 ? -2 : 2, -r * 6 + 6); } g.stroke();
      g.strokeStyle = '#2B2F36'; g.lineWidth = 1.3; g.fillStyle = '#B9BEC6';
      for (const mx of [-7, -1.5, 4]) { g.beginPath(); g.rect(mx, -28.5, 3.5, 4.5); g.fill(); g.stroke(); }
      g.fillStyle = '#3B2A1A'; g.beginPath(); g.arc(0, -3, 2.6, Math.PI, TAU); g.lineTo(2.6, 0); g.lineTo(-2.6, 0); g.closePath(); g.fill();
      pennant(g, 0, -28.5, 11, '#8B5CF6', t, e.ph);
    } else if (e.who === 'castle') {   // Territory Clash's keep with an emerald pennant
      g.beginPath(); g.rect(-9, -18, 18, 18); g.fillStyle = '#D9CBA5'; g.fill(); g.stroke();
      g.fillStyle = '#E6DABA'; for (const mx of [-9, -3.3, 2.4]) { g.beginPath(); g.rect(mx, -22.5, 6.6 - 0.6, 4.5); g.fill(); g.stroke(); }
      g.fillStyle = '#3B2A1A'; g.beginPath(); g.arc(0, -4.5, 3.4, Math.PI, TAU); g.lineTo(3.4, 0); g.lineTo(-3.4, 0); g.closePath(); g.fill();
      g.fillStyle = '#1F2937'; g.fillRect(-6, -14, 2.2, 3.2); g.fillRect(3.8, -14, 2.2, 3.2);
      pennant(g, 0, -22.5, 11, '#10B981', t, e.ph);
    } else {   // Army Clash's toy soldier, standing to attention, with a sky-blue banner
      g.fillStyle = '#1F2937'; g.fillRect(-3.8, -9, 3, 9); g.fillRect(0.8, -9, 3, 9);
      g.beginPath(); rrp(g, -5, -20, 10, 12, 2.5); g.fillStyle = '#38BDF8'; g.fill(); g.stroke();
      g.fillStyle = '#F8FAFC'; g.fillRect(-5, -14.5, 10, 1.6);
      g.beginPath(); g.arc(0, -23.5, 3.8, 0, TAU); g.fillStyle = '#F2C29B'; g.fill(); g.stroke();
      g.beginPath(); g.ellipse(0, -26, 4.4, 2.8, 0, Math.PI, TAU); g.closePath(); g.fillStyle = '#1E3A8A'; g.fill(); g.stroke();
      g.fillStyle = '#24160C'; g.beginPath(); g.arc(-1.4, -23.5, 0.7, 0, TAU); g.arc(1.4, -23.5, 0.7, 0, TAU); g.fill();
      pennant(g, 7.5, -6, 22, '#38BDF8', t, e.ph);
    }
  },
  // ---- the holidays' eggs (on their days only) ----
  present(g, t, e) {
    const sea = e.hab === 'sea';
    if (sea) { ripples(g, t, 13, e.ph); g.translate(0, Math.sin(t * 1.8 + e.ph) * 1.2); }
    else {
      shade(g, 16, 5);
      g.fillStyle = '#7A4A22'; g.fillRect(-12.5, -6, 3, 6);   // a little tree beside it
      g.strokeStyle = '#14532D'; g.lineWidth = 1.2;
      for (const [w, y] of [[11, -6], [9, -12], [6.5, -18]]) { g.beginPath(); g.moveTo(-11 - w, y); g.lineTo(-11, y - 9); g.lineTo(-11 + w, y); g.closePath(); g.fillStyle = '#16A34A'; g.fill(); g.stroke(); }
      glint(g, -11, -27, 4.5, 0.6 + 0.4 * Math.sin(t * 3 + e.ph));
      for (const [bx, by, c] of [[-15, -9, '#F87171'], [-8, -14, '#FDE047'], [-12, -19, '#60A5FA']]) { g.fillStyle = c; g.beginPath(); g.arc(bx, by, 1.4, 0, TAU); g.fill(); }
      g.translate(6, 0);
    }
    g.strokeStyle = '#4C0519'; g.lineWidth = 1.3;
    g.beginPath(); g.rect(-7, -12, 14, 12); g.fillStyle = '#DC2626'; g.fill(); g.stroke();
    g.fillStyle = '#FACC15'; g.fillRect(-1.5, -12, 3, 12); g.fillRect(-7, -7.2, 14, 2.6);
    g.beginPath(); g.ellipse(-3, -13.5, 3.4, 2, -0.5, 0, TAU); g.ellipse(3, -13.5, 3.4, 2, 0.5, 0, TAU); g.fill();
  },
  pumpkin(g, t, e) {
    if (e.hab === 'sea') { ripples(g, t, 14, e.ph); g.translate(0, Math.sin(t * 1.8 + e.ph) * 1.2); } else shade(g, 13, 4.5);
    const fl = 0.75 + 0.25 * Math.sin(t * 9 + e.ph) * Math.sin(t * 5.3);
    const rg = g.createRadialGradient(0, -8, 2, 0, -8, 24); rg.addColorStop(0, `rgba(255,170,60,${(0.35 * fl).toFixed(3)})`); rg.addColorStop(1, 'rgba(255,170,60,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(0, -8, 24, 0, TAU); g.fill();
    g.strokeStyle = '#5A2A06'; g.lineWidth = 1.3;
    for (const [ox, rx] of [[-5, 7], [5, 7], [0, 7.5]]) { g.beginPath(); g.ellipse(ox, -8, rx, 8.5, 0, 0, TAU); g.fillStyle = '#F97316'; g.fill(); g.stroke(); }
    g.fillStyle = '#4D7C0F'; g.fillRect(-1.3, -19, 2.6, 4);
    g.fillStyle = `rgba(255,220,90,${fl.toFixed(3)})`;
    g.beginPath(); g.moveTo(-6, -11); g.lineTo(-3, -11); g.lineTo(-4.5, -14); g.closePath(); g.moveTo(3, -11); g.lineTo(6, -11); g.lineTo(4.5, -14); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(-6, -6); g.lineTo(-3, -4); g.lineTo(0, -6); g.lineTo(3, -4); g.lineTo(6, -6); g.lineTo(4, -2.5); g.lineTo(-4, -2.5); g.closePath(); g.fill();
  },
  nest(g, t, e) {
    shade(g, 15, 5);
    g.fillStyle = '#9A6B3A'; g.beginPath(); g.ellipse(0, -2, 15, 6.5, 0, 0, TAU); g.fill();
    g.strokeStyle = '#6B4423'; g.lineWidth = 1; g.beginPath();
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.moveTo(Math.cos(a) * 9, -2 + Math.sin(a) * 4); g.lineTo(Math.cos(a + 0.6) * 15, -2 + Math.sin(a + 0.6) * 6.4); } g.stroke();
    for (const [x, y, c, c2] of [[-5, -6, '#F9A8D4', '#FFFFFF'], [5, -6, '#93C5FD', '#FDE047'], [0, -8.5, '#FDE68A', '#A78BFA']]) {
      g.beginPath(); g.ellipse(x, y, 4, 5.2, 0, 0, TAU); g.fillStyle = c; g.fill(); g.strokeStyle = '#4B3B2A'; g.lineWidth = 0.9; g.stroke();
      g.strokeStyle = c2; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 3.6, y - 0.5); g.lineTo(x - 1.2, y + 1.2); g.lineTo(x + 1.2, y - 0.5); g.lineTo(x + 3.6, y + 1.2); g.stroke();
    }
  },
  heart(g, t, e) {
    if (e.hab === 'sea') { ripples(g, t, 12, e.ph); } else { shade(g, 6, 2.4); g.fillStyle = '#78716C'; g.beginPath(); g.ellipse(0, -1.5, 5, 3, 0, 0, TAU); g.fill(); }
    const sway = Math.sin(t * 1.5 + e.ph) * 3;
    g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(0, -2); g.quadraticCurveTo(sway, -14, sway * 0.8, -22); g.stroke();
    g.save(); g.translate(sway * 0.8, -30); g.rotate(sway * 0.03);
    g.beginPath(); g.moveTo(0, 8); g.bezierCurveTo(-14, -1, -9, -13, 0, -6); g.bezierCurveTo(9, -13, 14, -1, 0, 8); g.closePath();
    g.fillStyle = '#F43F5E'; g.fill(); g.strokeStyle = '#881337'; g.lineWidth = 1.3; g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(-4, -4, 2, 3, -0.5, 0, TAU); g.fill();
    g.restore();
  },
  clover(g, t, e) {
    shade(g, 10, 3.4);
    g.strokeStyle = '#166534'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(2, -5, 0, -9); g.stroke();
    g.save(); g.translate(0, -12); g.rotate(Math.sin(t * 1.4 + e.ph) * 0.08);
    for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2 + Math.PI / 4); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-6, -3, -5, -10, 0, -6.5); g.bezierCurveTo(5, -10, 6, -3, 0, 0); g.fillStyle = '#22C55E'; g.fill(); g.strokeStyle = '#14532D'; g.lineWidth = 1; g.stroke(); g.restore(); }
    g.restore();
    glint(g, 3, -19, 4.5, pulse(t, e.ph, 2.6, 0.5));
  },
  hat(g, t, e) {
    if (e.hab === 'sea') { ripples(g, t, 12, e.ph); g.translate(0, Math.sin(t * 1.8 + e.ph) * 1.2); } else shade(g, 9, 3.4);
    g.save(); g.rotate(e.flip ? 0.25 : -0.25);
    g.beginPath(); g.moveTo(-8, 0); g.lineTo(0, -20); g.lineTo(8, 0); g.closePath(); g.fillStyle = '#A855F7'; g.fill(); g.strokeStyle = '#3B0764'; g.lineWidth = 1.3; g.stroke();
    g.strokeStyle = '#FDE047'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-5.5, -6); g.lineTo(5.5, -6); g.moveTo(-3, -12); g.lineTo(3, -12); g.stroke();
    g.fillStyle = '#F472B6'; g.beginPath(); g.arc(0, -21, 2.6, 0, TAU); g.fill();
    g.restore();
    if (e.hab !== 'sea') for (let i = 0; i < 6; i++) { g.fillStyle = ['#F87171', '#FDE047', '#60A5FA', '#34D399'][i % 4]; g.fillRect(-14 + ((i * 47) % 28), -1 + ((i * 13) % 5), 2.2, 1.4); }
  },
  sparkler(g, t, e) {
    shade(g, 4, 1.8);
    g.strokeStyle = '#6B7280'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, 0); g.lineTo(2, -18); g.stroke();
    const rg = g.createRadialGradient(2, -19, 0, 2, -19, 12); rg.addColorStop(0, 'rgba(255,240,190,0.95)'); rg.addColorStop(1, 'rgba(255,200,80,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(2, -19, 12, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,236,170,0.95)'; g.lineWidth = 0.9; g.beginPath();
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * 7 + e.ph, r = 6 + ((i * 7 + Math.floor(t * 20)) % 5); g.moveTo(2, -19); g.lineTo(2 + Math.cos(a) * r, -19 + Math.sin(a) * r); } g.stroke();
  },
  cushion(g, t, e) {
    shade(g, 12, 4);
    const sq = pulse(t, e.ph, 7, 0.5);
    g.save(); g.scale(1 + sq * 0.08, 1 - sq * 0.12);
    g.beginPath(); g.ellipse(0, -5, 12, 6, 0, 0, TAU); g.fillStyle = '#EC4899'; g.fill(); g.strokeStyle = '#831843'; g.lineWidth = 1.3; g.stroke();
    g.beginPath(); g.ellipse(-3, -7, 5, 2, -0.2, 0, TAU); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fill();
    g.restore();
    g.beginPath(); g.moveTo(10, -4); g.lineTo(16, -3); g.lineTo(16, -6); g.closePath(); g.fillStyle = '#BE185D'; g.fill();
  },
  lantern(g, t, e) {
    if (e.hab === 'sea') { ripples(g, t, 12, e.ph); g.translate(0, Math.sin(t * 1.8 + e.ph) * 1.2); } else shade(g, 7, 2.8);
    const fl = 0.8 + 0.2 * Math.sin(t * 8 + e.ph);
    const rg = g.createRadialGradient(0, -10, 1, 0, -10, 20); rg.addColorStop(0, `rgba(255,214,120,${(0.45 * fl).toFixed(3)})`); rg.addColorStop(1, 'rgba(255,214,120,0)');
    g.fillStyle = rg; g.beginPath(); g.arc(0, -10, 20, 0, TAU); g.fill();
    g.strokeStyle = '#78350F'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(-5, -3); g.lineTo(-6.5, -14); g.lineTo(0, -19); g.lineTo(6.5, -14); g.lineTo(5, -3); g.closePath(); g.fillStyle = '#D97706'; g.fill(); g.stroke();
    g.fillStyle = `rgba(255,236,170,${fl.toFixed(3)})`; g.beginPath(); g.moveTo(-3.5, -5); g.lineTo(-4.5, -13); g.lineTo(4.5, -13); g.lineTo(3.5, -5); g.closePath(); g.fill();
    g.fillStyle = '#92400E'; g.fillRect(-5.5, -3, 11, 3);
    g.strokeStyle = '#92400E'; g.beginPath(); g.arc(0, -21, 2.4, Math.PI, TAU); g.stroke();
  },
  icecream(g, t, e) {
    g.fillStyle = 'rgba(252,231,243,0.85)'; g.beginPath(); g.ellipse(-3, 0, 11, 4.5, 0.2, 0, TAU); g.fill();   // (the melted puddle)
    g.save(); g.translate(4, -3); g.rotate(e.flip ? -1.9 : 1.9);
    g.beginPath(); g.moveTo(-4.5, -2); g.lineTo(0, 12); g.lineTo(4.5, -2); g.closePath(); g.fillStyle = '#D6A15C'; g.fill(); g.strokeStyle = '#7C4A1E'; g.lineWidth = 1.2; g.stroke();
    g.strokeStyle = 'rgba(124,74,30,0.6)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-3, 1); g.lineTo(2, 8); g.moveTo(3, 1); g.lineTo(-1.5, 8); g.stroke();
    g.restore();
    g.beginPath(); g.arc(-6, -2, 5.5, 0, TAU); g.fillStyle = '#F9A8D4'; g.fill(); g.strokeStyle = '#9D174D'; g.lineWidth = 1.1; g.stroke();
    g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(-8, -4, 1.4, 0, TAU); g.fill();
  },

  // ----- (2026-12-06) the new secrets -----
  fox(g, t, e) {
    shade(g, 17, 6);
    const up = 1 - pulse(t, e.ph, 6.5, 1.4) * 0.9, blink = pulse(t, e.ph * 1.7, 3.3, 0.16) > 0.3;   // it ducks down now and then
    g.save(); if (e.flip) g.scale(-1, 1);
    // the fox's head behind the bush, popping up
    g.save(); g.beginPath(); g.rect(-30, -40, 60, 34); g.clip(); g.translate(2, -12 + (1 - up) * 14);
    g.lineJoin = 'round'; g.lineWidth = 1.5; g.strokeStyle = '#2A1405'; g.fillStyle = '#E8742C';
    g.beginPath(); g.moveTo(-7, -6); g.lineTo(-10, -17); g.lineTo(-2, -9); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(7, -6); g.lineTo(10, -17); g.lineTo(2, -9); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(0, -2, 10, 8.5, 0, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#FFF4E6'; g.beginPath(); g.moveTo(-8, 1); g.quadraticCurveTo(0, 9, 8, 1); g.quadraticCurveTo(0, 4, -8, 1); g.fill();
    g.fillStyle = '#2A1405'; g.beginPath(); g.arc(0, 4.5, 1.6, 0, TAU); g.fill();
    if (blink) { g.lineWidth = 1.2; g.beginPath(); g.moveTo(-5.5, -3); g.lineTo(-2.5, -3); g.moveTo(2.5, -3); g.lineTo(5.5, -3); g.stroke(); }
    else { g.beginPath(); g.arc(-4, -3, 1.4, 0, TAU); g.arc(4, -3, 1.4, 0, TAU); g.fill(); }
    g.restore();
    // the bush in front
    for (const [x, y, r, c] of [[-11, -4, 9, '#2F7D3A'], [10, -4, 9.5, '#2F7D3A'], [0, -7, 10, '#3D9446'], [-4, -2, 8, '#46A24F'], [6, -1, 8, '#3D9446']]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = c; g.fill(); g.lineWidth = 1; g.strokeStyle = 'rgba(10,40,15,0.6)'; g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.arc(-3, -11, 3.5, 0, TAU); g.fill();
    g.restore();
  },
  mole(g, t, e) {
    shade(g, 16, 5);
    g.fillStyle = '#6B4A2E'; g.strokeStyle = '#2E1C0E'; g.lineWidth = 1.4;
    g.beginPath(); g.ellipse(0, -2, 15, 8, 0, Math.PI, TAU); g.lineTo(15, 2); g.lineTo(-15, 2); g.closePath(); g.fill(); g.stroke();
    for (const [x, y] of [[-9, -2], [-3, -6], [5, -5], [10, -1], [0, -1]]) { g.fillStyle = '#80593A'; g.beginPath(); g.arc(x, y, 1.6, 0, TAU); g.fill(); }
    const up = pulse(t, e.ph, 5, 2.2);
    if (up > 0.02) {   // the mole pops up, sniffs and goes back down
      g.save(); g.beginPath(); g.rect(-14, -30, 28, 25); g.clip(); g.translate(0, -5 + (1 - up) * 16);
      g.fillStyle = '#3B3A42'; g.strokeStyle = '#121216'; g.lineWidth = 1.3;
      g.beginPath(); g.ellipse(0, -5, 7, 8, 0, 0, TAU); g.fill(); g.stroke();
      g.fillStyle = '#F2A0B4'; g.beginPath(); g.ellipse(0, -9 + Math.sin(t * 14) * 0.5, 2.6, 2, 0, 0, TAU); g.fill();
      g.fillStyle = '#F2A0B4'; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(sx * 6.5, -1.5, 2.6, 1.8, sx * 0.4, 0, TAU); g.fill(); }
      g.fillStyle = '#0C0C10'; g.beginPath(); g.arc(-2.6, -6, 0.9, 0, TAU); g.arc(2.6, -6, 0.9, 0, TAU); g.fill();
      g.restore();
    }
  },
  snowman(g, t, e) {
    shade(g, 14, 5);
    g.strokeStyle = '#7C8DA6'; g.lineWidth = 1.3; g.fillStyle = '#FBFDFF';
    g.beginPath(); g.arc(0, -8, 10, 0, TAU); g.fill(); g.stroke();
    g.beginPath(); g.arc(0, -22, 7, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = '#E0473C'; g.beginPath(); g.ellipse(0, -16, 7.5, 2.4, 0, 0, TAU); g.fill();
    g.beginPath(); g.moveTo(4, -16); g.lineTo(8 + Math.sin(t * 3 + e.ph) * 1.5, -9); g.lineTo(5, -9.5); g.closePath(); g.fill();
    g.fillStyle = '#1D2230'; for (const y of [-11, -6]) { g.beginPath(); g.arc(0, y, 1.1, 0, TAU); g.fill(); }
    g.beginPath(); g.arc(-2.5, -24, 1, 0, TAU); g.arc(2.5, -24, 1, 0, TAU); g.fill();
    g.fillStyle = '#F08A24'; g.beginPath(); g.moveTo(0, -22); g.lineTo(8, -21); g.lineTo(0, -20.3); g.closePath(); g.fill();
    g.strokeStyle = '#5A3A22'; g.lineWidth = 1.5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-9, -12); g.lineTo(-17, -18); g.moveTo(-14, -16); g.lineTo(-16, -21); g.moveTo(9, -12); g.lineTo(17, -17 + Math.sin(t * 2 + e.ph) * 2); g.stroke();
    g.fillStyle = '#1D2230'; g.beginPath(); g.rect(-6, -31, 12, 2); g.rect(-4, -38, 8, 7); g.fill();
  },
  berg(g, t, e) {
    // a small iceberg bobbing on the sea, its right side in shade (the sun is on the upper left), a snowman standing on top
    const bob = Math.sin(t * 1.3 + e.ph) * 1.5;
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(0, 3, 27, 7, 0, 0, TAU); g.fill();
    g.save(); g.translate(0, bob);
    g.fillStyle = '#EAF5FF'; g.strokeStyle = '#7FA8C9'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-23, 2); g.lineTo(-16, -8); g.lineTo(-6, -12); g.lineTo(8, -11); g.lineTo(18, -6); g.lineTo(24, 2); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#BFDDF3'; g.beginPath(); g.moveTo(7, -11); g.lineTo(18, -6); g.lineTo(24, 2); g.lineTo(9, 2); g.closePath(); g.fill();
    g.fillStyle = 'rgba(120,180,220,0.45)'; g.beginPath(); g.ellipse(0, 2.5, 23, 2.4, 0, 0, TAU); g.fill();
    g.save(); g.translate(-2, -10); g.scale(0.72, 0.72); this.snowman(g, t, e); g.restore();
    g.restore();
  },
  campfire(g, t, e) {
    const gl = g.createRadialGradient(0, -4, 1, 0, -4, 26); gl.addColorStop(0, `rgba(255,170,70,${(0.32 + 0.08 * Math.sin(t * 9)).toFixed(3)})`); gl.addColorStop(1, 'rgba(255,170,70,0)');
    g.fillStyle = gl; g.beginPath(); g.ellipse(0, -2, 26, 15, 0, 0, TAU); g.fill();
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; g.fillStyle = '#8C8C8C'; g.beginPath(); g.ellipse(Math.cos(a) * 9, Math.sin(a) * 4.5, 2.6, 2, 0, 0, TAU); g.fill(); }
    g.strokeStyle = '#5A3A1E'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-7, 1); g.lineTo(6, -3); g.moveTo(-6, -3); g.lineTo(7, 1); g.stroke();
    for (const [w, h, c, sp] of [[6, 13, '#FF7A1A', 11], [4, 9, '#FFC93C', 15], [2, 5, '#FFF3B0', 19]]) {
      const fl = 1 + 0.18 * Math.sin(t * sp + e.ph);
      g.fillStyle = c; g.beginPath(); g.moveTo(-w, -1); g.quadraticCurveTo(-w * 0.6, -h * fl * 0.6, Math.sin(t * 7) * 1.2, -h * fl); g.quadraticCurveTo(w * 0.6, -h * fl * 0.6, w, -1); g.closePath(); g.fill();
    }
    // a marshmallow on a stick, toasting
    g.strokeStyle = '#7A5230'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(20, 6); g.lineTo(5, -9); g.stroke();
    g.fillStyle = '#FFF4E8'; g.strokeStyle = '#C58A50'; g.lineWidth = 1; g.beginPath(); g.ellipse(4.5, -9.5, 2.8, 2.2, -0.7, 0, TAU); g.fill(); g.stroke();
  },
  picnic(g, t, e) {
    g.save(); g.rotate((e.flip ? -1 : 1) * 0.25); shade(g, 20, 7, 0.2);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#F2F2F2' : '#D8393A'; g.fillRect(-18 + i * 6, -12 + j * 6, 6, 6); }
    g.strokeStyle = 'rgba(80,20,20,0.5)'; g.lineWidth = 1; g.strokeRect(-18, -12, 36, 24);
    g.fillStyle = '#B9874D'; g.strokeStyle = '#5E3F1C'; g.beginPath(); g.ellipse(-6, -3, 7, 5, 0, 0, TAU); g.fill(); g.stroke();
    g.strokeStyle = '#5E3F1C'; g.lineWidth = 1.3; g.beginPath(); g.arc(-6, -5, 5, Math.PI, TAU); g.stroke();
    g.fillStyle = '#E23B3B'; g.beginPath(); g.arc(8, 3, 3.4, 0, TAU); g.fill(); g.fillStyle = '#3F8F3A'; g.beginPath(); g.ellipse(9.5, -0.8, 1.6, 0.8, -0.6, 0, TAU); g.fill();
    g.fillStyle = '#F6D27A'; g.beginPath(); g.moveTo(4, -8); g.lineTo(12, -9); g.lineTo(10, -4); g.closePath(); g.fill();
    g.restore();
  },
  ghost(g, t, e) {
    const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.9 + e.ph)), fl = Math.sin(t * 2 + e.ph) * 3;
    g.save(); g.globalAlpha *= a; g.translate(0, -16 + fl);
    g.fillStyle = 'rgba(12,9,4,0.25)'; g.beginPath(); g.ellipse(4, 18 - fl, 8, 2.5, 0, 0, TAU); g.fill();
    g.fillStyle = '#F4F7FF'; g.strokeStyle = '#7F8AA8'; g.lineWidth = 1.2;
    g.beginPath(); g.arc(0, -4, 9, Math.PI, TAU); g.lineTo(9, 8);
    for (let i = 0; i < 4; i++) g.quadraticCurveTo(9 - i * 4.5 - 2.2, 8 + (i % 2 ? -3 : 3) + Math.sin(t * 6 + i) * 1.2, 9 - (i + 1) * 4.5, 8);
    g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#20263A'; g.beginPath(); g.ellipse(-3, -4, 1.6, 2.4, 0, 0, TAU); g.ellipse(3, -4, 1.6, 2.4, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(0, 1.5, 1.6, 2, 0, 0, TAU); g.fill();
    g.restore();
  },
  pebbles(g, t, e) {
    // G and G, each traced in small grey stones (a soft glint on one now and then)
    const G = [[0, -1], [-0.7, -0.7], [-1, 0], [-0.7, 0.7], [0, 1], [0.7, 0.7], [1, 0.1], [0.4, 0.1]];
    for (const ox of [-11, 11]) for (let i = 0; i < G.length; i++) {
      const [x, y] = G[i]; g.fillStyle = 'rgba(12,9,4,0.22)'; g.beginPath(); g.ellipse(ox + x * 8 + 0.8, y * 8 + 0.9, 2.5, 1.7, 0, 0, TAU); g.fill();
      g.fillStyle = ['#B8B5AE', '#A29E96', '#C9C6BF'][i % 3]; g.beginPath(); g.ellipse(ox + x * 8, y * 8, 2.4, 1.8, i, 0, TAU); g.fill();
    }
    glint(g, -11, -8, 3.5, pulse(t, e.ph, 4.2, 0.5));
  },
  whale(g, t, e) {
    ripples(g, t, 22, e.ph);
    g.save(); if (e.flip) g.scale(-1, 1);
    g.fillStyle = '#3E5C78'; g.strokeStyle = '#17283A'; g.lineWidth = 1.4;
    g.beginPath(); g.ellipse(0, 0, 21, 6.5, 0, Math.PI, TAU); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.ellipse(-4, -3.5, 10, 1.6, 0, 0, TAU); g.fill();
    // the tail, lifting out of the water now and then
    const tl = pulse(t, e.ph * 1.3, 7, 1.6);
    g.fillStyle = '#3E5C78'; g.beginPath(); g.moveTo(-20, -1); g.quadraticCurveTo(-27, -4 - tl * 8, -33, -6 - tl * 12); g.quadraticCurveTo(-28, -2 - tl * 5, -34, 1 - tl * 6); g.quadraticCurveTo(-26, 0, -20, 1); g.closePath(); g.fill(); g.stroke();
    g.restore();
    // the spout
    const sp = pulse(t, e.ph, 5.5, 1.2);
    if (sp > 0.02) { g.fillStyle = `rgba(235,250,255,${(0.85 * sp).toFixed(3)})`; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.28; g.beginPath(); g.arc(Math.cos(a) * 10 * sp, -6 + Math.sin(a) * 16 * sp, 2.2, 0, TAU); g.fill(); } g.fillRect(-1, -6 - 12 * sp, 2, 12 * sp); }
  },
  ring(g, t, e) {
    ripples(g, t, 13, e.ph);
    g.save(); g.translate(0, Math.sin(t * 1.6 + e.ph) * 1); g.rotate(Math.sin(t * 0.7 + e.ph) * 0.2);
    for (let i = 0; i < 8; i++) { g.beginPath(); g.ellipse(0, 0, 11, 7, 0, i / 8 * TAU, (i + 1) / 8 * TAU); g.ellipse(0, 0, 5, 3, 0, (i + 1) / 8 * TAU, i / 8 * TAU, true); g.closePath(); g.fillStyle = i % 2 ? '#FFFFFF' : '#E8433B'; g.fill(); }
    g.strokeStyle = '#7A1E1A'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, 11, 7, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(0, 0, 5, 3, 0, 0, TAU); g.stroke();
    g.restore();
  },
  lighthouse(g, t, e) {
    ripples(g, t, 18, e.ph);
    g.fillStyle = '#6E6A63'; g.strokeStyle = '#2E2A24'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, 0, 15, 6, 0, 0, TAU); g.fill(); g.stroke();
    g.fillStyle = 'rgba(12,9,4,0.25)'; g.beginPath(); g.moveTo(5, 0); g.lineTo(22, 8); g.lineTo(26, 4); g.lineTo(9, -2); g.closePath(); g.fill();
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#E23B3B' : '#FFFFFF'; g.beginPath(); g.moveTo(-5 + i * 0.6, -i * 6); g.lineTo(5 - i * 0.6, -i * 6); g.lineTo(4.4 - i * 0.6, -(i + 1) * 6); g.lineTo(-4.4 + i * 0.6, -(i + 1) * 6); g.closePath(); g.fill(); g.stroke(); }
    g.fillStyle = '#FFE68A'; g.fillRect(-2.8, -29, 5.6, 5); g.fillStyle = '#2E2A24'; g.beginPath(); g.moveTo(-4, -29); g.lineTo(0, -34); g.lineTo(4, -29); g.closePath(); g.fill();
    // the beam, sweeping round
    const a = t * 1.6 + e.ph, bx = Math.cos(a), by = Math.sin(a) * 0.45;
    g.save(); g.globalCompositeOperation = 'lighter'; const lg = g.createLinearGradient(0, -26, bx * 46, -26 + by * 46); lg.addColorStop(0, 'rgba(255,240,170,0.55)'); lg.addColorStop(1, 'rgba(255,240,170,0)');
    g.fillStyle = lg; g.beginPath(); g.moveTo(0, -26); g.lineTo(bx * 46 - by * 9, -26 + by * 46 + bx * 4); g.lineTo(bx * 46 + by * 9, -26 + by * 46 - bx * 4); g.closePath(); g.fill(); g.restore();
  },
  ghostship(g, t, e) {
    const a = 0.35 + 0.4 * (0.5 + 0.5 * Math.sin(t * 0.7 + e.ph));
    g.save(); g.globalAlpha *= a; if (e.flip) g.scale(-1, 1); g.translate(0, Math.sin(t * 1.1 + e.ph) * 1.5);
    g.fillStyle = '#B9F5E4'; g.strokeStyle = '#5FB8A2'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(-20, -2); g.lineTo(20, -2); g.lineTo(15, 5); g.lineTo(-16, 5); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#7FD8C4'; g.beginPath(); g.moveTo(-4, -2); g.lineTo(-4, -30); g.moveTo(8, -2); g.lineTo(8, -24); g.stroke();
    g.fillStyle = 'rgba(214,255,244,0.85)';
    g.beginPath(); g.moveTo(-3, -28); g.quadraticCurveTo(6 + Math.sin(t * 3) * 2, -20, -3, -8); g.lineTo(-1, -14); g.lineTo(-3, -18); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(9, -22); g.quadraticCurveTo(16 + Math.sin(t * 3 + 1) * 2, -15, 9, -6); g.lineTo(11, -11); g.closePath(); g.fill();
    g.restore();
  },
  fin(g, t, e) {
    const dir = e.x1 !== undefined && e.x1 < e.x0 ? -1 : 1;
    g.save(); if (dir < 0) g.scale(-1, 1);
    g.strokeStyle = 'rgba(235,250,255,0.75)'; g.lineWidth = 1.5;
    for (let i = 1; i <= 3; i++) { g.beginPath(); g.moveTo(-6 - i * 6, 2 + i * 1.5); g.lineTo(-2 - i * 2, 2); g.lineTo(-6 - i * 6, 2 - i * 1.5); g.stroke(); }
    g.fillStyle = '#5E6E7C'; g.strokeStyle = '#25313B'; g.lineWidth = 1.3;
    g.beginPath(); g.moveTo(-6, 2); g.quadraticCurveTo(-2, -12, 8, -15); g.quadraticCurveTo(3, -6, 5, 2); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,0.2)'; g.beginPath(); g.moveTo(-3, 0); g.quadraticCurveTo(0, -9, 6, -12); g.lineTo(2, -2); g.closePath(); g.fill();
    g.restore();
  },
};

module.exports = { create, EGG, POOL, HOLI, ART };
