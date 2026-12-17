// Long-form videos (2026-11-28, Rellz: "make longs that are posted once every 3 days with cool thumbnail ... for all three").
// The same file in all three games; the game is told by the folder (or LONG_GAME). One long video = BATTLES brand-new battles
// played to their REAL endings (the Shorts stop on the cliffhanger, so this is where the answers are), one after another, in
// 16:9 (1920x1080): the vertical battle sharp in the middle, a blurred, darkened copy of it filling the sides, and two panels:
//   left   BATTLE 3/7, who fights, "PAUSE & PICK A WINNER", a tally to keep in the comments
//   right  the results of the battles already shown (never the current one) and a subscribe pill
// then a 12-second outro card laid out for YouTube's end screen (two video tiles left and right, subscribe in the middle: the
// end-screen elements themselves are set in YouTube Studio, the upload API can't). Chapters (0:00 Battle 1 ...) go in the
// description. A 1280x720 thumbnail in the channel's own look (Army Clash: war poster, Tower Clash: siege, Territory Clash:
// royal map) from three of the battles' own thumbnails. Writes out/<game>.mp4, out/thumb.jpg and out/meta.json, the same
// files the Shorts use, so upload.js uploads it unchanged; out/long.json has the record for longs.jsonl.
// BATTLES=<n> (default rules.long.battles or 7), SECS=<n> for a quick test with short battles, LONG_N=<n> picks the rotation.
'use strict';
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { createCanvas, loadImage, registerFont } = require('canvas');
const SEO = require('./seo.js');   // (2026-12-12: titles, descriptions, tags and hashtags to what gets videos found and clicked)
registerFont(path.join(__dirname, 'fonts/BarlowCondensed-ExtraBoldItalic.ttf'), { family: 'Barlow Condensed', weight: '800', style: 'italic' });
registerFont(path.join(__dirname, 'fonts/BarlowCondensed-Bold.ttf'), { family: 'Barlow Condensed', weight: '700', style: 'normal' });

const ROOT = __dirname, OUT = path.join(ROOT, 'out'), WORK = path.join(ROOT, 'out', 'long');
const rules = JSON.parse(fs.readFileSync(path.join(ROOT, 'rules.json'), 'utf8')), L = rules.long || {};
const GAME = process.env.LONG_GAME || ['army-clash', 'tower-clash', 'territory-clash'].find(g => path.basename(ROOT).includes(g) || (require('./package.json').name || '').startsWith(g)) || 'army-clash';
const readJsonl = f => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean); } catch (e) { return []; } };
const LONGS = readJsonl('longs.jsonl'), NLONG = process.env.LONG_N ? Number(process.env.LONG_N) : LONGS.length, POSTED = readJsonl('videos.jsonl').length;
const N = Number(process.env.BATTLES || L.battles || 7);
// (2026-12-17, Rellz: "it shouldn't be a compilation. It should be 1 very long landscape video with a storyline and cinematic
// throughout") the long as one film (cinema.js): drawn at 4K and filmed by its own camera, it opens on its own titles, so no COMING UP
// montage and no title card before it; the end screen sits over the battlefield after the war. rules.long.one.style 'broadcast' =
// the broadcast layout as before (and the second try of a film that failed to render is made the old way, so a long still goes out)
let CINEMA = (process.env.LONG_STYLE || (L.one || {}).style || 'cinema') === 'cinema';
const FONT = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
const font = (size, weight = 800, italic = true) => `${italic ? 'italic ' : ''}${weight} ${size}px ${FONT}`;
const INK = '#05070D', WHITE = '#F4F6FB', GOLD = '#FFD23F';
const hash = (n, k = 0) => (((n * 2654435761) ^ (k * 1597334677)) >>> 0);

// ----- each game: its look, its battles, its words -----
const GAMES = {
  'army-clash': {
    name: 'ARMY CLASH', file: 'army-clash.mp4', a: '#E0263C', b: '#2563EB', accent: GOLD, bg: ['#1A0B12', '#0B1230'],
    // a mix of dream specials, invented match-ups, the hand-made line-ups and a three-way war
    battles: n => {
      const SP = (() => { try { return require('./specials.js'); } catch (e) { return []; } })();
      const out = [];
      for (let i = 0; i < n; i++) {
        const kind = ['special', 'wild', 'list', 'special', 'three', 'wild', 'special'][i % 7];
        if (kind === 'special' && SP.length) out.push({ SPECIAL: SP[(NLONG * 3 + out.filter(x => x.SPECIAL).length + 5) % SP.length].id });
        else if (kind === 'wild') out.push({ WILD: '1' });
        else if (kind === 'three') out.push({ THREE: '1' });
        else out.push({ MATCHUP: String(POSTED + 11 + i * 7 + NLONG * 13) });
      }
      return out;
    },
    titles: n => [`${n} INSANE Army Battles... Can You Guess Every Winner? 🤯`, `${n} Battles, ${n} Endings You WON'T Predict 😱`, `I Made ${n} Armies Fight... Who Won? ⚔️ (Full Endings)`, `Guess The Winner: ${n} EPIC Army Battles 🏆`, `${n} Army Battles, ${n} Hidden Ducks... Find Them ALL 🦆`, `${n} Army Battles To Watch With Snacks 🍿 (Full Endings)`],
    hook: 'Every battle from the channel, played to the very end this time. Pause before each one and pick a winner; keep score in the comments!',
    tags: ['army battle', 'battle simulation', 'army simulation', 'who wins', 'army clash', 'epic battle', 'full battle', 'battle compilation', 'guess the winner', 'strategy game', 'clash game', 'clash universe'],
    hashtags: '#armyclash #battlesimulation #whowins #epicbattle #clashuniverse',
  },
  'tower-clash': {
    name: 'TOWER CLASH', file: 'tower-clash.mp4', a: '#FF7A1F', b: '#22D3EE', accent: '#FFB347', bg: ['#2A0606', '#0C0404'],
    battles: n => Array.from({ length: n }, (_, i) => ({ SLOT: String(POSTED + 17 + i * 5 + NLONG * 11) })),
    titles: n => [`${n} Bases. ${n} Bosses. How Many Survive? 🏰`, `Can The Base Survive? ${n} Sieges With FULL Endings 😱`, `${n} Tower Defense Battles... Guess Which Bases Fall 🤔`, `Survive Or Fall? ${n} EPIC Sieges 🏰🔥`, `${n} Sieges, ${n} Hidden Ducks... Can You Find Them ALL? 🦆`, `${n} Sieges To Watch With Snacks 🍿 (Full Endings)`],
    hook: 'Every siege played to the very end this time. Pause before each one: will the base survive or fall? Keep score in the comments!',
    tags: ['tower defense', 'tower defence', 'will the base survive', 'tower clash', 'battle simulation', 'strategy game', 'tower defense compilation', 'boss battle', 'full battle', 'clash game', 'clash universe'],
    hashtags: '#towerdefense #towerclash #willthebasesurvive #strategygame #clashuniverse',
  },
  'territory-clash': {
    name: 'TERRITORY CLASH', file: 'territory-clash.mp4', a: '#C8921E', b: '#B91C1C', accent: '#FFE08A', bg: ['#3A2810', '#140C04'], parchment: true,
    battles: n => { const M = ['war', 'three', 'feud', 'pact', 'crown', 'ember', 'war']; return Array.from({ length: n }, (_, i) => ({ MODE: M[(i + NLONG) % M.length], SLOT: String(POSTED + 13 + i * 3 + NLONG * 7) })); },
    titles: n => [`${n} Kingdom Wars... Who Rules The Map? 👑 (Full Endings)`, `${n} Wars For The Same Island 🗺️ Guess Every Winner!`, `Only ONE Kingdom Wins Each War... ${n} Wars 👑`, `${n} Map Wars With Endings You WON'T Predict 😱`, `${n} Wars, ${n} Hidden Ducks... Find Them ALL 🦆`, `${n} Map Wars To Watch With Snacks 🍿 (Full Endings)`],
    hook: 'Every war played to the very end this time. Pause before each one and pick the kingdom that rules the island; keep score in the comments!',
    tags: ['territory war', 'territory clash', 'map game', 'kingdom war', 'conquest', 'who wins', 'strategy game', 'map conquest', 'full battle', 'clash game', 'clash universe'],
    hashtags: '#territoryclash #mapgame #kingdoms #whowins #clashuniverse',
  },
};
const G = GAMES[GAME];

