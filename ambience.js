// The sound of the place (Rellz, 2026-12-02: "more realistic and better audio quality"). The same file in all three Clash
// games, sound only, its own dice (never the battle's). Under the music and the battle, every video now has the quiet sound of
// where it is, made here from noise and a few tones (nothing recorded, so nothing to license):
//   sea      surf rolling in and drawing back, its hiss as each wave breaks (Territory Clash's island, beach maps)
//   wind     wind that rises and falls in gusts (snow, desert, canyon, open ground, sky maps)
//   forest   a soft breeze and now and then a bird (forests, jungles, gardens, candy and rainbow lands)
//   fire     a low rumble and the crackle of fires (burning cities, trenches, the furnace)
//   night    crickets and a cool breeze (graveyards, swamps at dusk)
//   space    a deep, slowly breathing hum (space, neon and clockwork worlds)
// It sits about 18 dB under the mix (rules.ambience.level, in dBFS RMS before mastering, -32): heard in the quiet moments,
// covered by the fight in the loud ones; it fades in at the start and out at the end.
'use strict';

const TAU = Math.PI * 2;
function rng(s) { s = s >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function stir(x) { let h = x >>> 0; h = Math.imul(h ^ (h >>> 16), 0x85EBCA6B) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35) >>> 0; return (h ^ (h >>> 16)) >>> 0; }

// which sound for which map (each game's map names; anything else gets the wind)
const KIND = {
  beach: 'sea', island: 'sea', sea: 'sea', airship: 'wind', cloud: 'wind', snow: 'wind', frozen: 'wind', canyon: 'wind', dunes: 'wind', pyramid: 'wind',
  rocks: 'wind', open: 'wind', ruins: 'wind', desert: 'wind', forest: 'forest', enchanted: 'forest', jungle: 'forest', overgrown: 'forest', temple: 'forest',
  castle: 'forest', candy: 'forest', rainbow: 'forest', garden: 'forest', bombed: 'fire', city: 'fire', furnace: 'fire', trenches: 'fire', volcano: 'fire',
  lava: 'fire', grave: 'night', graveyard: 'night', swamp: 'night', haunted: 'night', moon: 'space', galaxy: 'space', neon: 'space', clockwork: 'space',
  godboard: 'space', shattered: 'space', mirror: 'space',
};
const kindOf = map => KIND[String(map || '').toLowerCase()] || 'wind';

// noise sources and one-pole filters
function pinkGen(R) { let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0; return () => { const w = R() * 2 - 1; b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852; b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898; const o = b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362; b6 = w * 0.115926; return o * 0.11; }; }
function brownGen(R) { let y = 0; return () => { y = (y + (R() * 2 - 1) * 0.02) * 0.998; return y * 3.5; }; }
const lpK = (f, sr) => 1 - Math.exp(-TAU * f / sr);
// a two-pole band-pass (state-variable filter): set(f, q) then step(x)
function svf(sr) { let lo = 0, bp = 0, f = 0.1, q = 1; return { set(fc, Q) { f = 2 * Math.sin(Math.PI * Math.min(fc, sr / 6) / sr); q = 1 / Math.max(0.3, Q); }, step(x) { lo += f * bp; const hi = x - lo - q * bp; bp += f * hi; return bp; } }; }

// a slowly wandering value in [0, 1] (gusts, swells): smoothed random steps
function wander(R, sr, every) { let a = R(), b = R(), t = 0; const n = Math.max(1, Math.round(every * sr)); return () => { if (++t >= n) { t = 0; a = b; b = R(); } const k = t / n, s = k * k * (3 - 2 * k); return a + (b - a) * s; }; }

