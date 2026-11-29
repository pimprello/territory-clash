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
registerFont(path.join(__dirname, 'fonts/BarlowCondensed-ExtraBoldItalic.ttf'), { family: 'Barlow Condensed', weight: '800', style: 'italic' });
registerFont(path.join(__dirname, 'fonts/BarlowCondensed-Bold.ttf'), { family: 'Barlow Condensed', weight: '700', style: 'normal' });

const ROOT = __dirname, OUT = path.join(ROOT, 'out'), WORK = path.join(ROOT, 'out', 'long');
const rules = JSON.parse(fs.readFileSync(path.join(ROOT, 'rules.json'), 'utf8')), L = rules.long || {};
const GAME = process.env.LONG_GAME || ['army-clash', 'tower-clash', 'territory-clash'].find(g => path.basename(ROOT).includes(g) || (require('./package.json').name || '').startsWith(g)) || 'army-clash';
const readJsonl = f => { try { return fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean); } catch (e) { return []; } };
const LONGS = readJsonl('longs.jsonl'), NLONG = process.env.LONG_N ? Number(process.env.LONG_N) : LONGS.length, POSTED = readJsonl('videos.jsonl').length;
const N = Number(process.env.BATTLES || L.battles || 7);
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
  const W = 1920, H = 1080, c = createCanvas(W, H), g = c.getContext('2d'), n = metas.length, m = metas[i];
  const PW = WIN_X - 60, LX = 30, RX = WIN_X + WIN_W + 30, LC = LX + PW / 2, RC = RX + PW / 2;
  const card = (x, y, w, h) => { rr(g, x, y, w, h, 22); g.fillStyle = 'rgba(6,8,14,0.8)'; g.fill(); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,0.14)'; g.stroke(); };
  // a glowing frame round the battle's window
  g.save(); g.shadowColor = G.a; g.shadowBlur = 30; g.lineWidth = 6; g.strokeStyle = G.accent; g.strokeRect(WIN_X - 3, -10, WIN_W + 6, H + 20); g.restore();
  // left: which battle, who fights, the call to pick
  card(LX, 60, PW, 960);
  g.textBaseline = 'middle';
  fit(g, G.name, PW - 120, 50); spacedText(g, G.name, LC, 125, G.accent);
  fit(g, `BATTLE ${i + 1} / ${n}`, PW - 60, 100); out(g, `BATTLE ${i + 1} / ${n}`, LC, 235, WHITE, 14);
  const parts = (m.matchup || '').toUpperCase().split(' VS ');
  let y = 350;
  parts.forEach((p, k) => {
    g.font = font(50); const lines = wrap(g, p, PW - 70);
    // (2026-11-29) each side in its own colour (the render's meta.colors), so the names match the battle beside them
    for (const ln of lines.slice(0, 2)) { fit(g, ln, PW - 60, 50); out(g, ln, LC, y, (m.colors || [])[k] || ['#FCA5A5', '#93C5FD', '#86EFAC', '#FDE68A'][k % 4], 9); y += 54; }
    if (k < parts.length - 1) { g.font = font(42); out(g, 'VS', LC, y, G.accent, 9); y += 54; }
  });
  y = Math.max(y + 30, 720);
  rr(g, LX + 30, y, PW - 60, 104, 18); g.fillStyle = G.a; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  fit(g, 'PAUSE & PICK A WINNER!', PW - 100, 50); out(g, 'PAUSE & PICK A WINNER!', LC, y + 53, WHITE, 9);
  fit(g, 'Keep your score in the comments', PW - 60, 30, 700, false); g.fillStyle = 'rgba(244,246,251,0.85)'; g.textAlign = 'center';
  g.fillText('Keep your score in the comments', LC, y + 160);
  // (2026-11-28) the duck hunt: every battle hides a golden duck (fun.js), so the panel says so
  const rb = !!(m.fun && m.fun.rainbow), dl = rb ? '1 RAINBOW DUCK IS HIDDEN HERE' : '1 GOLDEN DUCK IS HIDDEN HERE';
  try { require('./fun.js').drawDuck(g, LC - 150, y + 236, 1.1, i * 0.7, rb); } catch (e) { /* no duck */ }
  fit(g, dl, PW - 170, 30); g.textAlign = 'left'; g.fillStyle = '#FFC93C'; g.fillText(dl, LC - 112, y + 238);
  // right: the results of the battles already shown (never this one's)
  card(RX, 60, PW, 960);
  fit(g, 'RESULTS SO FAR', PW - 80, 54); out(g, 'RESULTS SO FAR', RC, 125, WHITE, 10);
  const shown = metas.slice(0, i), rowH = Math.min(112, 690 / Math.max(1, n - 1));
  if (!shown.length) { fit(g, 'The first one starts now...', PW - 60, 38, 700, false); g.fillStyle = 'rgba(244,246,251,0.6)'; g.textAlign = 'center'; g.fillText('The first one starts now...', RC, 230); }
  shown.forEach((p, k) => {
    const ry = 185 + k * rowH, rh = rowH - 12;
    rr(g, RX + 20, ry, PW - 40, rh, 14); g.fillStyle = 'rgba(255,255,255,0.07)'; g.fill();
    g.font = font(30); g.fillStyle = G.accent; g.textAlign = 'left'; g.fillText(`${k + 1}`, RX + 38, ry + rh / 2);
    const tx = (p.result || '').toUpperCase(); fit(g, tx, PW - 110, 32); g.fillStyle = WHITE; g.fillText(tx, RX + 74, ry + rh / 2);
  });
  rr(g, RX + 30, 922, PW - 60, 72, 36); g.fillStyle = '#E0262B'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  fit(g, 'SUBSCRIBE FOR DAILY BATTLES', PW - 110, 34); out(g, 'SUBSCRIBE FOR DAILY BATTLES', RC, 959, WHITE, 7);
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
    arena = { src: [40, 445, 1000, 1085], dst: [520, 126, 880, 954] };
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
    arena = { src: [48, 398, 984, 978], dst: [479, 124, 962, 956] };   // (to y 1376: the economy line under the field stays out)
    P([88, 368, 904, 28], [518, 95, 884, 27], 'bar');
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
// the cards and words in the side columns (under the cut-out pieces)
function landPanel(metas, i, plan) {
  const c = createCanvas(LW, LH), g = c.getContext('2d'), n = metas.length, m = metas[i];
  const card = (x, y, w, h, a = 0.82) => { rr(g, x, y, w, h, 22); g.fillStyle = `rgba(6,8,14,${a})`; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.12)'; g.stroke(); };
  // a soft dark wash down each column so the words read over the blurred battle
  for (const [x, w] of [[0, plan.arena.dst[0]], [plan.arena.dst[0] + plan.arena.dst[2], LW - plan.arena.dst[0] - plan.arena.dst[2]]]) {
    const lg = g.createLinearGradient(x, 0, x + w, 0), inL = x === 0;
    lg.addColorStop(0, `rgba(4,6,12,${inL ? 0.55 : 0.25})`); lg.addColorStop(1, `rgba(4,6,12,${inL ? 0.25 : 0.55})`); g.fillStyle = lg; g.fillRect(x, 0, w, LH);
  }
  // a card under every cut-out piece in the columns
  for (const p of plan.pieces) if (p.kind === 'team' || p.kind === 'low') card(p.dst[0] - 8, p.dst[1] - 8, p.dst[2] + 16, p.dst[3] + 16, 0.9);
  g.textBaseline = 'middle';
  // left: which battle, who fights, the call to pick, the duck
  {
    const [x, y, w, h] = plan.left, cx = x + w / 2; card(x, y, w, h);
    const parts = (m.matchup || '').toUpperCase().split(' VS ').filter(Boolean), np = Math.max(1, parts.length);
    const nameZ = np <= 2 ? 44 : np === 3 ? 38 : 34, vsZ = np <= 2 ? 34 : 28, lineH = nameZ + 6;
    // measure first, then spread the blocks over the card's height
    g.font = font(nameZ); const lines = parts.map(p => wrap(g, p, w - 50).slice(0, 2));
    const blocks = [44, 92, lines.reduce((a, l) => a + l.length * lineH, 0) + (np - 1) * (vsZ + 10), 92, 36, 44];
    // (a short card drops the "keep your score" line rather than run over its edge)
    const tight = h - 30 - blocks.reduce((a, b) => a + b, 0) < 9 * 7; if (tight) blocks[4] = 0;
    const gap = Math.max(8, (h - 30 - blocks.reduce((a, b) => a + b, 0)) / (blocks.length + (tight ? 0 : 1)));
    let yy = y + 15 + gap;
    fit(g, G.name, w - 100, 40); spacedText(g, G.name, cx, yy + 22, G.accent); yy += blocks[0] + gap;
    fit(g, `BATTLE ${i + 1} / ${n}`, w - 50, 88); out(g, `BATTLE ${i + 1} / ${n}`, cx, yy + 46, WHITE, 12); yy += blocks[1] + gap;
    lines.forEach((ls, k) => {
      for (const ln of ls) { fit(g, ln, w - 40, nameZ); out(g, ln, cx, yy + lineH / 2, (m.colors || [])[k] || ['#FCA5A5', '#93C5FD', '#86EFAC', '#FDE68A'][k % 4], 8); yy += lineH; }
      if (k < lines.length - 1) { g.font = font(vsZ); out(g, 'VS', cx, yy + (vsZ + 10) / 2, G.accent, 7); yy += vsZ + 10; }
    });
    yy += gap;
    rr(g, x + 24, yy, w - 48, 86, 18); g.fillStyle = G.a; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    fit(g, 'PAUSE & PICK A WINNER!', w - 90, 44); out(g, 'PAUSE & PICK A WINNER!', cx, yy + 44, WHITE, 8); yy += blocks[3] + gap;
    if (blocks[4]) { fit(g, 'Keep your score in the comments', w - 50, 28, 700, false); g.fillStyle = 'rgba(244,246,251,0.85)'; g.textAlign = 'center'; g.fillText('Keep your score in the comments', cx, yy + 18); yy += blocks[4] + gap; }
    const rb = !!(m.fun && m.fun.rainbow), dl = rb ? '1 RAINBOW DUCK IS HIDDEN HERE' : '1 GOLDEN DUCK IS HIDDEN HERE';
    const dz = fit(g, dl, w - 120, 28), dw = g.measureText(dl).width, dx = cx - (dw + 60) / 2;
    try { require('./fun.js').drawDuck(g, dx + 22, yy + 22, 0.9, i * 0.7, rb); } catch (e) { /* no duck */ }
    g.font = font(dz); g.textAlign = 'left'; g.fillStyle = '#FFC93C'; g.fillText(dl, dx + 60, yy + 22);
  }
  // right: the results of the battles already shown (never this one's), then subscribe
  {
    const [x, y, w, h] = plan.right, cx = x + w / 2; card(x, y, w, h);
    fit(g, 'RESULTS SO FAR', w - 60, 46); out(g, 'RESULTS SO FAR', cx, y + 48, WHITE, 9);
    const shown = metas.slice(0, i), top = y + 96, room = h - 96 - 104, rowH = Math.min(84, room / Math.max(1, n - 1));
    if (!shown.length) {
      fit(g, 'The first one starts now...', w - 50, 34, 700, false); g.fillStyle = 'rgba(244,246,251,0.6)'; g.textAlign = 'center'; g.fillText('The first one starts now...', cx, top + 30);
      // (an empty card the first time: what's coming, so the column isn't a blank box)
      const ahead = `${n} BATTLES · ${n} REAL ENDINGS`; fit(g, ahead, w - 60, 34); out(g, ahead, cx, top + 100, G.accent, 6);
      fit(g, 'Write down your picks!', w - 60, 30, 700, false); g.fillStyle = 'rgba(244,246,251,0.75)'; g.fillText('Write down your picks!', cx, top + 150);
    }
    shown.forEach((p, k) => {
      const ry = top + k * rowH, rh = rowH - 10;
      rr(g, x + 16, ry, w - 32, rh, 12); g.fillStyle = 'rgba(255,255,255,0.07)'; g.fill();
      g.font = font(Math.min(30, rh * 0.5)); g.fillStyle = G.accent; g.textAlign = 'left'; g.fillText(`${k + 1}`, x + 32, ry + rh / 2);
      const tx = (p.result || '').toUpperCase(); fit(g, tx, w - 100, Math.min(30, rh * 0.48)); g.fillStyle = WHITE; g.fillText(tx, x + 64, ry + rh / 2);
    });
    const sy = y + h - 88;
    rr(g, x + 24, sy, w - 48, 64, 32); g.fillStyle = '#E0262B'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
    fit(g, 'SUBSCRIBE FOR DAILY BATTLES', w - 100, 32); out(g, 'SUBSCRIBE FOR DAILY BATTLES', cx, sy + 33, WHITE, 6);
  }
  return c.toBuffer('image/png');
}
// the frames drawn over the cut-out pieces: a glowing rim round the battlefield, thin rims round the cards
function landFrames(plan) {
  const c = createCanvas(LW, LH), g = c.getContext('2d'), [ax, ay, aw, ah] = plan.arena.dst;
  g.save(); g.shadowColor = G.a; g.shadowBlur = 28; g.lineWidth = 5; g.strokeStyle = G.accent; rr(g, ax - 3, ay - 3, aw + 6, ah + 40, 16); g.stroke(); g.restore();
  for (const p of plan.pieces) if (p.kind === 'team' || p.kind === 'low') { g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.22)'; rr(g, p.dst[0] - 8, p.dst[1] - 8, p.dst[2] + 16, p.dst[3] + 16, 22); g.stroke(); }
  return c.toBuffer('image/png');
}
// the ffmpeg graph: [0] the vertical battle, [1] the vertical-window panel, [2] the landscape cards, [3] the landscape frames
function landGraph(m, plan, dur) {
  const ps = plan.pieces, k = ps.length, [sx, sy, sw, shh] = plan.arena.src, [dx, dy, dw, dh] = plan.arena.dst;
  const lbs = Array.from({ length: k }, (_, j) => `[c${j}]`).join('');
  const bgH = Math.round(480 * shh / sw / 2) * 2;   // (the blur is done at a quarter size: the same look, far less work)
  let fc = `[0:v]split=${k + 3}[f][lb][la]${lbs};`
    + `[f]split=2[fa][fb];[fa]scale=480:854,crop=480:270,boxblur=8:2,eq=brightness=-0.1:saturation=1.4,scale=1920:1080[fbg];[fb]crop=1080:${CROP_H}:0:${CROP_Y},scale=${WIN_W}:1080[ffg];[fbg][ffg]overlay=${WIN_X}:0[f1];[f1][1:v]overlay=0:0[F];`
    + `[lb]crop=${sw}:${shh}:${sx}:${sy},scale=480:${bgH},crop=480:270,boxblur=7:2,eq=brightness=-0.24:saturation=1.25,scale=1920:1080[lbg];[lbg][2:v]overlay=0:0[l0];`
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

function outroCard(metas) {
  const W = 1920, H = 1080, c = createCanvas(W, H), g = c.getContext('2d');
  backdrop(g, W, H);
  g.save(); g.globalAlpha = 0.12; g.fillStyle = '#FFFFFF'; g.translate(W / 2, H / 2);
  for (let k = 0; k < 28; k++) { g.rotate(Math.PI * 2 / 28); g.beginPath(); g.moveTo(0, 0); g.lineTo(-70, -1400); g.lineTo(70, -1400); g.closePath(); g.fill(); }
  g.restore();
  g.textBaseline = 'middle';
  fit(g, 'HOW MANY DID YOU GET RIGHT?', 1500, 96); out(g, 'HOW MANY DID YOU GET RIGHT?', W / 2, 140, WHITE, 16);
  fit(g, `Comment your score out of ${metas.length} ⬇`, 1200, 48, 700, false); g.fillStyle = G.accent; g.textAlign = 'center'; g.fillText(`Comment your score out of ${metas.length} ⬇`, W / 2, 230);
  // room for YouTube's end screen: two video tiles (left, right) and the subscribe button (middle)
  for (const x of [120, 1180]) { rr(g, x, 380, 620, 349, 18); g.fillStyle = 'rgba(0,0,0,0.45)'; g.fill(); g.lineWidth = 5; g.setLineDash([18, 12]); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.stroke(); g.setLineDash([]); }
  g.font = font(40, 700, false); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillText('WATCH NEXT', 430, 555); g.fillText('BEST BATTLE', 1490, 555);
  g.beginPath(); g.arc(W / 2, 555, 120, 0, Math.PI * 2); g.fillStyle = '#E0262B'; g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  fit(g, 'SUBSCRIBE', 200, 50); out(g, 'SUBSCRIBE', W / 2, 555, WHITE, 8);
  fit(g, 'New battles every day on Army Clash · Tower Clash · Territory Clash', 1600, 40, 700, false); g.fillStyle = 'rgba(244,246,251,0.85)'; g.fillText('New battles every day on Army Clash · Tower Clash · Territory Clash', W / 2, 860);
  fit(g, G.name, 600, 70); spacedText(g, G.name, W / 2, 960, G.accent);
  return c.toBuffer('image/png');
}

// ----- 3) the thumbnail (1280x720), in the channel's own look -----
async function thumbnail(metas) {
  const W = 1280, H = 720, c = createCanvas(W, H), g = c.getContext('2d'), n = metas.length;
  if (G.parchment) {
    const pg = g.createLinearGradient(0, 0, 0, H); pg.addColorStop(0, '#EBD9AA'); pg.addColorStop(1, '#BE9C5E'); g.fillStyle = pg; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(110,72,30,0.18)'; g.lineWidth = 2; for (let x = 40; x < W; x += 80) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 40; y < H; y += 80) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    const bn = g.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 780); bn.addColorStop(0, 'rgba(60,30,5,0)'); bn.addColorStop(1, 'rgba(60,30,5,0.7)'); g.fillStyle = bn; g.fillRect(0, 0, W, H);
  } else if (GAME === 'army-clash') {
    g.fillStyle = G.a; g.fillRect(0, 0, W, H);
    g.beginPath(); g.moveTo(W * 0.56, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(W * 0.44, H); g.closePath(); g.fillStyle = G.b; g.fill();
    g.save(); g.globalAlpha = 0.12; g.fillStyle = '#FFF'; g.translate(W / 2, H / 2); for (let k = 0; k < 30; k++) { g.rotate(Math.PI * 2 / 30); g.beginPath(); g.moveTo(0, 0); g.lineTo(-40, -1000); g.lineTo(40, -1000); g.closePath(); g.fill(); } g.restore();
    g.fillStyle = 'rgba(5,7,13,0.3)'; for (let y = 8; y < H; y += 16) for (let x = (y / 16) % 2 ? 8 : 0; x < W; x += 16) { const d = Math.hypot((x - W / 2) / W, (y - H / 2) / H), r = Math.max(0, Math.min(6, (d - 0.25) * 14)); if (r > 0.5) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }
  } else {
    const lg = g.createLinearGradient(0, 0, 0, H); lg.addColorStop(0, '#7A1712'); lg.addColorStop(0.5, '#3A0A0A'); lg.addColorStop(1, '#0C0404'); g.fillStyle = lg; g.fillRect(0, 0, W, H);
    const gl = g.createRadialGradient(W / 2, H * 0.6, 50, W / 2, H * 0.6, 700); gl.addColorStop(0, 'rgba(255,140,40,0.55)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 60; i++) { g.globalAlpha = 0.3 + (hash(i, 3) % 100) / 160; g.fillStyle = i % 3 ? '#FF7A2A' : '#FFD27A'; g.beginPath(); g.arc(hash(i, 1) % W, hash(i, 2) % H, 2 + hash(i, 4) % 5, 0, 7); g.fill(); } g.globalAlpha = 1;
  }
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
  fit(g, big, 820, 150); g.save(); g.translate(W / 2, 112); g.rotate(-0.03); out(g, big, 0, 0, G.parchment ? '#B91C1C' : GOLD, 20); g.restore();
  g.save(); g.translate(W / 2, 650); g.rotate(-0.03); rr(g, -330, -52, 660, 104, 18); g.fillStyle = INK; g.fill(); g.lineWidth = 6; g.strokeStyle = G.accent; g.stroke();
  fit(g, q, 600, 92); out(g, q, 0, 4, WHITE, 2); g.restore();
  g.save(); g.translate(1150, 230); g.rotate(0.18); rr(g, -110, -40, 220, 80, 14); g.fillStyle = '#E0262B'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  fit(g, 'FULL ENDINGS', 190, 40); out(g, 'FULL ENDINGS', 0, 2, WHITE, 6); g.restore();
  return c.toBuffer('image/jpeg', { quality: 0.9 });
}

// ----- 4) put it together -----
const ENC = ['-c:v', 'libx264', '-preset', process.env.LONG_PRESET || 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', '60', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2'];
async function main() {
  const t0 = Date.now();
  const metas = process.env.LONG_REUSE ? fs.readdirSync(WORK).filter(f => /^m\d+\.json$/.test(f)).sort((a, b) => parseInt(a.slice(1)) - parseInt(b.slice(1))).map(f => JSON.parse(fs.readFileSync(path.join(WORK, f), 'utf8'))) : renderBattles();
  const segs = [];
  for (let i = 0; i < metas.length; i++) {
    fs.writeFileSync(path.join(WORK, `p${i}.png`), panel(metas, i));
    const seg = path.join(WORK, `s${i}.mp4`), bIn = path.join(WORK, `b${i}.mp4`), pIn = path.join(WORK, `p${i}.png`), dur = probe(bIn);
    // (2026-11-29) the landscape layout for the battle itself; if anything about it fails, the vertical window as before
    const plan = process.env.LONG_LAND === '0' ? null : landPlan(metas[i]);
    let ok = false;
    if (plan) {
      try {
        fs.writeFileSync(path.join(WORK, `q${i}.png`), landPanel(metas, i, plan)); fs.writeFileSync(path.join(WORK, `r${i}.png`), landFrames(plan));
        ok = sh('ffmpeg', ['-v', 'error', '-y', '-i', bIn, '-i', pIn, '-i', path.join(WORK, `q${i}.png`), '-i', path.join(WORK, `r${i}.png`), '-filter_complex', landGraph(metas[i], plan, dur), '-map', '[v]', '-map', '[a]', ...ENC, seg]);
      } catch (e) { console.log(`::warning title=Long-form::landscape layout failed for battle ${i + 1} (${e.message}), using the vertical window`); }
      if (!ok) console.log(`::warning title=Long-form::landscape layout failed for battle ${i + 1}, using the vertical window`);
    }
    if (!ok) {
      const fc = `[0:v]split=2[a0][b0];[a0]scale=480:854,crop=480:270,boxblur=8:2,eq=brightness=-0.1:saturation=1.4,scale=1920:1080[bg];[b0]crop=1080:${CROP_H}:0:${CROP_Y},scale=${WIN_W}:1080[fg];[bg][fg]overlay=${WIN_X}:0[v1];[v1][1:v]overlay=0:0,format=yuv420p${dip(dur)}`;
      if (!sh('ffmpeg', ['-v', 'error', '-y', '-i', bIn, '-i', pIn, '-filter_complex', fc, '-map', '[v]', '-map', '[a]', ...ENC, seg])) throw new Error('compose failed');
    }
    segs.push(seg);
  }
  // the outro card (end-screen room), 12 s, with the crowd bed softly under it
  fs.writeFileSync(path.join(WORK, 'outro.png'), outroCard(metas));
  const bed = path.join(ROOT, 'sfx', 'crowd-bed.wav'), outro = path.join(WORK, 'outro.mp4');
  const aIn = fs.existsSync(bed) ? ['-stream_loop', '-1', '-i', bed] : ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo'];
  sh('ffmpeg', ['-v', 'error', '-y', '-loop', '1', '-framerate', '60', '-i', path.join(WORK, 'outro.png'), ...aIn, '-t', '12', '-filter_complex', '[0:v]zoompan=z=\'1+0.0006*on\':d=1:s=1920x1080:fps=60,format=yuv420p[v];[1:a]volume=0.35,afade=t=in:d=0.6,afade=t=out:st=10.5:d=1.5[a]', '-map', '[v]', '-map', '[a]', ...ENC, outro]);
  if (fs.existsSync(outro)) segs.push(outro);
  const list = path.join(WORK, 'list.txt'); fs.writeFileSync(list, segs.map(s => `file '${s}'`).join('\n'));
  const final = path.join(OUT, G.file);
  if (!sh('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', final])) throw new Error('concat failed');
  // chapters (YouTube needs 0:00 first, three or more, each at least 10 s)
  let at = 0; const chapters = metas.map((m, i) => { const line = `${fmt(at)} Battle ${i + 1}: ${m.matchup || ''}`; at += probe(segs[i]); return line; });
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
    `🦆 A tiny duck hides in every battle: ${metas.length} in all${metas.some(m => m.fun && m.fun.rainbow) ? ', and one of them is a rare rainbow duck' : ''}. How many did you spot? Comment your duck count!`,
    '',
    `All battles are simulations from the game's own rules and chance: no real footage, and every army, base and kingdom is made up.`,
    '',
    `🔔 New battle every day on Army Clash · Tower Clash · Territory Clash — subscribe and hit the bell!`,
    '',
    G.hashtags,
  ].join('\n');
  fs.writeFileSync(path.join(OUT, 'thumb.jpg'), await thumbnail(metas));
  fs.writeFileSync(path.join(OUT, 'meta.json'), JSON.stringify({ title, description, tags: G.tags, long: true, battles: metas.map(m => ({ seed: m.seed, matchup: m.matchup, result: m.result })) }, null, 1));
  fs.writeFileSync(path.join(OUT, 'long.json'), JSON.stringify({ n: NLONG + 1, title, battles: metas.length, seconds: +probe(final).toFixed(1) }));
  console.log(`Long-form video done in ${((Date.now() - t0) / 60000).toFixed(1)} min: ${final} (${fmt(probe(final))}), "${title}"`);
}
// (2026-11-29) run as a script; required, it hands out its card makers so they can be checked as stills
if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
else module.exports = { outroCard, thumbnail, panel, landPlan, landPanel, landFrames, landGraph, GAMES };