// ----- the channel's own look (2026-11-29, Rellz: "give some personality to each channel especially for longs they all have
// that black theme, make their themes resemble their pfp/banner") -----
// Each channel's profile picture and banner (brand.js) is a bright burst of white rays and sparkles: sky blue for Army Clash,
// violet for Tower Clash, emerald for Territory Clash. The long-form videos use the same burst behind everything, with dark
// glass cards rimmed in white and a tab in the channel's colour (the way the game's own panels look, so the battle's cut-out
// pieces sit in them naturally).
const THEME = {
  'army-clash': { burst: ['#6FB2EA', '#86C3F0', '#B4DDF8'], deep: '#0D3B73', mid: '#2C84D6' },
  'tower-clash': { burst: ['#8B6CF0', '#A58BF5', '#C9B8FB'], deep: '#341C86', mid: '#6C48DE' },
  'territory-clash': { burst: ['#1FA977', '#36C190', '#8FE3C1'], deep: '#08513A', mid: '#17946A' },
}[GAME] || { burst: ['#6FB2EA', '#86C3F0', '#B4DDF8'], deep: '#0D3B73', mid: '#2C84D6' };
const rgbaHex = (hex, a) => { const v = parseInt(hex.slice(1), 16); return `rgba(${(v >> 16) & 255},${(v >> 8) & 255},${v & 255},${a})`; };
// a four-point sparkle, like the ones on the channel art
function star(g, x, y, s, a) {
  g.save(); g.globalAlpha = a; g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(x, y - s);
  g.quadraticCurveTo(x, y, x + s, y); g.quadraticCurveTo(x, y, x, y + s); g.quadraticCurveTo(x, y, x - s, y); g.quadraticCurveTo(x, y, x, y - s); g.fill(); g.restore();
}
// the ray burst (rot turns the rays, tw makes the sparkles twinkle), the edges a touch deeper so cards and words stand out
function burst(g, W, H, cx = W / 2, cy = H / 2, rot = 0, tw = 0) {
  const lg = g.createLinearGradient(0, 0, W * 0.3, H); lg.addColorStop(0, THEME.burst[0]); lg.addColorStop(0.55, THEME.burst[1]); lg.addColorStop(1, THEME.burst[2]);
  g.fillStyle = lg; g.fillRect(0, 0, W, H);
  g.save(); g.translate(cx, cy); g.rotate(rot); g.fillStyle = 'rgba(255,255,255,0.13)'; const R = Math.hypot(W, H);
  for (let k = 0; k < 36; k++) { const a = k / 36 * Math.PI * 2; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, R, a, a + Math.PI / 36 * 0.9); g.closePath(); g.fill(); }
  g.restore();
  const rg = g.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.7); rg.addColorStop(0, 'rgba(255,255,255,0.18)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = rg; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 28; i++) star(g, hash(i, 11) % W, hash(i, 12) % H, (6 + hash(i, 13) % 12) * W / 1920, 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(tw * 2.3 + i * 1.7)));
  const vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.hypot(W, H) * 0.62); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, rgbaHex(THEME.deep, 0.5));
  g.fillStyle = vg; g.fillRect(0, 0, W, H);
}
// a dark glass card with a white rim and a soft shadow in the channel's deep colour
function glass(g, x, y, w, h, r = 22, a = 0.9) {
  g.save(); g.shadowColor = rgbaHex(THEME.deep, 0.6); g.shadowBlur = 26; g.shadowOffsetY = 8; rr(g, x, y, w, h, r); g.fillStyle = `rgba(9,12,26,${a})`; g.fill(); g.restore();
  rr(g, x, y, w, h, r); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.95)'; g.stroke();
}
// a tab in the channel's colour across the top edge of a card
function tab(g, x, y, w, text) {
  const tw = Math.min(w - 40, 360); rr(g, x + (w - tw) / 2, y - 24, tw, 52, 18); g.fillStyle = THEME.mid; g.fill(); g.lineWidth = 4; g.strokeStyle = '#FFFFFF'; g.stroke();
  g.textBaseline = 'middle'; fit(g, text, tw - 40, 34); out(g, text, x + w / 2, y + 2, WHITE, 7);
}
// the left card: which battle, how far through, who fights, the call to pick, the duck
function infoCard(g, x, y, w, h, metas, i) {
  const n = metas.length, m = metas[i], cx = x + w / 2, last = i === n - 1 && n > 1;
  glass(g, x, y, w, h); tab(g, x, y, w, G.name);
  g.textBaseline = 'middle';
  const parts = (m.matchup || '').toUpperCase().split(' VS ').filter(Boolean), np = Math.max(1, parts.length);
  const nameZ = np <= 2 ? 44 : np === 3 ? 38 : 34, vsZ = np <= 2 ? 34 : 28, lineH = nameZ + 6;
  g.font = font(nameZ); const lines = parts.map(p => wrap(g, p, w - 50).slice(0, 2));
  const blocks = [92, 30, lines.reduce((a, l) => a + l.length * lineH, 0) + (np - 1) * (vsZ + 10), 92, 36, 44];
  const tight = h - 40 - blocks.reduce((a, b) => a + b, 0) < 9 * 7; if (tight) blocks[4] = 0;
  // (2026-11-29) the gaps between the blocks are capped and the whole block is centred in the card, so a tall card doesn't
  // spread its words thin
  const nb = blocks.filter(Boolean).length, sum = blocks.reduce((a, b) => a + b, 0);
  const gap = Math.max(8, Math.min(40, (h - 40 - sum) / (nb + 1))), total = sum + gap * (nb - 1);
  let yy = y + 30 + Math.max(gap, (h - 30 - total) / 2);
  const big = last ? 'FINAL BATTLE!' : `BATTLE ${i + 1} / ${n}`;
  fit(g, big, w - 50, 88); out(g, big, cx, yy + 46, last ? GOLD : WHITE, 12); yy += blocks[0] + gap;
  // how far through: a dot per battle (done: white, now: gold, to come: an empty ring)
  const dg = Math.min(40, (w - 60) / Math.max(1, n));
  for (let k = 0; k < n; k++) {
    const dx = cx + (k - (n - 1) / 2) * dg, dy = yy + 15; g.beginPath(); g.arc(dx, dy, k === i ? 11 : 9, 0, Math.PI * 2);
    if (k < i) { g.fillStyle = WHITE; g.fill(); } else if (k === i) { g.fillStyle = GOLD; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); } else { g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.55)'; g.stroke(); }
  }
  yy += blocks[1] + gap;
  lines.forEach((ls, k) => {
    for (const ln of ls) { fit(g, ln, w - 40, nameZ); out(g, ln, cx, yy + lineH / 2, (m.colors || [])[k] || ['#FCA5A5', '#93C5FD', '#86EFAC', '#FDE68A'][k % 4], 8); yy += lineH; }
    if (k < lines.length - 1) { g.font = font(vsZ); out(g, 'VS', cx, yy + (vsZ + 10) / 2, GOLD, 7); yy += vsZ + 10; }
  });
  yy += gap;
  rr(g, x + 24, yy, w - 48, 86, 22); g.fillStyle = G.a; g.fill(); g.lineWidth = 5; g.strokeStyle = '#FFFFFF'; g.stroke();
  fit(g, 'PAUSE & PICK A WINNER!', w - 90, 44); out(g, 'PAUSE & PICK A WINNER!', cx, yy + 44, WHITE, 8); yy += blocks[3] + gap;
  if (blocks[4]) { fit(g, 'Keep your score in the comments', w - 50, 28, 700, false); g.fillStyle = 'rgba(244,246,251,0.85)'; g.textAlign = 'center'; g.fillText('Keep your score in the comments', cx, yy + 18); yy += blocks[4] + gap; }
  // (2026-12-02: the duck and more are hidden in the map now, eggs.js; the card says so, with an Easter egg, not a duck)
  const dl = 'EASTER EGGS ARE HIDDEN ON THIS MAP';
  const dz = fit(g, dl, w - 120, 28), dw = g.measureText(dl).width, dx = cx - (dw + 60) / 2;
  try { require('./fun.js').drawEgg(g, dx + 22, yy + 22, i * 0.7, 0.9); } catch (e) { /* no egg */ }
  g.font = font(dz); g.textAlign = 'left'; g.fillStyle = '#FFC93C'; g.fillText(dl, dx + 60, yy + 22);
}
// the right card: every battle in the video, the ones shown with their results (never this one's), this one marked NOW, the
// rest still to come, then subscribe
function resultsCard(g, x, y, w, h, metas, i) {
  const n = metas.length, cx = x + w / 2;
  glass(g, x, y, w, h); tab(g, x, y, w, 'RESULTS SO FAR');
  g.textBaseline = 'middle';
  const top = y + 46, room = h - 46 - 110, rowH = Math.min(92, room / Math.max(1, n)), rh = rowH - 10;
  for (let k = 0; k < n; k++) {
    const ry = top + k * rowH;
    rr(g, x + 16, ry, w - 32, rh, 14); g.fillStyle = k === i ? rgbaHex(THEME.mid, 0.55) : k < i ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.04)'; g.fill();
    if (k === i) { g.lineWidth = 3; g.strokeStyle = GOLD; g.stroke(); }
    const bx = x + 16 + rh / 2 + 4, by = ry + rh / 2;
    g.beginPath(); g.arc(bx, by, rh * 0.36, 0, Math.PI * 2); g.fillStyle = k < i ? WHITE : k === i ? GOLD : 'rgba(255,255,255,0.18)'; g.fill();
    g.font = font(Math.min(28, rh * 0.5)); g.textAlign = 'center'; g.fillStyle = k <= i ? INK : 'rgba(255,255,255,0.6)'; g.fillText(String(k + 1), bx, by + 1);
    const tx = k < i ? (metas[k].result || '').toUpperCase() : k === i ? 'NOW PLAYING...' : '???';
    fit(g, tx, w - 32 - rh - 30, Math.min(30, rh * 0.46)); g.textAlign = 'left'; g.fillStyle = k < i ? WHITE : k === i ? GOLD : 'rgba(255,255,255,0.4)'; g.fillText(tx, bx + rh * 0.36 + 14, by + 1);
  }
  const sy = y + h - 92;
  // (2026-11-29) a tall card keeps score too: the room under the rows asks how many the viewer got
  const free = sy - (top + n * rowH);
  if (free > 150) {
    const by = top + n * rowH + (free - 120) / 2;
    rr(g, x + 24, by, w - 48, 110, 20); g.fillStyle = 'rgba(255,255,255,0.06)'; g.fill(); g.setLineDash([10, 8]); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.5)'; g.stroke(); g.setLineDash([]);
    g.textAlign = 'center'; fit(g, 'YOUR SCORE', w - 100, 30); out(g, 'YOUR SCORE', cx, by + 32, '#E2E8F0', 6);
    const sc = `${i} DONE · ? / ${n}`; fit(g, sc, w - 100, 46); out(g, sc, cx, by + 76, GOLD, 8);
  }
  rr(g, x + 24, sy, w - 48, 66, 33); g.fillStyle = '#E0262B'; g.fill(); g.lineWidth = 5; g.strokeStyle = '#FFFFFF'; g.stroke();
  fit(g, 'SUBSCRIBE FOR DAILY BATTLES', w - 100, 32); out(g, 'SUBSCRIBE FOR DAILY BATTLES', cx, sy + 34, WHITE, 6);
}

const sh = (cmd, args, opts = {}) => { const r = spawnSync(cmd, args, { stdio: 'inherit', ...opts }); return r.status === 0; };
const probe = f => Number(spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).stdout.trim()) || 0;
const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function fit(g, text, max, size, weight = 800, italic = true) { let z = size; g.font = font(z, weight, italic); while (z > 14 && g.measureText(text).width > max) { z -= 2; g.font = font(z, weight, italic); } return z; }
function out(g, text, x, y, fill, lw, align = 'center') { g.textAlign = align; g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = INK; g.strokeText(text, x, y); g.fillStyle = fill; g.fillText(text, x, y); }
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function wrap(g, text, max) { const ws = text.split(' '), lines = []; let cur = ''; for (const w of ws) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > max && cur) { lines.push(cur); cur = w; } else cur = t; } if (cur) lines.push(cur); return lines; }

// ----- 1) the battles -----
function renderBattles() {
  fs.mkdirSync(WORK, { recursive: true });
  const plan = G.battles(N), done = [];
  plan.forEach((env0, i) => {
    for (let attempt = 0; attempt < 2; attempt++) {
      const seed = hash(NLONG * 1000 + i * 37 + attempt * 7919 + 12345) % 2147483647;
      const env = { ...process.env, ...env0, SEED: String(seed), LONG: '1', SCALE: '1' };
      console.log(`\n=== battle ${i + 1}/${plan.length}: ${JSON.stringify(env0)} seed ${seed}${attempt ? ' (retry)' : ''} ===`);
      for (const f of [G.file, 'meta.json', 'thumb.jpg']) fs.rmSync(path.join(OUT, f), { force: true });
      if (sh('node', ['render.js'], { cwd: ROOT, env }) && fs.existsSync(path.join(OUT, G.file)) && fs.existsSync(path.join(OUT, 'meta.json'))) {
        const k = done.length;
        fs.renameSync(path.join(OUT, G.file), path.join(WORK, `b${k}.mp4`));
        fs.renameSync(path.join(OUT, 'meta.json'), path.join(WORK, `m${k}.json`));
        if (fs.existsSync(path.join(OUT, 'thumb.jpg'))) fs.renameSync(path.join(OUT, 'thumb.jpg'), path.join(WORK, `t${k}.jpg`));
        done.push(JSON.parse(fs.readFileSync(path.join(WORK, `m${k}.json`), 'utf8')));
        break;
      }
      console.log(`::warning title=Long-form::battle ${i + 1} failed${attempt ? ', skipped' : ', trying another seed'}`);
    }
  });
  if (done.length < Math.min(4, N)) throw new Error(`only ${done.length} battles rendered`);
  return done;
}