function bed(o = {}) {
  const sr = o.sr || 48000, n = Math.max(1, Math.round((o.seconds || 60) * sr)), kind = o.kind || kindOf(o.map);
  const R = rng(stir((o.seed >>> 0) ^ 0xA3B1E7)), L = new Float32Array(n), Rt = new Float32Array(n);
  const P1 = pinkGen(rng(stir(o.seed ^ 0x11))), P2 = pinkGen(rng(stir(o.seed ^ 0x22))), W = rng(stir(o.seed ^ 0x33));
  if (kind === 'sea') {
    // surf: low pink noise under a swell that rolls in and draws back (each wave 6-10 s), the hiss of the break on top
    let l1 = 0, l2 = 0, h1 = 0, h2 = 0, ph = R() * TAU, per = 6 + R() * 4, ph2 = R() * TAU;
    const kl = lpK(520, sr), kh = lpK(2600, sr);
    for (let i = 0; i < n; i++) {
      const t = i / sr; ph += TAU / (per * sr); if (ph > TAU) { ph -= TAU; per = 6 + R() * 4; }
      const sw = Math.pow(0.5 + 0.5 * Math.sin(ph), 1.6), brk = Math.pow(Math.max(0, Math.sin(ph - 0.6)), 6);
      const a = P1(), b = P2(), c = (a + b) * 0.5;
      l1 += kl * ((c * 0.7 + a * 0.3) - l1); l2 += kl * ((c * 0.7 + b * 0.3) - l2);
      const wl = W() * 2 - 1, wr = W() * 2 - 1; h1 += kh * (wl - h1); h2 += kh * (wr - h2);
      const far = 0.55 + 0.45 * Math.sin(t * 0.21 + ph2);   // (a second, farther surf, out of step)
      L[i] = l1 * (0.35 + 1.1 * sw) * 2.2 + (wl - h1) * brk * 0.07 + l2 * far * 0.5;
      Rt[i] = l2 * (0.35 + 1.1 * sw) * 2.2 + (wr - h2) * brk * 0.07 + l1 * far * 0.5;
    }
  } else if (kind === 'space') {
    // a deep hum of three detuned tones, slowly breathing, and a breath of air
    const f = [55, 82.4, 110.2].map(x => x * (0.98 + R() * 0.04)), g = wander(R, sr, 4), kl = lpK(900, sr); let a1 = 0, a2 = 0;
    for (let i = 0; i < n; i++) {
      const t = i / sr, br = 0.6 + 0.4 * g();
      let s = 0; for (let k = 0; k < 3; k++) s += Math.sin(TAU * f[k] * t + k) * (0.5 / (k + 1)) * (1 + 0.3 * Math.sin(t * (0.13 + k * 0.07)));
      a1 += kl * (P1() - a1); a2 += kl * (P2() - a2);
      L[i] = s * br * 0.5 + a1 * 0.25; Rt[i] = s * br * 0.5 * 0.96 + a2 * 0.25;
    }
  } else {
    // wind (and the forest's breeze, the night's, the fire's): noise through a band-pass whose pitch and loudness wander in gusts
    const bl = svf(sr), br2 = svf(sr), gust = wander(R, sr, kind === 'wind' ? 2.6 : 4), pitch = wander(R, sr, 3.3);
    // (2026-12-06) now and then a real gust: the wind swells for a few seconds, higher and louder, then dies back
    const swells = []; for (let t = 4 + R() * 6; t < n / sr; t += 9 + R() * 12) swells.push([t, 2.5 + R() * 2.5]);
    const swellAt = t => { let v = 0; for (const [a, d] of swells) { const u = (t - a) / d; if (u > 0 && u < 1) v = Math.max(v, Math.sin(Math.PI * u) ** 2); } return v; };
    const wv = kind === 'wind' ? 1 : kind === 'fire' ? 0.25 : 0.45;
    const rumble = kind === 'fire' ? brownGen(rng(stir(o.seed ^ 0x44))) : null, rk = lpK(140, sr); let rl = 0;
    for (let i = 0; i < n; i++) {
      let sw = 0; if ((i & 63) === 0) { sw = kind === 'wind' || kind === 'forest' ? swellAt(i / sr) : 0; const fc = 280 + 700 * pitch() + 260 * sw; bl.set(fc, 1.1); br2.set(fc * 1.07, 1.1); bl.sw = sw; }
      const gv = (0.25 + 0.75 * Math.pow(gust(), 1.5)) * (1 + 0.9 * (bl.sw || 0));
      const x = bl.step(P1() * 3) * gv * wv, y = br2.step(P2() * 3) * gv * wv;
      let lo = 0; if (rumble) { rl += rk * (rumble() - rl); lo = rl * 0.9; }
      L[i] = x + lo; Rt[i] = y + lo;
    }
    // the forest's birds: a short run of chirps now and then, each somewhere in the stereo field
    if (kind === 'forest') {
      let t = 1 + R() * 3;
      while (t < n / sr - 1) {
        const f0 = 2300 + R() * 1800, up = R() < 0.6, reps = 2 + Math.floor(R() * 3), pan = R(), amp = 0.05 + R() * 0.05;
        for (let r = 0; r < reps; r++) {
          const s0 = Math.round((t + r * (0.11 + R() * 0.05)) * sr), len = Math.round((0.05 + R() * 0.05) * sr);
          for (let k = 0; k < len && s0 + k < n; k++) {
            const u = k / len, f = f0 * (up ? 1 + 0.45 * u : 1.45 - 0.45 * u), e = Math.sin(Math.PI * u) ** 2, v = Math.sin(TAU * f * k / sr) * e * amp;
            L[s0 + k] += v * (1 - pan); Rt[s0 + k] += v * pan;
          }
        }
        t += 1.6 + R() * 4.5;
      }
    }
    // the night's crickets: two of them, each chirping in short trills at its own pitch
    if (kind === 'night') {
      for (const [f0, every, pan] of [[4300 + R() * 400, 0.55 + R() * 0.2, 0.25], [4900 + R() * 500, 0.8 + R() * 0.3, 0.8]]) {
        let t = R();
        while (t < n / sr) {
          for (let p = 0; p < 3; p++) {
            const s0 = Math.round((t + p * 0.045) * sr), len = Math.round(0.028 * sr);
            for (let k = 0; k < len && s0 + k < n; k++) { const e = Math.sin(Math.PI * k / len), v = Math.sin(TAU * f0 * k / sr) * e * 0.035; L[s0 + k] += v * (1 - pan); Rt[s0 + k] += v * pan; }
          }
          t += every * (0.85 + R() * 0.3);
        }
      }
    }
    // the fire's crackles: short bright ticks, scattered
    if (kind === 'fire') {
      let t = R() * 0.2;
      while (t < n / sr) {
        const s0 = Math.round(t * sr), len = Math.round((0.002 + R() * 0.006) * sr), amp = 0.06 + R() * 0.16, pan = R();
        let hp = 0;
        for (let k = 0; k < len * 4 && s0 + k < n; k++) { const w = W() * 2 - 1; hp += 0.35 * (w - hp); const v = (w - hp) * amp * Math.exp(-k / len); L[s0 + k] += v * (1 - pan); Rt[s0 + k] += v * pan; }
        t += 0.03 + Math.pow(R(), 2) * 0.35;
      }
    }
  }
  // the level: RMS set to o.level dBFS (-32); then the extras of the place and the weather, at their own levels against it
  let ss = 0; for (let i = 0; i < n; i += 7) ss += L[i] * L[i] + Rt[i] * Rt[i];
  const rms = Math.sqrt(ss / (2 * Math.ceil(n / 7))) || 1, lv = Math.pow(10, (o.level ?? -32) / 20), gain = lv / rms;
  for (let i = 0; i < n; i++) { L[i] *= gain; Rt[i] *= gain; }
  const ex = extrasOf(kind, o), X = { L, R: Rt, n, sr, lv, R0: rng(stir((o.seed >>> 0) ^ 0x5EC0DE)), seed: o.seed >>> 0 };
  for (const e of ex) { try { EXTRA[e](X, o); } catch (err) { /* an extra never stops the sound */ } }
  // a fade in and a fade out
  const fi = Math.round((o.fadeIn ?? 0.6) * sr), fo = Math.round((o.fadeOut ?? 1.2) * sr);
  for (let i = 0; i < n; i++) {
    const e = Math.min(1, i / Math.max(1, fi), (n - 1 - i) / Math.max(1, fo));
    L[i] *= e; Rt[i] *= e;
  }
  return { L, R: Rt, kind, extras: ex };
}

