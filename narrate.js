// The film's spoken captions (2026-12-17, Rellz: "make the narrator actually speak throught the netflix captions should be said
// outloud and the captions speach marks on screen should be the asquaky sped up voice effect, try to avoid overlapping voices and
// sound effects and always make the narrator lyrics captions accurate to the audio voice being played, add effects to make every
// type of audio better and enhanced in context"). The same file in all three games.
//
//  setup()            in long.js, once: makes sure the voice can run (Python with kokoro-onnx, the Kokoro model files); returns the
//                     model folder for render.js (KOKORO_DIR) or null (then the film's captions are shown without a voice, as before)
//  start(o)           in render.js: starts sfx/speak.py as a small voice server; returns { say, stop } or null
//  say(q)             as a caption comes up on screen (cinema.js): exactly its words, spoken; returns { file, len } so the caption
//                     stays up exactly as long as the voice (synchronous: the frame waits for its voice)
//  mix(buf, sr, ls)   into the finished mix, after the music and the place's sound: each spoken line in turn, everything under it
//                     dipped smoothly (music, effects, crowd, ambience) so no voice ever fights another sound; the sound captions'
//                     own sounds (sound(): swords, drums, horns...) in their gaps
//  clear(list, ls)    drops the cartoon stings and quacks that would land on a spoken line
// Sound only: the battles never read any of this.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');

const MODEL = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/';
const FILES = { 'kokoro-v1.0.onnx': 300e6, 'voices-v1.0.bin': 25e6 };
const SPACY_SM = 'https://github.com/explosion/spacy-models/releases/download/en_core_web_sm-3.8.0/en_core_web_sm-3.8.0-py3-none-any.whl';
const run = (cmd, args, ms = 600000) => { const r = cp.spawnSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], timeout: ms, encoding: 'utf8' }); return r.status === 0 ? (r.stdout || '') : null; };

function setup({ dir = process.env.KOKORO_DIR || path.join(os.homedir(), '.cache', 'kokoro') } = {}) {
  const t0 = Date.now();
  try {
    if (run('python3', ['--version'], 20000) == null) { console.log('Voice: no Python, the captions stay silent'); return null; }
    const has = (m = 'kokoro_onnx, scipy') => run('python3', ['-c', `import ${m}`], 120000) != null;
    const pip = pk => { for (const extra of [[], ['--break-system-packages']]) if (run('python3', ['-m', 'pip', 'install', '--quiet', '--user', ...extra, ...pk], 900000) != null) return true; return false; };
    if (!has()) {
      console.log('Voice: installing kokoro-onnx...'); pip(['kokoro-onnx', 'scipy']);
      if (!has()) { console.log('Voice: kokoro-onnx would not install, the captions stay silent'); return null; }
    }
    // (2026-12-18, "less roboty") misaki, the pronunciation Kokoro was trained on, and the small English model it reads with;
    // without them the voice still works, with espeak's pronunciation
    if (!has('misaki.en, num2words, en_core_web_sm')) {
      console.log('Voice: installing misaki...'); pip(['misaki', 'num2words', 'spacy']); pip([SPACY_SM]);
      console.log(has('misaki.en, num2words, en_core_web_sm') ? 'Voice: misaki ready' : 'Voice: misaki would not install, espeak pronunciation');
    }
    fs.mkdirSync(dir, { recursive: true });
    for (const [f, min] of Object.entries(FILES)) {
      const p = path.join(dir, f);
      for (let k = 0; k < 3 && !(fs.existsSync(p) && fs.statSync(p).size >= min); k++) { run('curl', ['-fsSL', '--retry', '3', '-o', p + '.part', MODEL + f], 900000); if (fs.existsSync(p + '.part') && fs.statSync(p + '.part').size >= min) fs.renameSync(p + '.part', p); }
      if (!(fs.existsSync(p) && fs.statSync(p).size >= min)) { console.log(`Voice: could not fetch ${f}, the captions stay silent`); return null; }
    }
    console.log(`Voice: ready in ${((Date.now() - t0) / 1000).toFixed(0)} s (${dir})`);
    return dir;
  } catch (e) { console.log('Voice: setup failed,', e.message); return null; }
}

