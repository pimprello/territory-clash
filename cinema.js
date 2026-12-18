// cinema.js: the long-form video as one film (the same file in all three games). Rellz, 2026-12-17: "Fix longs, change the whole
// structure of the video, it shouldn't be a compilation. It should be 1 very long landscape video with a storyline and cinematic
// throughout. Add 4 unique ideas to visually improve longs and make them unique from shorts and then execute all".
//
// render.js (LONG_ONE=1, rules.long.one.style 'cinema') draws the battle on its usual vertical canvas, at 4K, and this turns every
// frame into a 1920x1080 film frame, full screen, with no panels and no cards:
//
//   1. THE CAMERA CREW (cinemascope): a camera of its own moving over the battlefield, the vertical world seen through a landscape
//      lens: an establishing crane over the whole field under the opening titles, then a steady tracking shot on the fiercest
//      fighting (it follows with weight, with a dead zone, never jerks), slow push-ins on the big moments, the wide shot for each
//      new chapter and for the ending. 2.39:1 letterbox bars that open like a curtain at the start, close in a little for the big
//      moments and more for the ending (o.dof: the picture's top and bottom edges softly out of focus; off, it costs time).
//   2. A DAY PASSES: the war starts at dawn (rose light, haze) and runs through the bright day into a golden evening, dusk and a
//      blue night for the last act, with firelight round the fighting; the light tells the story's time without a word.
//   3. THE STORYTELLER: film titles instead of cards: the opening titles (the channel presents, the war's title, its stakes) over the
//      establishing shot, a chapter title at each new phase (CHAPTER II, its name, what it brings, from the battle's real numbers),
//      and the story told in subtitles in the lower bar (o.story's lines, what just happened, the halfway point, each chapter's
//      recap, the sun setting, night falling); the ending as the film's last scene, then the credits with the war's true totals.
//   4. THE WAR TABLE: a small living map of the whole battlefield in the corner (a real picture of it, refreshed five times a second)
//      with the camera's view marked on it, the balance of power under it, the chapter and the clock.
//
// Looks only: it only reads what render.js hands it (the same state as broadcast.js got) and where the action is (o.focus). The
// camera works on the picture of the battle, never on the battle. Speed: render.js clips the vertical canvas to the camera's view
// (begin), so only what is filmed gets drawn; every 12th frame the whole field is drawn for the war table. No shadow blurs, and
// per frame only plain fills and pictures laid 1:1 (a blend mode or a gradient over the whole 1080p frame costs 20-45 ms).
'use strict';
const { createCanvas } = require('canvas');
let THEMES = null; try { THEMES = require('./broadcast.js').THEMES; } catch (e) { THEMES = null; }