// ----- the extras (2026-12-06, Rellz: "make it more realistic"): each writes into the bed at its own level against the bed's (X.lv)
// which ones: the place's own (gulls by the sea, frogs in a swamp, owls at night, more birds in a forest) and the weather's (rain,
// thunder); o.extras adds to them, o.noExtras turns them off
function extrasOf(kind, o) {
  if (o.noExtras) return [];
  const m = String(o.map || '').toLowerCase(), ex = [];
  if (kind === 'sea') ex.push('gulls');
  if (m === 'swamp' || m === 'saltreach') ex.push('frogs');
  if (kind === 'night' || o.night) ex.push('owls');
  if (kind === 'forest') ex.push('songbirds');
  if (o.rain) ex.push('rain');
  if (o.storm) ex.push('thunder');
  for (const e of o.extras || []) if (!ex.includes(e)) ex.push(e);
  return ex.filter(e => EXTRA[e]);
}
// a one-shot sound written into the bed: f(k, u) gives the sample at k (u = 0..1 through it), panned
function put(X, at, secs, pan, amp, f) {
  const s0 = Math.round(at * X.sr), len = Math.round(secs * X.sr), lv = X.lv * amp;
  for (let k = 0; k < len && s0 + k < X.n; k++) { if (s0 + k < 0) continue; const v = f(k, k / len) * lv; X.L[s0 + k] += v * (1 - pan); X.R[s0 + k] += v * pan; }
}
const EXTRA = {
  // gulls: a falling "kee-ow" with a rough edge, now and then, somewhere over the water
  gulls(X) {
    const R = X.R0; let t = 2 + R() * 4;
    while (t < X.n / X.sr - 1) {
      const f0 = 1500 + R() * 600, calls = 1 + Math.floor(R() * 3), pan = 0.15 + R() * 0.7;
      for (let c = 0; c < calls; c++) put(X, t + c * 0.42, 0.34, pan, 2 + R() * 0.8, (k, u) => {
        const f = f0 * (u < 0.25 ? 1 + u * 0.6 : 1.15 - (u - 0.25) * 0.55), ph = TAU * f * k / X.sr, e = Math.sin(Math.PI * Math.min(1, u * 1.2)) ** 1.5;
        return (Math.sin(ph) + 0.35 * Math.sin(2 * ph) + 0.18 * Math.sin(3 * ph)) * e * 0.5;
      });
      t += 4 + R() * 9;
    }
  },
  // frogs: deep croaks in little runs, from two places
  frogs(X) {
    const R = X.R0;
    for (const pan of [0.3, 0.75]) {
      let t = 1 + R() * 3; const f0 = 120 + R() * 90;
      while (t < X.n / X.sr - 1) {
        const run = 2 + Math.floor(R() * 4);
        for (let r = 0; r < run; r++) put(X, t + r * 0.24, 0.16, pan, 3.2, (k, u) => {
          const ph = TAU * f0 * (1 + 0.2 * (1 - u)) * k / X.sr, buzz = Math.sin(TAU * 34 * k / X.sr) > 0 ? 1 : 0.4;
          return (Math.sin(ph) + 0.5 * Math.sin(2 * ph + 0.3) + 0.3 * Math.sin(3 * ph)) * buzz * Math.sin(Math.PI * u) * 0.5;
        });
        t += 2.5 + R() * 5;
      }
    }
  },
  // owls: hoo... hoo-hoo, far off
  owls(X, o) {
    const R = X.R0, from = Math.max(1.5, o.nightFrom || 0); let t = from + R() * 5;
    while (t < X.n / X.sr - 2) {
      const f0 = 330 + R() * 90, pan = 0.2 + R() * 0.6;
      for (const [dt, d] of [[0, 0.42], [0.75, 0.2], [1.02, 0.5]]) put(X, t + dt, d, pan, 2.4, (k, u) => {
        const f = f0 * (1 + 0.04 * Math.sin(u * Math.PI)), e = Math.sin(Math.PI * u) ** 1.2;
        return (Math.sin(TAU * f * k / X.sr) + 0.12 * Math.sin(TAU * 2 * f * k / X.sr)) * e * 0.7;
      });
      t += 9 + R() * 10;
    }
  },
  // more birds in the woods: a warbling trill and a two-note whistle (the bed already has the chirps)
  songbirds(X) {
    const R = X.R0; let t = 2.5 + R() * 4;
    while (t < X.n / X.sr - 1.5) {
      const pan = R(), amp = 0.5 + R() * 0.4;
      if (R() < 0.5) {
        const f0 = 2600 + R() * 1200, len = 0.6 + R() * 0.5;
        put(X, t, len, pan, amp, (k, u) => { const f = f0 * (1 + 0.12 * Math.sin(TAU * 22 * u * len)), e = Math.sin(Math.PI * u) ** 0.8; return Math.sin(TAU * f * k / X.sr) * e * 0.5; });
      } else {
        const f0 = 1800 + R() * 700;
        put(X, t, 0.22, pan, amp, (k, u) => Math.sin(TAU * f0 * k / X.sr) * Math.sin(Math.PI * u) * 0.5);
        put(X, t + 0.3, 0.3, pan, amp, (k, u) => Math.sin(TAU * f0 * 0.8 * k / X.sr) * Math.sin(Math.PI * u) * 0.5);
      }
      t += 3 + R() * 6;
    }
  },
  // rain: a steady hiss with drops ticking on top
  rain(X) {
    const R = rng(stir(X.seed ^ 0xA11)), R2 = rng(stir(X.seed ^ 0xA12)); let h1 = 0, h2 = 0, l1 = 0, l2 = 0;
    const kh = lpK(900, X.sr), kl = lpK(7000, X.sr), a = X.lv * 4;
    for (let i = 0; i < X.n; i++) {
      const w1 = R() * 2 - 1, w2 = R2() * 2 - 1; h1 += kh * (w1 - h1); h2 += kh * (w2 - h2); l1 += kl * ((w1 - h1) - l1); l2 += kl * ((w2 - h2) - l2);
      X.L[i] += l1 * a; X.R[i] += l2 * a;
    }
    for (let t = R() * 0.1; t < X.n / X.sr; t += 0.02 + R() * 0.09) {
      const pan = R(), f = 2500 + R() * 3500;
      put(X, t, 0.012, pan, 0.6 + R() * 0.9, (k, u) => Math.sin(TAU * f * k / X.sr) * Math.exp(-u * 6));
    }
  },
  // thunder: one to three far-off rolls, a low rumble that builds and dies away slowly
  thunder(X) {
    const R = rng(stir(X.seed ^ 0x7D)), secs = X.n / X.sr, count = 1 + Math.floor(R() * Math.min(3, secs / 20));
    for (let c = 0; c < count; c++) {
      const at = secs * (0.15 + 0.7 * R()), d = 3.5 + R() * 2.5, pan = 0.25 + R() * 0.5, B = brownGen(rng(stir(X.seed ^ (0x7E + c))));
      let lo = 0; const kl = lpK(160, X.sr);
      put(X, at, d, pan, 9, (k, u) => { lo += kl * (B() - lo); const e = Math.min(1, u * 6) * Math.exp(-u * 3.2) * (0.75 + 0.25 * Math.sin(u * 37)); return lo * e; });
    }
  },
  // a murmur: a big crowd far off, under the whole long (o.extras 'murmur'), breathing slowly
  murmur(X) {
    const R = rng(stir(X.seed ^ 0x3A3A)), bl = svf(X.sr), br = svf(X.sr), sw = wander(R, X.sr, 6); bl.set(700, 0.7); br.set(820, 0.7);
    for (let i = 0; i < X.n; i++) { const m = 0.55 + 0.45 * sw(); X.L[i] += bl.step(R() * 2 - 1) * X.lv * 1.8 * m; X.R[i] += br.step(R() * 2 - 1) * X.lv * 1.8 * m; }
  },
  // a crowd: many voices as noise through the voice band, moving like a crowd (the long's big moments, o.crowd times)
  crowd(X, o) {
    for (const at of o.crowd || []) {
      const R = rng(stir(X.seed ^ Math.round(at * 100))), bl = svf(X.sr), br = svf(X.sr); bl.set(900, 0.8); br.set(1100, 0.8);
      put(X, at, 2.8, 0.5, 16, (k, u) => { const e = Math.sin(Math.PI * Math.min(1, u * 1.4)) ** 1.3, mod = 0.7 + 0.3 * Math.sin(TAU * 5.5 * k / X.sr + R() * 0.2); return (bl.step(R() * 2 - 1) + br.step(R() * 2 - 1)) * e * mod; });
    }
  },
};