// ----- 2) the panels round each battle -----
function backdrop(g, W, H) {
  const lg = g.createLinearGradient(0, 0, W, H); lg.addColorStop(0, G.bg[0]); lg.addColorStop(1, G.bg[1]); g.fillStyle = lg; g.fillRect(0, 0, W, H);
}
// the battle's window: the vertical video cropped to the part that has the game in it (y 170-1610: the strips kept clear for
// YouTube's buttons on a phone are empty here) and scaled to the full height
const CROP_Y = 170, CROP_H = 1440, WIN_W = Math.round(1080 * 1080 / CROP_H / 2) * 2, WIN_X = Math.round((1920 - WIN_W) / 4) * 2;
function panel(metas, i) {
  const W = 1920, H = 1080, c = createCanvas(W, H), g = c.getContext('2d');
  const PW = WIN_X - 70, LX = 35, RX = WIN_X + WIN_W + 35;
  // the battle's window: a white rim with a glow in the channel's colour
  g.save(); g.shadowColor = THEME.mid; g.shadowBlur = 34; g.lineWidth = 7; g.strokeStyle = '#FFFFFF'; g.strokeRect(WIN_X - 4, -10, WIN_W + 8, H + 20); g.restore();
  infoCard(g, LX, 44, PW, 1000, metas, i);
  resultsCard(g, RX, 44, PW, 1000, metas, i);
  return c.toBuffer('image/png');
}
// ----- 2b) the landscape layout (2026-11-29, Rellz: "the long versions shouldn't be exactly the same ui/layout as shorts, these
// are landscape so make the game visuals applied for landscape for longs") -----
// Once each battle's face-off is over (meta.land.intro) the vertical frame is taken apart and laid out for 16:9: the battlefield
// big in the middle (about 1.3x the size it had in the vertical window), the scoreboard split into a card per side in the side
// columns, the clock and the strength bar above the field, and each side's own panel (Army Clash: its tribes, Tower Clash: the
// gold and towers / the next wave) at the foot of its column, with the battle's info card and the results in between. The
// face-off before it and the result (winner, replay) after it (meta.land.outro) keep the vertical window, faded in and out
// over half a second. All in vertical-frame units (1080x1920) on the source side. A battle without meta.land keeps the window.
// (2026-11-29) each battle dips in from black and out to black (0.3 s), sound too, so one battle flows into the next
const dip = dur => (dur > 2 ? `,fade=t=in:st=0:d=0.3,fade=t=out:st=${(dur - 0.35).toFixed(3)}:d=0.35[v];[0:a]afade=t=in:st=0:d=0.2,afade=t=out:st=${(dur - 0.4).toFixed(3)}:d=0.4[a]` : '[v];[0:a]anull[a]');
function landPlan(m) {
  if (!m || !m.land || !(m.land.intro >= 0)) return null;
  const pieces = [], P = (src, dst, kind) => pieces.push({ src: src.map(Math.round), dst: dst.map(Math.round), kind });
  let arena, L0, R0, L1, R1;
  if (GAME === 'territory-clash') {
    // the island in the middle; the clock and the land bar above it; each kingdom's crest, name and count from the scoreboard,
    // the first half of them down the left, the rest down the right
    const n = Math.max(2, Math.min(6, (m.land && m.land.n) || (m.kingdoms || []).length || 4)), colW = 940 / n, sc = Math.min(1.6, 470 / colW);
    arena = { src: [40, 445, 1000, 1085], dst: [530, 126, 860, 932] };   // (2026-11-29: ends 22 px above the bottom, so its rim closes all round)
    P([450, 196, 180, 72], [870, 4, 180, 72], 'clock');
    P([62, 386, 956, 52], [540, 76, 840, 46], 'bar');
    const h = Math.ceil(n / 2), sw = Math.round(colW * sc), shh = Math.round(112 * sc);
    let yl = 18, yr = 18;
    for (let i = 0; i < n; i++) {
      const left = i < h, x = left ? (520 - sw) / 2 : 1400 + (520 - sw) / 2;
      P([70 + colW * i, 272, colW, 112], [x, left ? yl : yr, sw, shh], 'team');
      if (left) yl += shh + 14; else yr += shh + 14;
    }
    L0 = yl + 6; R0 = yr + 6; L1 = R1 = 1062;
  } else {
    // Army Clash and Tower Clash share the engine's frame: scoreboard y 190-390 (side A left, B right, the clock between), the
    // strength bar at 372-392, the battlefield 402-1376 (an economy line under it), the side panels 1388-1565
    // (to y 1376: the economy line under the field stays out; 2026-11-29, Rellz "border should be here": it ends 22 px above the
    // bottom of the picture, so the white rim goes all the way round)
    arena = { src: [48, 398, 984, 978], dst: [490, 124, 940, 934] };
    P([88, 368, 904, 28], [528, 95, 864, 27], 'bar');
    if (m.land.three) {
      // three armies: two cards on the left, one on the right (no clock in a three-way battle)
      P([60, 190, 300, 178], [72, 18, 336, 199], 'team'); P([400, 190, 280, 178], [83, 237, 314, 199], 'team'); P([720, 190, 300, 178], [1513, 18, 336, 199], 'team');
      L0 = 454; R0 = 235; L1 = R1 = 1062;
    } else {
      P([70, 190, 340, 178], [36, 18, 408, 214], 'team'); P([670, 190, 340, 178], [1477, 18, 408, 214], 'team');
      P([430, 196, 220, 142], [895, 2, 130, 84], 'clock');
      if (GAME === 'army-clash') { P([134, 1400, 406, 164], [37, 898, 406, 164], 'low'); P([540, 1400, 406, 164], [1478, 898, 406, 164], 'low'); L0 = R0 = 250; L1 = R1 = 880; }
      // (Tower: the treasury and towers in two rows, which render.js draws below the frame's usual area for a long: td-draw.js
      // landHud; an older battle without it shows the first towers of the usual row)
      else { P(m.land.hud ? [58, 1612, 434, 236] : [62, 1405, 340, 165], m.land.hud ? [34, 838, 412, 224] : [36, 862, 408, 198], 'low'); P([545, 1398, 380, 54], [1491, 868, 380, 54], 'low'); L0 = R0 = 250; L1 = m.land.hud ? 820 : 844; R1 = 852; }
    }
  }
  const cx = arena.dst[0], cw = arena.dst[2];
  return { arena, pieces, left: [22, L0, cx - 44, L1 - L0], right: [cx + cw + 22, R0, LW - cx - cw - 44, R1 - R0] };
}
const LW = 1920, LH = 1080;
// the cards and words in the side columns (under the cut-out pieces): a glass plate under each piece, the info card on the
// left and the results on the right
function landPanel(metas, i, plan) {
  const c = createCanvas(LW, LH), g = c.getContext('2d');
  for (const p of plan.pieces) { const pd = pieceRim(p); glass(g, p.dst[0] - pd.pad, p.dst[1] - pd.pad, p.dst[2] + pd.pad * 2, p.dst[3] + pd.pad * 2, pd.r, 0.96); }
  const [lx, ly, lw, lh] = plan.left, [rx, ry, rw, rh] = plan.right;
  infoCard(g, lx, ly + 20, lw, lh - 20, metas, i);
  resultsCard(g, rx, ry + 20, rw, rh - 20, metas, i);
  return c.toBuffer('image/png');
}
const pieceRim = p => (p.kind === 'bar' ? { pad: 5, r: 12 } : p.kind === 'clock' ? { pad: 6, r: 18 } : { pad: 8, r: 22 });
// the rims drawn over the cut-out pieces: white, the battlefield's with a glow in the channel's colour
function landFrames(plan) {
  const c = createCanvas(LW, LH), g = c.getContext('2d'), [ax, ay, aw, ah] = plan.arena.dst;
  g.save(); g.shadowColor = THEME.mid; g.shadowBlur = 30; g.lineWidth = 7; g.strokeStyle = '#FFFFFF'; rr(g, ax - 4, ay - 4, aw + 8, ah + 8, 18); g.stroke(); g.restore();
  for (const p of plan.pieces) { const pd = pieceRim(p); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.95)'; rr(g, p.dst[0] - pd.pad, p.dst[1] - pd.pad, p.dst[2] + pd.pad * 2, p.dst[3] + pd.pad * 2, pd.r); g.stroke(); }
  return c.toBuffer('image/png');
}
// the ffmpeg graph: [0] the vertical battle, [1] the vertical-window panel, [2] the landscape cards, [3] the landscape frames
// the ffmpeg graph needs [4] = the ray burst still (bg.png), looped for the battle's length
function landGraph(m, plan, dur) {
  const ps = plan.pieces, k = ps.length, [sx, sy, sw, shh] = plan.arena.src, [dx, dy, dw, dh] = plan.arena.dst;
  const lbs = Array.from({ length: k }, (_, j) => `[c${j}]`).join('');
  // ([4] is the channel's ray burst, the same still behind both layouts)
  let fc = `[0:v]split=${k + 2}[f][la]${lbs};[4:v]split=2[bga][bgb];`
    + `[f]crop=1080:${CROP_H}:0:${CROP_Y},scale=${WIN_W}:1080[ffg];[bga][ffg]overlay=${WIN_X}:0[f1];[f1][1:v]overlay=0:0[F];`
    + `[bgb][2:v]overlay=0:0[l0];`
    + `[la]crop=${sw}:${shh}:${sx}:${sy},scale=${dw}:${dh}:flags=lanczos[ar];[l0][ar]overlay=${dx}:${dy}[l1];`;
  ps.forEach((p, j) => { fc += `[c${j}]crop=${p.src[2]}:${p.src[3]}:${p.src[0]}:${p.src[1]},scale=${p.dst[2]}:${p.dst[3]}:flags=lanczos[p${j}];[l${j + 1}][p${j}]overlay=${p.dst[0]}:${p.dst[1]}[l${j + 2}];`; });
  // the switch between the layouts: a quick dip through black (out 0.2 s, in 0.25 s), like a cut to another camera, rather than
  // a cross-fade (two layouts on top of each other for half a second looked like a double exposure)
  const I = Math.max(0, m.land.intro), O = m.land.outro != null && m.land.outro > I + 2 && m.land.outro < dur - 0.3 ? m.land.outro : null;
  const f3 = x => x.toFixed(3), segs = [];
  fc += `[l${k + 1}][3:v]overlay=0:0,format=yuv420p[L];[F]split=2[Fa][Fb];`;
  if (I >= 0.3) { fc += `[Fa]trim=end=${f3(I)},setpts=PTS-STARTPTS,fade=t=out:st=${f3(I - 0.2)}:d=0.2[S1];`; segs.push('[S1]'); } else fc += '[Fa]nullsink;';
  const lEnd = O != null ? O : dur, i0 = I >= 0.3 ? I : 0;
  fc += `[L]trim=start=${f3(i0)}${O != null ? `:end=${f3(O)}` : ''},setpts=PTS-STARTPTS${i0 > 0 ? ',fade=t=in:st=0:d=0.25' : ''}${O != null ? `,fade=t=out:st=${f3(lEnd - i0 - 0.2)}:d=0.2` : ''}[S2];`; segs.push('[S2]');
  if (O != null) { fc += `[Fb]trim=start=${f3(O)},setpts=PTS-STARTPTS,fade=t=in:st=0:d=0.25[S3];`; segs.push('[S3]'); } else fc += '[Fb]nullsink;';
  fc += `${segs.join('')}concat=n=${segs.length}:v=1:a=0,format=yuv420p${dip(dur)}`;
  return fc;
}
function spacedText(g, text, x, y, fill) { g.textAlign = 'center'; if ('letterSpacing' in g) g.letterSpacing = '8px'; out(g, text, x, y, fill, 8); if ('letterSpacing' in g) g.letterSpacing = '0px'; }

// the outro (end-screen room), drawn at time t: (2026-11-29) it moves now: the rays turn slowly and the sparkles twinkle, the
// headline pops in, the score line fades up, the two video tiles slide in from the sides and the subscribe button pops and then
// breathes; everything is settled by 1.4 s and stays put, so YouTube's end-screen elements (set in Studio) sit on still
// placeholders; the last half second fades to black
function drawOutro(g, t, metas, T = 12, o = {}) {
  const W = 1920, H = 1080, cl = x => Math.max(0, Math.min(1, x));
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.textBaseline = 'middle';
  if (o.bg) { const z = 1.04 - 0.04 * Math.min(1, t / T); g.drawImage(o.bg, W / 2 - W * z / 2, H / 2 - H * z / 2, W * z, H * z); }
  else burst(g, W, H, W / 2, H / 2, t * 0.04, t * 2.2);
  const head = o.head || 'HOW MANY DID YOU GET RIGHT?', hp = back((t - 0.05) / 0.35);
  if (hp > 0.01) {
    g.save(); g.globalAlpha = cl(t / 0.2); g.translate(W / 2, 140); g.scale(hp, hp); fit(g, head, 1500, 104); g.textAlign = 'center';
    g.fillStyle = THEME.deep; g.fillText(head, 7, 8); out(g, head, 0, 0, WHITE, 18); g.restore();
  }
  const sa = ease((t - 0.35) / 0.3);
  if (sa > 0) {
    const sub = o.sub || `Comment your score out of ${metas.length} ⬇`; fit(g, sub, 1000, 46, 700, false); const sw = g.measureText(sub).width + 80;
    g.save(); g.globalAlpha = sa; g.translate(0, 14 * (1 - sa));
    rr(g, W / 2 - sw / 2, 205, sw, 70, 35); g.fillStyle = 'rgba(9,12,26,0.85)'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#FFFFFF'; g.stroke();
    g.fillStyle = GOLD; g.textAlign = 'center'; g.fillText(sub, W / 2, 241); g.restore();
  }
  // room for YouTube's end screen: two video tiles (left, right) and the subscribe button (middle)
  // (2026-12-07, UPGRADES A100/T100/R100) each tile is named for the end-screen element meant to sit on it (set in YouTube Studio:
  // "Most recent upload" on the left, "Best for viewer" on the right), and a bouncing pointer says which to watch next
  const tiles = o.tiles || [['NEWEST VIDEO', 'WATCH THIS NEXT'], ['PICKED FOR YOU', 'OR THIS ONE']];
  [[120, tiles[0], -1], [1180, tiles[1], 1]].forEach(([x, lab, sd], k) => {
    const p = ease((t - 0.55 - k * 0.1) / 0.4); if (p <= 0) return;
    g.save(); g.globalAlpha = p; g.translate(sd * 260 * (1 - p), 0);
    rr(g, x, 380, 620, 349, 18); g.fillStyle = 'rgba(9,12,26,0.5)'; g.fill(); g.lineWidth = 5; g.setLineDash([18, 12]); g.lineDashOffset = -t * 30; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.stroke(); g.setLineDash([]);
    g.font = font(40, 700, false); g.fillStyle = 'rgba(255,255,255,0.92)'; g.textAlign = 'center'; g.fillText(lab[0], x + 310, 555);
    const pa = ease((t - 1.3 - k * 0.25) / 0.35);
    if (pa > 0 && lab[1]) { const bob = 8 * Math.sin(t * 5 + k), cx = x + 310, cy = 350 + bob; g.globalAlpha = p * pa;
      fit(g, lab[1], 520, 34); const tw = g.measureText(lab[1]).width + 50; rr(g, cx - tw / 2, cy - 54, tw, 50, 25); g.fillStyle = k ? 'rgba(9,12,26,0.9)' : '#E0262B'; g.fill(); g.lineWidth = 3; g.strokeStyle = WHITE; g.stroke();
      g.fillStyle = WHITE; g.fillText(lab[1], cx, cy - 28);
      g.beginPath(); g.moveTo(cx - 16, cy - 4); g.lineTo(cx + 16, cy - 4); g.lineTo(cx, cy + 16); g.closePath(); g.fillStyle = k ? WHITE : '#E0262B'; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke(); }
    g.restore();
  });
  const bp = back((t - 0.8) / 0.35);
  if (bp > 0.01) {
    const br = 1 + 0.025 * Math.sin(Math.max(0, t - 1.2) * 3.2), ring = (t * 0.55) % 1;
    g.save(); g.translate(W / 2, 555); g.scale(bp * br, bp * br);
    g.beginPath(); g.arc(0, 0, 146 + 40 * ring, 0, Math.PI * 2); g.lineWidth = 6 * (1 - ring); g.strokeStyle = `rgba(255,255,255,${0.6 * (1 - ring)})`; g.stroke();
    g.save(); g.shadowColor = THEME.deep; g.shadowBlur = 30; g.beginPath(); g.arc(0, 0, 120, 0, Math.PI * 2); g.fillStyle = '#E0262B'; g.fill(); g.restore();
    g.beginPath(); g.arc(0, 0, 120, 0, Math.PI * 2); g.lineWidth = 8; g.strokeStyle = '#FFFFFF'; g.stroke();
    g.beginPath(); g.arc(0, 0, 146, 0, Math.PI * 2); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.6)'; g.stroke();
    fit(g, 'SUBSCRIBE', 200, 50); g.textAlign = 'center'; out(g, 'SUBSCRIBE', 0, 0, WHITE, 8); g.restore();
  }
  // (2026-12-06) when the next long one comes (rules.long.everyDays: true), under the subscribe button, between the end-screen tiles
  const na = back((t - 1.15) / 0.35);
  if (o.next && na > 0.01) {
    g.save(); g.translate(W / 2, 772); g.scale(na, na); fit(g, `⏳ ${o.next}`, 560, 40); const nw = Math.min(600, g.measureText(`⏳ ${o.next}`).width + 70);
    rr(g, -nw / 2, -32, nw, 64, 32); g.fillStyle = 'rgba(9,12,26,0.88)'; g.fill(); g.lineWidth = 4; g.strokeStyle = GOLD; g.stroke();
    g.textAlign = 'center'; g.fillStyle = WHITE; g.fillText(`⏳ ${o.next}`, 0, 2); g.restore();
  }
  const ta = ease((t - 1.0) / 0.35);
  if (ta > 0) {
    g.save(); g.globalAlpha = ta; g.textAlign = 'center';
    const tag = 'New battles every day on Army Clash · Tower Clash · Territory Clash'; fit(g, tag, 1600, 40, 700, false); out(g, tag, W / 2, 860, WHITE, 6);
    fit(g, G.name, 600, 76); g.fillStyle = THEME.deep; g.fillText(G.name, W / 2 + 6, 966);
    spacedText(g, G.name, W / 2, 960, WHITE); g.restore();
  }
  if (t > T - 0.5) { g.fillStyle = `rgba(0,0,0,${cl((t - (T - 0.5)) / 0.5)})`; g.fillRect(0, 0, W, H); }
}
// (cinema) the battlefield after the war, for the end screen: the battle's last frame, out of focus, darkened and cooled to night
async function afterWar(file) {
  const f = path.join(WORK, 'last.png');
  if (!sh('ffmpeg', ['-v', 'error', '-y', '-sseof', '-0.3', '-i', file, '-frames:v', '1', '-vf', 'scale=480:270,gblur=sigma=6,scale=1920:1080:flags=bicubic,eq=brightness=-0.16:saturation=0.8', f])) return null;
  const img = await loadImage(f), c = createCanvas(1920, 1080), g = c.getContext('2d'); g.drawImage(img, 0, 0, 1920, 1080);
  const v = g.createRadialGradient(960, 540, 200, 960, 540, 1150); v.addColorStop(0, 'rgba(8,12,30,0.25)'); v.addColorStop(1, 'rgba(0,0,0,0.75)'); g.fillStyle = v; g.fillRect(0, 0, 1920, 1080);
  return c;
}
// a still of the settled outro (tests, previews)
function outroCard(metas, o = {}) { const c = createCanvas(1920, 1080), g = c.getContext('2d'); drawOutro(g, 2, metas, 12, o); return c.toBuffer('image/png'); }
async function outroVideo(metas, wav, file, T = 12, o = {}) {
  const FPS = 60, W = 1920, H = 1080, c = createCanvas(W, H), g = c.getContext('2d');
  const { spawn } = require('child_process'), { once } = require('events');
  const p = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-i', wav, '-vf', POSTVF, ...ENC, '-shortest', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise(res => p.on('close', code => res(code === 0)));
  for (let f = 0; f < Math.round(T * FPS); f++) { drawOutro(g, f / FPS, metas, T, o); if (!p.stdin.write(c.toBuffer('raw'))) await once(p.stdin, 'drain'); }
  p.stdin.end();
  return done;
}