const LW = 1920, LH = 1080, BAR = 138;                       // 2.39:1 inside 16:9
const STILLS = String(process.env.CINE_STILLS || '').split(',').filter(Boolean).map(Number);
const FONT = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
const font = (size, weight = 800, italic = false) => `${italic ? 'italic ' : ''}${weight} ${size}px ${FONT}`;
const WHITE = '#F4F6FB', GOLD = '#FFD23F', INK = '#05070D';
const cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const ease = x => { x = cl(x); return x * x * (3 - 2 * x); };
const smoother = x => { x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const easeOut = x => 1 - Math.pow(1 - cl(x), 3);
const mmss = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const hexRgb = h => { const s = String(h || '#888888').replace('#', ''), v = parseInt(s.length === 3 ? s.split('').map(c => c + c).join('') : s.slice(0, 6), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
const rgba = (h, a) => { const [r, g, b] = hexRgb(h); return `rgba(${r},${g},${b},${a})`; };
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const BIG = /\b(FALLS|HAS FALLEN|LAST STAND|OVERTIME|TRAITORS?|BETRAY\w*|WIPED OUT|IS OUT|CAPITAL|THE BOSS|BOSS WAVE|SLAYER|MATCH POINT|BELOW 25|TITAN|GIANT)\b/;
function rr(g, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
// letter-spaced text (film titles): the letters placed one by one, their widths cached
const WID = new Map();
function wOf(g, ch) { const k = g.font + '\u0001' + ch; let w = WID.get(k); if (w === undefined) { w = g.measureText(ch).width; if (WID.size > 8000) WID.clear(); WID.set(k, w); } return w; }
function spacedWidth(g, s, sp) { let w = 0; for (const ch of s) w += wOf(g, ch) + sp; return Math.max(0, w - sp); }
function spaced(g, s, x, y, sp, fill, stroke, lw) {
  const w = spacedWidth(g, s, sp); let cx = x - w / 2; g.textAlign = 'left'; g.lineJoin = 'round';
  for (const ch of s) { if (lw > 0) { g.lineWidth = lw; g.strokeStyle = stroke; g.strokeText(ch, cx, y); } g.fillStyle = fill; g.fillText(ch, cx, y); cx += wOf(g, ch) + sp; }
  g.textAlign = 'center'; return w;
}
// the biggest size (down from size) at which spaced text fits in max
const FITS = new Map();
function fitSpaced(g, s, max, size, sp, weight = 800, min = 14) {
  const k = `${s}|${max}|${size}|${sp}|${weight}`; let z = FITS.get(k);
  if (z === undefined) { z = size; g.font = font(z, weight); while (z > min && spacedWidth(g, s, sp * z / size) > max) { z -= 2; g.font = font(z, weight); } if (FITS.size > 4000) FITS.clear(); FITS.set(k, z); }
  g.font = font(z, weight); return z;
}
// a critically damped spring: smooth starts and stops, never overshoots
function spring(s, target, dt, omega) {
  if (s.v === undefined) { s.v = 0; s.x = target; }
  const x = s.x, f = 1 + 2 * dt * omega, oo = omega * omega, hoo = dt * oo, hhoo = dt * hoo, det = 1 / (f + hhoo);
  s.x = (f * x + dt * s.v + hhoo * target) * det; s.v = (s.v + hoo * (target - x)) * det; return s.x;
}

// the light of the day over the battle, by how far through it is (0 = dawn, 1 = the end, at night)
const DAY = [
  [0.00, { tint: '#FF9C7A', ta: 0.30, dark: 0.10, haze: 0.22, night: 0 }],
  [0.10, { tint: '#FFC49A', ta: 0.16, dark: 0.02, haze: 0.10, night: 0 }],
  [0.22, { tint: '#FFF1D6', ta: 0.04, dark: 0, haze: 0, night: 0 }],
  [0.50, { tint: '#FFF1D6', ta: 0.04, dark: 0, haze: 0, night: 0 }],
  [0.66, { tint: '#FFB45C', ta: 0.22, dark: 0.03, haze: 0.06, night: 0 }],
  [0.80, { tint: '#FF7A48', ta: 0.30, dark: 0.12, haze: 0.08, night: 0.12 }],
  [0.90, { tint: '#7C8CFF', ta: 0.18, dark: 0.22, haze: 0, night: 0.42 }],
  [1.00, { tint: '#7C8CFF', ta: 0.20, dark: 0.26, haze: 0, night: 0.5 }],
];
function dayAt(k) {
  k = cl(k); let i = 0; while (i < DAY.length - 2 && k > DAY[i + 1][0]) i++;
  const [a, A] = DAY[i], [b, B] = DAY[i + 1], u = ease((k - a) / Math.max(1e-6, b - a)), ca = hexRgb(A.tint), cb = hexRgb(B.tint);
  const c = ca.map((v, j) => Math.round(v + (cb[j] - v) * u)), m = key => A[key] + (B[key] - A[key]) * u;
  return { rgb: c, ta: m('ta'), dark: m('dark'), haze: m('haze'), night: m('night') };
}

// ---------------------------------------------------------------- the commentary, as Netflix captions
// (Rellz, 2026-12-17: "Make it like Netflix captions and make the storyline have more text and characters like a commentary make it
// interesting") The story is told in captions the way Netflix shows them: white sentence-case words on a soft black edge, centred low
// in the frame, at most two lines, the speaker in brackets ([NARRATOR] in italics, as narration is), and the sounds in brackets.
// The cast: a NARRATOR and one commander for each side (Army: a general each; Tower: the defenders' Warden and the attackers'
// Warlord; Territory: each kingdom's queen or king), named from the side's name (the same side, the same name). They talk about what
// really happens: every event the battle reports, a new chapter, a callout's real numbers, who takes the lead, a heavy loss, the
// evening and the night, and at the end the winner and the loser; when the battle goes quiet, the narrator gives the true count or
// a sound. Nothing in them gives the result away before the ending: a line only ever says what has already happened.
const NAMES = ['VORN', 'ASHA', 'KAEL', 'BRANNOCK', 'ILSA', 'DRAVEN', 'MOIRA', 'TOREK', 'SELKA', 'OSRIC', 'RHEA', 'GRASK', 'HALE', 'ISOLDE', 'MAREK', 'NYRA', 'BRAM', 'SOREN', 'TAMSIN', 'ULRIC', 'VESNA', 'CORVIN', 'EDDA', 'FENRIK'];
const QUEENS = ['ASHA', 'ILSA', 'MOIRA', 'SELKA', 'RHEA', 'ISOLDE', 'NYRA', 'TAMSIN', 'VESNA', 'EDDA'], KINGS = ['VORN', 'KAEL', 'BRANNOCK', 'DRAVEN', 'TOREK', 'OSRIC', 'GRASK', 'HALE', 'MAREK', 'BRAM', 'SOREN', 'ULRIC', 'CORVIN', 'FENRIK'];
// (2026-12-18, "less roboty": only Kokoro's best-rated voices for the cast)
const VMALE = ['am_michael', 'am_fenrir', 'am_puck', 'bm_george', 'bm_fable'], VFEMALE = ['af_heart', 'af_bella', 'bf_emma', 'af_nicole', 'af_kore', 'af_sarah', 'af_aoede'];
const hashS = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const LINES = {
  intro: ['Hold your ground. Wait for my signal.', 'Today we take this field.', 'Steady... let them come to us.', 'Nobody runs. Not today.', 'Shields up. Here they come.'],
  taunt: ['They look nervous. Good.', 'Is that all they brought?', 'We have beaten worse than this.', 'Look at them. They have no idea.'],
  good: ['That is how it is done!', 'Yes! Keep that up!', 'Push! Push now!', 'Did you see that? Again!', 'Ha! They felt that one.'],
  bad: ['No! Close the gap!', 'Pull back and regroup!', 'We cannot keep losing them like this!', 'Hold the line, I said!', 'Get me some cover over there!'],
  lead: ['They are breaking! Forward!', 'We have them now!', 'Do not let up!', 'This field is ours. Keep going!'],
  lost: ['Hold the line!', 'Where are my reserves?!', 'Not like this... regroup!', 'Steady! It is not over yet!'],
  fresh: ['Fresh troops! Send them in!', 'Here come the reserves. Make it count.', 'Second line, forward!', 'New blood. Get them to the front!'],
  heavy: ['We are losing too many! Close ranks!', 'Fall back to the line! Now!', 'They are cutting us to pieces!'],
  enemy: ['They are throwing everything at us.', 'More of them... always more of them.', 'Watch the flank!'],
  dusk: ['The light is going. Finish this.', 'Light the torches!', 'We fight until it is done. Dark or not.'],
  night: ['Keep fighting. They cannot see us either.', 'Torches! Now!', 'Nobody sleeps tonight.'],
  win: ['It is over. We won.', 'Victory! Remember this day.', 'They are done. Stand down.'],
  lose: ['...Fall back. It is lost.', 'We will be back.', 'Get them out of here. It is over.'],
  sfx: ['[swords clashing]', '[war drums pounding]', '[soldiers shouting]', '[distant explosions]', '[battle cries]'],
};
const TOWER_LINES = { heavy0: ['The walls are cracking! Repair them, now!', 'They are through the outer wall!', 'Every tower, fire at will!'], introD: ['Man the towers! Nothing gets through.', 'Every wall, every tower. Hold them all.'], introA: ['Tear that base apart.', 'Wave after wave. They will crack.'], sfx: ['[arrows whistling]', '[cannon fire]', '[stone cracking]', '[war drums pounding]'] };
const LAND_LINES = { sfx: ['[horns blowing]', '[marching feet]', '[distant battle cries]', '[waves crashing]', '[war drums pounding]'] };
// (a sound caption is only ever shown with its sound: narrate.js sound() makes each of these, played as the caption comes up)
const SOUNDS = { '[swords clashing]': 'swords', '[war drums pounding]': 'drums', '[soldiers shouting]': 'shout', '[distant explosions]': 'boom', '[battle cries]': 'cries', '[distant battle cries]': 'cries',
  '[arrows whistling]': 'arrows', '[cannon fire]': 'cannon', '[stone cracking]': 'stone', '[horns blowing]': 'horn', '[marching feet]': 'march', '[waves crashing]': 'waves' };
function commentary(o, game, sides, T) {
  const tower = game === 'tower-clash', land = game === 'territory-clash';
  const cap = s => String(s || '').toLowerCase().replace(/(^|[\s'-])([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\b(Of|The|And|A|In|On)\b/g, w => w.toLowerCase()).replace(/^./, c => c.toUpperCase());
  const sname = i => cap(String((sides[i] && (sides[i].short || sides[i].name)) || `Side ${i + 1}`).replace(/^THE /i, ''));
  const fullName = i => cap(String((sides[i] && (sides[i].name || sides[i].short)) || `Side ${i + 1}`));
  const used = new Set();
  const cast = sides.map((sd, i) => {
    const title = tower ? (i === 0 ? 'WARDEN' : 'WARLORD') : land ? (i % 2 ? 'KING' : 'QUEEN') : 'GENERAL';
    const pool = title === 'QUEEN' ? QUEENS : title === 'KING' ? KINGS : NAMES;
    let k = hashS((sd.name || '') + '|' + (sd.short || '') + i) % pool.length; while (used.has(pool[k])) k = (k + 1) % pool.length; used.add(pool[k]);
    return { title, name: pool[k], label: `${title} ${pool[k]}` };
  });
  { const vu = new Set(); cast.forEach((c, i) => { const P = QUEENS.includes(c.name) ? VFEMALE : VMALE; let k = hashS(c.name + i) % P.length; while (vu.has(P[k])) k = (k + 1) % P.length; vu.add(P[k]); c.voice = P[k];
    c.pan = sides.length === 2 ? (i ? 0.4 : -0.4) : [-0.45, 0.45, -0.2, 0.2, 0][i % 5]; }); }
  // sentence case for the battle's own (upper-case) news, with the sides' names kept capitalised
  const names = []; sides.forEach(sd => [sd.short, sd.name].forEach(n => { if (n && String(n).length >= 3) names.push(String(n).replace(/^THE /i, '')); }));
  names.sort((a, b) => b.length - a.length);
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function sentence(s) {
    let x = String(s || '').replace(/\p{Extended_Pictographic}\uFE0F?/gu, '').replace(/\s*·\s*/g, ', ').replace(/\s+/g, ' ').trim().toLowerCase();
    for (const n of names) x = x.replace(new RegExp(`\\b${esc(n.toLowerCase())}\\b`, 'g'), cap(n));
    x = x.replace(/\b(\d+):(\d\d)\b/g, (m, a, b) => `${+a} minute${+a === 1 ? '' : 's'}${+b ? ` ${+b} second${+b === 1 ? '' : 's'}` : ''}`)
      .replace(/\bx(\d+)\b/g, 'times $1').replace(/\bvs\.?(?=\s)/g, 'versus').replace(/&/g, 'and').replace(/[#*_~^|<>{}\[\]]/g, '').replace(/\s+/g, ' ');
    x = x.replace(/(^|[.!?:]\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\bi\b/g, 'I');
    if (!/[.!?]$/.test(x)) x += '.';
    return x;
  }
  const q = [], spoken = []; let nightK = 0, now = null, last = -99, idle = 0, said = new Map(), reactAt = -99, leadNow = -1, leadAt = -99, introAt = null;
  const hist = sides.map(() => []);
  const pick = (arr, key) => { const n = (said.get(key) || 0); said.set(key, n + 1); return arr[(hashS(key) + n) % arr.length]; };
  const durOf = t => cl(1.5 + t.length / 15, 2.2, 5.6);
  function add(who, text, at, pri = 1, keep = 6, kind) {
    if (!text) return;
    const e = { who, text, at, pri, keep, kind: kind || (who === 'NARRATOR' ? 'narr' : who ? 'char' : 'sfx'), dur: durOf(text) };
    if (pri >= 3) { let i = 0; while (i < q.length && q[i].pri >= pri) i++; q.splice(i, 0, e); } else q.push(e);
    if (q.length > 14) { const lo = q.reduce((b, x, i) => (x.pri < q[b].pri ? i : b), q.length - 1); q.splice(lo, 1); }
  }
  function voiceOf(c, vt) {
    if (c.kind === 'sfx') { const snd = SOUNDS[c.text]; if (snd) { c.dur = 2.4; spoken.push({ t: vt, sound: snd, len: 2.4 }); } return; }
    if (c.kind === 'titan' || !o.voice) return;
    const ch = c.kind === 'char', cm = ch ? cast.find(x => x.label === c.who) : null;
    let r = null; try { r = o.voice({ text: c.text, role: ch ? 'char' : 'narrator', voice: cm ? cm.voice : undefined, night: ch ? nightK : 0, pan: cm ? cm.pan : 0 }); } catch (e) { r = null; }
    if (r && r.len > 0) { c.dur = Math.max(1.0, r.len + 0.3); spoken.push({ t: vt, file: r.file, len: r.len, role: ch ? 'char' : 'narrator', who: c.who, text: c.text }); }
  }
  const say = (i, kind, at, pri = 1, keep = 6) => { if (i == null || !cast[i]) return; const L = (tower && kind === 'intro' ? (i === 0 ? TOWER_LINES.introD : TOWER_LINES.introA) : tower && kind === 'heavy' && i === 0 ? TOWER_LINES.heavy0 : LINES[kind]) || LINES.good; add(cast[i].label, pick(L, `${i}:${kind}`), at, pri, keep); };
  const other = i => (sides.length === 2 ? 1 - i : null);
  return {
    cast,
    // the opening: the story's own lines, then each side's commander, introduced and in their own words
    opening(vt, open) {
      if (introAt != null) return; introAt = vt;
      (open || []).forEach(l => add('NARRATOR', sentence(l), vt, 4, 40));
      const many = sides.length > 2;
      sides.forEach((_, i) => {
        add('NARRATOR', tower ? (i === 0 ? `Holding the base: ${cap(cast[i].title)} ${cap(cast[i].name)} and ${fullName(i)}.` : `Leading the attack: ${cap(cast[i].title)} ${cap(cast[i].name)} of ${fullName(i)}.`)
          : land ? `${sname(i)} is ruled by ${cap(cast[i].title)} ${cap(cast[i].name)}.` : `Leading ${fullName(i)}: ${cap(cast[i].title)} ${cap(cast[i].name)}.`, vt, 3, 40);
        if (i < 2) say(i, many || i === 0 ? 'intro' : 'taunt', vt, 3, 40);
      });
    },
    // what the battle reports: told by the narrator; the side it names reacts, now and then the other side too
    event(txt, vt, big, sideOf) {
      const s = sentence(txt); add('NARRATOR', s, vt, big ? 2 : 1, big ? 7 : 4);
      const u = String(txt).toUpperCase(), i = sideOf(txt);
      if (i == null || vt - reactAt < (big ? 4 : 7.5)) return;
      const bad = /\b(FALLS|FALLEN|IS DOWN|DOWN!|LOST|LOSES|WIPED|BREAKS|DESTROYED|DEFEATED|RETREAT|OUT\b|BETRAY|TRAITOR|HIT)\b/.test(u);
      const good = /\b(TAKES|CAPTURES|CAPTURED|STRIKES|KILL|MULTI|STREAK|CHARGE|ARRIVES|JOINS|BUYS|UPGRADE|SURPRISE|BLOOD|WINS|HOLDS|BUILDS|SINGS|RISES)\b/.test(u);
      if (!bad && !good) return;
      reactAt = vt; say(i, bad ? 'bad' : 'good', vt, big ? 2 : 1, 5);
      const j = other(i); if (j != null && big) say(j, bad ? 'good' : 'enemy', vt, 1, 6);
    },
    chapter(pi, P, vt) {
      add('NARRATOR', `Chapter ${['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][pi] || pi + 1}. ${sentence(P.name || '')}`, vt, 4, 10);
      if (P.sub) add('NARRATOR', sentence(P.sub), vt, 3, 12);
      if (pi > 0) { if (/REINFORCE|WAVE/i.test(P.sub || '') && !tower) sides.forEach((_, i) => { if (i < 2) say(i, 'fresh', vt, 2, 10); }); else if (tower) say(1, 'enemy', vt, 2, 10); }
    },
    callout(c, vt) {
      const ls = (c.lines || []).filter(l => l && !/COMMENT|PICK|PREDICT|LOCK IN/i.test(l));
      if (/PREDICT|LOCK IN/i.test(c.title || '')) { add('NARRATOR', 'Who do you think takes it? Say it in the comments before the end.', vt, 2, 12); return; }
      add('NARRATOR', sentence(c.title || ''), vt, 3, 12); ls.slice(0, 2).forEach(l => add('NARRATOR', sentence(l), vt, 3, 14));
    },
    // every frame: who leads, heavy losses, the light, and the quiet moments
    tick(st, vt, dayK) {
      const S = st.sides || [], t = st.t ?? 0; nightK = dayK >= 0.86 ? 1 : dayK >= 0.64 ? 0.5 : 0;
      S.forEach((q2, i) => { const h = hist[i]; if (!h || q2.num === undefined) return; if (!h.length || vt - h[h.length - 1][0] >= 0.5) { h.push([vt, q2.num]); if (h.length > 12) h.shift(); }
        const old = h[0]; if (old && vt - old[0] >= 2.5 && old[1] - q2.num >= Math.max(6, old[1] * 0.15) && vt - (said.get('heavy@' + i) || -99) > 20 && vt - reactAt > 3) { said.set('heavy@' + i, vt); reactAt = vt; say(i, 'heavy', vt, 2, 5); } });
      const sh = st.share || [];
      if (sh.length && t > 8) {
        const srt = sh.slice().sort((a, b) => b - a), lead = sides.length === 2 ? (sh[0] > 0.56 ? 0 : sh[0] < 0.44 ? 1 : -1) : (srt[0] - (srt[1] || 0) >= 0.04 ? sh.indexOf(srt[0]) : -1);
        if (lead >= 0 && lead !== leadNow && vt - leadAt > 12) {
          const was = leadNow; leadNow = lead; leadAt = vt;
          add('NARRATOR', land ? `${sname(lead)} now holds the most land.` : tower ? (lead === 0 ? 'The defenders take control of the field.' : 'The attackers are gaining ground.') : `${fullName(lead)} take the upper hand.`, vt, 2, 6);
          say(lead, 'lead', vt, 2, 6); if (was >= 0) say(was, 'lost', vt, 1, 6); else if (other(lead) != null) say(other(lead), 'lost', vt, 1, 6);
        }
      }
      if (dayK >= 0.64 && !said.has('dusk')) { said.set('dusk', 1); add('NARRATOR', sentence((o.story || {}).dusk || 'The sun is setting on the battlefield'), vt, 3, 15); say(0, 'dusk', vt, 2, 15); }
      if (dayK >= 0.86 && !said.has('night')) { said.set('night', 1); add('NARRATOR', sentence((o.story || {}).night || 'Night falls'), vt, 3, 15); say(sides.length > 1 ? 1 : 0, 'night', vt, 2, 15); }
      // the quiet moments: the true count, or a sound
      if (!now && !q.length && vt - last > 6.5 && vt - idle > 6.5 && introAt != null) {
        idle = vt; const n = (said.get('idle') || 0); said.set('idle', n + 1);
        if (n % 2 === 0 && S.length) {
          let line = '';
          if (tower && S[0] && S[1]) line = `The base holds at ${Math.round(S[0].num)}%. ${Math.round(S[1].num)} attackers are still coming.`;
          else if (land) { const r = S.map((x, i) => [x.num, i]).filter(a => !(S[a[1]] || {}).down).sort((a, b) => b[0] - a[0]); if (r.length) line = `${sname(r[0][1])} holds ${r[0][0]} lands${r[1] ? `, ${sname(r[1][1])} ${r[1][0]}` : ''}.`; }
          else if (S[0] && S[1]) line = `${fullName(0)}: ${Math.round(S[0].num)} troops left. ${fullName(1)}: ${Math.round(S[1].num)}.`;
          if (line) add('NARRATOR', line, vt, 0, 3);
        } else add('', pick(tower ? TOWER_LINES.sfx : land ? LAND_LINES.sfx : LINES.sfx, 'sfx'), vt, 0, 3, 'sfx');
      }
    },
    ending(R, vt, winner) {
      if (said.has('end')) return; said.set('end', 1); q.length = 0;
      // (2026-12-18) a line still being said is finished first: the ending never talks over it
      const at = Math.max(vt + 0.6, now ? now.at + now.dur + 0.3 : 0);
      add('NARRATOR', sentence(`${R.kicker || 'And so it ends'}`), at, 5, 20);
      if (R.sub) add('NARRATOR', sentence(R.sub), at, 5, 20);
      if (winner != null && cast[winner]) { say(winner, 'win', at, 5, 20); sides.forEach((_, i) => { if (i !== winner && i < 3) say(i, 'lose', at, 4, 20); }); }
    },
    // (2026-12-17 evening) spoken: as a caption comes up, its words are said (o.voice: render.js asks sfx/speak.py for exactly
    // these words) and it stays up exactly as long as the voice, so what you read is what you hear; the narrator in the channel's
    // narrator voice, the commanders (in speech marks) in the squeaky sped-up voice, from their side, darker at night; a sound
    // caption plays its sound. One at a time: no voice ever starts over another (the titans wait for a gap: quiet()).
    spoken,
    quiet(vt) { return !now || vt > now.at + now.dur; },
    heard(who, text, len, vt) {
      if (now && vt <= now.at + now.dur && now.kind !== 'sfx') q.unshift(now);
      now = { who: String(who || '').replace(/[_-]+/g, ' ').toUpperCase(), text: sentence(text).replace(/\.$/, /[!?]$/.test(String(text).trim()) ? '' : '.'), kind: 'titan', at: vt, dur: Math.max(1.2, len + 0.3), pri: 9, keep: 9 };
    },
    // the caption on screen: one at a time, each long enough to read (and hear), a breath between them
    draw(g, vt, b) {
      if (now && vt - now.at > now.dur) { now = null; last = vt; }
      while (!now && q.length && vt - last > 0.25) { const e = q.shift(); if (vt - e.at <= e.keep && vt >= e.at) { now = Object.assign({}, e, { at: vt }); voiceOf(now, vt); } else if (vt < e.at) { q.unshift(e); break; } }
      if (!now) return;
      const k = vt - now.at, a = Math.min(cl(k / 0.12), 1 - cl((k - (now.dur - 0.12)) / 0.12)); if (a <= 0.01) return;
      const narr = now.kind === 'narr', lab = now.who ? `[${now.who}] ` : '', full = lab + (now.kind === 'char' || now.kind === 'titan' ? `\u201C${now.text}\u201D` : now.text);
      g.save(); g.globalAlpha = a; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
      const size = 46; g.font = font(size, narr ? 800 : 700, narr);
      // two lines at most, the lower one the longer (a Netflix pyramid)
      const max = 1480, words = full.split(' '); let lines = [full];
      if (g.measureText(full).width > max) {
        let best = null; for (let s = 1; s < words.length; s++) { const l1 = words.slice(0, s).join(' '), l2 = words.slice(s).join(' '), w1 = g.measureText(l1).width, w2 = g.measureText(l2).width; const sc = Math.max(w1, w2) + (w1 > w2 ? 40 : 0); if (!best || sc < best.sc) best = { sc, l: [l1, l2] }; }
        lines = best ? best.l : [full];
      }
      let z = size; while (z > 30 && lines.some(l => g.measureText(l).width > max)) { z -= 2; g.font = font(z, narr ? 800 : 700, narr); }
      const lh = z * 1.18, y1 = LH - 62;
      lines.forEach((l, i) => {
        const y = y1 - (lines.length - 1 - i) * lh;
        g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillText(l, LW / 2 + 2, y + 3);
        g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,0.9)'; g.strokeText(l, LW / 2, y);
        g.fillStyle = '#FFFFFF'; g.fillText(l, LW / 2, y);
      });
      g.restore();
    },
    queue: q, current: () => now,
  };
}

function create(o) {
  const game = o.game || 'army-clash', TH = (THEMES && THEMES[game]) || { name: game.replace('-', ' ').toUpperCase(), glow: '#7CC4FF', mid: '#2C84D6', deep: '#0D3B73' };
  const src = Object.assign({ W: 1080, H: 1920, RS: 1 }, o.src || {}), RS = src.RS;
  const A = { x: o.arena[0], y: o.arena[1], w: o.arena[2], h: o.arena[3] };
  const sides = o.sides || [], phases = o.phases || [], T = Math.max(1, o.T || 60), many = sides.length > 2;
  const cv = createCanvas(LW, LH), g = cv.getContext('2d');
  // the camera, in the vertical frame's units: its centre and the width it sees (its height follows: 16:9)
  const ASP = LH / LW, WMAX = Math.min(A.w, A.h / ASP), WMIN = WMAX * (o.closest ?? 0.66);   // (the steady shot: o.track of the width, 0.84)
  const cam = { x: A.x + A.w / 2, y: A.y + A.h / 2, w: WMAX }, sx = {}, sy = {}, sw = {};
  const focusS = { x: cam.x, y: cam.y, at: -9 };
  let lastVt = null, frameNo = 0, full = true, clipped = null, cleanCv = null, cleanWant = false, begun = false;
  // what the film remembers
  let phaseShown = -1, phaseAt = -99, chapterNow = null, pushNow = null, pushLast = -99, resultAt = null;
  const seen = new Set();
  const CM = commentary(o, game, sides, T);
  const hist = [], log = [];
  const phaseOf = t => { let k = 0; for (let i = 0; i < phases.length; i++) if (t >= phases[i].t0 - 1e-6) k = i; return k; };
  const PRO = o.prologue ?? 10.5;                           // the establishing shot and the opening titles
  // the war table: a small picture of the whole field, refreshed every 12th frame (render.js draws that frame whole)
  const MW = 300, MH = Math.round(MW * A.h / A.w), mapA = createCanvas(MW, MH), mapB = createCanvas(MW, MH); let mapAt = -9, mapHas = 0;
  // the depth of field (o.dof): a small copy of each edge, drawn back blurred through a soft mask
  const DOF = 150, small = createCanvas(LW / 8, Math.round(DOF / 8)), dofT = createCanvas(LW, DOF), dofB = createCanvas(LW, DOF);
  const mask = down => { const m = createCanvas(LW, DOF), x = m.getContext('2d'), gr = x.createLinearGradient(0, 0, 0, DOF); gr.addColorStop(down ? 0 : 1, 'rgba(0,0,0,0.85)'); gr.addColorStop(down ? 1 : 0, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, LW, DOF); return m; };
  const MASKT = o.dof ? mask(true) : null, MASKB = o.dof ? mask(false) : null;
  // the light's still parts, made once and laid 1:1
  const HZ = createCanvas(1100, 700); { const x = HZ.getContext('2d'), h = x.createLinearGradient(0, 0, 1100, 700); h.addColorStop(0, 'rgba(255,214,170,1)'); h.addColorStop(0.5, 'rgba(255,214,170,0.25)'); h.addColorStop(1, 'rgba(255,214,170,0)'); x.fillStyle = h; x.fillRect(0, 0, 1100, 700); }
  const FIRE = createCanvas(1120, 1120); { const x = FIRE.getContext('2d'), r = x.createRadialGradient(560, 560, 20, 560, 560, 560); r.addColorStop(0, 'rgba(255,150,70,1)'); r.addColorStop(0.45, 'rgba(255,130,60,0.35)'); r.addColorStop(1, 'rgba(255,120,50,0)'); x.fillStyle = r; x.fillRect(0, 0, 1120, 1120); }
  const sideCol = i => (sides[i] && sides[i].col) || GOLD;
  const SIDEK = sides.map((sd, i) => ({ i, keys: [sd.short, sd.name].filter(x => x && String(x).length >= 3).map(x => String(x).toUpperCase().replace(/^THE /, '')) }));
  const sideOf = txt => { const u = String(txt || '').toUpperCase(); let hit = null; for (const S of SIDEK) if (S.keys.some(k => u.includes(k))) { if (hit !== null && hit !== S.i) return null; hit = S.i; } return hit; };
  const colOf = txt => { const u = String(txt || '').toUpperCase(); let hit = null; for (const S of SIDEK) if (S.keys.some(k => u.includes(k))) { if (hit !== null && hit !== S.i) return null; hit = S.i; } return hit === null ? null : sideCol(hit); };

  // ----- the camera -----
  function view() { const w = cam.w, h = w * ASP; return { x: cam.x - w / 2, y: cam.y - h / 2, w, h }; }
  function aim(vt) {
    let f = null; try { f = o.focus ? o.focus() : null; } catch (e) { f = null; }
    // the focus, followed with weight: it only moves the aim once the action leaves the middle third of the picture
    if (f && isFinite(f.x) && isFinite(f.y)) {
      const v = view(), dzx = v.w * 0.17, dzy = v.h * 0.17;
      if (Math.abs(f.x - focusS.x) > dzx || Math.abs(f.y - focusS.y) > dzy || vt - focusS.at > 6) { focusS.x = f.x; focusS.y = f.y; focusS.at = vt; }
    }
    let ax = focusS.x, ay = focusS.y, aw = Math.min(WMAX, WMAX * (o.track ?? 0.84) * (1 + 0.03 * Math.sin(vt * 0.21))), om = 0.9;
    // 1) the establishing crane: from the top of the field, gliding down over it while it opens up to the whole width
    if (vt < PRO) {
      const k = smoother(vt / PRO), h0 = WMAX * 0.84 * ASP, j = ease((vt - PRO * 0.62) / (PRO * 0.38));
      ax = A.x + A.w / 2; ay = (A.y + h0 / 2 + (A.h - h0) * Math.min(1, k * 1.25)) * (1 - j) + focusS.y * j; aw = WMAX * (0.84 + 0.16 * k); om = 2.4;
    }
    // 2) a big moment: in close on it, a hold, then back out
    if (pushNow) { const k = vt - pushNow.at, D = pushNow.dur; if (k > D) pushNow = null; else { const a = k < 1.4 ? smoother(k / 1.4) : k > D - 1.8 ? 1 - smoother((k - (D - 1.8)) / 1.8) : 1; aw = aw + (WMIN - aw) * a; om = 1.6; } }
    // (a game that plans its own big moments, Territory's close shots: o.push() is how far in, 0 to 1)
    let pz = 0; try { pz = o.push ? cl(+o.push() || 0) : 0; } catch (e) { pz = 0; }
    if (pz > 0) { aw = aw + (WMIN - aw) * pz; om = Math.max(om, 1.4); }
    // 3) a new chapter: the wide shot under its title
    if (chapterNow && !chapterNow.pending && vt - chapterNow.at < 3.6) aw = WMAX;
    // 4) the ending: back to the whole width, over the middle of the field
    if (resultAt != null) { const k = smoother((vt - resultAt) / 4); ax = ax + (A.x + A.w / 2 - ax) * k; ay = ay + (A.y + A.h / 2 - ay) * k * 0.6; aw = WMAX; om = 0.7; }
    const dt = lastVt == null ? 1 / 60 : cl(vt - lastVt, 0, 0.25); lastVt = vt;
    cam.w = cl(spring(sw, aw, dt, om * 1.1), WMIN, WMAX);
    const hw = cam.w / 2, hh = cam.w * ASP / 2;
    cam.x = cl(spring(sx, cl(ax, A.x + hw, A.x + A.w - hw), dt, om), A.x + hw, A.x + A.w - hw);
    cam.y = cl(spring(sy, cl(ay, A.y + hh, A.y + A.h - hh), dt, om), A.y + hh, A.y + A.h - hh);
  }
  // render.js calls this before it draws each frame: the camera moves, and the vertical canvas is clipped to what it sees
  // (a game's drawing can leave a save() without its restore(); then one restore() would undo that, not the clip, and the clip would
  // stay and shrink with every frame (a test showed parts of the view left undrawn). So the clip is set on a clean state: everything
  // saved is unwound first (a restore() with nothing saved does nothing), and unwound again once the frame is taken)
  const unwind = c => { for (let i = 0; i < 64; i++) c.restore(); };
  function begin(ctx, vt) {
    const m0 = ctx.getTransform();
    unwind(ctx); clipped = null; ctx.setTransform(m0);
    aim(vt); begun = true;
    let nc = process.env.CINE_NOCLIP === '1'; try { nc = nc || !!(o.noClip && o.noClip()); } catch (e) { nc = true; }
    full = frameNo % 12 === 0 || nc;
    frameNo++;
    if (full) return;
    const v = view(), m = 10;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath();
    ctx.rect(Math.floor((v.x - m) * RS), Math.floor((v.y - m) * RS), Math.ceil((v.w + 2 * m) * RS), Math.ceil((v.h + 2 * m) * RS)); ctx.clip();
    ctx.setTransform(m0);
    clipped = ctx;   // (the clip stays until frame())
  }

  // ----- the film frame -----
  function picture(srcCv) {
    const v = view();
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = cam.w * RS < LW ? 'high' : 'medium';
    g.drawImage(srcCv, v.x * RS, v.y * RS, v.w * RS, v.h * RS, 0, 0, LW, LH);
  }
  function light(st, vt) {
    const k = resultAt != null ? 1 : (st.t ?? 0) / T, D = dayAt(k), [tr, tg, tb] = D.rgb;
    g.save();
    // the sun's colour washed over the land (rose at dawn, gold in the evening), then the night's blue dark
    if (D.ta > 0.01) { g.fillStyle = `rgba(${tr},${tg},${tb},${(D.ta * 0.42).toFixed(3)})`; g.fillRect(0, 0, LW, LH); }
    const na = D.night * 0.5 + D.dark * 0.55;
    if (na > 0.01) { const nb = D.night / Math.max(1e-6, D.night + D.dark); g.fillStyle = `rgba(${Math.round(6 + 10 * nb)},${Math.round(8 + 18 * nb)},${Math.round(16 + 54 * nb)},${na.toFixed(3)})`; g.fillRect(0, 0, LW, LH); }
    // the low sun's haze (morning and evening), from the upper left
    if (D.haze > 0.01) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = cl(D.haze * 0.8); g.drawImage(HZ, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    // firelight round the fighting at dusk and night (warm, flickering)
    if (D.night > 0.05) {
      const fl = 0.85 + 0.1 * Math.sin(vt * 9.3) + 0.05 * Math.sin(vt * 23.1), v = view();
      let f = null; try { f = o.focus ? o.focus() : null; } catch (e) { f = null; }
      const px = f ? (f.x - v.x) / v.w * LW : LW / 2, py = f ? (f.y - v.y) / v.h * LH : LH / 2;
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = cl(0.2 * D.night * fl); g.drawImage(FIRE, Math.round(px - 560), Math.round(py - 560)); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    g.restore();
  }
  function depth(b) {
    for (const [c, y0, down] of [[dofT, b, true], [dofB, LH - b - DOF, false]]) {
      const sc = small.getContext('2d'); sc.imageSmoothingEnabled = true; sc.clearRect(0, 0, small.width, small.height); sc.drawImage(cv, 0, y0, LW, DOF, 0, 0, small.width, small.height);
      const x = c.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, LW, DOF); x.imageSmoothingEnabled = true;
      x.drawImage(small, 0, 0, small.width, small.height, 0, 0, LW, DOF);
      x.globalCompositeOperation = 'destination-in'; x.drawImage(down ? MASKT : MASKB, 0, 0);
      g.drawImage(c, 0, y0);
    }
  }
  // the war table: the whole field, the camera's view on it, the balance of power, the chapter and the clock
  function warTable(st, vt, a) {
    if (a <= 0.01 || mapHas === 0) return;
    const x = LW - MW - 40, y = 40, b = st.share || [];
    g.save(); g.globalAlpha = a;
    rr(g, x - 10, y - 10, MW + 20, MH + 76, 16); g.fillStyle = 'rgba(6,8,16,0.72)'; g.fill(); g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,0.55)'; g.stroke();
    g.save(); rr(g, x, y, MW, MH, 10); g.clip();
    const k = mapHas > 1 ? cl((vt - mapAt) / 0.2) : 1;
    if (mapHas > 1 && k < 1) g.drawImage(mapB, x, y);
    g.globalAlpha = a * k; g.drawImage(mapA, x, y); g.globalAlpha = a;
    const v = view(), vx = x + (v.x - A.x) / A.w * MW, vy = y + (v.y - A.y) / A.h * MH, vw = v.w / A.w * MW, vh = v.h / A.h * MH;
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.fillRect(x, y, MW, vy - y); g.fillRect(x, vy + vh, MW, y + MH - vy - vh); g.fillRect(x, vy, vx - x, vh); g.fillRect(vx + vw, vy, x + MW - vx - vw, vh);
    rr(g, vx, vy, vw, vh, 6); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.95)'; g.stroke();
    g.restore();
    // the balance of power: each side's share (two sides: a tug of war)
    const by = y + MH + 14, bw = MW;
    if (b.length) {
      let bx = x; const vals = b.length === 1 ? [b[0], 1 - b[0]] : b, tot = vals.reduce((s, q) => s + Math.max(0, q), 0) || 1;
      g.save(); rr(g, x, by, bw, 12, 6); g.clip();
      vals.forEach((q, i) => { const w = bw * Math.max(0, q) / tot; g.fillStyle = sideCol(i); g.fillRect(bx, by, w + 1, 12); bx += w; });
      g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x, by, bw, 4); g.restore();
      if (!many) { g.fillStyle = WHITE; g.fillRect(x + bw / 2 - 1, by - 3, 2, 18); }
    }
    const pi = phaseOf(st.t ?? 0), P = phases[pi];
    g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = font(22, 700); g.fillStyle = rgba(WHITE, 0.85);
    g.fillText(P ? `CHAPTER ${ROMAN[pi] || pi + 1}` : TH.name, x, by + 34);
    g.textAlign = 'right'; g.fillText(mmss(st.t ?? 0), x + MW, by + 34);
    g.restore();
  }
  // a soft dark band behind words, so they read over any ground
  function band(y, h, a) { const b = g.createLinearGradient(0, y - h / 2, 0, y + h / 2); b.addColorStop(0, 'rgba(0,0,0,0)'); b.addColorStop(0.5, `rgba(0,0,0,${a})`); b.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = b; g.fillRect(0, y - h / 2, LW, h); }
  // the opening titles, over the establishing crane
  function titles(vt) {
    const ti = o.title || {}, pa = Math.min(ease((vt - 0.8) / 0.8), 1 - ease((vt - 3.4) / 0.7));
    g.save(); g.textBaseline = 'middle'; g.textAlign = 'center';
    if (pa > 0.01) { g.globalAlpha = pa; band(LH * 0.42, 140, 0.45); fitSpaced(g, `${TH.name} PRESENTS`, 1200, 40, 12, 700); spaced(g, `${TH.name} PRESENTS`, LW / 2, LH * 0.42, 12, WHITE, INK, 5); }
    const ta = Math.min(ease((vt - 3.6) / 1.0), 1 - ease((vt - (PRO - 1.5)) / 1.2));
    if (ta > 0.01) {
      g.globalAlpha = ta; band(LH * 0.45, 340, 0.52);
      const z = 1.06 - 0.06 * easeOut((vt - 3.6) / 6); g.translate(LW / 2, LH * 0.45); g.scale(z, z);
      if (ti.kicker) { fitSpaced(g, ti.kicker, 1300, 32, 8, 700); spaced(g, ti.kicker, 0, -96, 8, GOLD, INK, 4); }
      const z1 = fitSpaced(g, ti.big || '', 1600, 104, 10, 800); spaced(g, ti.big || '', 0, 0, 10 * z1 / 104, WHITE, INK, 6);
      const rl = Math.min(560, 120 + 520 * easeOut((vt - 4.0) / 1.4)); g.fillStyle = rgba(GOLD, 0.9); g.fillRect(-rl / 2, 66, rl, 3);
      if (ti.sub) { fitSpaced(g, ti.sub, 1300, 34, 6, 700); spaced(g, ti.sub, 0, 110, 6, WHITE, INK, 4); }
    }
    g.restore();
  }
  // a chapter's title: CHAPTER II, its name, what it brings
  function chapter(vt) {
    if (!chapterNow) return;
    const C = chapterNow, k = vt - C.at, D = 4.6; if (k > D) { chapterNow = null; return; }
    const a = Math.min(ease(k / 0.7), 1 - ease((k - (D - 0.9)) / 0.9)); if (a <= 0.01) return;
    g.save(); g.globalAlpha = a; g.textBaseline = 'middle'; g.textAlign = 'center'; band(LH * 0.5, 260, 0.42); g.translate(LW / 2, LH * 0.5);
    fitSpaced(g, `CHAPTER ${C.num}`, 900, 32, 12, 700); spaced(g, `CHAPTER ${C.num}`, 0, -70, 12, GOLD, INK, 4);
    const rl = 80 + 360 * easeOut(k / 1.2); g.fillStyle = rgba(GOLD, 0.85); g.fillRect(-rl - 150, -70, rl, 2); g.fillRect(150, -70, rl, 2);
    const z = fitSpaced(g, C.name, 1500, 86, 8, 800); spaced(g, C.name, 0, 0, 8 * z / 86, WHITE, INK, 5);
    if (C.sub) { fitSpaced(g, C.sub, 1400, 30, 4, 700); spaced(g, C.sub, 0, 66, 4, WHITE, INK, 4); }
    g.restore();
  }
  // the story in subtitles, in the lower bar: one line at a time
  function subtitle(vt, b) {
    while (!subNow && subQ.length && vt - subLast > 1.4) { const s = subQ.shift(); if (vt - s.at < (s.keep ?? 5)) { subNow = Object.assign({}, s, { at: vt }); subLast = vt; } }
    if (!subNow) return;
    const S = subNow, D = S.dur || 3.6, k = vt - S.at; if (k > D) { subNow = null; return; }
    const a = Math.min(ease(k / 0.35), 1 - ease((k - (D - 0.45)) / 0.45)); if (a <= 0.01) return;
    g.save(); g.globalAlpha = a; g.textBaseline = 'middle'; g.textAlign = 'center';
    const y = LH - b / 2 + 2, z = fitSpaced(g, S.text, 1500, 38, 3, 700), w = spacedWidth(g, S.text, 3 * z / 38);
    if (S.col) { g.beginPath(); g.arc(LW / 2 - w / 2 - 26, y, 8, 0, Math.PI * 2); g.fillStyle = S.col; g.fill(); }
    spaced(g, S.text, LW / 2, y, 3 * z / 38, S.gold ? GOLD : WHITE, INK, 0);
    g.restore();
  }
  // the result, as the film's last scene, then the credits
  function ending(R, vt, b) {
    const k = vt - (R.at ?? vt); if (k < 0) return;
    g.save(); g.textBaseline = 'middle'; g.textAlign = 'center';
    g.fillStyle = `rgba(0,0,0,${(0.42 * ease(k / 1.2)).toFixed(3)})`; g.fillRect(0, 0, LW, LH);
    const a = Math.min(ease((k - 0.3) / 0.9), 1 - ease((k - 5.2) / 0.9));
    if (a > 0.01) {
      g.save(); g.globalAlpha = a; g.translate(LW / 2, LH * 0.47); const z0 = 1.08 - 0.08 * easeOut(k / 3); g.scale(z0, z0);
      if (R.kicker) { fitSpaced(g, R.kicker, 1200, 32, 10, 700); spaced(g, R.kicker, 0, -110, 10, WHITE, INK, 4); }
      const z = fitSpaced(g, R.text || '', 1600, 120, 8, 800); spaced(g, R.text || '', 0, 0, 8 * z / 120, R.col || GOLD, INK, 8);
      g.fillStyle = rgba(GOLD, 0.9); const rl = 120 + 440 * easeOut((k - 0.6) / 1.2); g.fillRect(-rl / 2, 80, rl, 3);
      if (R.sub) { fitSpaced(g, R.sub, 1400, 36, 5, 700); spaced(g, R.sub, 0, 128, 5, WHITE, INK, 4); }
      g.restore();
    }
    // the credits: who fought and the war's true totals, rolling up from the bottom
    const ck = k - 5.4;
    if (ck > 0) {
      const lines = [['THE WAR', '', 'head'], ...(R.cast || []).map(c => [String(c[0]), String(c[1]), 'row']), ['', '', 'gap'], ['IN NUMBERS', '', 'head'], ...(R.stats || []).map(([l, v]) => [String(l), String(v), 'row']), ['', '', 'gap'], [TH.name, '', 'head']];
      const sp = 58, y0 = LH - 120 - ck * 70;
      g.save();
      lines.forEach(([l, v, kind], i) => {
        const y = y0 + i * sp; if (y < 60 || y > LH - 150) return;
        g.globalAlpha = Math.max(0, Math.min(1, (y - 60) / 140, (LH - 150 - y) / 140)) * Math.min(1, ck / 0.6);
        if (kind === 'head') { fitSpaced(g, l, 900, 32, 10, 700); spaced(g, l, LW / 2, y, 10, GOLD, INK, 0); }
        else if (kind === 'row') {
          g.font = font(34, 700); g.textAlign = 'right'; g.fillStyle = rgba(WHITE, 0.75); g.fillText(l, LW / 2 - 24, y);
          g.textAlign = 'left'; g.font = font(38, 800); g.fillStyle = WHITE; g.fillText(v, LW / 2 + 24, y); g.textAlign = 'center';
        }
      });
      g.restore();
    }
    g.restore();
  }
  const VIG = createCanvas(LW, LH); { const x = VIG.getContext('2d'), r = x.createRadialGradient(LW / 2, LH / 2, LH * 0.32, LW / 2, LH / 2, LW * 0.62); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(0.55, 'rgba(0,0,0,0.18)'); r.addColorStop(1, 'rgba(0,0,0,0.78)'); x.fillStyle = r; x.fillRect(0, 0, LW, LH); }
  const LEAK = createCanvas(LW, LH); { const x = LEAK.getContext('2d'); const r = x.createRadialGradient(-80, LH * 0.35, 20, -80, LH * 0.35, LW * 0.7); r.addColorStop(0, 'rgba(255,170,90,0.95)'); r.addColorStop(0.35, 'rgba(255,110,60,0.35)'); r.addColorStop(1, 'rgba(255,90,40,0)'); x.fillStyle = r; x.fillRect(0, 0, LW, LH);
    const r2 = x.createRadialGradient(LW + 60, LH * 0.8, 10, LW + 60, LH * 0.8, LW * 0.45); r2.addColorStop(0, 'rgba(255,210,140,0.7)'); r2.addColorStop(1, 'rgba(255,190,120,0)'); x.fillStyle = r2; x.fillRect(0, 0, LW, LH); }
  let leakAt = -99;
  function lens(vt, push, end) {
    // the vignette, a touch deeper in close and at the end
    g.save(); g.globalAlpha = cl(0.62 + 0.28 * push + 0.3 * end); g.drawImage(VIG, 0, 0);
    // a light leak sweeping in and out (0.2 s up, 1.6 s away), its warmth drifting across the frame
    const lk = vt - leakAt; if (lk >= 0 && lk < 1.8) { const a = lk < 0.2 ? lk / 0.2 : 1 - ease((lk - 0.2) / 1.6); g.globalCompositeOperation = 'lighter'; g.globalAlpha = cl(0.42 * a); g.drawImage(LEAK, Math.round(lk * 140), 0); }
    g.restore();
  }
  function bars(b) { g.fillStyle = '#000'; g.fillRect(0, 0, LW, Math.ceil(b)); g.fillRect(0, Math.floor(LH - b), LW, Math.ceil(b)); }

  let capVt = 0;
  function frame0(srcCv, st) {
    const vt = st.vt ?? 0, t = st.t ?? 0; capVt = vt;
    if (!begun) { aim(vt); full = true; }   // (a frame that came without begin(): drawn whole, the camera still moves)
    begun = false;
    if (clipped) { unwind(clipped); clipped = null; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    // the war table's picture (from the frames drawn whole)
    if (full) {
      const b2 = mapB.getContext('2d'); b2.clearRect(0, 0, MW, MH); b2.drawImage(mapA, 0, 0);
      const a2 = mapA.getContext('2d'); a2.imageSmoothingEnabled = true; a2.imageSmoothingQuality = 'medium'; a2.drawImage(srcCv, A.x * RS, A.y * RS, A.w * RS, A.h * RS, 0, 0, MW, MH);
      mapAt = vt; mapHas = Math.min(2, mapHas + 1);
    }
    // what is new: the story's lines, a new chapter, a big moment, the result
    const live = st.mode === 'live' && !st.hold;
    if (st.share && (!hist.length || t - hist[hist.length - 1].t >= 0.5)) hist.push({ t, s: st.share.slice() });
    for (const e of st.events || []) {
      const txt = String(e.text || ''), col = colOf(txt) || e.col || null; log.push({ t: e.t ?? t, text: txt, col, at: vt });
      if (!live || st.result) continue;
      const key = txt.replace(/[0-9]+/g, '#') + Math.floor(t / 20); if (seen.has(key)) continue; seen.add(key);
      CM.event(txt, vt, !!(e.big || BIG.test(txt.toUpperCase())), sideOf);
      if ((e.big || BIG.test(txt.toUpperCase())) && !pushNow && vt - pushLast > 14 && vt - phaseAt > 4 && vt > PRO + 2) { pushNow = { at: vt, dur: 6 }; pushLast = vt; leakAt = vt; if (st.onMoment) st.onMoment(vt); }
    }
    if (log.length > 60) log.splice(0, log.length - 60);
    for (const c of st.callouts || []) if (!seen.has('c:' + c.id)) {
      seen.add('c:' + c.id);
      if (live && !st.result) CM.callout(c, vt);
    }
    const pi = phases.length ? phaseOf(t) : -1;
    if (live && pi !== phaseShown && pi >= 0) {
      phaseShown = pi; phaseAt = vt; if (st.onPhase) st.onPhase(pi, vt); if (vt > PRO) leakAt = vt;
      const P = phases[pi] || {}, at = vt >= PRO - 0.5 ? vt : PRO + 0.4;
      chapterNow = { at, num: ROMAN[pi] || String(pi + 1), name: String(P.name || '').toUpperCase(), sub: String(P.sub || '').toUpperCase(), pending: at > vt };
      if (pi > 0 || vt >= PRO - 0.5) CM.chapter(pi, P, Math.max(vt, at));
    }
    if (st.result && resultAt == null) { resultAt = vt; let w = null; sides.forEach((sd, i) => { if (w == null && sd.col && st.result.col && String(sd.col).toLowerCase() === String(st.result.col).toLowerCase()) w = i; }); CM.ending(st.result, vt, w); }
    // the storyteller's own lines (o.story): the opening's after the titles, then the evening's and the night's as the light turns
    const SY = o.story || {};
    if (live && !st.result) {
      if (vt >= 2.2) CM.opening(vt, SY.open);
      CM.tick(st, vt, t / T);
    }
    // the picture and its light
    picture(srcCv);
    light(st, vt);
    // (the long's thumbnail: render.js asks for a clean frame, the picture and its light without a word over it)
    if (cleanWant) { cleanWant = false; cleanCv = cleanCv || createCanvas(LW, LH); cleanCv.getContext('2d').drawImage(cv, 0, 0); }
    // (Rellz, 2026-12-17: "Remove the black bars use a different cinematic effect") no letterbox: the lens instead. A vignette that
    // darkens the edges like a real lens, deeper for the big moments and the ending; warm light leaking in across the frame at each new
    // chapter and big moment, like film catching the light; the opening fades up from black
    let pz = 0; try { pz = o.push ? cl(+o.push() || 0) : 0; } catch (e) { pz = 0; }
    const pk = pushNow ? Math.min(smoother((vt - pushNow.at) / 1.4), 1 - smoother((vt - pushNow.at - (pushNow.dur - 1.8)) / 1.8)) : 0;
    const rk = resultAt != null ? smoother((vt - resultAt) / 2) : 0, b = 0;
    if (o.dof) depth(LH / 2 - DOF);
    lens(vt, Math.max(pk, pz), rk);
    // the words
    if (vt < PRO + 0.5) titles(vt);
    if (chapterNow && chapterNow.pending && vt >= chapterNow.at) chapterNow.pending = false;
    if (chapterNow && !chapterNow.pending) chapter(vt);
    warTable(st, vt, resultAt != null ? 1 - ease((vt - resultAt) / 0.8) : ease((vt - PRO) / 1.2));
    if (st.result) ending(st.result, vt, b);
    CM.draw(g, vt, b);
    if (vt < 1.2) { g.fillStyle = `rgba(0,0,0,${(1 - ease(vt / 1.2)).toFixed(3)})`; g.fillRect(0, 0, LW, LH); }
    if (st.fadeOut) { g.fillStyle = `rgba(0,0,0,${cl(st.fadeOut)})`; g.fillRect(0, 0, LW, LH); }
    // (tests: CINE_STILLS=3,12.5,... saves those moments of the film as pictures in out/)
    if (STILLS.length && STILLS.some(x => Math.abs(vt - x) < 0.5 / 60)) { try { require('fs').writeFileSync(require('path').join(process.cwd(), 'out', `cine-${vt.toFixed(1).padStart(6, '0')}.png`), cv.toBuffer('image/png')); } catch (e) { /* tests only */ } }
    return cv;
  }
  // (a film frame never stops the render: if anything in it goes wrong, the plain picture goes out and a warning is logged once)
  let warned = false;
  function frame(srcCv, st) {
    try { return frame0(srcCv, st); } catch (e) {
      if (!warned) { warned = true; console.log(`::warning title=Long-form::cinema frame failed (${e.message}); plain picture from here on when it fails`); }
      try { if (clipped) { unwind(clipped); clipped = null; } g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; picture(srcCv); } catch (e2) { /* nothing more to do */ }
      return cv;
    }
  }
  return { begin, frame, wantClean: () => { cleanWant = true; }, clean: () => cleanCv, canvas: cv, W: LW, H: LH, ARN: { x: 0, y: 0, w: LW, h: LH }, commentary: CM, quiet: t => CM.quiet(t ?? capVt), heard: (who, text, len, t) => CM.heard(who, text, len, t ?? capVt), spoken: () => CM.spoken, hist, log, THEME: TH, phaseOf, cam, view, cinema: true };
}

const WORDS = ['NO', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN', 'ELEVEN', 'TWELVE'];
const chapters = n => `${WORDS[n] || n} CHAPTER${n === 1 ? '' : 'S'}`;
module.exports = { create, dayAt, BAR, chapters };
