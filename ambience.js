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
    const wv = kind === 'wind' ? 1 : kind === 'fire' ? 0.25 : 0.45;
    const rumble = kind === 'fire' ? brownGen(rng(stir(o.seed ^ 0x44))) : null, rk = lpK(140, sr); let rl = 0;
    for (let i = 0; i < n; i++) {
      if ((i & 63) === 0) { const fc = 280 + 700 * pitch(); bl.set(fc, 1.1); br2.set(fc * 1.07, 1.1); }
      const gv = 0.25 + 0.75 * Math.pow(gust(), 1.5);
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
  // the level: RMS set to o.level dBFS (-32), then a fade in and a fade out
  let ss = 0; for (let i = 0; i < n; i += 7) ss += L[i] * L[i] + Rt[i] * Rt[i];
  const rms = Math.sqrt(ss / (2 * Math.ceil(n / 7))) || 1, gain = Math.pow(10, (o.level ?? -32) / 20) / rms;
  const fi = Math.round((o.fadeIn ?? 0.6) * sr), fo = Math.round((o.fadeOut ?? 1.2) * sr);
  for (let i = 0; i < n; i++) {
    const e = Math.min(1, i / Math.max(1, fi), (n - 1 - i) / Math.max(1, fo));
    L[i] *= gain * e; Rt[i] *= gain * e;
  }
  return { L, R: Rt, kind };
}

// adds the bed into a mix (arrays of samples), from sample `from`
function addTo(mix, b, from = 0) {
  const n = Math.min(b.L.length, mix.L.length - from);
  for (let i = 0; i < n; i++) { mix.L[from + i] += b.L[i]; mix.R[from + i] += b.R[i]; }
}

module.exports = { bed, addTo, kindOf, KIND };