const sleep = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
async function start({ game, out, model = process.env.KOKORO_DIR, timeout = 90 } = {}) {
  if (!model || !fs.existsSync(path.join(model, 'kokoro-v1.0.onnx'))) return null;
  if (run('curl', ['--version'], 10000) == null) return null;
  const port = 41000 + (process.pid % 9000), dir = path.join(out, 'voice');
  const p = cp.spawn('python3', [path.join(__dirname, 'sfx', 'speak.py'), 'serve', String(port), model, game, dir], { stdio: ['ignore', 'pipe', 'inherit'] });
  const ok = await new Promise(res => {
    const tm = setTimeout(() => res(false), timeout * 1000);
    p.stdout.on('data', d => { String(d).split('\n').filter(l => l && !/READY/.test(l)).forEach(l => console.log(l)); if (/READY/.test(String(d))) { clearTimeout(tm); res(true); } });
    p.on('exit', () => { clearTimeout(tm); res(false); });
  });
  if (!ok) { try { p.kill(); } catch (e) { /* gone */ } console.log('Voice: the voice server did not start, the captions stay silent'); return null; }
  // (it never keeps the render alive: unhooked from the event loop, and stopped with it)
  p.stdout.removeAllListeners('data'); p.stdout.destroy(); p.unref(); process.on('exit', () => { try { p.kill(); } catch (e) { /* gone */ } });
  let fails = 0, n = 0, secs = 0;
  return {
    say(q) {
      if (fails >= 4) return null;
      for (let k = 0; k < 2; k++) {
        const r = cp.spawnSync('curl', ['-s', '-m', '120', '-X', 'POST', '-H', 'Content-Type: application/json', '--data-binary', '@-', `http://127.0.0.1:${port}/say`], { input: JSON.stringify(q), encoding: 'utf8', timeout: 130000 });
        try { const j = JSON.parse(r.stdout || '{}'); if (j.file && j.len > 0) { n++; secs += j.len; return { file: j.file, len: j.len }; } } catch (e) { /* retry */ }
        sleep(300);
      }
      if (++fails >= 4) console.log('Voice: the voice server stopped answering, the rest of the captions stay silent');
      return null;
    },
    stop() { try { p.kill(); } catch (e) { /* gone */ } console.log(`Voice: ${n} lines spoken, ${secs.toFixed(0)} s of voice`); },
  };
}

// a clean resample (a windowed-sinc filter, cut below the new Nyquist, so there is no fizz or aliasing): k input samples per
// output sample (k > 1: quicker and higher, as the sped-up voice; k < 1: to a higher rate) (2026-12-18, "less roboty")
function resample(X, k, taps = 12) {
  const fc = Math.min(1, 1 / k) * 0.94, half = Math.ceil(taps / fc), m = Math.floor(X.length / k), Y = new Float32Array(m);
  for (let i = 0; i < m; i++) {
    const x = i * k, c = Math.floor(x); let s = 0, ws = 0;
    for (let j = Math.max(0, c - half + 1); j <= Math.min(X.length - 1, c + half); j++) {
      const d = x - j, u = d / half; if (u >= 1 || u <= -1) continue;
      const v = (d === 0 ? 1 : Math.sin(Math.PI * fc * d) / (Math.PI * fc * d)) * (0.5 + 0.5 * Math.cos(Math.PI * u)); s += X[j] * v; ws += v;
    }
    Y[i] = ws > 1e-6 ? s / ws : 0;
  }
  return Y;
}
// a WAV file (16-bit PCM, any rate, mono or stereo) as [L, R] at the mix's rate
function readWav(file, sr) {
  const b = fs.readFileSync(file); let p = 12, fmt = null, data = null;
  while (p + 8 <= b.length) { const id = b.toString('ascii', p, p + 4), sz = b.readUInt32LE(p + 4); if (id === 'fmt ') fmt = { ch: b.readUInt16LE(p + 10), sr: b.readUInt32LE(p + 12), bits: b.readUInt16LE(p + 22) }; if (id === 'data') data = b.subarray(p + 8, p + 8 + sz); p += 8 + sz + (sz & 1); }
  if (!fmt || !data || fmt.bits !== 16) throw new Error('not a 16-bit WAV: ' + file);
  const n = Math.floor(data.length / 2 / fmt.ch), L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = data.readInt16LE((i * fmt.ch) * 2) / 32768; R[i] = fmt.ch > 1 ? data.readInt16LE((i * fmt.ch + 1) * 2) / 32768 : L[i]; }
  if (fmt.sr === sr) return [L, R];
  const k = fmt.sr / sr; return fmt.ch > 1 ? [resample(L, k), resample(R, k)] : (o => [o, o])(resample(L, k));
}