// ----- 3) the thumbnail (1280x720), in the channel's own look -----
async function thumbnail(metas) {
  const W = 1280, H = 720, c = createCanvas(W, H), g = c.getContext('2d'), n = metas.length;
  // (2026-11-29) the channel's own ray burst, like its profile picture and banner
  burst(g, W, H, W / 2, H * 0.55, 0, 1);
  // three of the battles' own thumbnails, as tilted cards (the art from their middle, never their text)
  const picks = [0, Math.floor(n / 2), n - 1].filter((v, k, a) => a.indexOf(v) === k);
  const imgs = [];
  for (const k of picks) { const f = path.join(WORK, `t${k}.jpg`); if (fs.existsSync(f)) imgs.push(await loadImage(f)); }
  const cw = 330, ch = 440, xs = imgs.length === 3 ? [250, 640, 1030] : imgs.length === 2 ? [420, 860] : [640], rots = [-0.09, 0.02, 0.09];
  imgs.forEach((im, k) => {
    g.save(); g.translate(xs[k], 430 + (k === 1 ? -14 : 10)); g.rotate(rots[imgs.length === 3 ? k : k + 1] || 0);
    g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 26; g.shadowOffsetY = 10; rr(g, -cw / 2 - 8, -ch / 2 - 8, cw + 16, ch + 16, 18); g.fillStyle = WHITE; g.fill(); g.shadowColor = 'transparent';
    g.save(); rr(g, -cw / 2, -ch / 2, cw, ch, 12); g.clip(); g.drawImage(im, 0, 470, 1080, 1440, -cw / 2, -ch / 2, cw, ch); g.restore();
    g.lineWidth = 6; rr(g, -cw / 2 - 8, -ch / 2 - 8, cw + 16, ch + 16, 18); g.strokeStyle = INK; g.stroke();
    g.restore();
  });
  // the words: big, few, readable small
  g.textBaseline = 'middle';
  const big = `${n} BATTLES`, q = GAME === 'tower-clash' ? 'WHO SURVIVES?' : GAME === 'territory-clash' ? 'WHO RULES?' : 'WHO WINS?';
  fit(g, big, 820, 150); g.save(); g.translate(W / 2, 112); g.rotate(-0.03); out(g, big, 0, 0, GOLD, 20); g.restore();
  g.save(); g.translate(W / 2, 650); g.rotate(-0.03); rr(g, -330, -52, 660, 104, 18); g.fillStyle = INK; g.fill(); g.lineWidth = 6; g.strokeStyle = G.accent; g.stroke();
  fit(g, q, 600, 92); out(g, q, 0, 4, WHITE, 2); g.restore();
  g.save(); g.translate(1150, 230); g.rotate(0.18); rr(g, -110, -40, 220, 80, 14); g.fillStyle = '#E0262B'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  fit(g, 'FULL ENDINGS', 190, 40); out(g, 'FULL ENDINGS', 0, 2, WHITE, 6); g.restore();
  return c.toBuffer('image/jpeg', { quality: 0.9 });
}

// ----- 2c) the title card before each battle (2026-11-29, Rellz: "add effects like booms shakes pops sfx like risers but not
// too much ... visually easy to understand yet complex and beautiful") -----
// Three seconds in the channel's colours: the rays turn, "BATTLE 3 / 7" (FINAL BATTLE! for the last) slams in with a big hit, a
// flash, a shockwave and a camera shake; a dot per battle shows how far through the video is; the sides slide in (a whoosh
// each) and VS pops; PAUSE & PICK A WINNER! pops, a 3-2-1 ticks down while a riser swells into the battle, which fades in from
// black. The sounds are the stings in sfx/fun (sfx/make_fun.py: impact, whoosh, pop, tick, riser, sparkle) and the crowd bed.
const TITLE_S = 3.0, SR = 48000, WAVS = {};
function wavOf(rel) {
  if (rel in WAVS) return WAVS[rel];
  let out = null;
  try {
    const b = fs.readFileSync(path.join(ROOT, 'sfx', rel)); let o = 12, ch = 2, bits = 16, data = null;
    while (o < b.length - 8) { const id = b.toString('ascii', o, o + 4), len = b.readUInt32LE(o + 4); if (id === 'fmt ') { ch = b.readUInt16LE(o + 10); bits = b.readUInt16LE(o + 22); } if (id === 'data') { data = b.subarray(o + 8, o + 8 + len); break; } o += 8 + len + (len % 2); }
    if (data && bits === 16) { const nn = Math.floor(data.length / 2 / ch), Lc = new Float32Array(nn), Rc = new Float32Array(nn); for (let k = 0; k < nn; k++) { Lc[k] = data.readInt16LE(k * 2 * ch) / 32768; Rc[k] = data.readInt16LE((k * ch + ch - 1) * 2) / 32768; } out = { L: Lc, R: Rc }; }
  } catch (e) { /* no such sound */ }
  return (WAVS[rel] = out);
}
// mix the cues ([file, at, gain]) and a soft bed into a stereo wav of secs seconds
function writeMix(file, secs, cues, bed = 0, fadeOut = 0.4) {
  const n = Math.round(secs * SR), Lm = new Float32Array(n), Rm = new Float32Array(n);
  const add = (w, at, gain, loop) => { if (!w) return; const s0 = Math.round(at * SR); for (let k = 0; k < n - s0; k++) { const j = loop ? k % w.L.length : k; if (j >= w.L.length) break; Lm[s0 + k] += w.L[j] * gain; Rm[s0 + k] += w.R[j] * gain; } };
  if (bed) add(wavOf('crowd-bed.wav'), 0, bed, true);
  for (const [f, at, gain] of cues) add(wavOf(`fun/${f}.wav`), at, gain);
  const b = Buffer.alloc(44 + n * 4), fi = Math.round(0.15 * SR), fo = Math.round(fadeOut * SR);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVE', 8); b.write('fmt ', 12); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40);
  for (let k = 0; k < n; k++) {
    const e = Math.min(1, (k + 1) / fi, (n - k) / fo), cl = v => Math.max(-1, Math.min(1, Math.tanh(v * e * 1.1)));
    b.writeInt16LE(Math.round(cl(Lm[k]) * 32000), 44 + k * 4); b.writeInt16LE(Math.round(cl(Rm[k]) * 32000), 46 + k * 4);
  }
  fs.writeFileSync(file, b);
}
const ease = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
const back = x => { x = Math.min(1, Math.max(0, x)); return 1 + 2.70158 * Math.pow(x - 1, 3) + 1.70158 * Math.pow(x - 1, 2); };
const SLAM = 0.42;
function drawTitle(g, t, metas, i) {
  const W = 1920, H = 1080, n = metas.length, m = metas[i], last = i === n - 1 && n > 1;
  const sk = t > SLAM ? 18 * Math.exp(-(t - SLAM) * 7) : 0, sx = Math.sin(t * 61) * sk, sy = Math.cos(t * 53) * sk * 0.7, z = 1.1 - 0.1 * ease(t / 0.5);
  g.setTransform(1, 0, 0, 1, 0, 0); g.textBaseline = 'middle'; g.globalAlpha = 1;
  g.save(); g.translate(W / 2 + sx, H / 2 + sy); g.scale(z, z); g.translate(-W / 2, -H / 2);
  burst(g, W, H, W / 2, H * 0.42, t * 0.12, t * 3);
  // the line above: how far through the video this is
  const top = i === 0 ? `${n} BATTLES · CAN YOU GUESS EVERY WINNER?` : last ? 'THE LAST ONE... MAKE IT COUNT' : `${i} DOWN · ${n - i} TO GO`;
  const ta = ease((t - 0.05) / 0.3); g.globalAlpha = ta; fit(g, top, 1500, 54); out(g, top, W / 2, 112 - 30 * (1 - ta), WHITE, 10); g.globalAlpha = 1;
  // the slam: BATTLE n / N (FINAL BATTLE! for the last), with a shockwave
  if (t > SLAM - 0.12) {
    const k = Math.min(1, (t - (SLAM - 0.12)) / 0.12), s = k < 1 ? 2.6 - 1.6 * k * k : 1 + 0.05 * Math.sin(Math.min(1, (t - SLAM) / 0.3) * Math.PI);
    const big = last ? 'FINAL BATTLE!' : `BATTLE ${i + 1} / ${n}`;
    if (t > SLAM) { const w = (t - SLAM) / 0.45; if (w < 1) { g.beginPath(); g.arc(W / 2, 265, 120 + 820 * ease(w), 0, Math.PI * 2); g.lineWidth = 14 * (1 - w); g.strokeStyle = `rgba(255,255,255,${0.7 * (1 - w)})`; g.stroke(); } }
    g.save(); g.globalAlpha = Math.min(1, k * 1.5); g.translate(W / 2, 265); g.scale(s, s); g.rotate(-0.03);
    fit(g, big, 1300, 172); g.textAlign = 'center'; g.lineJoin = 'round';
    g.fillStyle = THEME.deep; g.fillText(big, 10, 12); g.lineWidth = 22; g.strokeStyle = INK; g.strokeText(big, 0, 0); g.fillStyle = last ? GOLD : WHITE; g.fillText(big, 0, 0);
    g.restore();
  }
  // a dot per battle
  const dg = Math.min(64, 1100 / Math.max(1, n));
  for (let k = 0; k < n; k++) {
    const p = back((t - 0.6 - k * 0.035) / 0.2); if (p <= 0.01) continue;
    const dx = W / 2 + (k - (n - 1) / 2) * dg, dy = 405, r = (k === i ? 19 : 15) * p * (k === i ? 1 + 0.1 * Math.sin(t * 9) : 1);
    g.beginPath(); g.arc(dx, dy, r, 0, Math.PI * 2);
    if (k < i) { g.fillStyle = WHITE; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke(); } else if (k === i) { g.fillStyle = GOLD; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); } else { g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,0.85)'; g.stroke(); }
  }
  // what happened last time (the battle before this one): a closing line for anyone keeping score
  if (i > 0 && metas[i - 1].result) {
    const pa = ease((t - 0.7) / 0.25); if (pa > 0) {
      const tx = `LAST BATTLE: ${String(metas[i - 1].result).toUpperCase()}`; fit(g, tx, 1000, 34); const tw = g.measureText(tx).width + 70;
      g.save(); g.globalAlpha = pa; rr(g, W / 2 - tw / 2, 474 - 28 + 12 * (1 - pa), tw, 56, 28); g.fillStyle = 'rgba(9,12,26,0.85)'; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.9)'; g.stroke();
      out(g, tx, W / 2, 476 + 12 * (1 - pa), '#E2E8F0', 6); g.restore();
    }
  }
  // the sides slide in, then VS pops
  const parts = (m.matchup || '').toUpperCase().split(' VS ').filter(Boolean), np = parts.length, cols = m.colors || [];
  const pal = k => cols[k] || ['#FCA5A5', '#93C5FD', '#86EFAC', '#FDE68A'][k % 4];
  const plate = (cx, cy, w, h, text, col, a) => {
    g.save(); g.globalAlpha = a; glass(g, cx - w / 2, cy - h / 2, w, h, 26, 0.92);
    rr(g, cx - w / 2 + 10, cy - h / 2 + 10, 14, h - 20, 7); g.fillStyle = col; g.fill();
    g.font = font(np <= 2 ? 64 : 46); const ls = wrap(g, text, w - 70).slice(0, 2), lh = np <= 2 ? 66 : 50;
    ls.forEach((ln, q) => { fit(g, ln, w - 70, np <= 2 ? 64 : 46); out(g, ln, cx + 8, cy + (q - (ls.length - 1) / 2) * lh, col, 9); });
    g.restore();
  };
  const vs = (cx, cy, r, at) => {
    const p = back((t - at) / 0.22); if (p <= 0.01) return;
    const w = (t - at) / 0.4; if (w > 0 && w < 1) { g.beginPath(); g.arc(cx, cy, r + r * 1.6 * ease(w), 0, Math.PI * 2); g.lineWidth = 8 * (1 - w); g.strokeStyle = `rgba(255,255,255,${0.8 * (1 - w)})`; g.stroke(); }
    g.save(); g.translate(cx, cy); g.scale(p, p); g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fillStyle = GOLD; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.font = font(Math.round(r * 0.95)); out(g, 'VS', 0, 2, WHITE, Math.max(5, r * 0.12)); g.restore();
  };
  if (np === 2) {
    const a0 = ease((t - 0.72) / 0.3), a1 = ease((t - 0.88) / 0.3);
    if (a0 > 0) plate(520 - 700 * (1 - back((t - 0.72) / 0.3)), 640, 700, 190, parts[0], pal(0), a0);
    if (a1 > 0) plate(1400 + 700 * (1 - back((t - 0.88) / 0.3)), 640, 700, 190, parts[1], pal(1), a1);
    vs(W / 2, 640, 82, 1.16);
  } else if (np > 2) {
    const gapX = 80, pw = Math.min(560, (1700 - (np - 1) * gapX) / np), x0 = W / 2 - ((np - 1) * (pw + gapX)) / 2;
    parts.forEach((p, k) => { const at = 0.72 + k * 0.12, a = ease((t - at) / 0.3); if (a > 0) plate(x0 + k * (pw + gapX), 640 + 260 * (1 - back((t - at) / 0.3)), pw, 170, p, pal(k), a); });
    for (let k = 0; k < np - 1; k++) vs(x0 + (k + 0.5) * (pw + gapX), 640, 40, 1.16 + k * 0.06);
  }
  // PAUSE & PICK A WINNER!, then 3 · 2 · 1
  { const p = back((t - 1.5) / 0.25); if (p > 0.01) { g.save(); g.translate(W / 2, 858); g.scale(p, p); rr(g, -420, -52, 840, 104, 30); g.fillStyle = G.a; g.fill(); g.lineWidth = 6; g.strokeStyle = '#FFFFFF'; g.stroke(); fit(g, 'PAUSE & PICK A WINNER!', 760, 62); out(g, 'PAUSE & PICK A WINNER!', 0, 3, WHITE, 10); g.restore(); } }
  [[1.85, '3'], [2.2, '2'], [2.55, '1']].forEach(([at, num]) => {
    const d = t - at; if (d < 0 || d > 0.35) return; const p = d < 0.1 ? 1.7 - 0.7 * ease(d / 0.1) : 1, a = d > 0.25 ? 1 - (d - 0.25) / 0.1 : 1;
    g.save(); g.globalAlpha = Math.max(0, a); g.translate(W / 2, 985); g.scale(p, p); g.beginPath(); g.arc(0, 0, 50, 0, Math.PI * 2); g.fillStyle = 'rgba(9,12,26,0.9)'; g.fill(); g.lineWidth = 6; g.strokeStyle = GOLD; g.stroke();
    g.font = font(66); out(g, num, 0, 4, GOLD, 9); g.restore();
  });
  // the flash on the slam
  if (t > SLAM && t < SLAM + 0.2) { g.fillStyle = `rgba(255,255,255,${0.55 * (1 - (t - SLAM) / 0.2)})`; g.fillRect(0, 0, W, H); }
  g.restore();
  // into the battle through black (it fades in from black)
  if (t > TITLE_S - 0.25) { g.fillStyle = `rgba(0,0,0,${Math.min(1, (t - (TITLE_S - 0.25)) / 0.25)})`; g.fillRect(0, 0, W, H); }
}
async function titleCard(metas, i, file) {
  const FPS = 60, NF = Math.round(TITLE_S * FPS), W = 1920, H = 1080, c = createCanvas(W, H), g = c.getContext('2d');
  const wav = path.join(WORK, `t${i}.wav`), np = (metas[i].matchup || '').split(' vs ').length;
  writeMix(wav, TITLE_S, [['impact', SLAM - 0.03, 0.62], ['sparkle', 0.6, 0.18], ['whoosh', 0.7, 0.38], ['whoosh', 0.86, 0.34], ['pop', 1.16, 0.4],
    ...(np > 2 ? [['pop', 1.22, 0.3]] : []), ['pop', 1.5, 0.32], ['tick', 1.85, 0.36], ['tick', 2.2, 0.38], ['tick', 2.55, 0.42], ['riser', TITLE_S - 1.6, 0.42]], 0.16, 0.08);
  const { spawn } = require('child_process'), { once } = require('events');
  const p = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-i', wav, '-vf', POSTVF, ...ENC, '-shortest', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise(res => p.on('close', code => res(code === 0)));
  for (let f = 0; f < NF; f++) { drawTitle(g, f / FPS, metas, i); if (!p.stdin.write(c.toBuffer('raw'))) await once(p.stdin, 'drain'); }
  p.stdin.end();
  return done;
}

