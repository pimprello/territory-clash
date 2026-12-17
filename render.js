// Territory Clash: makes one Short. The slot's battle (the same one its review package describes), filmed at 60 fps in 4K:
// the face-off, the map waking and MARCH!, sixty seconds of war, the bell and the result, then a crossfade into the first
// frame so the replay loops; with music.js's soundtrack and the battle's sounds.
// Output: out/territory-clash.mp4, out/thumb.jpg and out/meta.json (title, description and tags for the upload).
// SEED=<n> MODE=<mode> pick a battle by hand; SCALE=1 renders at 1080x1920; SECS=<n> stops after n seconds of video;
// STILLS=1 writes still frames to out/ instead of a video (STILL_AT=1,5,30 for video seconds).
'use strict';
// (2026-12-06) the long's big moments (broadcast.js lower thirds), for the crowd's roar under each (ambience.js)
const BC_MOMENTS = [];
// (2026-12-06) a heartbeat under the music while it's neck and neck late on (ambience.js heartbeat/tension; rules.tension)
const HBR = [];
const fs = require('fs');
const GRADE_VF = (() => { try { const g = (require('./rules.json').video || {}).grade || {}; const sat = g.saturation ?? 1.4, con = g.contrast ?? 1.06, gam = g.gamma ?? 0.97;
  return sat === 1 && con === 1 && gam === 1 ? '' : `,eq=saturation=${sat}:contrast=${con}:gamma=${gam}`; } catch (e) { return ''; } })();
const path = require('path');
const { spawn } = require('child_process');
const POST = require('./post.js');
const { once } = require('events');

const D = require('./tc-data.js');
const P = require('./pick.js');
const DR = require('./tc-draw.js');
const { TCSim, FIGHT: FIGHT0, DT } = require('./tc-sim.js');
const Ambience = require('./ambience.js');   // (2026-12-02) the quiet sound of the place under the music: sea, wind, forest, fire...
const Master = require('./master.js');   // (2026-12-02) the finishing pass for the sound: -14 LUFS, true peak, AAC 384k
const Eggs = require('./eggs.js');   // (2026-12-02) the Easter eggs hidden in the map: the golden duck and more out at sea (looks only)
const Fun = require('./fun.js');   // (2026-11-28) the fun layer: captions, reaction faces, the hidden duck, prompts (looks and sound only)
const { daySlots, readJsonl } = require('./plan-day.js');
const Music = require('./music.js');
const Commentary = require('./commentary.js');
const Narrate = require('./narrate.js');
const Titans = require('./titans.js');
const Holiday = require('./holiday.js'), HOL = Holiday.of();
// Rellz's picks (rules.picks, 2026-11-16, tc-picks.js): the battle reads them itself; here the looks, the replay, the MVP and the sound
// a holiday's look for the island (looks only: Christmas snow on the Frostwild, Halloween's Duskfen...)
const HOL_THEME = { christmas: 'frostwild', newyear: 'frostwild', newyearseve: 'frostwild', halloween: 'duskfen', easter: 'thornvale', stpatrick: 'thornvale', summer: 'saltreach', eidfitr: 'goldmarch', eidadha: 'goldmarch', bonfire: 'ashen' };
const FO = require('./faceoff.js');
const CO = require('./coldopen.js');
const TSFX = require('./tc-sfx.js');
const rules = require('./rules.json');
const PK = rules.picks && rules.picks.on && process.env.PICKS !== '0' ? rules.picks : null;

DR.init();
const RVB = require('./engine.js'), E = RVB._;
const VID = rules.video || {};
const FPS = 60, W = 1080, H = 1920, SR = 48000, RS = Math.max(1, Math.min(2, Number(process.env.SCALE || VID.scale || 1)));
RVB.RS = RS; DR.setScale(RS);
// (the long battle, LONG=1 LONG_ONE=1; Rellz 2026-12-02: "longs have nothing to do with shorts": no Shorts face-off and no READY...
// TO ARMS! wake; long.js opens it with its own title card and the broadcast starts on the war itself)
const LONG_ONE0 = process.env.LONG === '1' && process.env.LONG_ONE === '1';
const INTRO_S = (rules.intro || {}).on !== false && !LONG_ONE0 ? ((rules.intro || {}).seconds || 2.6) : 0;
const WAKE_S = (rules.wake || {}).on !== false && !LONG_ONE0 ? ((rules.wake || {}).seconds || 2.0) : 0;
// (2026-12-01, the long-form video, LONG=1 LONG_ONE=1, Rellz: "dont make it 7 battles 1 vid long make it 1 long battle with visible
// and understandable progression it should be a different style video to shorts"): ONE long war (mode 'long': five kingdoms on a
// bigger island, about six minutes), drawn as a 1920x1080 broadcast (broadcast.js): the island in the middle, the kingdoms ranked
// down the left, the land-share graph and the war's news on the right, a phase each time a kingdom falls, and the result
const LONG1 = process.env.LONG === '1' && process.env.LONG_ONE === '1', LG1 = (rules.long || {}).one || {};
// (2026-12-17, Rellz: "it shouldn't be a compilation ... 1 very long landscape video with a storyline and cinematic throughout")
// the long as one film (cinema.js, rules.long.one.style 'cinema'; 'broadcast' = the old broadcast layout)
const CINE1 = LONG1 && (process.env.LONG_STYLE || LG1.style || 'cinema') === 'cinema';
const OUTRO_S = LONG1 ? (LG1.outroSeconds || 9) : VID.outroSeconds || 3;
const OUT = path.join(__dirname, 'out');
const { createCanvas } = require('canvas');
// (2026-12-08, Rellz: "make the backgrounds for all 3 game look visually better idea and maybe blur it a bit and make it move") a
// tilt-shift: the far sea at the top and the bottom of the frame (behind the scoreboard and under YouTube's caption, outside the
// island) goes softly out of focus, so the island stands out like a model on a table and the eye stays on the war. The blur is made
// by halving the band three times (each step averages four pixels, so the moving waves never shimmer) and growing it back, faded
// in from the edge. Looks only (rules.video.tilt: [top band end, bottom band start] in frame units, or false)
let TILT = VID.tilt === false ? null : (VID.tilt || [430, 1470]); const TILTC = {};
function tiltShift(g, cv) {
  const [yTop, yBot] = TILT;
  for (const [y0, y1, top] of [[0, yTop, true], [yBot, H, false]]) {
    const sh = Math.round((y1 - y0) * RS), sw = Math.round(W * RS); if (sh < 8) continue;
    const key = `${top}`; let C = TILTC[key];
    if (!C) { C = TILTC[key] = { s: [1, 2, 3].map(k => createCanvas(Math.max(1, Math.round(sw / 2 ** k)), Math.max(1, Math.round(sh / 2 ** k)))), band: createCanvas(sw, sh) }; }
    let src = cv, sx = 0, sy = Math.round(y0 * RS), w0 = sw, h0 = sh;
    for (const c of C.s) { const q = c.getContext('2d'); q.imageSmoothingEnabled = true; q.clearRect(0, 0, c.width, c.height); q.drawImage(src, sx, sy, w0, h0, 0, 0, c.width, c.height); src = c; sx = 0; sy = 0; w0 = c.width; h0 = c.height; }
    const b = C.band.getContext('2d'); b.globalCompositeOperation = 'source-over'; b.clearRect(0, 0, sw, sh); b.imageSmoothingEnabled = true; b.imageSmoothingQuality = 'medium'; b.drawImage(src, 0, 0, w0, h0, 0, 0, sw, sh);
    const gr = b.createLinearGradient(0, 0, 0, sh); if (top) { gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,0.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); } else { gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.45, 'rgba(0,0,0,0.85)'); gr.addColorStop(1, 'rgba(0,0,0,1)'); }
    b.globalCompositeOperation = 'destination-in'; b.fillStyle = gr; b.fillRect(0, 0, sw, sh); b.globalCompositeOperation = 'source-over';
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(C.band, 0, Math.round(y0 * RS)); g.restore();
  }
}
const TAU = Math.PI * 2;
const clamp01 = x => Math.max(0, Math.min(1, x));
const ease = x => 1 - Math.pow(1 - clamp01(x), 3);
const back = x => { x = clamp01(x); const c = 1.70158; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const INK = '#04060B', GOLD = '#FFD23F', WHITE = '#F4F6FB';
const { Cliff } = require('./cliffhanger.js');
const font = (s, w = 800) => `italic ${w} ${s}px "Barlow Condensed", "DejaVu Sans", sans-serif`;

// ----- which battle: the slot's (from the London date and the slot that has just started), or SEED/MODE by hand -----
function londonNow() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) };
}
function choosePlan() {
  const gap = (a, b) => E.colourGap(a, b);
  if (process.env.SEED) {
    const posted = readJsonl('videos.jsonl');
    const mode = process.env.MODE || 'war', kingdoms = process.env.KINGDOMS ? process.env.KINGDOMS.split(',') : undefined;
    return Object.assign(P.makeShort({ seed: Number(process.env.SEED) >>> 0, mode, kingdoms, past: posted, gap, slot: process.env.SLOT ? Number(process.env.SLOT) : posted.length, palettes: E.PALETTES }), { date: londonNow().date, hour: londonNow().hour, slot: posted.length });
  }
  const now = londonNow(), hours = rules.schedule.hours;
  // the slot that has started most recently today (before the first one: the first one)
  const hour = hours.filter(h => h <= now.hour).pop() ?? hours[0];
  const day = daySlots(now.date), sl = day.find(x => x.hour === hour);
  // the earlier slots of the day count as "past" so the line-ups rotate exactly as the packages did
  const before = day.filter(x => x.hour < hour);
  const prev = [];
  for (const b of before) { const pl = P.makeShort({ seed: b.seed, mode: b.mode, past: sl.past.concat(prev), gap, slot: b.slot, palettes: E.PALETTES }); prev.push({ mode: b.mode, kingdoms: pl.kingdoms, titleKind: pl.titleKind }); }
  const plan = P.makeShort({ seed: sl.seed, mode: sl.mode, past: sl.past.concat(prev), gap, slot: sl.slot, palettes: E.PALETTES });
  return Object.assign(plan, { date: now.date, hour, slot: sl.slot });
}