// (2026-12-06) a drum roll before the long's result card: snare-like hits that speed up and swell from `from` to `to`, then one
// big hit on the card
function drumroll(mix, sr, from, to, db = -22) {
  const a = Math.pow(10, db / 20), R = rng(stir(Math.round(from * 1000) ^ 0xD8)), n = mix.L.length;
  const hit = (t, amp, len, tone) => { const s0 = Math.round(t * sr), L = Math.round(len * sr); let lo = 0; const k = lpK(tone, sr);
    for (let i = 0; i < L && s0 + i < n; i++) { if (s0 + i < 0) continue; const u = i / L, w = R() * 2 - 1; lo += k * (w - lo); const v = (w * 0.55 + lo * 0.9 + Math.sin(TAU * 190 * i / sr) * 0.35 * Math.exp(-u * 9)) * Math.exp(-u * 7) * amp * a; mix.L[s0 + i] += v; mix.R[s0 + i] += v; } };
  for (let t = from; t < to; ) { const u = (t - from) / Math.max(0.1, to - from); hit(t, 0.35 + 0.65 * u * u, 0.07, 3000); t += 1 / (9 + 22 * u); }
  hit(to, 2.2, 0.6, 900);
}

// a heartbeat (lub-dub) between two times, under the music (the games' close calls): a low thump pair about once a second,
// quickening and swelling a little towards the end of the stretch
function heartbeat(mix, sr, from, to, db = -24) {
  const a = Math.pow(10, db / 20);
  for (let t = from, i = 0; t < to; i++) {
    const u = (t - from) / Math.max(0.1, to - from), per = 0.95 - 0.25 * u;
    for (const [dt, amp] of [[0, 1], [0.17, 0.7]]) {
      const s0 = Math.round((t + dt) * sr), len = Math.round(0.16 * sr), f0 = 52;
      for (let k = 0; k < len && s0 + k < mix.L.length; k++) {
        if (s0 + k < 0) continue;
        const p = k / len, v = Math.sin(TAU * f0 * (1 + 0.6 * (1 - p)) * k / sr) * Math.exp(-p * 5) * a * amp * (0.75 + 0.25 * u);
        mix.L[s0 + k] += v; mix.R[s0 + k] += v;
      }
    }
    t += per;
  }
}