// ----- ONE LONG BATTLE (2026-12-01, Rellz: "dont make it 7 battles 1 vid long make it 1 long battle with visible and understandable
// progression it should be a different style video to shorts") -----
// rules.long.format "one" (the default; "many" = the old 7-battle video): render.js plays one long battle (LONG_ONE=1) and draws
// it as a 1920x1080 broadcast (broadcast.js); this puts a title card before it and the end-screen outro after it, and writes the
// chapters (one per phase), the title, the description and a landscape thumbnail. (2026-12-02, Rellz: "longs have nothing to do with
// shorts": no teaser cut from the vertical battlefield over a blurred copy of itself, and no Shorts face-off; it opens on its title card)
const ONE = {
  'army-clash': {
    env: () => { const SP = (() => { try { return require('./specials.js'); } catch (e) { return []; } })(); return Object.assign({ MODE: 'none' }, SP.length ? { SPECIAL: SP[(NLONG * 5 + 3) % SP.length].id } : { WILD: '1' }); },
    // (2026-12-12, seo.js) the search words early ("vs", "who would win", "full battle"), a number, a hook, under 70 characters
    titles: m => { const l = m.long1 || {}, [a, b] = (l.sides || ['RED', 'BLUE']).map(tcase), mins = Math.max(1, Math.round((m.seconds || 300) / 60)), w = l.waves || 5;
      return [`${a} vs ${b}: Who Would Win A ${mins}-Minute War? ⚔️`, `I Made ${a} Fight ${b} For ${mins} Minutes... 😳`, `${a} vs ${b}: The FULL Battle (${w} Waves, No Cuts) ⚔️`,
        `Who Would Win? ${a} vs ${b} (Full ${mins}-Minute War) 🏆`, `${w} Waves Each: ${a} vs ${b}... Who Wins? ⚔️`, `${a} vs ${b}: Every Wave Gets BIGGER 😱`,
        `Can ${a} Outlast ${b}? (Full War) 💀`, `${a} vs ${b}: ${mins} Minutes Of Non-Stop War 😱`]; },
    ask: m => { const [a, b] = ((m.long1 || {}).sides || ['RED', 'BLUE']).map(tcase); return `👇 Who wins: ${a} or ${b}? Pick a side before you watch and comment it!`; },
    first: m => { const l = m.long1 || {}, [a, b] = (l.sides || ['RED', 'BLUE']).map(tcase), mins = Math.max(1, Math.round((m.seconds || 300) / 60)); return `⚔️ ${a} vs ${b}: who would win? A full ${mins}-minute army battle simulation, ${l.waves || 5} waves of reinforcements each, no cuts.`; },
    hook: m => `One battle, start to finish, with no cuts: two armies throw wave after wave of reinforcements at each other until one of them has nothing left. Watch the strength graph and the phase timeline to see the war swing. Comment who you think wins BEFORE the end!`,
    story: m => { const l = m.long1 || {}, [a, b] = (l.sides || ['RED', 'BLUE']).map(tcase); return `One war, filmed like a movie from dawn to night with no cuts: ${a} against ${b}, ${l.waves || 5} waves of reinforcements, a new chapter with every wave. The camera follows the fiercest fighting, the map in the corner shows the whole battlefield, and the light falls as the war goes on. Comment who you think wins BEFORE the end!`; },
    thumb: m => ({ big: 'THE FULL WAR', mid: `${(m.long1 || {}).waves || 10} WAVES EACH`, q: 'WHO WINS?' }),
    tags: ['army battle', 'battle simulation', 'army simulation', 'who wins', 'army clash', 'epic battle', 'full battle', 'long battle', 'war simulation', 'strategy game', 'clash game', 'clash universe', 'battle simulator', 'army vs army', 'who would win', 'war game', 'simulation battle'],
    hashtags: '#armyclash #battlesimulation #whowouldwin',
  },
  'tower-clash': {
    env: () => ({ SLOT: String(POSTED + 17 + NLONG * 11) }),
    // (2026-12-12, seo.js) "tower defense" and "survive" early, the number of waves, a hook, under 70 characters
    titles: m => { const l = m.long1 || {}, w = l.waves || 28, boss = tcase(l.boss || 'The Boss'), acts = (l.phases || []).length || 4;
      return [`Can This Base Survive ${w} Waves? (Full Tower Defense) 🏰`, `Would YOUR Base Survive ${w} Waves? 😳`, `I Built A Base To Survive ${w} Waves... Did It? 😳`,
        `Tower Defense: ${w} Waves, ${acts} Bosses, 1 Base 🔥`, `${w} Waves And ${boss}... Will The Base Hold? 🏰`, `The Longest Siege Yet: ${w} Waves (No Cuts) 🔥`,
        `Wave 1 To Wave ${w}: Does The Base Survive? 🏰`, `${boss} Is Coming. Will The Base Still Stand? 👹`]; },
    ask: m => `👇 Does the base survive all ${(m.long1 || {}).waves || 28} waves? Call it before you watch and comment it!`,
    first: m => { const l = m.long1 || {}; return `🏰 Will the base survive? A full tower defense battle: ${l.waves || 28} waves in ${(l.phases || []).length || 4} acts against ${tcase(l.boss || 'the boss')} and more, start to finish with no cuts.`; },
    hook: m => { const l = m.long1 || {}; return `One siege, start to finish, with no cuts: ${l.waves || 28} waves in ${(l.phases || []).length || 4} acts, a boss at the end of every act and the biggest one last. The defenders build, upgrade and rebuild between waves; the attackers keep coming. Watch the strength graph and the timeline to see it swing. Will the base survive? Comment BEFORE the end!`; },
    story: m => { const l = m.long1 || {}; return `One siege, filmed like a movie from dawn to night with no cuts: ${l.waves || 28} waves in ${(l.phases || []).length || 4} chapters, a boss at the end of every one and the biggest last. The camera stays on the fighting, the map in the corner shows the whole base, and night falls on the last act. Comment if you think the base holds BEFORE the end!`; },
    thumb: m => ({ big: `${(m.long1 || {}).waves || 28} WAVES`, mid: 'ONE BASE', q: 'WILL IT SURVIVE?' }),
    tags: ['tower defense', 'tower defence', 'will the base survive', 'tower clash', 'battle simulation', 'strategy game', 'long siege', 'boss battle', 'full battle', 'tower defense full game', 'clash game', 'clash universe', 'tower defense game', 'base defense', 'wave defense', 'siege', 'td game'],
    hashtags: '#towerdefense #towerclash #willthebasesurvive',
  },
  'territory-clash': {
    env: () => ({ MODE: 'long', SLOT: String(POSTED + 13 + NLONG * 7) }),
    // (2026-12-12, seo.js) "who would win", "map war" and the number of kingdoms early, a hook, under 70 characters
    titles: m => { const l = m.long1 || {}, k = (l.sides || []).length || 4, mins = Math.max(1, Math.round((l.T || 300) / 60));
      return [`${k} Kingdoms, 1 Island: Who Would Win? (${mins}-Minute Map War) 👑`, `I Let ${k} Kingdoms Fight Over One Island For ${mins} Minutes 😳`, `${k} Kingdoms Fight For ONE Island... Who's Left? 🗺️`,
        `Map War Simulation: ${k} Kingdoms, Only 1 Rules 👑`, `Watch The Whole Map Change: ${k} Kingdoms, 1 Winner 🗺️`, `Every Capital Falls... Except One 👑`,
        `${k} Crowns, 1 Island, Only 1 Ruler 👑`, `The Full ${mins}-Minute War For The Island (No Cuts) ⚔️`]; },
    ask: m => `👇 Which kingdom rules the island at the end? Pick one before you watch and comment it!`,
    first: m => { const l = m.long1 || {}, k = (l.sides || []).length || 4; return `👑 ${k} kingdoms, 1 island: who would win? A full map war simulation, start to finish with no cuts, until one kingdom rules the island.`; },
    hook: m => { const l = m.long1 || {}; return `One war, start to finish, with no cuts: ${(l.sides || []).length || 5} kingdoms fight over one island of ${l.cells || 36} holds until only one is left standing, or the war ends. Every time a kingdom falls, a new chapter starts. Watch the land graph and the rankings to see the borders swing. Who rules the island at the end? Comment BEFORE it's over!`; },
    story: m => { const l = m.long1 || {}; return `One war for the island, filmed like a movie from dawn to night with no cuts: ${(l.sides || []).length || 4} kingdoms fight for ${l.cells || 36} holds, and every time a kingdom falls a new chapter begins. The camera follows the fighting, the map in the corner shows the whole island, and night falls on the last stand. Comment who you think rules at the end BEFORE you finish!`; },
    thumb: m => ({ big: `${((m.long1 || {}).sides || []).length || 5} KINGDOMS`, mid: 'ONE ISLAND', q: 'WHO RULES?' }),
    tags: ['territory war', 'territory clash', 'map game', 'kingdom war', 'conquest', 'who wins', 'strategy game', 'map conquest', 'full war', 'long battle', 'clash game', 'clash universe', 'map conquest game', 'kingdom simulator', 'territory war game', 'island war', 'empire simulator'],
    hashtags: '#territoryclash #mapgame #whowouldwin',
  },
};
const tcase = s => String(s || '').toLowerCase().replace(/(^|[\s-])([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\b(Of|The|And)\b/g, w => w.toLowerCase()).replace(/^./, c => c.toUpperCase());

// (2026-12-02, Army Clash) a dream match-up can be very lopsided (cowboys vs aliens: 26 aliens hold off 858 cowboys), and a
// long battle needs two armies that can hold each other for minutes. So a few match-ups (from this video's place in the
// rotation) are sized headless first (render.js LONG_SEARCH_ONLY=1: the bottom army's size, never past rules.long.one.army.maxSize
// either way) and the first whose battle lasts (most of its length) is filmed at the size found; else the longest-lasting one.
function pickArmyLineUp(env, attempt) {
  let SP = []; try { SP = require('./specials.js'); } catch (e) { SP = []; }
  if (!SP.length) return {};
  const LA = ((L.one || {}).army) || {}, tries = LA.screen ?? 4, need = LA.lastsFor ?? 0.72, { spawnSync } = require('child_process');
  let best = null;
  for (let k = 0; k < Math.min(tries, SP.length); k++) {
    const id = SP[(NLONG * 5 + 3 + attempt * 2 + k) % SP.length].id, t0 = Date.now();
    const r = spawnSync('node', ['render.js'], { cwd: ROOT, env: { ...env, SPECIAL: id, LONG_SEARCH_ONLY: '1' }, encoding: 'utf8', maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'inherit'] });
    const line = String(r.stdout || '').split('\n').find(l => l.startsWith('LONG_FIT ')); let fit = null;
    try { fit = line ? JSON.parse(line.slice(9)) : null; } catch (e) { fit = null; }
    console.log(`Long-form line-up ${id}: ${fit ? `lasts ${fit.t} s of ${fit.of} with the bottom army x${fit.m}` : 'no result'} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    if (!fit) continue;
    if (!best || fit.t / fit.of > best.fit.t / best.fit.of) best = { id, fit };
    if (fit.t >= fit.of * need) break;
  }
  return best ? { SPECIAL: best.id, LONG_MUL: String(best.fit.m) } : {};
}
let VOICE_DIR;   // (2026-12-17 evening) the film's voice (narrate.js): set up once, before the first try
function renderOne() {
  fs.mkdirSync(WORK, { recursive: true });
  const O = ONE[GAME];
  if (VOICE_DIR === undefined) VOICE_DIR = CINEMA && ((L.one || {}).voice || {}).on !== false && process.env.LONG_PICK_ONLY !== '1' ? require('./narrate.js').setup() : null;
  for (let attempt = 0; attempt < 2; attempt++) {
    const seed = hash(NLONG * 1000 + 4242 + attempt * 7919) % 2147483647;
    if (attempt > 0 && CINEMA && !process.env.LONG_STYLE) { CINEMA = false; console.log('::warning title=Long-form::the film failed to render: the second try is made the broadcast way'); }
    const env = { ...process.env, ...O.env(), SEED: String(seed), LONG: '1', LONG_ONE: '1', SCALE: String(CINEMA ? ((L.one || {}).scale ?? 2) : 1), LONG_STYLE: CINEMA ? 'cinema' : 'broadcast', ...(VOICE_DIR ? { KOKORO_DIR: VOICE_DIR } : {}) };
    if (GAME === 'army-clash' && !process.env.SPECIAL) Object.assign(env, pickArmyLineUp(env, attempt));
    if (process.env.LONG_PICK_ONLY === '1') { console.log(`LONG_PICK ${env.SPECIAL || '-'} x${env.LONG_MUL || 1}`); process.exit(0); }
    console.log(`\n=== the long battle: seed ${seed}${attempt ? ' (retry)' : ''}${env.SPECIAL ? `, ${env.SPECIAL}` : ''}${env.LONG_MUL ? ` (bottom army x${env.LONG_MUL})` : ''} ===`);
    for (const f of [G.file, 'meta.json', 'thumb.jpg', 'long-thumb.png']) fs.rmSync(path.join(OUT, f), { force: true });
    if (sh('node', ['render.js'], { cwd: ROOT, env }) && fs.existsSync(path.join(OUT, G.file)) && fs.existsSync(path.join(OUT, 'meta.json'))) {
      fs.renameSync(path.join(OUT, G.file), path.join(WORK, 'battle.mp4'));
      fs.renameSync(path.join(OUT, 'meta.json'), path.join(WORK, 'battle.json'));
      const m = JSON.parse(fs.readFileSync(path.join(WORK, 'battle.json'), 'utf8'));
      if (m.long1) return m;
      console.log('::warning title=Long-form::the battle came back without its long-form details');
    }
    console.log(`::warning title=Long-form::the long battle failed${attempt ? '' : ', trying another seed'}`);
  }
  throw new Error('the long battle could not be rendered');
}
// the title card (4.5 s): the stakes slam in, the sides slide in with VS, the numbers pop, a riser into the battle
const ONE_T = 4.5;
const easeOutQ = x => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
function drawOneTitle(g, t, info) {
  // (2026-12-07, UPGRADES A095/T095/R095) each side's plate lands with a puff of dust and a small shake of the ground
  const np0 = (info.sides || []).length, lands = np0 === 2 ? [[1.3, 520, 660 + 90, 700], [1.45, 1400, 660 + 90, 700]] : np0 > 2 ? (info.sides || []).map((_, k) => { const gapX = 40, pw = Math.min(420, (1760 - (np0 - 1) * gapX) / np0); return [1.3 + k * 0.1, 1920 / 2 - ((np0 - 1) * (pw + gapX)) / 2 + k * (pw + gapX), 660 + 75, pw]; }) : [];
  const lsk = lands.reduce((a, [L]) => a + (t > L ? 7 * Math.exp(-(t - L) * 10) : 0), 0);
  const W = 1920, H = 1080, sk = (t > SLAM ? 16 * Math.exp(-(t - SLAM) * 7) : 0) + lsk, sx = Math.sin(t * 61) * sk, sy = Math.cos(t * 53) * sk * 0.7, z = 1.08 - 0.08 * ease(t / 0.6);
  g.setTransform(1, 0, 0, 1, 0, 0); g.textBaseline = 'middle'; g.globalAlpha = 1;
  g.save(); g.translate(W / 2 + sx, H / 2 + sy); g.scale(z, z); g.translate(-W / 2, -H / 2);
  burst(g, W, H, W / 2, H * 0.42, t * 0.1, t * 3);
  const ta = ease((t - 0.05) / 0.3); g.globalAlpha = ta; fit(g, info.kicker, 1500, 50); out(g, info.kicker, W / 2, 120 - 30 * (1 - ta), WHITE, 10); g.globalAlpha = 1;
  if (t > SLAM - 0.12) {
    const k = Math.min(1, (t - (SLAM - 0.12)) / 0.12), sc = k < 1 ? 2.6 - 1.6 * k * k : 1 + 0.04 * Math.sin(Math.min(1, (t - SLAM) / 0.3) * Math.PI);
    if (t > SLAM) { const w = (t - SLAM) / 0.45; if (w < 1) { g.beginPath(); g.arc(W / 2, 280, 120 + 820 * ease(w), 0, Math.PI * 2); g.lineWidth = 14 * (1 - w); g.strokeStyle = `rgba(255,255,255,${0.7 * (1 - w)})`; g.stroke(); } }
    g.save(); g.globalAlpha = Math.min(1, k * 1.5); g.translate(W / 2, 280); g.scale(sc, sc); g.rotate(-0.03);
    fit(g, info.big, 1500, 176); g.textAlign = 'center'; g.lineJoin = 'round';
    g.fillStyle = THEME.deep; g.fillText(info.big, 10, 12); g.lineWidth = 22; g.strokeStyle = INK; g.strokeText(info.big, 0, 0); g.fillStyle = GOLD; g.fillText(info.big, 0, 0);
    g.restore();
  }
  // the numbers, as chips
  (info.chips || []).forEach((c, k) => {
    const p = back((t - 0.7 - k * 0.1) / 0.25); if (p <= 0.01) return;
    const n = info.chips.length, cx = W / 2 + (k - (n - 1) / 2) * 330, cy = 440;
    g.save(); g.translate(cx, cy); g.scale(p, p); glass(g, -150, -40, 300, 80, 40, 0.92); fit(g, c, 260, 40); out(g, c, 0, 2, WHITE, 6); g.restore();
  });
  // (A095) the dust, behind the plates: billowing out from under each as it lands
  for (const [L, cx, by, pw] of lands) { const k = (t - L) / 0.9; if (k <= 0 || k >= 1) continue;
    for (let q = 0; q < 18; q++) { const h1 = (Math.sin(q * 12.9898 + cx) * 43758.5453) % 1, h2 = (Math.sin(q * 78.233 + cx) * 12345.678) % 1, sd = q % 2 ? 1 : -1, f = Math.abs(h1);
      const r = (18 + 26 * Math.abs(h2)) * (0.5 + 1.1 * easeOutQ(k)), dx = sd * (pw * 0.5 * f + 90 * easeOutQ(k) * (0.4 + f)), dy = -10 - 50 * easeOutQ(k) * Math.abs(h2);
      g.beginPath(); g.arc(cx + dx, by - 20 + dy, r, 0, Math.PI * 2); g.fillStyle = `rgba(236,226,206,${(0.66 * Math.pow(1 - k, 1.4)).toFixed(3)})`; g.fill(); } }
  // the sides
  const parts = info.sides || [], np = parts.length, cols = info.cols || [];
  const plate = (cx, cy, w, h, text, col, a) => {
    g.save(); g.globalAlpha = a; glass(g, cx - w / 2, cy - h / 2, w, h, 26, 0.92);
    rr(g, cx - w / 2 + 10, cy - h / 2 + 10, 14, h - 20, 7); g.fillStyle = col; g.fill();
    g.font = font(np <= 2 ? 60 : 40); const ls = wrap(g, text, w - 70).slice(0, 2), lh = np <= 2 ? 62 : 44;
    ls.forEach((ln, q) => { fit(g, ln, w - 70, np <= 2 ? 60 : 40); out(g, ln, cx + 8, cy + (q - (ls.length - 1) / 2) * lh, col, 9); });
    g.restore();
  };
  if (np === 2) {
    const a0 = ease((t - 1.0) / 0.3), a1 = ease((t - 1.15) / 0.3);
    if (a0 > 0) plate(520 - 700 * (1 - back((t - 1.0) / 0.3)), 660, 700, 180, parts[0], cols[0] || '#FCA5A5', a0);
    if (a1 > 0) plate(1400 + 700 * (1 - back((t - 1.15) / 0.3)), 660, 700, 180, parts[1], cols[1] || '#93C5FD', a1);
    const p = back((t - 1.45) / 0.22); if (p > 0.01) { g.save(); g.translate(W / 2, 660); g.scale(p, p); g.beginPath(); g.arc(0, 0, 80, 0, Math.PI * 2); g.fillStyle = GOLD; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.font = font(76); out(g, 'VS', 0, 2, WHITE, 9); g.restore(); }
  } else if (np > 2) {
    const gapX = 40, pw = Math.min(420, (1760 - (np - 1) * gapX) / np), x0 = W / 2 - ((np - 1) * (pw + gapX)) / 2;
    parts.forEach((p, k) => { const at = 1.0 + k * 0.1, a = ease((t - at) / 0.3); if (a > 0) plate(x0 + k * (pw + gapX), 660 + 260 * (1 - back((t - at) / 0.3)), pw, 150, p, cols[k] || '#FDE68A', a); });
  }
  { const p = back((t - 2.0) / 0.25); if (p > 0.01) { g.save(); g.translate(W / 2, 880); g.scale(p, p); rr(g, -460, -52, 920, 104, 30); g.fillStyle = G.a; g.fill(); g.lineWidth = 6; g.strokeStyle = '#FFFFFF'; g.stroke(); fit(g, info.q, 860, 66); out(g, info.q, 0, 4, WHITE, 9); g.restore(); } }
  { const p = ease((t - 2.5) / 0.3); if (p > 0) { g.globalAlpha = p; fit(g, 'COMMENT YOUR PREDICTION BEFORE THE END', 1300, 40, 700, false); out(g, 'COMMENT YOUR PREDICTION BEFORE THE END', W / 2, 985, GOLD, 6); g.globalAlpha = 1; } }
  if (t > SLAM && t < SLAM + 0.2) { g.fillStyle = `rgba(255,255,255,${0.55 * (1 - (t - SLAM) / 0.2)})`; g.fillRect(0, 0, W, H); }
  g.restore();
  if (t > ONE_T - 0.3) { g.fillStyle = `rgba(0,0,0,${Math.min(1, (t - (ONE_T - 0.3)) / 0.3)})`; g.fillRect(0, 0, W, H); }
}
async function oneTitleCard(info, file) {
  const FPS = 60, NF = Math.round(ONE_T * FPS), W = 1920, H = 1080, c = createCanvas(W, H), g = c.getContext('2d');
  const wav = path.join(WORK, 'title.wav');
  writeMix(wav, ONE_T, [['impact', SLAM - 0.03, 0.62], ['sparkle', 0.65, 0.2], ['pop', 0.72, 0.3], ['pop', 0.82, 0.3], ['pop', 0.92, 0.3], ['whoosh', 1.0, 0.38], ['whoosh', 1.15, 0.34], ['pop', 1.45, 0.42], ['pop', 2.0, 0.36], ['riser', ONE_T - 1.9, 0.42]], 0.16, 0.1);
  const { spawn } = require('child_process'), { once } = require('events');
  const p = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'bgra', '-s', `${W}x${H}`, '-r', String(FPS), '-i', '-', '-i', wav, '-vf', POSTVF, ...ENC, '-shortest', file], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise(res => p.on('close', code => res(code === 0)));
  for (let f = 0; f < NF; f++) { drawOneTitle(g, f / FPS, info); if (!p.stdin.write(c.toBuffer('raw'))) await once(p.stdin, 'drain'); }
  p.stdin.end();
  return done;
}
// the landscape thumbnail: the battlefield at its best moment, big, with few words
async function thumbOne(m, info) {
  const W = 1280, H = 720, c = createCanvas(W, H), g = c.getContext('2d'), L1 = m.long1 || {}, A = L1.arn;
  burst(g, W, H, W * 0.62, H * 0.55, 0, 1);
  let img = null;
  try {
    // (an even, busy moment from early in the battle, so the picture never hints at who wins; else the busiest moment)
    const at = L1.thumbAt != null ? L1.thumbAt : L1.peak != null ? L1.peak : (m.seconds || 60) * 0.3, f = path.join(WORK, 'peak.png');
    // (cinema) the film keeps a clean frame of that moment (no titles, bars or map over it): render.js writes it as long-thumb.png
    const clean = path.join(OUT, 'long-thumb.png');
    if (CINEMA && fs.existsSync(clean)) { sh('ffmpeg', ['-v', 'error', '-y', '-i', clean, '-vf', 'eq=saturation=1.28:contrast=1.07', f]); img = await loadImage(fs.existsSync(f) ? f : clean); }
    // (2026-12-06) a touch more colour and contrast, so it pops in the feed
    else if (sh('ffmpeg', ['-v', 'error', '-y', '-ss', at.toFixed(2), '-i', path.join(WORK, 'battle.mp4'), '-frames:v', '1', '-vf', `${A ? `crop=${A.w}:${A.h}:${A.x}:${A.y},` : ''}eq=saturation=1.28:contrast=1.07`, f])) img = await loadImage(f);
  } catch (e) { img = null; }
  if (img) {
    const s = 600, cx = 930, cy = 372, r = 0.05, iw = s, ih = Math.round(s * img.height / img.width);
    g.save(); g.translate(cx, cy); g.rotate(r);
    g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 30; g.shadowOffsetY = 12; rr(g, -iw / 2 - 10, -ih / 2 - 10, iw + 20, ih + 20, 22); g.fillStyle = WHITE; g.fill(); g.shadowColor = 'transparent';
    g.save(); rr(g, -iw / 2, -ih / 2, iw, ih, 14); g.clip(); g.drawImage(img, -iw / 2, -ih / 2, iw, ih); g.restore();
    g.lineWidth = 6; rr(g, -iw / 2 - 10, -ih / 2 - 10, iw + 20, ih + 20, 22); g.strokeStyle = INK; g.stroke();
    g.restore();
  }
  g.textBaseline = 'middle';
  // (2026-12-06) the big words glow, and a bold arrow points from them at the picture
  g.save(); g.translate(330, 190); g.rotate(-0.04); fit(g, info.big, 560, 150); g.shadowColor = 'rgba(255,200,60,0.75)'; g.shadowBlur = 34; out(g, info.big, 0, 0, GOLD, 18); g.shadowBlur = 0; out(g, info.big, 0, 0, GOLD, 18); g.restore();
  if (img) {
    g.save(); g.translate(612, 262); g.rotate(0.32); g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 14; g.shadowOffsetY = 5;
    g.beginPath(); g.moveTo(-58, -15); g.lineTo(18, -15); g.lineTo(18, -38); g.lineTo(70, 0); g.lineTo(18, 38); g.lineTo(18, 15); g.lineTo(-58, 15); g.closePath();
    g.fillStyle = '#E0262B'; g.fill(); g.shadowBlur = 0; g.lineWidth = 6; g.strokeStyle = WHITE; g.stroke(); g.restore();
  }
  g.save(); g.translate(330, 330); g.rotate(-0.04); fit(g, info.mid, 540, 96); out(g, info.mid, 0, 0, WHITE, 14); g.restore();
  g.save(); g.translate(330, 500); g.rotate(-0.04); rr(g, -280, -58, 560, 116, 22); g.fillStyle = INK; g.fill(); g.lineWidth = 7; g.strokeStyle = G.accent; g.stroke(); fit(g, info.q, 500, 84); out(g, info.q, 0, 4, WHITE, 2); g.restore();
  g.save(); g.translate(330, 640); g.rotate(-0.04); rr(g, -170, -36, 340, 72, 14); g.fillStyle = '#E0262B'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); fit(g, 'FULL BATTLE · NO CUTS', 310, 38); out(g, 'FULL BATTLE · NO CUTS', 0, 2, WHITE, 6); g.restore();
  const file = path.join(OUT, 'thumb.jpg'); fs.writeFileSync(file, c.toBuffer('image/jpeg', { quality: 0.92 }));
  POST.still(rules, file, { game: GAME });
}
// (2026-12-06, Rellz: "increase viewers retention") the long opens on COMING UP: up to three of its own big moments (the broadcast's
// lower thirds, render.js meta long1.moments), each 2.4 s from 0.8 s before the moment, all from before the final phase (never the
// result), with a COMING UP tag and a white flash into each; then the title card. rules.long.comingUp false: none
function comingUpTag() {
  const c = createCanvas(1920, 1080), g = c.getContext('2d');
  g.save(); g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 24; g.shadowOffsetY = 8; rr(g, 56, 48, 400, 92, 24); g.fillStyle = '#E0262B'; g.fill(); g.restore();
  rr(g, 56, 48, 400, 92, 24); g.lineWidth = 6; g.strokeStyle = WHITE; g.stroke();
  g.fillStyle = WHITE; g.beginPath(); g.moveTo(92, 72); g.lineTo(130, 94); g.lineTo(92, 116); g.closePath(); g.fill();
  g.textBaseline = 'middle'; fit(g, 'COMING UP', 340, 62); out(g, 'COMING UP', 152, 96, WHITE, 6, 'left');
  const grd = g.createLinearGradient(0, 1080 - 120, 0, 1080); grd.addColorStop(0, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = grd; g.fillRect(0, 960, 1920, 120);
  const f = path.join(WORK, 'comingup.png'); fs.writeFileSync(f, c.toBuffer('image/png')); return f;
}
function comingUp(m, bfile, bDur) {
  if ((L.comingUp ?? true) === false || bDur < 60) return null;
  const L1 = m.long1 || {}, ch = (L1.chapters || []).filter(c => c.name !== 'The result');
  const lastAt = ch.length >= 2 ? ch[ch.length - 1].at : bDur * 0.7, end = Math.min(lastAt - 3, bDur - 30);
  let at = (L1.moments || []).filter(a => a > 8 && a < end).sort((a, b) => a - b), pick = [];
  for (const a of at.slice().reverse()) if (pick.length < 3 && pick.every(b => Math.abs(b - a) >= 18)) pick.push(a);   // the later ones first: the war's biggest
  if (pick.length < 2) pick = [0.25, 0.45, 0.65].map(k => 8 + (end - 8) * k);
  pick.sort((a, b) => a - b);
  const tag = comingUpTag(), parts = [];
  pick.forEach((a, i) => {
    const f = path.join(WORK, `cu${i}.mp4`), D = 2.4, last = i === pick.length - 1;
    const vf = `[0:v][1:v]overlay=0:0,fade=t=in:st=0:d=0.2:c=white${last ? `,fade=t=out:st=${(D - 0.25).toFixed(2)}:d=0.25` : ''}[v]`;
    const af = `[0:a]afade=t=in:st=0:d=0.06,afade=t=out:st=${(D - 0.12).toFixed(2)}:d=0.12[a]`;
    if (sh('ffmpeg', ['-v', 'error', '-y', '-ss', Math.max(0, a - 0.8).toFixed(2), '-t', String(D), '-i', bfile, '-loop', '1', '-t', String(D), '-i', tag, '-filter_complex', `${vf};${af}`, '-map', '[v]', '-map', '[a]', ...ENC, '-shortest', f])) parts.push(f);
  });
  if (parts.length < 2) return null;
  const list = path.join(WORK, 'cu.txt'), out2 = path.join(WORK, 'comingup.mp4'); fs.writeFileSync(list, parts.map(f => `file '${f}'`).join('\n'));
  return sh('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', out2]) ? out2 : null;
}
async function mainOne() {
  const t0 = Date.now(), O = ONE[GAME];
  const m = process.env.LONG_REUSE && fs.existsSync(path.join(WORK, 'battle.json')) ? JSON.parse(fs.readFileSync(path.join(WORK, 'battle.json'), 'utf8')) : renderOne();
  const L1 = m.long1 || {}, segs = [];
  // 0. COMING UP: three of the war's own big moments, never the result (comingUp above)
  if (!CINEMA) try { const cu = comingUp(m, path.join(WORK, 'battle.mp4'), probe(path.join(WORK, 'battle.mp4'))); if (cu) { segs.push(cu); console.log(`Coming up: ${probe(cu).toFixed(1)} s`); } } catch (e) { console.log(`::warning title=Long-form::coming up skipped (${e.message})`); }
  // 1. the title card (nothing cut from the vertical Shorts frame)
  const big = (O.thumb(m) || {}).big || 'ONE BATTLE';
  const info = { kicker: 'ONE BATTLE · NO CUTS · THE FULL ENDING', big: GAME === 'tower-clash' ? `THE ${L1.waves || ''}-WAVE SIEGE`.replace('THE -WAVE', 'THE') : GAME === 'territory-clash' ? 'THE WAR FOR THE ISLAND' : 'THE FULL WAR',
    sides: (L1.sides || []).map(x => String(x).toUpperCase()), cols: L1.cols || m.colors || [], q: (O.thumb(m) || {}).q || 'WHO WINS?',
    chips: [GAME === 'tower-clash' ? `${L1.waves || 0} WAVES` : GAME === 'territory-clash' ? `${(L1.sides || []).length} KINGDOMS` : `${L1.waves || 0} WAVES EACH`, (np => `${np} PHASE${np === 1 ? '' : 'S'}`)((L1.phases || []).length || 1), (mn => `${mn} MINUTE${mn === 1 ? '' : 'S'}`)(Math.max(1, Math.round((L1.T || 60) / 60)))] };
  const tt = path.join(WORK, 'title.mp4'); let ttOk = false;
  if (!CINEMA) try { ttOk = await oneTitleCard(info, tt); } catch (e) { console.log(`::warning title=Long-form::title card failed (${e.message})`); }
  if (ttOk) segs.push(tt);
  const off = segs.reduce((a, f) => a + probe(f), 0);
  // 2. the battle
  segs.push(path.join(WORK, 'battle.mp4'));
  const bDur = probe(path.join(WORK, 'battle.mp4'));
  // 3. the outro (end-screen room)
  const outro = path.join(WORK, 'outro.mp4'), oWav = path.join(WORK, 'outro.wav'), oo = { head: 'DID YOU CALL IT?', sub: 'Comment who you picked ⬇', next: `NEXT ${GAME === 'tower-clash' ? 'SIEGE' : 'WAR'} IN ${L.everyDays || 3} DAYS` };
  writeMix(oWav, 12, [['impact', 0.05, 0.5], ['whoosh', 0.5, 0.3], ['pop', 0.82, 0.36], ['tada', 0.3, 0.32], ['sparkle', 0.7, 0.2]], 0.3, 1.5);
  if (CINEMA) try { oo.bg = await afterWar(path.join(WORK, 'battle.mp4')); } catch (e) { oo.bg = null; }
  let oOk = false; try { oOk = await outroVideo([m], oWav, outro, 12, oo); } catch (e) { oOk = false; }
  if (oOk) segs.push(outro);
  // 4. one file, encoded once (the parts are decoded and joined, so they never need to match)
  const list = path.join(WORK, 'list.txt'); fs.writeFileSync(list, segs.map(f => `file '${f}'`).join('\n'));
  const final = path.join(OUT, G.file);
  if (!sh('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c:v', 'libx264', '-preset', process.env.LONG_PRESET || 'veryfast', '-crf', String(L.crf ?? 17), '-pix_fmt', 'yuv420p', '-r', '60', '-c:a', 'aac', '-b:a', '384k', '-ar', '48000', '-ac', '2', '-movflags', '+faststart', final])) throw new Error('joining the long-form video failed');
  // (2026-12-02) the finishing pass for the sound (master.js, the same in all three games): the title card, the battle and the
  // outro mastered as one, at -14 LUFS with the peaks under -1.5 dBTP (the picture is copied, not re-encoded)
  { const mr = require('./master.js').mp4(final); console.log(mr.ok ? `Master: ${mr.before.I.toFixed(1)} LUFS, peak ${mr.before.TP.toFixed(1)} dBTP -> -14 LUFS` : 'Master: skipped (the joined sound is kept)'); }
  // chapters: YouTube wants 0:00 first, three or more, each at least 10 s
  const ch = [{ at: 0, name: CINEMA ? 'The opening' : 'Intro: the stakes' }];
  const endAll = off + bDur + (oOk ? probe(outro) : 0);   // (the result's chapter runs on into the outro)
  for (const c of L1.chapters || []) {
    const at = off + c.at, name = c.name === 'The result' ? 'The result' : `${tcase(c.name)}`;
    // (the title card is only a few seconds, so it opens the first phase's chapter: a chapter must run 10 s or more)
    if (ch.length === 1 && at - ch[0].at < 10) { ch[0].name = name; continue; }
    if (at - ch[ch.length - 1].at >= 10 && endAll - at >= 10) ch.push({ at, name });
  }
  // (too few phases for three chapters: one more halfway through the battle, in its place in the order and only where it fits; a test
  // of a one-phase war had "The second half" listed after "The result")
  if (ch.length < 3) {
    const at = off + bDur * 0.5, k = ch.findIndex(c => c.at > at), j = k < 0 ? ch.length : k;
    if (at - ch[j - 1].at >= 10 && (j < ch.length ? ch[j].at : endAll) - at >= 10) ch.splice(j, 0, { at, name: 'The second half' });
  }
  // (2026-12-06) each chapter gets an emoji that fits it
  const emo = n => /result/i.test(n) ? '🏆' : /intro|stakes/i.test(n) ? '🎬' : /boss|titan|giant|behemoth|colossus/i.test(n) ? '👹' : /final|last/i.test(n) ? '🔥' : /falls|fallen|crown|kingdom|capital/i.test(n) ? '👑' : /wave|charge|reinforce/i.test(n) ? '🌊' : /half/i.test(n) ? '⏳' : '⚔️';
  const chapters = ch.map(c => `${fmt(c.at)} ${emo(c.name)} ${c.name}`);
  // (2026-12-12, seo.js) the title: in turn as before, but never one an earlier long already used, kept under 70 characters
  const usedL = new Set(LONGS.map(x => x.title)), titles = O.titles(m), title = SEO.title(titles.map((_, k) => titles[(NLONG + k) % titles.length]).find(t => !usedL.has(t)) || titles[NLONG % titles.length], 70);
  const description = [
    ...(O.first ? [O.first(m), ''] : []),
    ...(O.ask ? [O.ask(m), ''] : []),
    `🏆 ${CINEMA && O.story ? O.story(m) : O.hook(m)}`,
    '',
    '⏱️ Chapters',
    ...chapters,
    '',
    // (2026-12-02) the Easter eggs hidden in the battlefield that were really on screen (render.js meta.eggLine, eggs.js)
    ...(m.eggLine ? [m.eggLine, ''] : []),
    '💬 Who did you pick before the end? Tell us in the comments!',
    '',
    `This battle is a simulation played out from the game's own rules and chance: no real footage.`,
    '',
    `🔔 New battle every day on Army Clash · Tower Clash · Territory Clash — subscribe and hit the bell!`,
    '',
    O.hashtags,
  ].join('\n');
  await thumbOne(m, O.thumb(m));
  fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify({ title, description: description.replace('🔔 New battle every day on Army Clash · Tower Clash · Territory Clash — subscribe and hit the bell!', SEO.CTA), tags: SEO.tags([(m.matchup || '').toLowerCase(), SEO.SEARCH[GAME.split('-')[0]] || [], O.tags, 'full battle', 'long battle']), long: true, battles: [{ seed: m.seed, matchup: m.matchup, result: m.result }] }, null, 1));
  fs.writeFileSync(path.join(OUT, 'long.json'), JSON.stringify({ n: NLONG + 1, title, battles: 1, seconds: +probe(final).toFixed(1) }));
  console.log(`Long-form video (one battle) done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${final} (${fmt(probe(final))}), "${title}"`);
  console.log(chapters.join('\n'));
}

// ----- 4) put it together -----
const POST = require('./post.js'), POSTVF = POST.vf(rules, 1920, 1080, '', { game: GAME });   // (2026-12-01: the cards get the same finishing look)
const ENC = ['-c:v', 'libx264', '-preset', process.env.LONG_PRESET || 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', '60', '-c:a', 'aac', '-b:a', '384k', '-ar', '48000', '-ac', '2'];
async function main() {
  // (2026-12-01) one long battle by default; rules.long.format "many" (or LONG_FORMAT=many) = the old video of several battles
  if ((process.env.LONG_FORMAT || L.format || 'one') === 'one') {
    // (2026-12-02) a safety net: if the one long battle can't be made (both tries crashed) and there's still time, the video of
    // several battles is made instead, so the long-form post is never missed
    const tf = Date.now();
    try { return await mainOne(); } catch (e) {
      const mins = (Date.now() - tf) / 60000;
      console.log(`::warning title=Long-form::the one long battle failed after ${mins.toFixed(0)} min: ${e && e.message}`);
      if (mins > (L.fallbackMinutes ?? 90) || process.env.LONG_REUSE) throw e;
      console.log('::warning title=Long-form::making the video of several battles instead');
    }
  }
  const t0 = Date.now();
  const metas = process.env.LONG_REUSE ? fs.readdirSync(WORK).filter(f => /^m\d+\.json$/.test(f)).sort((a, b) => parseInt(a.slice(1)) - parseInt(b.slice(1))).map(f => JSON.parse(fs.readFileSync(path.join(WORK, f), 'utf8'))) : renderBattles();
  const segs = [], spans = [];
  // the channel's ray burst behind every battle (both layouts)
  const bgPng = path.join(WORK, 'bg.png');
  { const c = createCanvas(1920, 1080), g = c.getContext('2d'); burst(g, 1920, 1080, 960, 540, 0, 1); fs.writeFileSync(bgPng, c.toBuffer('image/png')); }
  for (let i = 0; i < metas.length; i++) {
    // (2026-11-29) the title card first; a battle without one just starts (LONG_TITLES=0 turns them off)
    const tFile = path.join(WORK, `t${i}.mp4`); let tOk = false;
    if (process.env.LONG_TITLES !== '0') { try { tOk = await titleCard(metas, i, tFile); } catch (e) { console.log(`::warning title=Long-form::title card ${i + 1} failed (${e.message})`); } }
    if (tOk) segs.push(tFile);
    fs.writeFileSync(path.join(WORK, `p${i}.png`), panel(metas, i));
    const seg = path.join(WORK, `s${i}.mp4`), bIn = path.join(WORK, `b${i}.mp4`), pIn = path.join(WORK, `p${i}.png`), dur = probe(bIn);
    // (2026-11-29) the landscape layout for the battle itself; if anything about it fails, the vertical window as before
    const plan = process.env.LONG_LAND === '0' ? null : landPlan(metas[i]);
    let ok = false;
    if (plan) {
      try {
        fs.writeFileSync(path.join(WORK, `q${i}.png`), landPanel(metas, i, plan)); fs.writeFileSync(path.join(WORK, `r${i}.png`), landFrames(plan));
        ok = sh('ffmpeg', ['-v', 'error', '-y', '-i', bIn, '-i', pIn, '-i', path.join(WORK, `q${i}.png`), '-i', path.join(WORK, `r${i}.png`), '-loop', '1', '-framerate', '60', '-t', dur.toFixed(3), '-i', bgPng, '-filter_complex', landGraph(metas[i], plan, dur), '-map', '[v]', '-map', '[a]', ...ENC, seg]);
      } catch (e) { console.log(`::warning title=Long-form::landscape layout failed for battle ${i + 1} (${e.message}), using the vertical window`); }
      if (!ok) console.log(`::warning title=Long-form::landscape layout failed for battle ${i + 1}, using the vertical window`);
    }
    if (!ok) {
      const fc = `[0:v]split=2[a0][b0];[a0]scale=480:854,crop=480:270,boxblur=8:2,eq=brightness=-0.1:saturation=1.4,scale=1920:1080[bg];[b0]crop=1080:${CROP_H}:0:${CROP_Y},scale=${WIN_W}:1080[fg];[bg][fg]overlay=${WIN_X}:0[v1];[v1][1:v]overlay=0:0,format=yuv420p${dip(dur)}`;
      if (!sh('ffmpeg', ['-v', 'error', '-y', '-i', bIn, '-i', pIn, '-filter_complex', fc, '-map', '[v]', '-map', '[a]', ...ENC, seg])) throw new Error('compose failed');
    }
    segs.push(seg);
    spans.push((tOk ? probe(tFile) : 0) + probe(seg));
  }
  // the outro card (end-screen room), 12 s: a hit and a fanfare as it lands, the crowd bed softly under it
  fs.writeFileSync(path.join(WORK, 'outro.png'), outroCard(metas));
  const outro = path.join(WORK, 'outro.mp4'), oWav = path.join(WORK, 'outro.wav');
  writeMix(oWav, 12, [['impact', 0.05, 0.5], ['whoosh', 0.5, 0.3], ['pop', 0.82, 0.36], ['tada', 0.3, 0.32], ['sparkle', 0.7, 0.2]], 0.3, 1.5);
  // (2026-11-29) drawn frame by frame (it moves); if that fails, the still with a slow push-in as before
  let oOk = false; try { oOk = await outroVideo(metas, oWav, outro); } catch (e) { oOk = false; }
  if (!oOk) sh('ffmpeg', ['-v', 'error', '-y', '-loop', '1', '-framerate', '60', '-i', path.join(WORK, 'outro.png'), '-i', oWav, '-t', '12', '-filter_complex', '[0:v]zoompan=z=\'1+0.0006*on\':d=1:s=1920x1080:fps=60,format=yuv420p,fade=t=in:st=0:d=0.3[v]', '-map', '[v]', '-map', '1:a', ...ENC, outro]);
  if (fs.existsSync(outro)) segs.push(outro);
  const list = path.join(WORK, 'list.txt'); fs.writeFileSync(list, segs.map(s => `file '${s}'`).join('\n'));
  const final = path.join(OUT, G.file);
  if (!sh('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', final])) throw new Error('concat failed');
  { const mr = require('./master.js').mp4(final); console.log(mr.ok ? `Master: ${mr.before.I.toFixed(1)} LUFS -> -14 LUFS` : 'Master: skipped'); }   // (2026-12-02: the sound mastered as one)
  // chapters (YouTube needs 0:00 first, three or more, each at least 10 s)
  let at = 0; const chapters = metas.map((m, i) => { const line = `${fmt(at)} Battle ${i + 1}: ${m.matchup || ''}`; at += spans[i]; return line; });
  chapters.push(`${fmt(at)} How many did you get right?`);
  const n = metas.length, titles = G.titles(n), title = titles[NLONG % titles.length];
  const description = [
    `🏆 ${G.hook}`,
    '',
    '⏱️ Chapters',
    ...chapters,
    '',
    '💬 Comment your score! How many winners did you call?',
    '',
    // (2026-12-02) the Easter eggs hidden in the maps (eggs.js): only the ones that were really on screen are counted
    ...(n => (n ? [`🥚 ${n} Easter eggs are hidden across these ${metas.length} battles. How many did you spot? Comment your count!`, ''] : []))(metas.reduce((k, m) => k + (m.eggs || []).filter(e => e.seen >= 1).length, 0)),
    `All battles are simulations from the game's own rules and chance: no real footage, and every army, base and kingdom is made up.`,
    '',
    `🔔 New battle every day on Army Clash · Tower Clash · Territory Clash — subscribe and hit the bell!`,
    '',
    G.hashtags,
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'thumb.jpg'), await thumbnail(metas));
  fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify({ title: SEO.title(title, 70), description, tags: SEO.tags([SEO.SEARCH[GAME.split('-')[0]] || [], G.tags]), long: true, battles: metas.map(m => ({ seed: m.seed, matchup: m.matchup, result: m.result })) }, null, 1));
  fs.writeFileSync(path.join(OUT, 'long.json'), JSON.stringify({ n: NLONG + 1, title, battles: metas.length, seconds: +probe(final).toFixed(1) }));
  console.log(`Long-form video done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${final} (${fmt(probe(final))}), "${title}"`);
}
// (2026-11-29) run as a script; required, it hands out its card makers so they can be checked as stills
if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
else module.exports = { outroCard, drawOutro, thumbnail, panel, landPlan, landPanel, landFrames, landGraph, titleCard, drawTitle, drawOneTitle, burst, GAMES, comingUp, thumbOne, ONE };