// the sound captions' own sounds, made here (so [war drums pounding] is always heard when it is read): short, outdoors, with the
// slap of the field behind them; seeded, so the same film always sounds the same
function rng(s) { s = (s >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function sound(kind, sr, seed = 1) {
  const R0 = rng(seed * 2654435761 + kind.length * 97), dur = { drums: 2.6, swords: 2.2, shout: 2.4, cries: 2.4, boom: 2.6, arrows: 2.0, cannon: 2.4, stone: 2.0, horn: 2.6, march: 2.6, waves: 3.0 }[kind] || 2.2;
  const n = Math.round(dur * sr), L = new Float32Array(n), R = new Float32Array(n);
  const add = (t, f) => { const s0 = Math.round(t * sr); for (let i = 0; s0 + i < n; i++) { const v = f(i / sr); if (v === null) break; const pn = 0; L[s0 + i] += v[0] ?? v; R[s0 + i] += v[1] ?? v; } };
  const noise = () => R0() * 2 - 1;
  const lp = (a) => { let y = 0; return x => (y += (x - y) * a); };
  if (kind === 'drums') for (let k = 0; k < 8; k++) { const t = k * 0.3 + (k % 4 === 3 ? 0.08 : 0), pn = k % 2 ? 0.3 : -0.3, g = k % 4 === 0 ? 1 : 0.7, f0 = 70 + R0() * 8, F = lp(0.05);
    add(t, x => x > 0.6 ? null : (s => [s * (1 - pn * 0.5), s * (1 + pn * 0.5)])(g * (Math.sin(2 * Math.PI * (f0 * x - 40 * x * x)) * Math.exp(-x * 7) * 0.9 + F(noise()) * Math.exp(-x * 30) * 1.5))); }
  if (kind === 'swords') for (let k = 0; k < 5; k++) { const t = 0.1 + k * 0.38 + R0() * 0.12, pn = R0() * 1.2 - 0.6, fs = [1870, 2650, 3410, 4620].map(f => f * (0.9 + R0() * 0.2));
    add(t, x => x > 0.8 ? null : (s => [s * (1 - pn * 0.5), s * (1 + pn * 0.5)])(0.22 * fs.reduce((a, f, j) => a + Math.sin(2 * Math.PI * f * x) * Math.exp(-x * (6 + j * 3)), 0) + noise() * Math.exp(-x * 60) * 0.5)); }
  if (kind === 'shout' || kind === 'cries') { const F1 = lp(0.08), F2 = lp(0.02); add(0, x => { if (x >= dur) return null; const e = Math.min(1, x / 0.3, (dur - x) / 0.8), w = 0.6 + 0.4 * Math.sin(2 * Math.PI * (kind === 'cries' ? 1.3 : 0.7) * x); const s = (F1(noise()) - F2(noise())) * 2.2 * e * w; return [s, s * 0.9]; });
    for (let v = 0; v < 6; v++) { const f0 = 140 + R0() * 120, t = R0() * (dur - 1), pn = R0() * 1.4 - 0.7, len = 0.5 + R0() * 0.5; add(t, x => x > len ? null : (s => [s * (1 - pn * 0.5), s * (1 + pn * 0.5)])(0.06 * Math.sin(2 * Math.PI * f0 * (1 + 0.1 * Math.sin(9 * x)) * x) * Math.sin(Math.PI * x / len) * (1 + Math.sign(Math.sin(2 * Math.PI * f0 * 2 * x)) * 0.3))); } }
  if (kind === 'boom' || kind === 'cannon') for (let k = 0; k < (kind === 'boom' ? 3 : 4); k++) { const t = k * (kind === 'boom' ? 0.75 : 0.55) + R0() * 0.15, pn = R0() * 1.2 - 0.6, F = lp(kind === 'boom' ? 0.012 : 0.03), f0 = kind === 'boom' ? 42 : 58;
    add(t, x => x > 1.4 ? null : (s => [s * (1 - pn * 0.5), s * (1 + pn * 0.5)])((F(noise()) * 3.2 + Math.sin(2 * Math.PI * f0 * x * (1 - x * 0.3)) * 0.6) * Math.exp(-x * (kind === 'boom' ? 2.6 : 4)) * Math.min(1, x / 0.004))); }
  if (kind === 'arrows') for (let k = 0; k < 6; k++) { const t = k * 0.28 + R0() * 0.1, pn = -0.8 + k * 0.32; let ph = 0, z1 = 0, z2 = 0;
    add(t, x => { if (x > 0.45) return null; const f = 2400 - 1600 * x, r = 0.995, w = 2 * Math.PI * f / sr, y = noise() * 0.03 + 2 * r * Math.cos(w) * z1 - r * r * z2; z2 = z1; z1 = y; const s = y * Math.sin(Math.PI * x / 0.45) * 0.5; return [s * (1 - pn * 0.5), s * (1 + pn * 0.5)]; }); }
  if (kind === 'stone') { const F = lp(0.25); for (let k = 0; k < 14; k++) { const t = R0() * 1.4, g = 0.3 + R0() * 0.7, pn = R0() - 0.5; add(t, x => x > 0.12 ? null : (s => [s * (1 - pn), s * (1 + pn)])(F(noise()) * g * Math.exp(-x * 40))); }
    const G = lp(0.01); add(0, x => x > 1.8 ? null : G(noise()) * 1.8 * Math.exp(-x * 1.6)); }
  if (kind === 'horn') { const fs0 = [98, 147]; for (let j = 0; j < 2; j++) { const F = lp(0.06), f0 = fs0[j], pn = j ? 0.35 : -0.35;
    add(j * 0.25, x => { if (x > 2.2) return null; const e = Math.min(1, x / 0.25, (2.2 - x) / 0.6), f = f0 * (1 + 0.006 * Math.sin(2 * Math.PI * 5 * x)) * (x < 0.15 ? 0.94 + 0.4 * x : 1), saw = ((f * x) % 1) * 2 - 1; const s = F(saw) * 0.5 * e; return [s * (1 - pn * 0.5), s * (1 + pn * 0.5)]; }); } }
  if (kind === 'march') for (let k = 0; k < 10; k++) { const t = k * 0.25, pn = k % 2 ? 0.25 : -0.25, F = lp(0.04); add(t, x => x > 0.2 ? null : (s => [s * (1 - pn), s * (1 + pn)])((F(noise()) * 2.5 + Math.sin(2 * Math.PI * 90 * x) * 0.3) * Math.exp(-x * 25))); }
  if (kind === 'waves') { const F = lp(0.03), G = lp(0.004); add(0, x => { if (x >= dur) return null; const e = Math.pow(Math.sin(Math.PI * Math.min(1, x / dur)), 1.5); const s = (F(noise()) * 1.4 + G(noise()) * 2) * e; return [s, s * 0.92]; }); }
  // the field behind it: two soft slaps, and the edges rounded off
  for (const [ms, g] of [[90, 0.22], [170, 0.12]]) { const d = Math.round(ms / 1000 * sr); for (let i = n - 1; i >= d; i--) { L[i] += R[i - d] * g; R[i] += L[i - d] * g; } }
  let pk = 1e-9; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
  const f = Math.round(0.01 * sr), fo = Math.round(0.3 * sr);
  for (let i = 0; i < n; i++) { const g = 0.7 / pk * Math.min(1, i / f, (n - i) / fo); L[i] *= g; R[i] *= g; }
  return [L, R];
}

// the spoken lines into the finished mix: everything already in it dips under each line (`duck` dB, a soft 80 ms way down and
// 350 ms back up, so nothing pumps), then the line goes on top; the sound captions' sounds go in without a dip, never on a line
function mix(buf, sr, lines, { duck = -8, charDuck = -6, gain = 1, sfxGain = 0.32, seed = 1 } = {}) {
  const n = buf.L.length, want = new Float32Array(n).fill(1), said = [];
  const voiced = lines.filter(l => l.file && l.t != null);
  for (const l of voiced) { const g = Math.pow(10, (l.role === 'narrator' ? duck : charDuck) / 20), a = Math.round(l.t * sr) - Math.round(0.15 * sr), b = Math.round((l.t + l.len) * sr) + Math.round(0.05 * sr);
    for (let i = Math.max(0, a); i < Math.min(n, b); i++) want[i] = Math.min(want[i], g); }
  const dn = 1 - Math.exp(-1 / (0.08 * sr)), up = 1 - Math.exp(-1 / (0.35 * sr));
  // (looked ahead: the dip starts before the line does, so the first word is never under the music)
  let g = 1; for (let i = 0; i < n; i++) { const w = want[i]; g += (w - g) * (w < g ? dn : up); buf.L[i] *= g; buf.R[i] *= g; }
  for (const l of voiced) {
    let w; try { w = readWav(l.file, sr); } catch (e) { continue; }
    if (l.speed && l.speed !== 1) w = w[0] === w[1] ? (o => [o, o])(resample(w[0], l.speed)) : w.map(X => resample(X, l.speed));
    const s0 = Math.round(l.t * sr), gg = gain * (l.gain ?? 1), pn = Math.max(-0.8, Math.min(0.8, l.pan || 0)), gl = Math.cos((pn + 1) * Math.PI / 4) * Math.SQRT2, gr = Math.sin((pn + 1) * Math.PI / 4) * Math.SQRT2;
    for (let i = 0; i < w[0].length && s0 + i < n; i++) { if (s0 + i < 0) continue; const f = Math.min(1, i / (0.006 * sr), (w[0].length - i) / (0.03 * sr)); buf.L[s0 + i] += w[0][i] * gg * gl * f; buf.R[s0 + i] += w[1][i] * gg * gr * f; }
    said.push(`${l.t.toFixed(1)}s ${l.role}`);
  }
  for (const l of lines.filter(x => x.sound && x.t != null)) {
    if (voiced.some(v => l.t < v.t + v.len && v.t < l.t + 2)) continue;
    const [sl, sr2] = sound(l.sound, sr, seed + Math.round(l.t * 10)), s0 = Math.round(l.t * sr);
    for (let i = 0; i < sl.length && s0 + i < n; i++) { buf.L[s0 + i] += sl[i] * sfxGain; buf.R[s0 + i] += sr2[i] * sfxGain; }
    said.push(`${l.t.toFixed(1)}s [${l.sound}]`);
  }
  // (a check for the log: two voices at once should never happen; each one found is named)
  const vs = voiced.slice().sort((a, b) => a.t - b.t);
  for (let i = 1; i < vs.length; i++) if (vs[i].t < vs[i - 1].t + vs[i - 1].len - 0.05) said.push(`OVERLAP ${vs[i - 1].t.toFixed(1)}s/${vs[i].t.toFixed(1)}s`);
  return said.sort((a, b) => parseFloat(a) - parseFloat(b));
}

// the cartoon stings and quacks that would land on a spoken line, or ring into its first word (they wait for no one: dropped)
function clear(list, lines, pad = 0.35, pre = 1.0) { const v = (lines || []).filter(l => l.file || l.sound); return (list || []).filter(s => !v.some(l => s.t > l.t - pre && s.t < l.t + (l.len || 2.2) + pad)); }

module.exports = { setup, start, mix, clear, sound, readWav, resample };