function ffmpeg(args) {
  const p = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((resolve, reject) => { p.on('error', reject); p.on('close', code => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited with code ${code}`)))); });
  return { p, done };
}
function writeWav(file, L, R, frames) {
  const buf = Buffer.alloc(44 + frames * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + frames * 4, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(frames * 4, 40);
  for (let i = 0; i < frames; i++) {
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, L[i])) * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, R[i])) * 32767), 46 + i * 4);
  }
  fs.writeFileSync(file, buf);
}
function mixWav(synth, file, at, gain) {
  try {
    const wav = fs.readFileSync(file);
    let o = 12; while (o < wav.length - 8 && wav.toString('ascii', o, o + 4) !== 'data') o += 8 + wav.readUInt32LE(o + 4);
    const ch = wav.readUInt16LE(22), n = wav.readUInt32LE(o + 4) / 2 / ch, s0 = Math.round(at * SR);
    for (let i = 0; i < n && s0 + i < synth.len; i++) { synth.L[s0 + i] += (wav.readInt16LE(o + 8 + i * 2 * ch) / 32768) * gain; synth.R[s0 + i] += (wav.readInt16LE(o + 8 + (i * ch + ch - 1) * 2) / 32768) * gain; }
    return true;
  } catch (e) { return false; }
}


// Territory Clash's own cinematic look (Rellz, 2026-11-21: "remove black bars and add your own cinematic effect"): no bars, but a
// candle-warm vignette pulling the eye to the middle, a soft golden grade, light falling in shafts from the top and dust drifting
// through it, like a scene lit through a castle window. a: 0..1 strength, t: the video clock (looks only)
function drawVignette(g, a, t) {
  if (a <= 0.01) return;
  g.save();
  const v = g.createRadialGradient(W / 2, H * 0.5, H * 0.22, W / 2, H * 0.5, H * 0.78); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.65, `rgba(0,0,0,${0.28 * a})`); v.addColorStop(1, `rgba(0,0,0,${0.7 * a})`);
  g.fillStyle = v; g.fillRect(0, 0, W, H);
  g.restore();
}
function drawCinema(g, a, t, focus) {
  if (a <= 0.01) return;
  drawVignette(g, a, t);
  g.save(); g.globalCompositeOperation = 'lighter';
  // shafts of light from the upper left, swaying slowly
  for (let i = 0; i < 4; i++) {
    const x0 = 120 + i * 210 + Math.sin(t * 0.6 + i) * 30, w0 = 70 + 40 * ((i * 37) % 3);
    const lg = g.createLinearGradient(x0, 0, x0 + 520, H); lg.addColorStop(0, `rgba(255,250,235,${0.07 * a})`); lg.addColorStop(0.7, `rgba(255,250,235,${0.015 * a})`); lg.addColorStop(1, 'rgba(255,200,120,0)');
    g.fillStyle = lg; g.beginPath(); g.moveTo(x0, -10); g.lineTo(x0 + w0, -10); g.lineTo(x0 + w0 + 560, H); g.lineTo(x0 + 520, H); g.closePath(); g.fill();
  }
  // dust motes drifting in the light
  for (let i = 0; i < 46; i++) {
    const h1 = ((i * 7919) % 1000) / 1000, h2 = ((i * 104729) % 1000) / 1000, x = (h1 * W + t * (12 + 20 * h2)) % W, y = (h2 * H - t * (8 + 10 * h1) + H * 4) % H;
    const tw = 0.5 + 0.5 * Math.sin(t * (1 + h1 * 2) + i);
    g.fillStyle = `rgba(255,236,190,${0.5 * a * tw})`; g.beginPath(); g.arc(x, y, 1.5 + 2.5 * h2, 0, Math.PI * 2); g.fill();
  }
  g.restore();
  // a soft ring of light round the threatened capital
  if (focus) { g.save(); const r = 150 + 12 * Math.sin(t * 5); const gl = g.createRadialGradient(focus.x, focus.y, 20, focus.x, focus.y, r); gl.addColorStop(0, 'rgba(255,230,160,0)'); gl.addColorStop(0.75, `rgba(255,210,120,${0.16 * a})`); gl.addColorStop(1, 'rgba(255,210,120,0)'); g.fillStyle = gl; g.fillRect(focus.x - r, focus.y - r, r * 2, r * 2); g.restore(); }
}

// ----- the overlays drawn on top of the island -----
// the march (Rellz, 2026-11-16: "the march animation looks horrible with the rectangle lines, make it like army clash"):
// Army Clash's charge, move for move. The island holds under film bars with READY… while the camera eases in, then the war
// cry slams in with a flash, a shockwave, speed lines and each kingdom's colour slashing across behind the word, which
// trembles with the roar and rushes at the camera as the war starts. t: seconds into the wake. Looks only.
const CRIES = ['MARCH!', 'TO ARMS!', 'FOR THE CROWN!'];
function drawBars(g, a) { if (a <= 0) return; const h = 150 * ease(a); g.fillStyle = '#000'; g.fillRect(0, 0, W, h); g.fillRect(0, H - h, W, h); }
function drawWake(g, t, at, len, word, kingdoms) {
  const k = t - at, cx = W / 2, cy = 960;
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  if (k < 0) {
    const a = clamp01(t / 0.35) * clamp01(-k / 0.15);
    g.globalAlpha = a; g.font = font(64); if ('letterSpacing' in g) g.letterSpacing = '12px';
    g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = 'rgba(8,11,20,0.92)'; g.strokeText('READY…', cx, cy + 3 * Math.sin(t * 5));
    g.fillStyle = '#F8FAFC'; g.fillText('READY…', cx, cy + 3 * Math.sin(t * 5)); if ('letterSpacing' in g) g.letterSpacing = '0px';
    g.restore(); return;
  }
  if (k < 0.16) { g.globalAlpha = 0.6 * (1 - k / 0.16); g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H); }
  if (k < 0.7) {
    const r = 60 + ease(k / 0.7) * 620;
    g.globalAlpha = 0.75 * (1 - k / 0.7); g.beginPath(); g.ellipse(cx, cy, r, r * 0.62, 0, 0, TAU); g.lineWidth = 14 * (1 - k / 0.7) + 2; g.strokeStyle = '#FFF6D6'; g.stroke();
  }
  if (k < 0.9) {
    g.globalAlpha = 0.5 * (1 - k / 0.9); g.strokeStyle = '#FFFFFF'; g.lineCap = 'round';
    for (let i = 0; i < 28; i++) {
      const an = i * 2.399 + 0.3, r0 = 150 + ease(Math.min(1, k * 2.2)) * 260 + (i % 4) * 30, r1 = r0 + 90 + (i % 3) * 50;
      g.lineWidth = 2 + (i % 3); g.beginPath(); g.moveTo(cx + Math.cos(an) * r0, cy + Math.sin(an) * r0 * 0.7); g.lineTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1 * 0.7); g.stroke();
    }
  }
  const out = clamp01((t - (len - 0.3)) / 0.3), aOut = 1 - out, N = kingdoms.length;
  kingdoms.forEach((key, i) => {
    const P0 = E.PALETTES[D.KINGDOMS[key].colour], dirn = i % 2 ? 1 : -1, sl = 1 - ease((k - 0.03 * i) / 0.22), y = cy - 18 + (i - (N - 1) / 2) * 34;
    g.globalAlpha = 0.95 * aOut; g.save(); g.translate(cx + dirn * sl * 900, y); g.rotate(-0.07);
    g.beginPath(); g.moveTo(-430, -16); g.lineTo(450, -16); g.lineTo(430, 16); g.lineTo(-450, 16); g.closePath();
    g.fillStyle = P0.c; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); g.restore();
  });
  const sIn = 2.4 + (1 - 2.4) * back(k / 0.2), sc = sIn * (1 + 0.35 * out * out), tr = k < 0.6 ? (1 - k / 0.6) * 3 : 0;
  g.globalAlpha = clamp01(k / 0.05) * aOut;
  g.translate(cx + Math.sin(t * 61) * tr, cy + Math.cos(t * 53) * tr); g.rotate(-0.07); g.scale(sc, sc);
  let fz = 176; g.font = font(fz); while (g.measureText(word).width > 900 && fz > 90) { fz -= 4; g.font = font(fz); }
  if ('letterSpacing' in g) g.letterSpacing = '4px';
  g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 24; g.shadowOffsetY = 8;
  g.lineJoin = 'round'; g.lineWidth = 20; g.strokeStyle = INK; g.strokeText(word, 0, 0); g.fillStyle = WHITE; g.fillText(word, 0, 0);
  g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetY = 0;
  if (k < 0.5) { g.globalAlpha *= 1 - k / 0.5; g.lineWidth = 5; g.strokeStyle = GOLD; g.strokeText(word, 0, 0); }
  if ('letterSpacing' in g) g.letterSpacing = '0px';
  g.restore();
}
function drawResult(g, s, f, plan) {
  // THE BELL! slams in, then the winner's card: its crest, its name, RULES THE ISLAND, and every kingdom's count
  const K = s.K, win = s.winner, WK = K[win], P0 = E.PALETTES[WK.colour];
  const bell = back(f / 0.18), card = ease((f - 0.35) / 0.3), head = s.how === 'conquest' ? 'CONQUEST!' : 'THE BELL!';
  g.save(); g.fillStyle = `rgba(4,6,11,${0.55 * clamp01(f / 0.3)})`; g.fillRect(0, 0, W, H); g.restore();
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.save(); g.translate(W / 2, 560 - 90 * card); g.rotate(-0.04); g.scale(bell, bell); g.font = font(150); g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = INK; g.strokeText(head, 0, 0); g.fillStyle = s.how === 'conquest' ? GOLD : '#FF5A6E'; g.fillText(head, 0, 0); g.restore();
  if (card > 0) {
    g.globalAlpha = card; g.save(); g.translate(0, (1 - card) * 60);
    const rg = g.createRadialGradient(W / 2, 860, 20, W / 2, 860, 330); rg.addColorStop(0, `rgba(255,255,255,0.35)`); rg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = rg; g.fillRect(0, 500, W, 700);
    DR.crest(g, WK.key, W / 2, 840, 230);
    g.font = font(WK.name.length > 12 ? 92 : 112); g.lineWidth = 14; g.strokeStyle = INK; g.strokeText(WK.name, W / 2, 1060); g.fillStyle = P0.l; g.fillText(WK.name, W / 2, 1060);
    g.font = font(64); g.lineWidth = 10; g.strokeText('RULES THE ISLAND', W / 2, 1150); g.fillStyle = GOLD; g.fillText('RULES THE ISLAND', W / 2, 1150);
    const order = s.rank, cw = Math.min(250, 940 / order.length);
    order.forEach((k, i) => {
      const x = W / 2 + (i - (order.length - 1) / 2) * cw, kk = K[k];
      g.globalAlpha = card * (k === win ? 1 : 0.8);
      DR.crest(g, kk.key, x, 1265, 70);
      // each count ticks up from nothing, the winner's last (the beat sheet's "tick up one by one")
      const sc = s.score(k), up = Math.round(sc * ease((f - 0.55 - (k === win ? 0.25 : 0)) / 0.9));
      g.font = font(54); g.lineWidth = 9; g.strokeText(String(up), x, 1345); g.fillStyle = WHITE; g.fillText(String(up), x, 1345);
      g.font = font(26, 700); g.lineWidth = 6; const nm = kk.short || kk.name; g.strokeText(nm, x, 1388, cw - 12); g.fillStyle = E.PALETTES[kk.colour].l; g.fillText(nm, x, 1388, cw - 12);
    });
    // confetti in the winner's colours, falling and turning (hashed, so the same battle always looks the same)
    g.globalAlpha = card;
    for (let i = 0; i < 70; i++) {
      const h = (n) => { let x = Math.sin((i + 1) * 127.1 + n * 311.7 + plan.seed % 1000) * 43758.5453; return x - Math.floor(x); };
      const x = h(1) * W + Math.sin(f * (1.5 + h(2) * 2) + h(3) * 6) * 40, y = -40 + (f - 0.4 - h(4) * 0.5) * (420 + h(5) * 380);
      if (y < -30 || y > H) continue;
      g.save(); g.translate(x, y); g.rotate(f * (3 + h(6) * 5) + h(7) * 6); g.scale(1, Math.cos(f * (4 + h(8) * 4) + h(9) * 6));
      g.fillStyle = [P0.l, P0.c, GOLD, WHITE][i % 4]; g.fillRect(-9, -5, 18, 10); g.restore();
    }
    const line = s.hillWin != null ? 'HELD THE HILL: KING OF THE HILL!' : s.how === 'bell' && s.margin === 0 ? 'LEVEL ON LAND: WON ON TROOPS' : plan.mode === 'ember' ? (s.underdogSurvived ? `${K[0].short || K[0].name} SURVIVED!` : `${K[0].short || K[0].name} FELL`) : s.how === 'conquest' ? 'THE WHOLE ISLAND' : '';
    if (line) { g.font = font(40); g.lineWidth = 8; g.strokeText(line, W / 2, 1450); g.fillStyle = WHITE; g.fillText(line, W / 2, 1450); }
    // (rules.picks.mvp) the MVP: the winner's hold that launched the most captures (then the most troops; no dice)
    if (PK && PK.mvp !== false) {
      const mv = s.cells.filter(c => c.owner === win && (c.pkCaps || 0) > 0).sort((a, b) => b.pkCaps - a.pkCaps || b.n - a.n || a.id - b.id)[0];
      const mk = ease((f - 0.9) / 0.35);
      if (mv && mk > 0) {
        g.save(); g.globalAlpha = card * mk; g.translate(0, (1 - mk) * 20);
        const label = `MVP · ${mv.name} · ${mv.pkCaps} CAPTURE${mv.pkCaps === 1 ? '' : 'S'}`; g.font = font(34); const w = Math.min(900, g.measureText(label).width + 60);
        g.beginPath(); { const x0 = W / 2 - w / 2, x1 = W / 2 + w / 2; g.moveTo(x0 + 28, 322); g.lineTo(x1 - 28, 322); g.arc(x1 - 28, 350, 28, -Math.PI / 2, Math.PI / 2); g.lineTo(x0 + 28, 378); g.arc(x0 + 28, 350, 28, Math.PI / 2, Math.PI * 1.5); g.closePath(); } g.fillStyle = 'rgba(4,6,11,0.9)'; g.fill(); g.lineWidth = 4; g.strokeStyle = GOLD; g.stroke();
        g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 5; g.strokeStyle = INK; g.strokeText(label, W / 2, 352, 860); g.fillStyle = GOLD; g.fillText(label, W / 2, 352, 860); g.textBaseline = 'middle';
        g.restore();
      }
    }
    g.restore();
  }
  g.restore();
}

// the battle's sounds, from what happened since the last frame
const COMBO = new WeakMap();
function sounds(synth, s, from, t0, SX) {
  const comboOf = COMBO.get(s) || (COMBO.set(s, {}), COMBO.get(s));
  // Territory Clash's own medieval sounds (tc-sfx.js); the music still hears every event by its usual name
  const ev = [];
  for (let i = from; i < s.log.length; i++) {
    const e = s.log[i], at = t0, c = e.cell != null ? s.cells[e.cell] : e.to != null ? s.cells[e.to] : null, pan = c ? (c.x - 540) / 600 : 0;
    const tell = type => ev.push({ type, pan });
    switch (e.kind) {
      case 'order': SX.order(at, pan, i); tell('swish'); break;
      case 'capture': { const cb = comboOf[e.k] || (comboOf[e.k] = { t: -9, n: 0 }); cb.n = e.t - cb.t < 1.6 ? cb.n + 1 : 0; cb.t = e.t; SX.capture(at, pan, i, e.k, cb.n); } tell('clang'); if (e.k2 >= 0) tell('ko'); break;
      case 'capital': SX.capital(at, pan); tell('boom'); tell('crush'); break;
      case 'clash': SX.clash(at, pan); tell('clash'); break;
      case 'event': synth.play({ type: 'thunder', pan }, at); tell('thunder'); break;
      case 'pact': SX.bell(at, 262, 0.07, pan); tell('bell'); break;
      case 'betrayal': synth.play({ type: 'shing', pan }, at); SX.clash(at + 0.05, pan); tell('stab'); break;
      case 'landless': SX.mourn(at, pan); tell('groan'); break;
      case 'mercs': synth.play({ type: 'coin', pan }, at); tell('coin'); break;
      case 'dawn': SX.call(at, pan); tell('powerup'); break;
      case 'lastOrders': SX.roll(at); tell('drum'); break;
      // (2026-12-12, EVOLUTION, tc-evo.js) a generation bought: coins and the evolve chime; the ultimates: a siren (nuke) or a roar
      // (dragon) as they set off, then the blast
      case 'evo': synth.play({ type: 'coin', pan }, at); synth.play({ type: 'evolve', pan, gain: e.gen >= 3 ? 1 : 0.7 }, at + 0.08); tell('powerup'); break;
      case 'evoWarn': if (e.id === 'nuke') { for (let q = 0; q < 2; q++) synth.voice(at + q * 0.8, { dur: 0.8, gain: 0.07, partials: [{ f: 520, f2: 880, decay: 0.7 }, { f: 1040, f2: 1760, a: 0.3, decay: 0.7 }] }); synth.play({ type: 'whoosh', pan }, at + 1.2); }
        else { synth.play({ type: 'roar', pan, gain: 0.9 }, at); synth.play({ type: 'whoosh', pan }, at + 0.9); } tell('roar'); break;
      case 'evoLand': if (e.id === 'arrows') synth.play({ type: 'swish', pan }, at); else { synth.play({ type: 'boom', pan, gain: e.id === 'cannons' ? 0.55 : 0.45 }, at); synth.play({ type: 'crush', pan }, at + 0.03); } break;
      case 'evoHit': if (e.id === 'nuke') { synth.play({ type: 'boom', pan, gain: 1.6 }, at); synth.play({ type: 'crush', pan }, at + 0.05); synth.play({ type: 'thunder', pan }, at + 0.15); }
        else { synth.play({ type: 'boom', pan, gain: 0.9 }, at); synth.play({ type: 'roar', pan, gain: 0.7 }, at + 0.1); } tell('ko'); break;
      case 'lead': SX.herald(at, pan); tell('pop'); break;
      // (rules.warfare, tc-war.js)
      case 'ambush': synth.play({ type: 'swish', pan }, at); synth.play({ type: 'hit', pan }, at + 0.12); tell('stab'); break;
      case 'bridge': synth.play({ type: 'crush', pan }, at); synth.play({ type: 'boom', pan, gain: 0.6 }, at + 0.05); tell('crush'); break;
      case 'shipwreck': synth.play({ type: 'crush', pan }, at); tell('crush'); break;
      case 'duel': synth.play({ type: 'shing', pan }, at); SX.clash(at + 0.04, pan); tell('clash'); break;
      case 'mutiny': SX.mourn(at, pan); tell('groan'); break;
      case 'dynasty': SX.bell(at, 196, 0.08, pan); synth.play({ type: 'evolve', pan }, at + 0.2); tell('powerup'); break;
      case 'hostage': synth.play({ type: 'clang', pan }, at); tell('clang'); break;
      case 'rescue': synth.play({ type: 'shing', pan }, at); tell('powerup'); break;
      case 'ransom': case 'hire': synth.play({ type: 'coin', pan }, at); tell('coin'); break;
      case 'fortify': synth.play({ type: 'chop', pan, quiet: true }, at); break;
      case 'plague': SX.mourn(at, pan); break;
      case 'field': case 'harvestWon': synth.play({ type: 'evolve', pan }, at); break;
      case 'retreat': case 'help': SX.call(at, pan); break;
      case 'truce': case 'marriage': SX.bell(at, 262, 0.07, pan); SX.bell(at + 0.3, 330, 0.05, pan); tell('bell'); break;
    }
  }
  return ev;
}

async function main() {
  const t0 = Date.now();
  fs.mkdirSync(OUT, { recursive: true });
  const plan = choosePlan();
  const ks = plan.kingdoms, M = D.MODES[plan.mode];
  const FIGHT = plan.fight || FIGHT0;   // (the long war's own length; the Shorts' wars are 60 s)
  // (rules.atmos, 2026-12-01) the light over the island: clouds' shadows, the sun, dust (atmos.js, the same in all three games)
  DR.ATMOS = rules.atmos && rules.atmos.on !== false && process.env.ATMOS !== '0' ? require('./atmos.js').create(plan.seed, rules.atmos) : null;
  // (rules.life, 2026-12-06) the living island (life.js, the same in all three games; looks only, its own dice): little ships with
  // their wakes, jumping fish and whitecaps out at sea (under the land), butterflies, seeds and the wind over the grass on the land,
  // gulls and birds over everything, each island's own (embers on Ashen, bats and fireflies on Duskfen...)
  { const LT = { thornvale: ['butterflies', 'seeds', 'leaves'], goldmarch: ['seeds', 'butterflies', 'motes'], ashen: ['embers', 'leaves'], frostwild: [], duskfen: ['fireflies', 'mist'], saltreach: ['dragonflies', 'mist'] },
      AIRT = { duskfen: ['bats'], ashen: ['birds'], frostwild: ['birds', 'gulls'] };
    DR.LIFE = rules.life && rules.life.on !== false && process.env.LIFE !== '0' ? require('./life.js').create(plan.seed, Object.assign({}, rules.life, { max: 12, wind: DR.ATMOS && DR.ATMOS.wind,
      kinds: ['ships', 'fish', 'whitecaps', ...(AIRT[plan.theme] || ['gulls', 'birds']), 'grass', ...(LT[plan.theme] || LT.thornvale)] })) : null; }
  if (HOL && HOL_THEME[HOL.key] && D.THEMES[HOL_THEME[HOL.key]]) plan.theme = HOL_THEME[HOL.key];
  console.log(`${plan.date} ${plan.hour}:00 · ${M.name} · ${ks.join(', ')} · seed ${plan.seed} · tempo x${plan.tempo} · "${plan.title}"`);
  const newSim = () => new TCSim(plan.seed, { kingdoms: ks, mode: plan.mode, tempo: plan.tempo, underdogPower: plan.underdogPower, fight: plan.fight });
  const stills = process.env.STILLS === '1', stillAt = (process.env.STILL_AT || '1,4,8,20,40,62,66.5').split(',').map(Number);
  const SECS = process.env.SECS ? Number(process.env.SECS) : Infinity;

  // the thumbnail, from a headless copy of the same battle
  let thumbCv = null;
  if ((rules.thumbnail || {}).on !== false) {
    const st = newSim().runTo(plan.thumbT), cv = createCanvas(W, H);
    DR.setScale(1); DR.drawThumb(cv.getContext('2d'), st, plan.theme, { thumbQ: M.hook, tag: (D.MODES[plan.mode] || {}).name ? D.MODES[plan.mode].name.toUpperCase() : '' }); DR.setScale(RS);
    fs.writeFileSync(path.join(OUT, 'thumb.jpg'), cv.toBuffer('image/jpeg', { quality: 0.92 }));
    POST.still(rules, path.join(OUT, 'thumb.jpg'));   // (2026-12-01) the same finishing look as the video (post.js)
    thumbCv = cv;
  }

  const s = newSim();
  const canvas = createCanvas(W * RS, H * RS), ctx = canvas.getContext('2d');
  const synth = new RVB.Synth(SR, INTRO_S + WAKE_S + FIGHT + OUTRO_S + 12), SX = TSFX.make(synth);
  // (2026-11-29) a long-form battle never fades back into its first frame at the end: that's the Shorts' seamless loop
  const MU = Object.assign({}, rules.music || {}, process.env.LONG === '1' ? { loop: false } : {}), muOn = MU.on !== false;
  const styles = MU.styles || ['epic', 'ancient'];
  // the style turns with the slot and the day, so every slot hears each medieval style in turn; the island's look adds its
  // own instruments (rules.picks.mapMusic, festive at Christmas)
  // (Rellz, 2026-11-21: "make the music match the theme of the map") the medieval style comes from the island's look: two that
  // suit each map, the seed choosing between them, so a frozen island always sounds like the highlands and an ashen one like a crusade
  const MAP_STYLE = { ashen: ['crusade', 'highland'], frostwild: ['highland', 'court'], thornvale: ['tavern', 'highland'], goldmarch: ['court', 'crusade'], duskfen: ['court', 'crusade'], saltreach: ['tavern', 'court'] };
  const day = Math.floor(Date.parse((plan.date || '2026-11-17') + 'T00:00:00Z') / 864e5) || 0, ms = MAP_STYLE[plan.theme];
  const style = ms ? ms[plan.seed % 2] : styles[((plan.slot || 0) + day) % styles.length];
  const mp = muOn ? Music.plan(plan.seed, style, Object.assign({ human: MU.human !== false }, PK && PK.mapMusic !== false ? { map: plan.theme, festive: !!(HOL && HOL.key === 'christmas') } : {})) : null, mtr = muOn ? Music.tracker() : null;
  const silent = path.join(OUT, 'video-only.mp4');
  // (2026-12-17, Rellz: "everything should have the 3d effect except the land, it looks too bevelled and embossed") the shader's
  // relief and depth (post.js) skip the bare land: every Short's frame carries a small mask under it (h/8 rows; white = shade it,
  // black = bare land, the holds, marchers and arrows on it white again), drawn with the same camera as the island
  const PSH = ((rules.post || {}).shade) || {}, LMASK = !LONG1 && !stills && (rules.post || {}).on !== false && PSH.on !== false && (PSH.relief > 0 || PSH.ao > 0) && (rules.post || {}).landMask !== false && process.env.LAND_MASK !== '0';
  const MW = W * RS / 8, MH = H * RS / 8, maskCv = LMASK ? createCanvas(MW, MH) : null, maskG = maskCv && maskCv.getContext('2d'), maskBuf = LMASK ? Buffer.alloc(W * RS * MH * 4, 255) : null;
  let maskLive = false;
  const maskWhite = () => { if (!maskG) return; maskG.setTransform(1, 0, 0, 1, 0, 0); maskG.fillStyle = '#FFFFFF'; maskG.fillRect(0, 0, MW, MH); };
  maskWhite();
  // a held picture's mask (the battle's first frame behind the wake, the frozen frame of the cliffhanger), drawn as that picture is
  const maskHold = (m, x, y, w, h) => { if (!m) return; maskWhite(); maskG.setTransform(1, 0, 0, 1, 0, 0); maskG.drawImage(m, x / 8, y / 8, w / 8, h / 8); maskLive = true; };
  const maskSnap = () => { if (!maskCv) return null; const c = createCanvas(MW, MH); c.getContext('2d').drawImage(maskCv, 0, 0); return c; };
  // the long's broadcast skips the relief (its land would be embossed and it has no mask)
  const rulesLong = LONG1 ? Object.assign({}, rules, { post: Object.assign({}, rules.post || {}, { shade: Object.assign({}, PSH, { relief: 0, ao: Math.min(PSH.ao ?? 0.45, 0.2) }) }) }) : rules;
  const enc = stills ? null : ffmpeg([
    '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', LONG1 ? '1920x1080' : `${W * RS}x${H * RS + (LMASK ? MH : 0)}`, '-r', String(FPS), '-i', '-',
    // (2026-11-28, Rellz: "make it more saturated") a colour grade on the way out, the same in all three games: richer colour and
    // a touch more contrast (rules.video.grade; saturation 1 and contrast 1 = the old look). Looks only.
    // (2026-12-01, Rellz: "add post processing to make it look better") then the finishing pass (post.js, the same in all three
    // games): bloom, a filmic curve, the channel's grade, a vignette and a fine grain. rules.post.on false = the old chain exactly
    '-vf', LONG1 ? POST.vf(rulesLong, 1920, 1080, GRADE_VF) : POST.vf(rules, W * RS, H * RS, GRADE_VF, { mask: LMASK }),
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', RS > 1 ? '19' : '18', '-maxrate', RS > 1 ? '34M' : '12M', '-bufsize', RS > 1 ? '68M' : '24M',
    '-profile:v', 'high', '-level', RS > 1 ? '5.2' : '4.2', '-g', String(FPS * 2), '-fps_mode', 'cfr',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-r', String(FPS), silent,
  ]);
  let frameNo = 0, firstCv = null;
  // ----- (long-form, LONG_ONE=1) the broadcast (broadcast.js): a headless copy of the war gives its length and the moments each
  // kingdom falls (each starts a phase); every frame the live state is read from the war (looks only: nothing here changes it) -----
  let BC = null, bcState = null, bcMode = LONG1 ? 'live' : 'window', bcHold = false, BC_T = FIGHT, bcResultAt = null, bcPeakVt = null, bcNote = 0, NRV = null;
  const TSQ = 1.6;   // (the film: the champions' lines are captions in speech marks, so they get the sped-up voice too)
  const bcPhases = [], bcChapters = [], bcStings = [];
  if (LONG1) {
    const hc = newSim().run(), nk = s.K.length, outs = hc.log.filter(e => e.kind === 'out').sort((a, b) => a.t - b.t);
    BC_T = Math.max(10, hc.endT);
    const NUM = ['NO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT'];
    bcPhases.push({ name: `${NUM[nk] || nk} KINGDOMS`, sub: `ONE ISLAND · ${s.cells.length} HOLDS · THE LAST ONE STANDING RULES IT`, t0: 0 });
    outs.forEach((e, j) => { const left = nk - j - 1; if (left < 2 || e.t >= BC_T - 4 || e.t - bcPhases[bcPhases.length - 1].t0 < 10) return;
      bcPhases.push({ name: left === 2 ? 'THE FINAL TWO' : `${NUM[left] || left} KINGDOMS LEFT`, sub: `${hc.K[e.k].name.toUpperCase()} HAS FALLEN`, t0: e.t }); });
    bcPhases.forEach((ph, i) => { ph.t1 = i < bcPhases.length - 1 ? bcPhases[i + 1].t0 : BC_T; });
    const pal = i => E.PALETTES[s.K[i].colour] || {};
    const bcSides = s.K.map((k, i) => ({ name: (k.short || k.name).toUpperCase(), col: pal(i).c }));
    if (CINE1) {
      // (cinema.js) the film's camera is the only camera: the island is drawn whole and still (no close shots of its own), and the
      // film's camera goes where the vertical one would have gone in close (the big moments: SHOTS, shotAt), else follows the
      // armies on the march, weighted by their size
      const focus = () => {
        const sa = typeof shotAt === 'function' ? shotAt(s.t) : null;
        if (sa) return sa.c.cell != null ? DR.mapPt(s.cells[sa.c.cell]) : DR.mapPt(sa.c.xy);
        let x = 0, y = 0, w = 0;
        for (const q of s.streams) { const n = q.packets.length + q.left; if (n <= 0 || !q.path || q.path.length < 2) continue; const a = q.path[0], b = q.path[q.path.length - 1]; x += (a.x + b.x) / 2 * n; y += (a.y + b.y) / 2 * n; w += n; }
        return w > 0 ? DR.mapPt({ x: x / w, y: y / w }) : null;
      };
      // (narrate.js, 2026-12-17 evening) the captions spoken: sfx/speak.py makes each caption's own words as it comes up
      NRV = (LG1.voice || {}).on === false ? null : await Narrate.start({ game: 'territory', out: OUT });
      BC = require('./cinema.js').create({ game: 'territory-clash', src: { W, H, RS }, arena: [60, 452, 960, 1048], phases: bcPhases, T: BC_T, sides: bcSides, focus, voice: NRV ? q => NRV.say(q) : null,
        push: () => { const sa = typeof shotAt === 'function' ? shotAt(s.t) : null; return sa ? sa.a : 0; },
        title: { kicker: `A WAR IN ${require('./cinema.js').chapters(bcPhases.length)}`, big: 'THE WAR FOR THE ISLAND', sub: s.K.map(k => (k.short || k.name).toUpperCase()).join(' · ') },
        story: { open: [`AT DAWN, ${s.K.length} KINGDOMS WAKE ON ONE ISLAND`, `${s.cells.length} HOLDS. ONLY ONE KINGDOM WILL RULE THEM`], dusk: 'THE SUN IS SETTING ON THE ISLAND', night: 'NIGHT FALLS. THE WAR GOES ON BY TORCHLIGHT' } });
    } else BC = require('./broadcast.js').create({ game: 'territory-clash', src: { W, H, RS }, arena: [60, 452, 960, 1048], phases: bcPhases, T: BC_T,
      sides: bcSides, listTitle: 'THE KINGDOMS', graphTitle: 'WHO HOLDS THE LAND' });
    const mm = require('./broadcast.js').mmss, GOLDC = '#FFD23F';
    bcState = (mode, vt, hold) => {
      const t = mode === 'window' ? 0 : Math.min(s.t, BC_T), st = { mode, vt, t, hold };
      if (mode === 'window') {
        st.windowLeft = [{ text: 'ONE WAR · NO CUTS', small: true }, { text: `${s.K.length} KINGDOMS`, big: true }, { text: 'ONE ISLAND' }, { text: `${s.cells.length} HOLDS TO TAKE`, small: true, col: GOLDC }];
        st.windowRight = [{ text: 'PICK A KINGDOM NOW', small: true }, { text: 'WHO RULES' }, { text: 'THE ISLAND?', big: true, col: GOLDC }, { text: 'COMMENT YOUR PICK', small: true }];
        return st;
      }
      const tot = s.cells.length, live = s.K.map((_, i) => s.out[i] == null);
      st.sides = s.K.map((k, i) => {
        const own = s.cellsOf(i), capOk = own.some(c => c.type === 'capital' && s.caps && s.caps[i] === c.id), tr = Math.round(s.troops(i));
        return { num: own.length, sub: live[i] ? `${tr} TROOPS · ${capOk ? 'CAPITAL HELD' : own.length ? 'CAPITAL LOST' : 'NO LAND LEFT'}` : `FELL AT ${mm(s.out[i])}`, bar: own.length / Math.max(1, tot), down: !live[i], tag: live[i] ? `${Math.round(100 * own.length / Math.max(1, tot))}% OF THE ISLAND` : '' };
      });
      st.share = s.K.map((_, i) => s.cellsOf(i).length / Math.max(1, tot));
      st.events = [];
      for (; bcNote < plan.notices.length && plan.notices[bcNote].t <= s.t; bcNote++) { const n = plan.notices[bcNote], k = n.k != null ? n.k : null; st.events.push({ t: n.t, text: String(n.text).toUpperCase().slice(0, 48), col: k != null && s.K[k] ? pal(k).c : GOLDC, big: (n.w || 0) >= 9 }); }
      st.callouts = [];
      const alive = live.filter(Boolean).length, lead = s.leader >= 0 ? s.K[s.leader] : null;
      if (t > 6) st.callouts.push({ id: 'stakes', title: `${s.K.length} KINGDOMS · ${tot} HOLDS`, lines: ['THE LAST KINGDOM STANDING RULES THE ISLAND', `OR THE MOST LAND WHEN THE WAR ENDS AT ${mm(FIGHT)}`], col: GOLDC, dur: 6 });
      if (t > BC_T * 0.5) st.callouts.push({ id: 'half', title: 'HALFWAY REPORT', lines: [`${alive} KINGDOM${alive === 1 ? '' : 'S'} STILL STANDING`, lead ? `${(lead.short || lead.name).toUpperCase()} HOLDS THE MOST LAND RIGHT NOW` : 'NOBODY LEADS YET', `THE LAND HAS CHANGED HANDS ${s.stat.captures} TIMES SO FAR`], col: '#7DD3FC', dur: 6.5 });
      if (t > BC_T * 0.8) st.callouts.push({ id: 'pick', title: 'LOCK IN YOUR PREDICTION', lines: ['THE WAR IS NEARLY DECIDED', 'WHO RULES THE ISLAND? COMMENT NOW'], col: '#FDA4AF', dur: 5 });
      // (2026-12-07, UPGRADES R098) a recap card at each new chapter: who gained and who lost the most land in the phase that just ended
      { let pi = 0; bcPhases.forEach((p, i) => { if (t >= p.t0) pi = i; }); const SN = bcState.snap || (bcState.snap = []); if (SN[pi] === undefined) SN[pi] = s.K.map((_, i) => s.cellsOf(i).length);
        const a = SN[pi - 1], c = SN[pi];
        if (pi >= 1 && a && !s.done) { const d = c.map((v, i) => v - a[i]), up = d.indexOf(Math.max(...d)), dn = d.indexOf(Math.min(...d)), nm = i => (s.K[i].short || s.K[i].name).toUpperCase();
          st.callouts.push({ id: 'recap' + pi, title: `PHASE ${pi} RECAP`, lines: [d[up] > 0 ? `${nm(up)} GAINED THE MOST: +${d[up]} HOLD${d[up] === 1 ? '' : 'S'}` : 'NOBODY GAINED LAND', d[dn] < 0 ? `${nm(dn)} LOST THE MOST: ${d[dn]} HOLD${d[dn] === -1 ? '' : 'S'}` : 'NOBODY LOST LAND'], col: pal(d[up] > 0 ? up : 0).c || '#C4B5FD', dur: 5 }); } }
      st.onPhase = (pi, at) => { bcChapters.push({ name: bcPhases[pi].name, at }); bcStings.push([at, 'whoosh', 0.45], [at + 0.38, 'impact', 0.42]); };
      st.onMoment = at => { BC_MOMENTS.push(at); bcStings.push([at, 'whoosh', 0.3]); };   // (2026-12-02: a big moment's lower third slides in)
      if (s.done && bcOut) {
        if (bcResultAt == null) { bcResultAt = vt + (bcRpS || 0) + 0.2; bcChapters.push({ name: 'The result', at: vt }); bcStings.push([bcResultAt, 'tada', 0.4]); }
        const w = s.K[s.winner], left = s.cellsOf(s.winner).length;
        st.result = { at: bcResultAt, kicker: `AFTER ${mm(BC_T)} OF WAR`, text: `${(w.short || w.name).toUpperCase()} RULES!`, sub: s.how === 'conquest' ? 'THE LAST KINGDOM STANDING' : `THE MOST LAND WHEN THE WAR ENDED`, col: pal(s.winner).c,
          // (2026-12-07, UPGRADES R106) the totals as FINAL STATS tiles under the card
          stats: [['HOLDS HELD', `${left}/${tot}`], ['LAND CHANGED HANDS', s.stat.captures], ['CAPITALS FELL', s.stat.capitals], ['KINGDOMS FELL', s.K.length - alive]],
          cast: s.K.map((k, i) => [(k.name || k.short).toUpperCase(), i === s.winner ? 'RULES THE ISLAND' : s.out[i] != null ? `FELL AT ${mm(s.out[i])}` : 'STILL STANDING']) };
      }
      return st;
    };
  }
  let bcRpS = 0, bcOut = false, bcThumbSc = -1, bcThumbVt = null;
  const emit = async () => {
    const tv = frameNo / FPS;
    const out = LONG1 && BC ? BC.frame(canvas, bcState(bcMode, tv, bcHold)) : canvas;
    if (stills) { if (stillAt.some(x => Math.abs(tv - x) < 0.5 / FPS)) fs.writeFileSync(path.join(OUT, `still-${tv.toFixed(1).padStart(5, '0')}.png`), out.toBuffer('image/png')); }
    else {
      const fr = out.toBuffer('raw'); if (!enc.p.stdin.write(fr)) await once(enc.p.stdin, 'drain');
      if (LMASK) {
        // the mask rows: the mask in the first W*RS/8 columns, white beyond; a frame with no island drawn this frame is all white
        if (!maskLive) maskWhite(); maskLive = false;
        const mr = maskCv.toBuffer('raw'), rowB = W * RS * 4, mB = MW * 4;
        for (let y = 0; y < MH; y++) mr.copy(maskBuf, y * rowB, y * mB, y * mB + mB);
        if (!enc.p.stdin.write(Buffer.from(maskBuf))) await once(enc.p.stdin, 'drain');
      }
    }
    if (frameNo === 0) { firstCv = createCanvas(W * RS, H * RS); firstCv.getContext('2d').drawImage(canvas, 0, 0); }
    frameNo++;
  };
  // (2026-12-02, Rellz: "duck should be placed in the map like easter egg not on the screen more easter eggs") the Easter eggs
  // (eggs.js, the same in all three games): the golden duck and a few more secrets out at sea round the island (tc-draw.js
  // eggPlaces), drawn with the sea under the land (drawWorld o.eggs), there from the first frame; the description lists only the
  // ones that were really on screen. A war whose title promises a golden duck always hides a golden one.
  const EGR = rules.eggs || {};
  const EGG = EGR.on === false ? null : Eggs.create(Object.assign({ seed: plan.seed, self: 'territory', n: LONG1 ? (EGR.long ?? 5) : (EGR.shorts ?? 3), holiday: HOL && HOL.key, map: plan.theme, month: new Date().getUTCMonth(), night: plan.theme === 'duskfen' || !!(DR.skyOf && s && DR.skyOf(s, plan.theme, HOL && HOL.key).dusk),
    rainbow: EGR.rainbow, golden: plan.titleKind === 'duck', scale: EGR.scale ?? 1.3, T: FIGHT + 12, rs: RS, font,
    area: LONG1 ? { x0: 70, y0: 462, x1: 1010, y1: 1490 } : undefined, column: !LONG1 },
    DR.eggPlaces(s, LONG1 ? { area: { x0: 135, y0: 505, x1: 945, y1: 1445 }, column: false } : {})));   // (a whole egg inside the picture, never cut by its edge)
  const eggsAt = tv => (EGG && EGG.list.length ? { eggs: g => EGG.draw(g, tv) } : undefined);
  // the battle's first frame (behind the face-off, and its flash)
  const b0 = createCanvas(W * RS, H * RS), b0c = b0.getContext('2d'); b0c.setTransform(RS, 0, 0, RS, 0, 0); DR.drawWorld(b0c, s, plan.theme, 0, eggsAt(0)); DR.drawHUD(b0c, s, 0, null);
  const bg1 = createCanvas(W, H); bg1.getContext('2d').drawImage(b0, 0, 0, W, H);
  let b0Mask = null; if (LMASK) { maskWhite(); maskG.setTransform(RS / 8, 0, 0, RS / 8, 0, 0); DR.drawLandMask(maskG, s); b0Mask = maskSnap(); maskWhite(); }

  // ----- 00. the thumbnail as the video's opening frames (Rellz, 2026-11-22: "thumbnails stopped working"). YouTube accepts the
  // uploaded thumbnail, but where it shows a Short (the Shorts shelf and feed, and any channel without custom Shorts thumbnails
  // yet) it uses a frame of the video, and since the cold open the first frame was a dark moment of the battle. So the video now
  // opens on the thumbnail itself for a blink (rules.thumbnail.leadSeconds, 0.25 s), then flashes white into the cold open. -----
  const LEAD = (rules.thumbnail || {}).leadSeconds ?? 0.25;
  if (thumbCv && LEAD > 0 && !LONG1) {
    const nL = Math.round(LEAD * FPS), nF = Math.round(0.08 * FPS);
    for (let j = 0; j < nL + nF; j++) {
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(thumbCv, 0, 0, W * RS, H * RS);
      if (j >= nL) { ctx.fillStyle = `rgba(255,255,255,${(j - nL + 1) / nF})`; ctx.fillRect(0, 0, W * RS, H * RS); }
      await emit();
    }
    synth.play({ type: 'whoosh', gain: 0.6 }, (nL - 2) / FPS);
  }
  // ----- 0. the cold open (rules.coldOpen, coldopen.js: the same file in Army Clash, Tower Clash and Territory Clash; Rellz
  // 2026-11-17: "make an improved intro system for all 3 games"): the best few seconds of this very war, full screen with no
  // scoreboard or words. A headless copy scores every moment (captures, fallen capitals, mid-road clashes, betrayals, lead
  // changes, armies on the roads); the busiest stretch that doesn't give the winner away is played on a third copy, the camera
  // close on the action, then slowed, frozen on the hit, rewound to the start and flashed into the face-off. -----
  const CO_R = rules.coldOpen || {};
  if (CO_R.on !== false && SECS === Infinity && !LONG1) {
    const ct0 = Date.now(), h = newSim(), heat = [];
    let at = 0, lead = h.leader;
    while (!h.done) {
      h.tick(); h.tick();
      let v = 0;
      for (; at < h.log.length; at++) { const e = h.log[at]; v += { capture: 3, capital: 12, clash: 5, betrayal: 10, lead: 4, event: 6, landless: 8, order: e.n >= 30 ? 2 : 0.5 }[e.kind] || 0; }
      let fly = 0; for (const st of h.streams) fly += st.packets.length;
      heat.push([h.t, v + fly * 0.012]);
    }
    const W0 = h.winner, endT = h.endT;
    // never a moment where the eventual winner is clearly ahead (the cold open mustn't hint at the result)
    const spoil = t => { const p = h.snaps.filter(q => q.t <= t).pop(); if (!p) return false; return p.sc[W0] >= Math.max(...p.sc.filter((_, k) => k !== W0)) + 2; };
    const peakT = CO.pick(heat, { endT, minT: 6, tail: 4, spoil });
    if (peakT != null) {
      const CT = CO.make({ fps: FPS, seconds: CO_R.seconds || 3.4, rewind: CO_R.rewind !== false });
      const g3 = newSim(), t0 = Math.max(1, peakT - CT.lead);
      g3.runTo(t0);
      // where the action is: the armies on the roads (weighted to the busiest), and the holds that just changed hands
      const hot = sm => { let x = 0, y = 0, w = 0;
        for (const st of sm.streams) for (const d of st.packets) { const p = DR.streamPos(sm, st, d); x += p.x; y += p.y; w++; }
        for (const c of sm.cells) { const a = sm.t - c.flipT; if (a >= 0 && a < 1.2) { x += c.x * 12; y += c.y * 12; w += 12; } }
        return w ? DR.mapPt({ x: x / w, y: y / w }) : { x: 540, y: 960 }; };
      // the place the peak happens (a fourth copy run up to it), so the camera is already heading there
      const pk = hot(newSim().runTo(peakT));
      const KS = CO_R.sharp || 1.5, big = createCanvas(Math.round(W * RS * KS), Math.round(H * RS * KS)), bx = big.getContext('2d');
      const cold = new CO.ColdOpen(ctx, { fps: FPS, seconds: CT.seconds, rewind: CT.rewind, seed: plan.seed, hook: CO_R.hook });
      // (Rellz, 2026-11-21: "remove black bars ... it doesn't look good for the cinematic effect, add your own") Territory Clash's
      // cold open keeps the shared camera work but drops the film bars, the colour split and the inverted frame for its own
      // castle-window light: the warm grade, shafts of light and dust (drawCinema), stronger in the slow motion
      cold.bars = () => {}; cold.split = () => {}; cold.impactFrame = () => {};
      // (Rellz, 2026-11-23: "remove black bars from intro") the rewind keeps its motion (back through the kept frames, faster and
      // faster, each smeared towards the next) but loses the tape look: no rolling tracking bands, no torn bottom edge, no scanlines
      cold.rewindFrame = function (j, f) {
        const { ctx: c2, W: cw, H: ch, cache } = this;
        if (!cache.length) { c2.fillStyle = '#05070D'; c2.fillRect(0, 0, cw, ch); return; }
        const u = clamp01((f - CO.AFTER) / (0.97 - CO.AFTER)), pos = (1 - (0.35 * u + 0.65 * u * u)) * (cache.length - 1), i0 = Math.floor(pos), i1 = Math.max(0, i0 - 1);
        c2.drawImage(cache[i0], 0, 0, cw, ch); c2.globalAlpha = 0.35 + 0.3 * u; c2.drawImage(cache[i1], 0, 0, cw, ch); c2.globalAlpha = 1;
        c2.globalAlpha = 0.3; c2.globalCompositeOperation = 'saturation'; c2.fillStyle = '#808080'; c2.fillRect(0, 0, cw, ch); c2.globalCompositeOperation = 'source-over'; c2.globalAlpha = 1;
        if (f > CO.EXIT) this.exit(f, j);
      };
      cold.grade = f => { ctx.save(); ctx.setTransform(RS, 0, 0, RS, 0, 0); drawCinema(ctx, 0.55 + 0.45 * Math.exp(-(((f - CO.PEAK) / 0.12) ** 2)), f * CT.seconds, null); ctx.restore(); };
      let cam = hot(g3), acc = 0, logAt = g3.log.length;
      const SXc = TSFX.make(synth);
      for (let j = 0; j < CT.n; j++) {
        const f = j / CT.n;
        if (CT.live(j)) {
          const a = hot(g3), w = clamp01(1 - Math.abs(f - CO.PEAK) / 0.5) * 0.6 + 0.4, tx = a.x + (pk.x - a.x) * w, ty = a.y + (pk.y - a.y) * w;
          cam.x += (tx - cam.x) * 0.07; cam.y += (ty - cam.y) * 0.07;
          // a 9:16 window round the action, closer as it goes in (1.75x to 2.3x), kept on the board
          const zh = 1920 / (1.75 + 0.55 * ease(Math.min(1, f / 0.5))), zw = zh * 9 / 16;
          const cx = Math.max(zw / 2, Math.min(1080 - zw / 2, cam.x)), cy = Math.max(380 + zh / 2, Math.min(1540 - zh / 2, cam.y));
          bx.setTransform(RS * KS, 0, 0, RS * KS, 0, 0); bx.save(); bx.beginPath(); bx.rect(cx - zw / 2 - 40, cy - zh / 2 - 40, zw + 80, zh + 80); bx.clip(); DR.drawWorld(bx, g3, plan.theme, g3.t, EGG && EGG.list.length ? { eggs: g => EGG.draw(g, g3.t + 6, { track: false }) } : undefined); bx.restore();
          const k = RS * KS; cold.frame(j, big, { sx: (cx - zw / 2) * k, sy: (cy - zh / 2) * k, sw: zw * k, sh: zh * k });
        } else cold.frame(j, null, null);
        await emit();
        if (CT.live(j)) { acc += CT.speed(f) * 2; while (acc >= 1 && !g3.done) { g3.tick(); acc -= 1; } sounds(synth, g3, logAt, frameNo / FPS, SXc); logAt = g3.log.length; }
        if (mtr) mtr.frame(frameNo / FPS, { phase: 'intro', sfx: [] });
      }
      CO.sounds(synth, 0, CT);
      console.log(`cold open: ${CT.seconds.toFixed(1)} s, peak ${peakT.toFixed(1)} s into the war, made in ${((Date.now() - ct0) / 1000).toFixed(0)} s`);
      if (process.env.COLD_ONLY) process.exit(0);
    }
  }
  const CO_S = frameNo / FPS;
  // ----- 1. the face-off -----
  const nIntro = Math.round(INTRO_S * FPS);
  if (nIntro) {
    // (Rellz, 2026-11-16: "the intro should be electric like the other two games") the electric face-off for every line-up:
    // two, three or four kingdoms in bands split by lightning seams, each champion alive in its ring, taunting the next
    const sides = s.K.map((k, i) => ({ col: E.PALETTES[k.colour], name: k.short || k.name, sub: k.motto, count: plan.mode === 'ember' ? `${s.cellsOf(i).length} ${s.cellsOf(i).length === 1 ? 'TERRITORY' : 'TERRITORIES'}` : '',
      portrait: (c, r, pose) => { c.rotate(pose.lean || 0); c.translate(0, -r * 0.04 - (pose.lunge || 0) * r * 0.05); DR.portrait(c, k.champion, k.key, r * 0.92); } }));
    const fo = { W, H, RS, seed: plan.seed, dur: INTRO_S, question: M.hook, sides, bg: bg1, battle0: b0, style: (process.env.INTRO_STYLE || (rules.intro || {}).style || 'lightning') };
    FO.faceoffSounds(synth, INTRO_S, CO_S, fo.style, sides.length);
    for (let j = 0; j < nIntro && frameNo / FPS < SECS; j++) { ctx.setTransform(1, 0, 0, 1, 0, 0); FO.drawFaceoff(ctx, j / FPS, fo); await emit(); if (mtr) mtr.frame(frameNo / FPS, { phase: 'intro', sfx: [] }); }
  }
  // ----- 2. the map wakes: READY..., then MARCH! with the war cry -----
  const nWake = Math.round(WAKE_S * FPS), wake0 = frameNo / FPS;
  bcMode = 'live'; bcHold = true;
  if (nWake) {
    for (const [f, t, d] of [[98, 0.05, 0.75], [147, 0.4, 0.5]]) synth.voice(wake0 + t, { dur: d + 0.5, gain: 0.11, attack: 0.09, partials: [1, 2, 3, 4, 5, 6].map(h => ({ f: f * h, f2: f * h * 1.012, a: 1 / h, decay: d * 0.9 })) });
    const at = wake0 + WAKE_S * 0.55;
    for (let tr = wake0 + 0.15; tr < at - 0.02; tr += Math.max(0.035, 0.16 - (tr - wake0) * 0.11)) synth.voice(tr, { dur: 0.08, gain: 0.05 + 0.13 * ((tr - wake0) / (at - wake0)), noise: { a: 1, decay: 0.025, lp: 0.45, hp: true } });
    synth.play({ type: 'boom', gain: 1.1 }, at);
    // the herald's cry (sfx/march-N.wav, picked by the seed) and the word on screen always match
    const cry = plan.seed % 3;
    if (!mixWav(synth, path.join(__dirname, 'sfx', `march-${cry + 1}.wav`), at - 0.04, 0.78)) synth.play({ type: 'roar' }, at);
    synth.play({ type: 'whoosh' }, wake0 + WAKE_S - 0.3);
    const atL = at - wake0, sm = x => x * x * (3 - 2 * x);
    for (let j = 0; j < nWake && frameNo / FPS < SECS; j++) {
      const t = j / FPS, kk = t - atL;
      // the camera: a slow push in on the island, a punch on the shout, a little shake with the roar
      const punch = kk > 0 ? 0.085 * Math.exp(-kk * 6) * Math.cos(kk * 14) + 0.03 * sm(Math.min(1, kk / 0.4)) * (1 - clamp01((t - (WAKE_S - 0.35)) / 0.35)) : 0;
      const z = 1 + 0.05 * sm(Math.min(1, t / atL)) * (kk > 0 ? 1 - sm(clamp01((t - (WAKE_S - 0.35)) / 0.35)) : 1) + punch;
      const sh = kk > 0 ? 7 * Math.exp(-kk * 4) : 0, sx = Math.sin(t * 57) * sh, sy = Math.cos(t * 49) * sh;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#04070D'; ctx.fillRect(0, 0, W * RS, H * RS);
      ctx.save(); ctx.translate(W * RS / 2 + sx * RS, H * RS / 2 + sy * RS); ctx.scale(z, z); ctx.drawImage(b0, -W * RS / 2, -H * RS / 2); ctx.restore();
      maskHold(b0Mask, W * RS / 2 + sx * RS - W * RS * z / 2, H * RS / 2 + sy * RS - H * RS * z / 2, W * RS * z, H * RS * z);
      ctx.setTransform(RS, 0, 0, RS, 0, 0);
      // (Rellz, 2026-11-21: "remove black bars") no film bars: a warm vignette closes in on READY… instead
      drawVignette(ctx, (kk < 0 ? ease(t / atL) : 1 - clamp01((t - (WAKE_S - 0.4)) / 0.4)) * 0.8, t);
      drawWake(ctx, t, atL, WAKE_S, CRIES[cry], ks);
      await emit(); if (mtr) mtr.frame(frameNo / FPS, { phase: 'intro', sfx: [] });
    }
  }
  // ----- 3. the war: two fixed ticks a frame -----
  const fight0 = frameNo / FPS, ticksPerFrame = Math.round(1 / FPS / DT);
  bcHold = false;
  let logAt = 0, firstKo = false, lastTick = 99;
  // (rules.picks) the commentator's cues and the crowd's swells, from the battle's log; the frames kept for the replay
  // (2026-12-08, Rellz: "create a sound profile for all titans ... in army clash or territory they can talk") each kingdom's
  // champion talks, in a speech bubble with its own voice (titans.js, sfx/titans/<champion>-*.wav): its motto on its kingdom's first
  // capture from a rival, a cry for help when its capital calls a retreat, its triumph when it wins a duel, its run of captures,
  // its despair when its capital falls. One at a time, at most rules.titanVoices.max a video. Looks and sound only.
  const TVR = rules.titanVoices || {}, talkList = [];
  const TT = TVR.on === false ? null : Titans.talker({ font: (sz, w = 800) => font(sz, w), max: LONG1 ? (TVR.longMax ?? 10) : (TVR.max ?? 3), gap: LONG1 ? (TVR.longGap ?? 18) : (TVR.gap ?? 7), from: 2, top: 400, bottom: LONG1 ? 1480 : 1130, size: 32 });   // (bubbles kept above the poll)
  const tcSaid = new Set(), rollT = {};
  const champTalk = (e, tv) => {
    if (!TT) return;
    const champOf = k => k != null && k >= 0 && s.K[k] ? D.KINGDOMS[s.K[k].key].champion : null, at = c => c != null && s.cells[c] ? DR.mapPt(s.cells[c]) : null;
    const say = (k, m, p, once = true) => { const who = champOf(k); if (!who || !p || (once && tcSaid.has(m))) return; if (CINE1 && BC && BC.quiet && !BC.quiet()) return; const r = TT.say({ x: p.x, y: p.y, r: 24 }, who, m, s.t, k * 31 + plan.seed % 89, LONG1 ? null : cliffAt);
      if (r) { tcSaid.add(m); console.log(`Champion: ${who} ${m} at ${s.t.toFixed(1)} s: ${r.text}`); talkList.push({ t: tv, file: r.file, len: r.len, pan: (p.x - W / 2) / 700 }); if (CINE1 && BC && BC.heard) BC.heard(who, r.plain || r.text, r.len / TSQ, tv); } };
    if (e.kind === 'capture' && e.k2 != null && e.k2 >= 0) {
      say(e.k, 'duel', at(e.cell));
      const R = rollT[e.k] = (rollT[e.k] || []).filter(x => e.t - x < 6).concat(e.t); if (R.length >= 3) say(e.k, 'roll', at(e.cell), false);
    }
    if (e.kind === 'capital') say(e.k2, 'fall', at(e.cell), false);
    if (e.kind === 'retreat') say(e.k, 'siege', at(e.cell));
    if (e.kind === 'duel') say(e.k, 'win', e.x != null ? DR.mapPt({ x: e.x, y: e.y }) : at(e.cell));
  };
  const pkCalls = [], pkCrowd = [], PKC = { split: 'split', traitor: 'traitor', ghost: 'spell', spell: 'spell', plague: 'spell', mimic: 'bighit', walls: 'gate', laststand: 'last', matchpoint: 'last', rats: 'bighit' };
  let pkFirst = false;
  const RP = PK && PK.replay !== false && !stills && !LONG1 ? { n: Math.round((PK.replaySecs ?? 0.8) * FPS), ring: [] } : null;
  const shares = s.K.map((_, i) => s.cellsOf(i).length);
  // (Rellz, 2026-11-21: "if the base is getting attacked sometimes make a cinematic zoom to the base") from a headless copy, the
  // moments a capital falls; one or two of them (at least 12 s apart, never in the first 6 s or the last 4) get the cinema: the
  // camera glides in on the capital, the light goes warm and golden with dust in it, the blow lands in slow motion, then the war
  // runs a little fast while the camera pulls back, so the video's length and the battle itself never change.
  // (2026-11-29: the capital cinemas are now chosen with the other big moments below, SHOTS; CINE keeps the capital ones for the
  // golden light and WAIT FOR IT...)
  const CINE = [], HC_LOG = ((rules.cinema || {}).on !== false || (rules.cineCam || {}).on !== false) ? (() => { const hc = newSim(); hc.run(); return hc.log; })() : [];
  let isMid = null; const islandMid = () => { if (isMid == null) { let a = 1e9, b = -1e9; for (const p of s.outline) { const q = DR.mapPt(p); a = Math.min(a, q.y); b = Math.max(b, q.y); } isMid = (a + b) / 2; } return isMid; };
  let actX = W / 2, actY = H / 2, camZ = 1, camX = W / 2, camY = H / 2, debt = 0, cineA = 0, cineFocus = null, cineIn = false;
  // ----- the cliffhanger ending (rules.cliffhanger, cliffhanger.js, the same in all three games; Rellz 2026-11-21: "instead of
  // fully ending and saying game over just end at the cliff hanger and say subscribe"): a headless copy finds when the war ends;
  // just before it (in the last seconds of the clock, or the moment before a conquest) the picture freezes and the Short ends on
  // WHO RULES THE ISLAND?! and SUBSCRIBE TO SEE THE ENDING. The war is then run to its end without drawing, for the records. -----
  const CLR = rules.cliffhanger || {};
  let cliffAt = Infinity, cliffed = false;
  // (LONG=1: a battle for a long-form video, which plays to its real ending: no cliffhanger)
  if (process.env.LONG !== '1' && (CLR.on !== false && !stills || (CLR.on !== false && process.env.CLIFF === '1'))) { const pre = newSim().run(); cliffAt = pre.t - (pre.how === 'conquest' ? (CLR.lead ?? 1.0) : (CLR.leadTime ?? 2.0)); }
  // ----- the camera (2026-11-29, Rellz: "for territory clash dont move the camera that much, cinematic zoom in on important
  // events ... make it better for viewer retention") -----
  // The camera holds the whole island, still: the viewer always sees every kingdom and the whole map changing colour. It moves
  // only for the war's big moments, which the headless copy (HC_LOG) already knows: a capital falling, a kingdom wiped out, a
  // betrayal, a traitor, a new heir taking the throne, a last stand, walls falling, a golem splitting, the hill's match point, a
  // gate duel, a bridge collapsing, a hostage taken, a big ambush. The best few (rules.cineCam.max, 4) by importance, at least
  // rules.cineCam.gap (8) s apart, never in the first 5 s or the last 6 s before the end or the cliffhanger, become shots: the
  // camera starts gliding in 1.35 s before the moment (eased, so it arrives just before it happens), holds on it, then glides
  // back out to the whole island. A capital falling keeps its golden light and slow motion; a kingdom wiped out or a betrayal
  // also slows; the others are a clean push-in with a soft vignette. Looks only: the war plays out the same.
  const CC = rules.cineCam || {}, SHOTS = [];
  { const PRI = { capital: 10, out: 9, betrayal: 9, dynasty: 8, traitor: 8, laststand: 7, walls: 6, split: 6, matchpoint: 6, duel: 5, bridge: 5, hostage: 5, ambush: 4 };
    const endT = Math.min(FIGHT, cliffAt), cand = [];
    HC_LOG.forEach((e, j) => {
      // (2026-12-12, EVOLUTION) a nuke or the dragon landing is the biggest moment of all, and may come later (2.6 s before the end)
      const kind = e.kind === 'pk' ? e.what : e.kind === 'evoHit' ? e.id : e.kind, pr = kind === 'nuke' ? 11 : kind === 'dragon' ? 10 : PRI[kind];
      if (!pr || e.t < 5 || e.t > endT - (kind === 'nuke' || kind === 'dragon' ? 2.6 : 6) || (kind === 'ambush' && (e.n || 0) < 4)) return;
      let cell = e.cell, xy = e.x != null && e.y != null && cell == null ? { x: e.x, y: e.y } : null;
      if (kind === 'out') for (let q = j - 1; q >= 0; q--) { const f = HC_LOG[q]; if ((f.kind === 'capture' || f.kind === 'capital') && f.k2 === e.k) { cell = f.cell; break; } }
      if (cell == null && !xy) return;
      cand.push({ t: e.t, kind, pr, cell, xy });
    });
    cand.sort((a, b) => b.pr - a.pr || a.t - b.t);
    const shMax = LONG1 ? (LG1.shots ?? 10) : (CC.max ?? 4), shGap = LONG1 ? 20 : (CC.gap ?? 8);
    for (const c of cand) if (SHOTS.length < shMax && SHOTS.every(o => Math.abs(o.t - c.t) >= shGap)) SHOTS.push(c);
    SHOTS.sort((a, b) => a.t - b.t);
    if (CC.on === false) SHOTS.length = 0;
    for (const c of SHOTS) if (c.kind === 'capital' && (rules.cinema || {}).on !== false) CINE.push(c);
    if (SHOTS.length) console.log(`Camera: ${SHOTS.map(c => `${c.kind}@${c.t}`).join(' ')}`);
  }
  const smoother = x => { x = Math.max(0, Math.min(1, x)); return x * x * x * (x * (x * 6 - 15) + 10); };
  // (the long war's teaser: the biggest close-up in the middle of the war that isn't a kingdom falling, and never across a chapter
  // band or a callout card: it shows 2.2 s before to 3 s after the moment)
  const bcClash = (t, a, b) => t + 3.2 > a && t - 2.4 < b;
  const bcPeakT = LONG1 ? ((SHOTS.filter(c => c.kind !== 'out' && c.t > BC_T * 0.25 && c.t < BC_T * 0.75 && !bcPhases.some(ph => bcClash(c.t, ph.t0 - 0.2, ph.t0 + 3.4)) && !bcClash(c.t, BC_T * 0.5, BC_T * 0.5 + 6.5) && !bcClash(c.t, BC_T * 0.8, BC_T * 0.8 + 5.5)).sort((a, b) => b.pr - a.pr)[0] || {}).t ?? null) : null;
  // how far into its shot the camera is (0 = the whole island, 1 = in close), and which shot
  const shotAt = t => { for (const c of SHOTS) { const a = t < c.t - 1.35 ? 0 : t < c.t - 0.15 ? smoother((t - (c.t - 1.35)) / 1.2) : t < c.t + 1.2 ? 1 : t < c.t + 2.4 ? 1 - smoother((t - (c.t + 1.2)) / 1.2) : 0; if (a > 0) return { c, a }; } return null; };
  // (2026-11-28, Rellz: "make the videos funnier ... prompts with context ... viewer retention") the fun layer (fun.js, the same in
  // all three games): comic captions with cartoon stings on big moments, reaction faces, a hidden golden duck to spot, and two
  // context prompts (find the duck; still sure about your pick?). Looks and sound only.
  const FU = rules.fun || {}, fv0 = frameNo / FPS, fEnd = Math.min(FIGHT, cliffAt);
  if (EGG) EGG.duckWindow(fv0 + 6, fv0 + Math.max(8, fEnd - 7));   // (the duck wakes up once the war is on, never in its last seconds)
  // (maxPerKind: the mimic chest and the bomb rats turn up in every war, so their 'big hit' captions get one turn a video)
  const FUN = FU.on === false ? null : Fun.create({ extrasOnly: LONG1, seed: plan.seed, cues: pkCalls, font, maxCaps: FU.maxCaps ?? 4, capGap: FU.capGap ?? 7, maxPerKind: { bighit: 1 },
    box: { x0: 130, y0: 440, x1: 950, y1: 1360 }, duck: { from: fv0 + 6, to: fv0 + Math.max(8, fEnd - 7) }, laneY: 1225,
    guest: { self: 'territory', from: fv0 + 12, to: fv0 + fEnd * 0.75, chance: process.env.FUN_GUEST === '1' ? 1 : undefined },   // (FUN_GUEST=1: always, for testing)
    prompts: [...(EGG && EGG.list.length ? [{ at: fv0 + 1.2, dur: 3.2, text: 'SPOT THE HIDDEN EASTER EGGS', icon: 'egg' }] : []),
      // (2026-12-06, retention) a nudge to watch again: how many of the hidden eggs did you find? (no number: not every egg is always on screen)
      ...(EGG && EGG.list.length && !LONG1 ? [{ at: fv0 + fEnd * 0.82, dur: 2.6, text: 'HOW MANY EGGS DID YOU FIND?', icon: 'egg', col: '#FDE68A' }] : []),
      { at: fv0 + fEnd * 0.36, dur: 2.6, text: 'LIKE IF YOU\'RE ENJOYING THE BATTLE', icon: 'heart', col: '#FDA4AF' },
      { at: fv0 + fEnd * 0.62, dur: 2.8, text: 'STILL SURE ABOUT YOUR PICK?', col: '#7DD3FC' }],
    words: { titan: ['CAPITAL DOWN', 'EVICTED', 'NEW LANDLORD', 'HOUSE: STOLEN', 'PACK YOUR BAGS'], streak: ['NEW LEADER', 'TAKEOVER', 'PLOT TWIST', 'COMEBACK?!', 'MAIN CHARACTER'] } });
  let lastCall = false, waitSaid = false;   // (the fun layer's last-chance prompt; one WAIT FOR IT... a video)
  while (!s.done && frameNo / FPS < SECS) {
    const sa = shotAt(s.t), cn = sa && sa.c.kind === 'capital' && CINE.includes(sa.c) ? sa.c : null;
    const slow = SHOTS.some(c => (c.kind === 'capital' && s.t > c.t - 0.5 && s.t < c.t + 0.35) || ((c.kind === 'out' || c.kind === 'betrayal') && s.t > c.t - 0.35 && s.t < c.t + 0.25));
    // the glide in starts with a whoosh (a capital's also with the drum roll)
    if (sa && !cineIn) { synth.play({ type: 'whoosh', gain: 0.7 }, frameNo / FPS); if (cn) SX.roll(frameNo / FPS + 0.2); }
    cineIn = !!sa;
    let nt = ticksPerFrame; if (slow) nt = 1;   // the slow motion adds under a second to the video; no fast-forward after it (Rellz, 2026-11-22: "they go too fast")
    for (let q = 0; q < nt && !s.done; q++) s.tick();
    const tv = frameNo / FPS;
    if (LONG1 && bcPeakVt == null && bcPeakT != null && s.t >= bcPeakT) bcPeakVt = tv;
    // (the long's thumbnail: an even, busy moment early on, so the picture never hints at who rules at the end)
    if (LONG1 && s.t > Math.max(14, BC_T * 0.12) && s.t < BC_T * 0.45 && frameNo % 15 === 0 && !sa && !bcPhases.some(ph => s.t > ph.t0 - 0.5 && s.t < ph.t0 + 3.6)) {
      const live = s.K.map((_, i) => i).filter(i => s.out[i] == null), n = live.map(i => s.cellsOf(i).length), sc = (live.length >= 3 ? 1 : 0.5) * (Math.min(...n) / Math.max(1, ...n)) * (s.streams.length + 2);
      if (sc > bcThumbSc) { bcThumbSc = sc; bcThumbVt = tv; if (BC && BC.wantClean) BC.wantClean(); } }
    if (PK) for (let i = logAt; i < s.log.length; i++) {
      const e = s.log[i];
      if (e.kind === 'capture' || e.kind === 'capital') { pkCrowd.push({ t: tv, k: e.kind === 'capital' ? 2 : 1 }); if (!pkFirst && e.k2 != null) { pkFirst = true; pkCalls.push({ t: tv, kind: 'first' }); } }
      if (e.kind === 'capital') pkCalls.push({ t: tv, kind: 'titan' });
      if (e.kind === 'betrayal') pkCalls.push({ t: tv, kind: 'traitor' });
      if (e.kind === 'lead' && e.t > 20) pkCalls.push({ t: tv, kind: 'streak' });
      if (e.kind === 'pk' && PKC[e.what]) { pkCalls.push({ t: tv, kind: PKC[e.what], what: e.what });   // (what: so fun.js's caption fits the exact event)
        if (['split', 'walls', 'mimic'].includes(e.what)) pkCrowd.push({ t: tv, k: 2 }); }
    }
    if (TT && s.t < cliffAt) for (let i = logAt; i < s.log.length; i++) champTalk(s.log[i], tv);
    const ev = sounds(synth, s, logAt, tv, SX); logAt = s.log.length;
    // the last five seconds: a clock tick each second, rising in pitch (drawn as the clock's beat in the HUD)
    { const left = FIGHT - s.t, sec = Math.ceil(left); if (left > 0 && sec <= 5 && sec !== lastTick) { lastTick = sec; SX.tick(tv, sec); } }
    if (!firstKo && ev.some(e => e.type === 'ko')) firstKo = true;
    s.K.forEach((_, i) => { shares[i] += (s.cellsOf(i).length - shares[i]) * 0.12; });
    let notice = null; for (const n of plan.notices) if (n.t <= s.t && s.t < n.t + ((rules.ui || {}).noticeSeconds || 2.2)) notice = { at: n.t, text: n.text, kind: n.kind };
    // the camera: the whole island, still, except in a shot (above), where it glides in on the moment and back out again
    const fp = sa ? (sa.c.cell != null ? DR.mapPt(s.cells[sa.c.cell]) : DR.mapPt(sa.c.xy)) : null;
    if (fp) cineFocus = fp;
    const za = sa && !CINE1 ? sa.a : 0, zc = sa ? (sa.c.pr >= 9 ? (CC.zoom ?? 1.6) : (CC.zoomSmall ?? 1.45)) : 1;   // (the film: its own camera goes in)
    camZ = Math.exp(Math.log(zc) * za); camX = W / 2 + ((fp ? fp.x : W / 2) - W / 2) * za; camY = H / 2 + ((fp ? fp.y : H / 2) - H / 2) * za;
    cineA = cn ? za : 0; const vigA = sa && !cn ? za * 0.55 : 0;
    // the island is shorter than the picture, so a close camera only pans sideways; up and down it keeps the island's middle a
    // little below the screen's middle, clear of the scoreboard at the top
    const isY = islandMid(), AY = 1075, lockY = isY - (AY - H / 2) / camZ, mixY = sa ? 0.35 : 0;
    // (2026-12-17) the ground shakes when a nuke lands: a sharp jolt dying away over a second and a half (the world only: the UI stays put)
    let shX = 0, shY = 0; if (s.evo) for (const p of s.evo.pending) if (p.id === 'nuke' && s.t >= p.at && s.t < p.at + 1.5) { const k = (s.t - p.at) / 1.5, a = 14 * Math.pow(1 - k, 2); shX += a * Math.sin(s.t * 71); shY += a * 0.7 * Math.sin(s.t * 53 + 1.3); }
    const vx = Math.max(W / (2 * camZ), Math.min(W - W / (2 * camZ), camX)) + shX / camZ, vy0 = camZ > 1.01 ? lockY * (1 - mixY) + camY * mixY : camY, vy = Math.max(H / (2 * camZ), Math.min(H - H / (2 * camZ), vy0)) + shY / camZ;
    if (CINE1 && BC && BC.begin) BC.begin(ctx, frameNo / FPS);
    ctx.setTransform(RS * camZ, 0, 0, RS * camZ, RS * (W / 2 - vx * camZ), RS * (H / 2 - vy * camZ));
    DR.drawWorld(ctx, s, plan.theme, s.t, eggsAt(frameNo / FPS));
    if (LMASK && !CINE1) { maskWhite(); maskG.setTransform(camZ / 8 * RS, 0, 0, camZ / 8 * RS, RS / 8 * (W / 2 - vx * camZ), RS / 8 * (H / 2 - vy * camZ)); DR.drawLandMask(maskG, s); maskLive = true; }
    // (the champions' speech bubbles: the world's own words, over the map, under the scoreboard and the screen's UI)
    if (TT) { ctx.save(); TT.draw(ctx, s.t, u => u, RS); ctx.restore(); }
    ctx.setTransform(RS, 0, 0, RS, 0, 0);
    // defensive reset: clear any leaked canvas state from drawWorld() so overlays are never invisible
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (cineA > 0.01) drawCinema(ctx, cineA, frameNo / FPS, cineFocus ? { x: W / 2 + (cineFocus.x - vx) * camZ, y: H / 2 + (cineFocus.y - vy) * camZ } : null);
    else if (vigA > 0.01) drawVignette(ctx, vigA, frameNo / FPS);
    // (the long battle: none of the Shorts' screen UI, no scoreboard, notices or poll, over the island; broadcast.js draws its own.
    // The troop counts on the map are the world's own words and stay)
    DR.drawSky(ctx, s, plan.theme, s.t, HOL && HOL.key);
    if (TILT && !LONG1) tiltShift(ctx, canvas);
    if (!LONG1) DR.drawHUD(ctx, s, s.t, notice, shares);
    if ((rules.ui || {}).guess !== false && !LONG1) DR.drawGuess(ctx, s, s.t, (rules.ui || {}).guessAt ?? 10);
    if (FUN) {
      ctx.setTransform(RS, 0, 0, RS, 0, 0);
      // (2026-11-28, "ENTERTAINMENT!!!") foresight: the war was played out in advance, so the video knows when a capital is about
      // to fall (the moments the camera goes in close for); a few seconds before the first one it says WAIT FOR IT...
      const wf = CINE.find(c => !c.said && c.t > 8 && c.t < Math.min(FIGHT, cliffAt) - 6 && s.t >= c.t - 3.2);
      if (wf) { wf.said = true; if (!waitSaid) waitSaid = FUN.trigger({ text: 'WAIT FOR IT...', dur: 2.8, col: '#C4B5FD', maxWait: 0.5 }, frameNo / FPS); }
      if (!lastCall && s.t >= Math.min(FIGHT, cliffAt) - 7.5) { lastCall = true; FUN.trigger({ text: process.env.LONG === '1' ? 'LOCK IN YOUR PICK NOW!' : 'LAST CHANCE TO LOCK IN YOUR PICK', dur: 2.6, col: '#FCA5A5' }, frameNo / FPS); }
      FUN.draw(ctx, frameNo / FPS, { quiet: s.t > cliffAt - 2.5 });
    }
    if (RP && s.t > FIGHT * 0.5) { const c = RP.ring.length >= RP.n ? RP.ring.shift() : createCanvas(W * RS / 2, H * RS / 2); c.getContext('2d').drawImage(canvas, 0, 0, W * RS / 2, H * RS / 2); RP.ring.push(c); }
    await emit();
    if (mtr) mtr.frame(frameNo / FPS, { phase: 'fight', sfx: ev });
    if (frameNo % 15 === 0) { const own = s.K.map(() => 0); for (const c of s.cells) if (c.owner >= 0 && c.owner < own.length) own[c.owner]++; HBR.push([frameNo / FPS, own]); }
    if (s.t >= cliffAt) {
      cliffed = true;
      const still = createCanvas(W * RS, H * RS); still.getContext('2d').drawImage(canvas, 0, 0);
      const stillMask = LMASK ? maskSnap() : null;
      const C = new Cliff({ W, H, RS, fps: FPS, seed: plan.seed, seconds: CLR.seconds || 3.4, question: 'WHO RULES?!', pick: (() => { const own = s.K.map((_, k) => s.cells.filter(c => c.owner === k).length), top = own.map((n, k) => [n, k]).sort((a, b) => b[0] - a[0]).slice(0, 2); return top.length === 2 && top[1][0] > 0 ? `${s.K[top[0][1]].name} OR ${s.K[top[1][1]].name}?`.toUpperCase() : ''; })(), cta: ['SUBSCRIBE', 'TO SEE THE ENDING'], font });
      C.sounds(synth, frameNo / FPS);
      for (let j = 0; j < C.n; j++) { C.frame(ctx, j, still); if (stillMask) { const t = j / FPS, P = W * RS, Q = H * RS, jolt = Math.exp(-t * 14) * Math.sin(t * 70) * 10 * RS, z = 1 + 0.07 * (1 - Math.pow(1 - Math.min(1, t / (CLR.seconds || 3.4)), 3)) + 0.03 * Math.exp(-t * 10); maskHold(stillMask, (P - P * z) / 2 + jolt, (Q - Q * z) / 2, P * z, Q * z); } if (stills && [40, 110, C.n - 2].includes(j)) fs.writeFileSync(path.join(OUT, `still-cliff-${j}.png`), canvas.toBuffer('image/png')); await emit(); if (mtr) mtr.frame(frameNo / FPS, { phase: 'fight', sfx: [] }); }
      s.run();
      console.log(`cliffhanger: froze at ${cliffAt.toFixed(1)} s (${s.K[s.winner].name} wins, ${s.how})`);
      break;
    }
    if ((frameNo) % (FPS * 6) === 0) console.log(`${(frameNo / FPS).toFixed(0)} s of video after ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
  if (!s.done) s.run();
  // ----- 4. the bell and the result, then the crossfade into the first frame (the loop) -----
  const nOut = cliffed ? 0 : Math.round(OUTRO_S * FPS), out0 = frameNo / FPS;
  // the end: a horn chord and falling stone for a conquest, the great church bell at the bell; then the victory sting
  if (!cliffed) { if (s.how === 'conquest') SX.conquest(out0); else { SX.bell(out0, 131, 0.14); SX.bell(out0 + 0.02, 196, 0.06); }
  synth.play({ type: 'win' }, out0 + 0.4); }
  const last = createCanvas(W * RS, H * RS), lc = last.getContext('2d'); lc.setTransform(RS, 0, 0, RS, 0, 0); DR.drawWorld(lc, s, plan.theme, s.t, eggsAt(frameNo / FPS)); DR.drawSky(lc, s, plan.theme, s.t, HOL && HOL.key); if (!LONG1) DR.drawHUD(lc, s, s.t, null, s.K.map((_, i) => s.cellsOf(i).length));
  if (PK && !cliffed) pkCalls.push({ t: out0, kind: 'end' });
  // the replay (rules.picks.replay): the last moments at half speed over the start of the outro (1.2 s at most), then the result
  const RPN = RP && RP.ring.length >= 4 ? Math.min(RP.ring.length * 2, Math.round(1.2 * FPS)) : 0, RPF = 8;
  bcRpS = RPN / FPS; bcOut = true;
  if (RPN) synth.play({ type: 'whoosh' }, out0);
  for (let j = 0; j < nOut && frameNo / FPS < SECS + OUTRO_S; j++) {
    const f = j / FPS;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(last, 0, 0); ctx.setTransform(RS, 0, 0, RS, 0, 0);
    const fr = RPN ? Math.max(0, f - (RPN - RPF / 2) / FPS) : f;
    if ((!RPN || j >= RPN - RPF) && !LONG1) drawResult(ctx, s, fr, plan);
    if (RPN && j < RPN + RPF) {
      // half speed (each kept frame twice) with a slow push in, film bars and a REPLAY tag, fading back into the result
      const st = RP.ring.length - RPN / 2, fi = RP.ring[Math.max(0, Math.min(RP.ring.length - 1, Math.floor(st + j / 2)))], a = j < RPN - RPF ? 1 : Math.max(0, 1 - (j - (RPN - RPF)) / (RPF * 2)), z = 1 + 0.06 * Math.min(1, j / RPN);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a;
      ctx.drawImage(fi, (W * RS - W * RS * z) / 2, (H * RS - H * RS * z) / 2, W * RS * z, H * RS * z);
      ctx.fillStyle = 'rgba(40,20,10,0.14)'; ctx.fillRect(0, 0, W * RS, H * RS);
      ctx.setTransform(RS, 0, 0, RS, 0, 0); drawVignette(ctx, 0.9, f); ctx.font = font(54); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#E11D48'; ctx.beginPath(); ctx.arc(70, 560, 13 * (0.75 + 0.25 * Math.cos(j * 0.35)), 0, Math.PI * 2); ctx.fill();
      ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(8,11,20,0.9)'; ctx.strokeText('REPLAY', 100, 560); ctx.fillStyle = '#FFFFFF'; ctx.fillText('REPLAY', 100, 560);
      ctx.globalAlpha = 1; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    }
    const left = OUTRO_S - f;
    if (firstCv && left < 0.45 && MU.loop !== false) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = Math.min(1, (0.45 - left) / 0.4); ctx.drawImage(firstCv, 0, 0); ctx.globalAlpha = 1; }
    await emit();
    if (mtr) mtr.frame(frameNo / FPS, { phase: 'outro', sfx: [], outroLen: OUTRO_S, outroT: f });
  }
  const DUR = frameNo / FPS;
  console.log(`${frameNo} frames (${DUR.toFixed(1)} s) in ${((Date.now() - t0) / 1000).toFixed(0)} s; ${s.K[s.winner].name} wins (${s.how}, margin ${s.margin})`);
  if (!stills) {
    enc.p.stdin.end(); await enc.done;
    const frames = Math.round(SR * DUR), gain = (rules.sound || {}).sfx ?? 0.7;
    // the commentator and the crowd (rules.picks), into the effects before they're limited (music.levels matches them after)
    // (rules.picks.blend, all three games, Rellz 2026-11-23: "the narrator speaks too much it should be rare and blended into the
    // music ... mix it into the game music a bit more and maybe add some reverb") the voice on a bus of its own: faded, rounded
    // off, sent into a hall, landed on the beat, with the music dipping a little under it and the bus set from the music's level
    // (music.js levels.voice). Off: the voice goes into the effects as before.
    const BL = PK && PK.blend && PK.blend.on !== false ? PK.blend : null, vBus = BL ? { L: new Float32Array(synth.L.length), R: new Float32Array(synth.R.length) } : null, vDips = BL ? [] : null;
    if (FUN) for (const [st0, nm, gn] of bcStings) FUN.sting(st0, nm, gn);   // (the long war's chapter and result stings)
    if (PK && (PK.commentator !== false || PK.crowd !== false)) {
      // (the film, 2026-12-17 evening: its narrator speaks every caption, so the old commentator's lines stay out; the champions' lines
      // are mixed with the captions (narrate.js) and the stings and quacks that would land on a spoken line are dropped)
      const stingList = (FUN ? FUN.stings() : []).concat(EGG ? EGG.stings() : []), filmLines = CINE1 && BC && BC.spoken ? BC.spoken().concat(talkList.map(x => ({ t: x.t, len: x.len / TSQ, file: x.file }))) : null;
      const said = Commentary.mix(synth.L, synth.R, { sr: SR, cues: CINE1 ? [] : PK.commentator !== false ? pkCalls : [], crowd: pkCrowd, seed: plan.seed, startAt: fight0 + 1, endAt: Math.min(DUR, out0 + 2.5),
        bed: PK.crowd !== false ? (PK.crowdBed ?? 0.075) / gain : 0, voice: (PK.voice ?? 0.62) / gain, max: LONG1 ? (LG1.calls ?? 7) : PK.maxCalls ?? 8, min: PK.minPrio ?? 0, hook: CINE1 ? null : PK.hookAt ?? null, stings: filmLines ? Narrate.clear(stingList, filmLines) : stingList, avoid: FUN && FUN.duck.rainbow ? ['hook-duck'] : [], guest: FUN && !CINE1 ? FUN.guest : null, gap: PK.callGap ?? 6, talk: CINE1 ? [] : talkList, talkGain: TVR.gain ?? 1,
        ...(BL ? { bus: vBus, fade: BL.fade || [0.06, 0.35], wet: BL.wet ?? 0.4, soft: BL.soft !== false, beat: mp && BL.onBeat !== false ? mp.beat : 0, dips: vDips } : {}) });
      if (FUN && FUN.guest && !said.some(x => / guest$/.test(x))) FUN.dropGuest();   // (2026-11-29: no line, no claim of a guest)
      console.log(`Commentator: ${said.length ? said.join(', ') : 'quiet'}; crowd ${PK.crowd !== false ? `on, ${pkCrowd.length} swells` : 'off'}`);
    }
    const L = new Float32Array(frames), R = new Float32Array(frames);
    for (let i = 0; i < frames; i++) { L[i] = Math.tanh(synth.L[i] * gain); R[i] = Math.tanh(synth.R[i] * gain); }
    if (vBus && !muOn) for (let i = 0; i < frames; i++) { L[i] = Math.tanh(L[i] + (vBus.L[i] || 0) * gain); R[i] = Math.tanh(R[i] + (vBus.R[i] || 0) * gain); }
    let mixed = { L, R };
    if (muOn) {
      const mus = Music.render(mp, { sr: SR, dur: DUR, cues: mtr.cues() });
      mixed = Music.mix(L, R, mus, { sr: SR, volume: MU.volume ?? 0.62, duck: MU.duck ?? 0.45, levels: MU.levels || null,
        ...(vBus ? { voice: { L: vBus.L.map(v => v * gain), R: vBus.R.map(v => v * gain) }, dips: vDips, dipDb: BL.dipDb ?? -3 } : {}) });
      if (cliffed) { const fo = Math.round(SR * 0.9); for (let k = 0; k < fo; k++) { const f = frames - fo + k, g = 1 - k / fo; if (f >= 0) { mixed.L[f] *= g * g; mixed.R[f] *= g * g; } } }
      console.log(`Music: ${mp.style}, ${mp.bpm} bpm`);
    }
    const wav = path.join(OUT, 'sound.wav'), final = path.join(OUT, 'territory-clash.mp4');
    // (2026-12-02, Rellz: "more realistic and better audio quality") the sound of the place under everything (ambience.js, the
    // same in all three games: sea, wind, forest, fire, night, space), quiet: about 13 dB under the music
    // (2026-12-06) the heartbeat: neck and neck late on (Army: the top two sides within a few troops; Tower: the base under 25%; Territory: the top two kingdoms within a land or two)
    // (2026-12-06) the long's drum roll into the result card (ambience.js drumroll)
  if (LONG1 && typeof bcResultAt === 'number' && bcResultAt > 3) { try { Ambience.drumroll(mixed, SR, bcResultAt - 2.1, bcResultAt, -22); console.log(`Drum roll: ${(bcResultAt - 2.1).toFixed(1)} s`); } catch (e) { console.log('Drum roll skipped:', e.message); } }
  { const TN = rules.tension || {}; if (TN.heartbeat !== false && HBR.length > 8) { try {
      const t0 = HBR[0][0], t1 = HBR[HBR.length - 1][0], smp = HBR.map(([t, v]) => [t, (own => { const q = own.slice().sort((a, b) => b - a), a = q[0] || 0, b = q[1] || 0; return b > 0 && a - b <= Math.max(1, Math.round(0.08 * own.reduce((x, y) => x + y, 0))); })(v)]);
      const sp = Ambience.tension(smp, { after: t0 + (t1 - t0) * 0.6, before: t1 - 0.3, maxLen: TN.maxLen ?? 9 });
      if (sp) { Ambience.heartbeat(mixed, SR, sp.from, sp.to, TN.db ?? -24); console.log(`Heartbeat: ${sp.from.toFixed(1)}-${sp.to.toFixed(1)} s`); }
    } catch (e) { console.log('Heartbeat skipped:', e.message); } } }
    { const AMB = rules.ambience || {}; if (AMB.on !== false) { try { const sky = (typeof s !== 'undefined' && s && s._sky) || {}, b = Ambience.bed({ map: AMB.map || 'sea', seconds: frames / SR, sr: SR, seed: plan.seed, level: AMB.level ?? -35, rain: sky.wx === 'rain', storm: sky.wx === 'rain' || plan.theme === 'ashen', night: !!sky.dusk || plan.theme === 'duskfen', nightFrom: plan.theme === 'duskfen' ? 0 : frames / SR * 0.6, extras: [...(plan.theme === 'saltreach' || plan.theme === 'duskfen' ? ['frogs'] : []), ...(BC_MOMENTS.length ? ['crowd', 'murmur'] : [])], crowd: BC_MOMENTS.map(x => Math.max(0, x - 0.2)) }); Ambience.addTo(mixed, b); console.log(`Ambience: ${b.kind}${b.extras && b.extras.length ? ' + ' + b.extras.join(', ') : ''}`); } catch (e) { console.log('Ambience skipped:', e.message); } } }
    // (narrate.js) the film's spoken captions, last: everything under each line dips, then the line; the sound captions' sounds
    if (CINE1 && BC && BC.spoken) { try {
      const film = BC.spoken().concat(talkList.map(x => ({ t: x.t, file: path.join(__dirname, 'sfx', x.file), len: x.len / TSQ, role: 'char', pan: x.pan, speed: TSQ, gain: (TVR.gain ?? 1) * 0.62 })));
      const said = Narrate.mix(mixed, SR, film, { seed: plan.seed, duck: (LG1.voice || {}).duck ?? -8 }); console.log(`Spoken captions: ${said.length} (${said.join(', ')})`);
    } catch (e) { console.log('Spoken captions skipped:', e.message); } }
    if (NRV) NRV.stop();
    writeWav(wav, mixed.L, mixed.R, frames);
    // (2026-12-02, Rellz: "better audio quality and more professional") the finishing pass for the sound (master.js, the same in
    // all three games): a steady gain to -14 LUFS, peaks under -1.5 dBTP, AAC at 384 kb/s; the plain mix if it fails
    const MSR = rules.master || {}, mst = MSR.on === false ? { file: wav, ok: false } : Master.wav(wav, path.join(OUT, 'sound-master.wav'), { I: MSR.lufs, TP: MSR.truePeak });
    if (mst.ok) console.log(`Master: ${mst.before.I.toFixed(1)} LUFS, peak ${mst.before.TP.toFixed(1)} dBTP -> -14 LUFS (gain ${mst.gain.toFixed(1)} dB)`);
    await ffmpeg(['-i', silent, '-i', mst.file, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', ...Master.AAC, '-t', DUR.toFixed(3), '-movflags', '+faststart', final]).done;
    fs.rmSync(silent); fs.rmSync(wav); if (mst.ok) fs.rmSync(mst.file, { force: true });
  }
  // ----- title, description and tags (from the plan: true, never the result) -----
  // (2026-11-29) for the long-form video's landscape layout (long.js): when the war itself starts (after the face-off and READY...
  // MARCH!, whose zoom moves the scoreboard) and when the bell and result card begin
  const meta = { land: { intro: +fv0.toFixed(3), outro: +out0.toFixed(3), n: s.K.length }, title: Holiday.title(HOL, plan.title), description: HOL ? `${HOL.emoji} ${HOL.line}\n\n${plan.description}`.slice(0, 4900) : plan.description, tags: HOL ? [...new Set(plan.tags.concat(HOL.tags))] : plan.tags, holiday: HOL ? HOL.key : undefined, planDate: plan.date, hour: plan.hour, slot: plan.slot, mode: plan.mode, kingdoms: ks,
    seed: plan.seed, tempo: plan.tempo, underdogPower: plan.underdogPower, theme: plan.theme, titleKind: plan.titleKind, winner: s.K[s.winner].name, winnerKey: s.K[s.winner].key,
    how: s.how, margin: s.margin, drama: plan.drama, seconds: +DUR.toFixed(1), music: mp ? mp.style : null,
    // (long-form videos, long.js) who fought and who won, in a few words
    matchup: s.K.map(k => k.name).join(' vs '), colors: s.K.map(k => { const P = E.PALETTES[D.KINGDOMS[k.key].colour] || {}; return P.l || P.c; }), result: `${s.K[s.winner].name} rules the island`,
    // (long-form, LONG_ONE=1) what long.js needs: the chapters (video seconds), the phases, the war's length, the teaser's moment
    long1: LONG1 ? { T: +BC_T.toFixed(1), moments: BC_MOMENTS.map(x => +x.toFixed(2)), phases: bcPhases.map(ph => ({ name: ph.name, t0: +ph.t0.toFixed(1) })), chapters: bcChapters.map(c => ({ name: c.name, at: +c.at.toFixed(2) })), peak: bcPeakVt != null ? +bcPeakVt.toFixed(2) : null, thumbAt: bcThumbVt != null ? +bcThumbVt.toFixed(2) : null,
      sides: s.K.map(k => k.short || k.name), cols: s.K.map(k => (E.PALETTES[k.colour] || {}).c), arn: BC ? BC.ARN : null, cells: s.cells.length, how: s.how, winner: s.K[s.winner].name } : undefined };
  // (2026-12-02) the Easter eggs: the description lists the ones that were really on screen and asks for the times they were
  // spotted (rewatch bait); the long battle's line goes to long.js (meta.eggLine)
  const eggLine = EGG ? EGG.line(LONG1) : '';
  { const more = [LONG1 ? '' : eggLine, FUN && FUN.on && FUN.guest ? FUN.guestLine() : ''].filter(Boolean).join('\n'); if (more) { const CTA = require('./seo.js').CTA; meta.description = (meta.description.includes(CTA) ? meta.description.replace(CTA, `${more}\n\n${CTA}`) : `${meta.description}\n\n${more}`).slice(0, 4900); } }
  if (FUN && FUN.on) meta.fun = FUN.meta();
  if (EGG) { meta.eggs = EGG.meta(); if (eggLine) meta.eggLine = eggLine; }
  // (cinema.js) the long's thumbnail picture: a clean frame of the film at the moment picked above (long.js thumbOne)
  if (LONG1 && BC && BC.clean && BC.clean()) { try { fs.writeFileSync(path.join(OUT, 'long-thumb.png'), BC.clean().toBuffer('image/png')); } catch (e) { /* the frame from the video instead */ } }
  fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify(meta, null, 2));
  console.log(`Done in ${((Date.now() - t0) / 1000).toFixed(0)} s: "${meta.title}"`);
}

main().catch(e => { console.error(e); process.exit(1); });