// the stretch for the heartbeat: samples [t, close] (close: true while it's neck and neck), the last run of at least minLen s
// after `after` (short gaps bridged), cut to maxLen s; null if there isn't one
function tension(samples, o = {}) {
  const minLen = o.minLen ?? 2, maxLen = o.maxLen ?? 9, gap = o.gap ?? 0.6, after = o.after ?? 0, runs = [];
  let a = null, last = null;
  for (const [t, c] of samples) {
    if (t < after) continue;
    if (c) { if (a === null || t - last > gap) { if (a !== null) runs.push([a, last]); a = t; } last = t; }
  }
  if (a !== null) runs.push([a, last]);
  const ok = runs.filter(([x, y]) => y - x >= minLen); if (!ok.length) return null;
  const [x, y] = ok[ok.length - 1], to = Math.min(y, o.before ?? Infinity);
  return to - x >= minLen ? { from: Math.max(x, to - maxLen), to } : null;
}

// adds the bed into a mix (arrays of samples), from sample `from`
function addTo(mix, b, from = 0) {
  const n = Math.min(b.L.length, mix.L.length - from);
  for (let i = 0; i < n; i++) { mix.L[from + i] += b.L[i]; mix.R[from + i] += b.R[i]; }
}

module.exports = { bed, addTo, kindOf, KIND, heartbeat, tension, drumroll, EXTRA };
