// Territory Clash: plans one Short. Picks the mode and the kingdoms for the slot, auditions candidate battles (several seeds,
// each tuned for tempo so the war is decided late and close), keeps the most dramatic, and writes everything the upload and
// the review need: title, description, tags, the beat sheet, the on-screen notices and the thumbnail moment.
// Used by package.js (the daily review packages) and, once it exists, render.js (the video).
'use strict';
const D = require('./tc-data.js');
const SEO = require('./seo.js');   // (2026-12-12: titles, descriptions, tags and hashtags to what gets videos found and clicked)
const { TCSim, rng, FIGHT } = require('./tc-sim.js');
const { EVO_NAME } = require('./tc-evo.js');

const RU = require('./rules.json'), CO_R = RU.coldOpen || {};
const PRE = (CO_R.on !== false ? (CO_R.seconds || 3.4) : 0) + 4.6;   // the cold open (3.4 s), the face-off (2.6 s) and the map waking / MARCH! (2.0 s), before battle time 0
const OUTRO = 3;
const tc = s => String(s).toLowerCase().replace(/(^|[\s-])([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\b(Of|The|And)\b/g, w => w.toLowerCase()).replace(/^./, c => c.toUpperCase());
const kName = k => tc(D.KINGDOMS[k].name);
const kShort = k => D.KINGDOMS[k].short || D.KINGDOMS[k].name;
const listOf = a => { a = a.map((n, i) => (i ? n.replace(/^The /, 'the ') : n)); return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; };
const vt = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}`;

// ----- the line-up for a slot -----
function chooseKingdoms(mode, R, past, gap, force) {
  const M = D.MODES[mode];
  if (force) return force;
  const uses = {}; for (const k of D.KINGDOM_KEYS) uses[k] = 0;
  for (const v of past) for (const k of v.kingdoms || []) uses[k]++;
  if (M.rivals) {
    // the rivalry whose two kingdoms have been seen least (ties: the order in RIVALS, so all six come round)
    const fed = past.filter(v => v.mode === 'feud').map(v => v.kingdoms.slice().sort().join());
    const r = D.RIVALS.slice().sort((x, y) => (uses[x.a] + uses[x.b] + 3 * fed.filter(f => f === [x.a, x.b].sort().join()).length) - (uses[y.a] + uses[y.b] + 3 * fed.filter(f => f === [y.a, y.b].sort().join()).length) || D.RIVALS.indexOf(x) - D.RIVALS.indexOf(y))[0];
    return R() < 0.5 ? [r.a, r.b] : [r.b, r.a];
  }
  // every line-up with clear colours (at least 30 apart, Army Clash's minColourGap); the one with the kingdoms seen least
  // wins, the dice break ties, so all twelve come round
  const keys = D.KINGDOM_KEYS, combos = [];
  const rec = (start, ks) => {
    if (ks.length === M.k) { combos.push({ ks: ks.slice(), sc: ks.reduce((n, k) => n + uses[k], 0) + R() * 0.9 }); return; }
    for (let i = start; i < keys.length; i++) { const k = keys[i]; if (ks.every(o => gap(D.KINGDOMS[o].colour, D.KINGDOMS[k].colour) >= 30)) { ks.push(k); rec(i + 1, ks); ks.pop(); } }
  };
  rec(0, []);
  if (combos.length) {
    const ks = combos.sort((a, b) => a.sc - b.sc)[0].ks;
    // (Last Ember's underdog, listed first, is the least seen of the four)
    for (let i = ks.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [ks[i], ks[j]] = [ks[j], ks[i]]; }
    if (M.underdog) ks.sort((a, b) => uses[a] - uses[b]);
    return ks;
  }
  throw new Error('no line-up with clear colours for ' + mode);
}

// (2026-12-01) the long-form video's one long war (mode 'long'): how long it may last (LONG_SECS, or rules.long.one.territory.seconds)
const longFight = mode => (D.MODES[mode] && D.MODES[mode].long ? Number(process.env.LONG_SECS || (((RU.long || {}).one || {}).territory || {}).seconds || 360)
  // (Rellz, 2026-12-12: "increase viewer retention") a Short's war is rules.video.fightSeconds (50 s; 60 before), not for the long
  : process.env.LONG ? undefined : (((RU.video || {}).fightSeconds || 60) !== 60 ? RU.video.fightSeconds : undefined));
// ----- audition: candidate seeds × tempos; keep the most dramatic -----
function audition(seed0, mode, kingdoms, n = Math.max(1, (RU.quality || {}).candidates || 5)) {
  const R = rng((seed0 ^ 0xA0D1710) >>> 0);
  const tempos = [0.85, 0.95, 1.05, 1.15, 1.3, 1.45];
  const under = D.MODES[mode].underdog;
  // Last Ember: the dice pick whether the smallest kingdom should survive (an even chance), then the search makes that
  // happen late and narrowly, like Tower Clash's close finish
  const wantSurvive = under ? R() < 0.5 : null;
  let best = null;
  for (let c = 0; c < n; c++) {
    const seed = (R() * 4294967296) >>> 0;
    for (const tempo of tempos) for (const up of under ? [0.8, 1, 1.2, 1.45] : [1]) {
      let s; try { s = new TCSim(seed, { kingdoms, mode, tempo, underdogPower: under ? up : undefined, fight: longFight(mode) }).run(); } catch (e) { continue; }
      let d = s.drama();
      if (under) d += s.underdogSurvived === wantSurvive ? 30 : -30;
      if (!best || d > best.d) best = { d, seed, tempo, up: under ? up : undefined, sim: s };
    }
  }
  return best;
}

// ----- the moment for the thumbnail: the most even busy moment of the middle (never shows who wins) -----
function thumbMoment(s) {
  let best = null; const tk = (s.FIGHT || 60) / 60;
  for (const p of s.snaps) {
    if (p.t < 16 * tk || p.t > 44 * tk) continue;
    const live = p.sc.filter(x => x > 0), spread = (Math.max(...live) - Math.min(...live)) / Math.max(1, live.reduce((a, b) => a + b, 0));
    // (and never a moment where the eventual winner is clearly ahead: the thumbnail mustn't hint at the result)
    const winLeads = p.sc[s.winner] > Math.max(...p.sc.filter((_, k) => k !== s.winner));
    const sc = p.flying * (1 - spread * 1.6) + p.streams * 4 - (winLeads ? 60 : 0);
    if (!best || sc > best.sc) best = { sc, t: p.t };
  }
  return best ? best.t : 30;
}

// ----- beats and notices from the battle's log -----
function beats(s) {
  const K = s.K, C = s.cells, L = s.log, nm = k => kShort(s.kingdoms ? s.kingdoms[k] : K[k].key);
  const N = []; // notices: one at a time (rules.ui.noStack), at least 2.4 s apart, most important first
  const add = (t, w, text, kind, extra) => N.push(Object.assign({ t, w, text, kind }, extra || {}));
  let firstCap = true, li = -1;
  for (const e of L) {
    li++;
    const a = e.k != null && e.k >= 0 ? K[e.k] : null, b = e.k2 != null && e.k2 >= 0 ? K[e.k2] : null;
    const A = a ? (a.short || a.name) : '', B = b ? (b.short || b.name) : '';
    switch (e.kind) {
      case 'capture': if (firstCap && e.k2 != null) { firstCap = false; add(e.t, 5, `FIRST BLOOD: ${A} TAKES ${C[e.cell].name}`, 'first'); } else if (e.type === 'crown') add(e.t, 9, `${A} SEIZES THE GREAT CROWN!`, 'crown', { cell: e.cell, li }); else if (e.k2 >= 0 && e.type === 'fort') add(e.t, 4, `${A} STORMS ${C[e.cell].name}`, 'fort'); break;
      // (2026-11-29) a kingdom taking its own capital back says so (a test read CAPITAL FALLS! STORMHOWL TAKES HOWLMARCH when
      // Stormhowl won back its own seat)
      case 'capital': add(e.t, 10, s.caps && s.caps[e.k] === e.cell ? `${A} RETAKES ${C[e.cell].name}!` : `CAPITAL FALLS! ${A} TAKES ${C[e.cell].name}`, 'capital', { k: e.k, k2: e.k2, cell: e.cell, li }); break;
      case 'out': break;
      case 'landless': add(e.t, 9, `${A} HAS NO LAND LEFT`, 'out', { k: e.k }); break;
      case 'betrayal': add(e.t, 10, `BETRAYAL! ${A} TURNS ON ${B}`, 'betrayal'); break;
      case 'pact': add(e.t, 8, `${A} AND ${B} SWEAR A PACT`, 'pact'); break;
      case 'pactEnd': add(e.t, 6, `THE PACT IS OVER`, 'pactEnd'); break;
      case 'lead': if (e.t > 8) add(e.t, 6, `${A} TAKES THE LEAD`, 'lead', { k: e.k }); break;
      case 'clash': add(e.t, 5, `MID-ROAD CLASH: ${A} vs ${B}`, 'clash'); break;
      case 'event': add(e.t, 10, `${D.EVENTS[e.event].name}!`, 'event', { event: e.event }); break;
      case 'mercs': if (e.t < 12) add(e.t, 2, `+5 HIRED SWORDS FOR ${A}`, 'mercs'); break;
      case 'dawn': if (e.t < 17) add(e.t, 2, `DAWN SURGE: SUNSPIRE +2 EVERYWHERE`, 'dawn'); break;
      case 'order': if (e.n >= 30 && e.target >= 0) add(e.t, 3, `${A} SENDS ${e.n} AT ${C[e.to].name}`, 'order'); else if (e.sea && e.n >= 16) add(e.t, 4, `${A} SAILS ON ${C[e.to].name}`, 'sea'); break;
      case 'lastOrders': add(e.t, 11, 'LAST ORDERS: 10 SECONDS, ALL IN!', 'last'); break;
      // (2026-12-12) EVOLUTION (tc-evo.js): each generation bought, the ultimate weapons' warning and their landing
      case 'evo': { const nm2 = EVO_NAME[e.id] || 'AN UPGRADE'; if (e.id !== 'nuke' && e.id !== 'dragon') add(e.t, e.gen >= 4 ? 9 : 4 + e.gen, e.gen >= 4 ? `${A} UNLEASHES ${nm2}!` : `${A} EVOLVES: ${nm2} (GEN ${e.gen})`, 'evo', { k: e.k }); break; }
      case 'evoWarn': add(e.t, 12, e.id === 'nuke' ? `${A} LAUNCHES A NUKE AT ${C[e.cell].name}!` : `${A} UNLEASHES A DRAGON!`, 'evoWarn', { k: e.k }); break;
      case 'evoHit': add(e.t, 11.5, e.id === 'nuke' ? `NUKE! ${C[e.cell].name} IS WIPED OUT` : `THE DRAGON BURNS ${C[e.cell].name}`, 'evoHit'); break;
      // Rellz's picks (tc-picks.js)
      case 'pk': {
        const cn = e.cell != null ? C[e.cell].name : e.to != null ? C[e.to].name : '';
        const SP = { chain: 'LIGHTNING CHAIN', nova: 'FROST NOVA', rain: 'HEALING RAIN', smoke: 'SMOKE BOMB', shield: 'SHIELD WALL', vamp: 'VAMPIRE BITE' };
        const PKN = { split: [8, `${A}'S STONE GOLEM SPLITS IN TWO!`], ghost: [6, `${A}'S GHOST KNIGHT WALKS THROUGH!`], ram: [5, `${A} BRINGS A BATTERING RAM`], walls: [8, `THE WALLS OF ${cn} FALL!`],
          plague: [6, `PLAGUE! ${cn} STOPS GROWING`], mimic: [8, `THE CHEST AT ${cn} WAS A MIMIC!`], traitor: [9, `TRAITORS! ${cn} DEFECTS TO ${A}`], rats: [6, `${A} LOOSES THE BOMB RATS`],
          laststand: [9, `${A}'S LAST STAND AT ${cn}`], matchpoint: [10, `MATCH POINT: ${A} HAS HELD THE HILL`], song: [2, `${A}'S BARD SINGS: MARCH FASTER!`], spell: [7, `${A} CASTS ${SP[e.spell] || 'A SPELL'}!`] };
        const x = PKN[e.what]; if (x) add(e.t, x[0], x[1], 'pk_' + e.what);
        break;
      }
      // (rules.warfare, tc-war.js) the big moments only; the rest shows on the map itself
      case 'dynasty': add(e.t, 9, `A NEW KING FOR ${A} AT ${C[e.cell].name}`, 'dynasty'); break;
      case 'duel': add(e.t, 8, `CHAMPIONS DUEL: ${A} WINS`, 'duel'); break;
      case 'hostage': add(e.t, 7, `${B}'S CHAMPION TAKEN HOSTAGE`, 'hostage'); break;
      case 'rescue': add(e.t, 5, `${A}'S CHAMPION IS FREE`, 'rescue'); break;
      case 'bridge': add(e.t, 7, e.lost ? `THE BRIDGE COLLAPSES! ${e.lost} LOST` : 'THE BRIDGE COLLAPSES!', 'bridge'); break;
      case 'mutiny': add(e.t, 7, `MUTINY IN ${C[e.cell].name}!`, 'mutiny'); break;
      case 'marriage': add(e.t, 8, `${A} AND ${B}: A ROYAL MARRIAGE`, 'marriage'); break;
      case 'truce': add(e.t, 7, `${A} AND ${B} CALL A TRUCE`, 'truce'); break;
      case 'allyEnd': add(e.t, 5, e.kind2 === 'marriage' || e.what === 'marriage' ? 'THE MARRIAGE IS OVER' : 'THE TRUCE IS OVER', 'allyEnd'); break;
      case 'plague': add(e.t, 7, `PLAGUE IN ${C[e.cell].name}`, 'plague'); break;
      case 'shipwreck': add(e.t, 6, `${A}'S SHIPS ARE WRECKED`, 'shipwreck'); break;
      case 'ambush': add(e.t, 4, `AMBUSH FROM THE FOREST!`, 'ambush'); break;
      case 'hire': add(e.t, 3, `${A} HIRES MERCENARIES`, 'hire'); break;
      case 'field': add(e.t, 5, `A GOLDEN FIELD AT ${C[e.cell].name}`, 'field'); break;
      case 'retreat': add(e.t, 5, `${A} FALLS BACK TO DEFEND`, 'retreat'); break;
    }
  }
  // Frostmere's running joke: it always moves last (only said when it's true)
  const fo = s.stat.firstOrder, fi = s.K.findIndex(k => k.key === 'frostmere');
  if (fi >= 0 && fo[fi] != null && fo.every((t, k) => k === fi || t == null || t < fo[fi])) add(fo[fi], 3, 'FROSTMERE FINALLY MOVES', 'joke');
  // Emberhold's: it forgets to guard home (its capital attacked while nearly empty)
  // (the capital notice already covers a fall; this one is for the near miss, picked from the stream log at render time)
  // keep the best notice in every 2.4 s window, never two at once
  // most important first; one that would overlap waits its turn (up to 2 s later) instead of being dropped
  N.sort((x, y) => y.w - x.w || x.t - y.t);
  // (2026-11-29) a notice about who leads must still be true the whole time it is on screen: a test showed STORMHOWL TAKES THE
  // LEAD while the scoreboard read 6 to 9 (the lead had flipped back while the notice waited its turn). The snapshots (every
  // 0.5 s) must show that kingdom alone at the top from when it appears until it goes.
  const holds = (n, t) => n.kind !== 'lead' || (s.snaps || []).filter(p => p.t >= t - 0.25 && p.t <= t + 2.5).every(p => p.sc[n.k] > Math.max(...p.sc.filter((_, j) => j !== n.k)));
  // (2026-12-02) so must a notice about who holds a town, and one about a kingdom: a test showed EMBERHOLD RETAKES CINDERKEEP
  // 1.6 s after it happened (it waited its turn behind LAST ORDERS), when Verdance had already taken the town back and Emberhold
  // had no land left (the scoreboard read 0). A town's notice is dropped if the town changes hands again before the notice has
  // gone (rules.ui.noticeSeconds), and a kingdom's if the kingdom is already out when it would appear.
  const SHOWN = (RU.ui || {}).noticeSeconds || 2.2, flipsOf = {}, outAt = {};
  L.forEach((e, j) => { if ((e.kind === 'capture' || e.kind === 'capital') && e.cell != null) (flipsOf[e.cell] = flipsOf[e.cell] || []).push([j, e.t]); if ((e.kind === 'landless' || e.kind === 'out') && e.k != null && outAt[e.k] == null) outAt[e.k] = e.t; });
  const stays = (n, t) => !(n.cell != null && n.li != null && (flipsOf[n.cell] || []).some(([j, x]) => j > n.li && x <= t + SHOWN)) && !(n.k != null && n.kind !== 'out' && outAt[n.k] != null && outAt[n.k] <= t);
  const kept = [];
  // (2026-12-02) the war's own length: a long war's news runs to its end (the Shorts' wars are FIGHT, 60 s)
  const FT = s.FIGHT || FIGHT;
  for (const n of N) for (let d = 0; d <= 2.0; d += 0.2) { const t = n.t + d; if (t < FT - 0.3 && kept.every(k => Math.abs(k.t - t) >= 2.4) && holds(n, t) && stays(n, t)) { kept.push(Object.assign(n, { t: +t.toFixed(2), late: d > 0 ? +d.toFixed(1) : 0 })); break; } }
  kept.sort((x, y) => x.t - y.t);
  return kept.filter((n, i) => !i || n.text !== kept[i - 1].text);
}

function makeShort({ seed, mode, kingdoms, past = [], gap = () => 99, slot = 0, palettes = {} }) {
  const R = rng((seed ^ 0x5107) >>> 0);
  const ks = chooseKingdoms(mode, R, past, gap, kingdoms);
  const best = audition(seed, mode, ks, D.MODES[mode].long ? 14 : undefined);   // (the long war: more candidates, its sims are cheap)
  const s = best.sim; s.kingdoms = ks;
  const M = D.MODES[mode], K = s.K;
  const names = ks.map(kName), win = ks[s.winner];
  const notices = beats(s);
  const rival = D.RIVALS.find(r => (r.a === ks[0] && r.b === ks[1]) || (r.b === ks[0] && r.a === ks[1]));
  // ----- title (true, never the result) -----
  const recent = new Set(past.slice(-14).map(v => v.titleKind));
  const cands = [];
  // (Rellz, 2026-11-21: "remove episode names from title, make more clickbait titles") no kingdom or feud names: a hook anyone
  // gets in one glance, still true and never the result. Each kind has a few wordings; the seed picks one.
  const bet = s.log.find(e => e.kind === 'betrayal'), pact = s.log.find(e => e.kind === 'pact');
  const leads = s.log.filter(e => e.kind === 'lead').length, capFell = s.stat.capFell ? s.stat.capFell.size : 0;
  const SECS = Math.round(s.FIGHT || FIGHT);   // (2026-12-12: the war's real length in the titles: the Shorts' wars are 50 s now)
  const one = (kind, opts) => cands.push([kind, opts[(seed >>> 7) % opts.length]]);
  if (mode === 'war') one('war', [`${ks.length} Kingdoms. 1 Island. Only 1 Survives 😱`, 'Only ONE Kingdom Can Rule This Island 👑', `${ks.length} Kingdoms Go To War... Who Takes It All? ⚔️`]);
  if (mode === 'three') one('three', [`3 Kingdoms. ${SECS} Seconds. Only 1 Rules 👑`, '3 Armies Want The SAME Island 😤', 'Pick A Kingdom Before It Starts ⚔️']);
  if (mode === 'feud') one('feud', ['Bitter Rivals. One Island. No Mercy 😤', 'These Two Kingdoms HATE Each Other ⚔️', 'Only One Of These Kingdoms Survives 😱']);
  if (mode === 'pact') one('pact', ['They Swore A Pact... Big Mistake? 🤝', 'Two Kingdoms Team Up... What Could Go Wrong? 🤝']);
  if (bet && pact) one('betrayal', [`The Pact Lasted ${Math.round(bet.t - pact.t)} Seconds 😳`, `Betrayed After ${Math.round(bet.t - pact.t)} Seconds 🗡️`]);
  if (mode === 'ember') one('ember', ['1 Territory Left vs 3 Kingdoms... Can It Survive? 🕯️', 'Down To Their LAST Castle 😰']);
  if (mode === 'crown') one('crown', ['Hold The Crown, Win The War 👑', 'Everyone Wants This Crown 👑']);
  if (mode === 'hill') one('hill', ['Hold The Hill For 25 Seconds To Win ⛰️', 'King Of The Hill... For 25 Seconds ⛰️']);
  if (mode === 'tug') one('tug', ['Tug Of War... For A Whole Island 🪢', 'One Rope. Two Kingdoms. Who Pulls Harder? 🪢']);
  if (mode === 'siege') one('siege', ['Can These Walls Hold? 🏰', 'They Built The Strongest Castle... Is It Enough? 🏰']);
  if (mode === 'boss') one('boss', ['3 Kingdoms Team Up vs 1 TITAN Empire 👹', 'Can 3 Kingdoms Stop The Titan? 👹']);
  if (capFell >= 2) one('capitals', [`${capFell} Capitals Fell In ${SECS} Seconds 😱`, `${capFell} Castles Fell... Who's Left Standing? 🏰`]);
  if (leads >= 10) one('leads', [`The Lead Changed ${leads} Times 🤯`, `${leads} Lead Changes In ${SECS} Seconds 🤯`]);
  if (s.how === 'bell' && s.margin <= 1 && mode !== 'feud') one('bell', ['Decided By ONE Territory ⏳', 'It Came Down To The Final Second ⏳']);
  // (2026-11-28, Rellz: "make more clickbait videos ... as many funny creative clickbait ideas") more hooks, each still true
  const has = k => ks.includes(k), st = s.stat || {};
  if (has('emberhold') && has('frostmere')) one('elements', ['FIRE vs ICE: Who Rules The Island? 🔥❄️', 'The Fire Kingdom Met The Ice Kingdom... 🔥❄️']);
  else if (has('tidecrown') && has('emberhold')) one('elements', ['Sea vs Fire: Who Rules The Island? 🌊🔥', 'The Ocean Kingdom vs The Fire Kingdom 🌊🔥']);
  else if (has('stormhowl') && has('verdance')) one('elements', ['Wolves vs The Forest Kingdom 🐺🌳', 'The Wolf Kingdom Wants The Forest 🐺']);
  if (has('hollow')) one('hollow', ['The Skull Kingdom Is Back... 💀', 'Nobody Expected The Skull Kingdom 💀']);
  if (st.captures >= 60) one('captures', [`This Map Changed Hands ${st.captures} Times 🤯`, `${st.captures} Territories Taken In ${SECS} Seconds 😵`]);
  if (st.firstOut != null && st.firstOut < 30) one('firstout', ['One Kingdom Was Gone In Under 30 Seconds 😱', 'Someone Got Wiped Out FAST... 😬']);
  // (2026-11-28, Rellz: "make the videos funnier ... clickbait ... viewer retention") funny hooks, each still true
  const pkw = w => s.log.some(e => e.kind === 'pk' && e.what === w);
  if (pkw('mimic')) one('mimic', ['The Treasure Chest Was A MIMIC 😂', 'Never Trust A Treasure Chest 😂📦']);
  if (pkw('rats')) one('rats', ['RATS Invaded The Map?! 🐀', 'Nobody Invited The Rats 🐀😂']);
  // (2026-11-29: the ghost is a knight who leads a kingdom's first clash, not a kingdom: the titles say so)
  if (pkw('ghost')) one('ghost', ['A GHOST KNIGHT Joined The War 👻', 'A Ghost Knight Led The Charge 👻']);
  if (capFell >= 1) one('landlord', ['Someone Just Got EVICTED From Their Castle 😂', 'New Landlord Just Dropped 🏰😂']);
  if (leads >= 6 && leads < 10) one('chaos', ['Nobody Can Keep The Lead 😂', 'The Lead Keeps Changing And I Can\'t Cope 😭']);
  one('duck', ['There\'s A Golden Duck Hiding On This Map 🦆', 'Find The Golden Duck Before The War Ends 🦆']);
  one('watch', ['Watch The Whole Map Change Colour 🗺️', 'Pick A Colour Before It Starts 🎨', 'Can YOU Predict This Map? 🤔', 'The Last 10 Seconds Are INSANE 🤯']);
  // (2026-12-12, EVOLUTION) the ultimate weapons make the headline, but only one that lands before the Short's cliffhanger
  { const seenBy = s.endT - 2.2, hit = id => s.log.some(e => e.kind === 'evoHit' && e.id === id && e.t < seenBy);
    if (hit('nuke')) one('nuke', ['They Bought A NUKE?! ☢️', 'From Plague Rats To A NUKE ☢️', 'Saved Up Coins For A NUKE ☢️']);
    if (hit('dragon')) one('dragon', ['They Bought A DRAGON 🐉', 'From Fire Arrows To A DRAGON 🐉', 'Saved Up Coins For A DRAGON 🐉']);
    if (s.log.some(e => e.kind === 'evo' && e.id === 'giants' && e.t < seenBy)) one('giants', ['They Bought IRON GIANTS 🛡️', 'Swordsmen To IRON GIANTS In 50 Seconds 🛡️']);
    if (s.evo) one('evolve', ['Every Kingdom Evolves... Who Evolves Best? 🧬', 'Coins, Upgrades, Total War 💰⚔️']); }
  // (2026-12-12, Rellz: "clickbait titles", seo.js) the questions people search and answer, each true and never the result
  one('wouldwin', [`${ks.length} Kingdoms, 1 Island: Who Would Win? 🤔`, `Who Would Win This Island? ${ks.length} Kingdoms Fight 🗺️`, `Which Kingdom Would YOU Pick? 👇`]);
  one('guess', ['Bet You Can\'t Guess Who Wins This Map 🤔', 'Only 1 Kingdom Survives... Guess Which 👑', 'Guess The Winner Before The Bell ⏳']);
  // (2026-12-12) a title posted in the last 60 videos is never used again while another is left (repeats did far worse on
  // the other channels the second time out)
  { const used = new Set(past.slice(-60).map(v => v.title)); for (const c of cands) if (used.has(c[1])) { const alt = cands.find(d => d[0] === c[0] && !used.has(d[1])); if (!alt) c.push('used'); } }
  const unused = cands.filter(c => c[2] !== 'used'), base = unused.length ? unused : cands;
  const fresh = base.filter(c => !recent.has(c[0]));
  const pool = fresh.length ? fresh : base;
  // the strongest true hook first: a betrayal or fallen capitals beat the generic question
  // (2026-11-29: every war has a mimic chest and bomb rats, so their titles are fillers near the end, not headlines)
  const prio = ['nuke', 'dragon', 'betrayal', 'giants', 'elements', 'boss', 'firstout', 'siege', 'ember', 'capitals', 'landlord', 'hill', 'tug', 'captures', 'feud', 'pact', 'wouldwin', 'evolve', 'crown', 'leads', 'guess', 'chaos', 'ghost', 'war', 'three', 'duck', 'mimic', 'rats', 'bell', 'hollow', 'watch'];
  pool.sort((a, b) => prio.indexOf(a[0]) - prio.indexOf(b[0]));
  const [titleKind, title] = pool[0];
  const altTitles = cands.filter(c => c[1] !== title).map(c => c[1]);
  // ----- description and tags (Tower Clash's layout) -----
  // the map's look turns with the slot, skipping any whose bare land could be mistaken for a kingdom in this battle
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const near = (a, b) => { const A = rgb(a), B = rgb(b); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };
  const themeOk = th => ks.every(k => near(D.THEMES[th].ground[0], palettes[D.KINGDOMS[k].colour].c) > 90);
  s.themeKey = [0, 1, 2, 3, 4, 5].map(i => D.THEME_KEYS[(slot + i) % D.THEME_KEYS.length]).find(themeOk) || D.THEME_KEYS[slot % D.THEME_KEYS.length];
  const map = D.THEMES[s.themeKey];
  const related = past.filter(v => v.id).pop();
  const lead = mode === 'feud' && rival
    ? `${names[0]} and ${names[1]} have hated each other since the Crown shattered (${tc(rival.name)}: ${rival.line.toLowerCase()}). ${SECS === 60 ? 'Sixty' : SECS} seconds, one island, every territory a fight. Who takes the land? Call it in the comments before the end!`
    : mode === 'pact' ? `${listOf(names)} wake on the same island, and two of them swear a pact against the other two. Every order is a drag across the map; every territory is a fight. Who rules the island at the bell? Call it in the comments before the end!`
    : mode === 'ember' ? `${names[0]} starts with nothing but its capital. ${listOf(names.slice(1))} start with three territories each. Can the smallest kingdom survive to the bell? Call it in the comments before the end!`
    : mode === 'hill' ? `${listOf(names)} fight over the hill in the middle of the island: hold it for 25 seconds in all and you win at the bell, whatever your land. Who holds it? Call it in the comments before the end!`
    : mode === 'tug' ? `${names[0]} and ${names[1]} pull a rope across the island: every territory pulls it their way, and the side that's losing grows faster. Who takes the land? Call it in the comments before the end!`
    : mode === 'siege' ? `${names[0]} sits behind its walls; ${names[1]} starts bigger and brings battering rams. Can the walls hold? Call it in the comments before the end!`
    : mode === 'boss' ? `${names[0]} is a Titan Empire with a giant capital; ${listOf(names.slice(1))} hold an alliance against it for the first 30 seconds. Who rules the island? Call it in the comments before the end!`
    : mode === 'crown' ? `${listOf(names)} race for the Great Crown in the middle of the island: whoever holds it at the bell counts it as five territories. Who takes it? Call it in the comments before the end!`
    : `${listOf(names)} wake on the same island. Every order is a drag across the map; every territory is a fight. Who rules the island at the bell? Call it in the comments before the end!`;
  // (2026-12-12, seo.js) the hook line first, with the words people search for, then the question, the war in a few lines, why
  // subscribe, and 5 hashtags at the end (research: 3-5)
  const description = SEO.short({
    hook: `🗺️ ${ks.length} kingdoms, 1 island: who would win? A ${Math.round(s.FIGHT || FIGHT)}-second territory war simulation 👑`,
    ask: `💬 Who takes the island? Drop your pick in the comments BEFORE the bell rings!`,
    lines: [`👑 ${lead.replace(/ Call it in the comments before the end!$/, '')}`, '', `Played out on ${tc(map.name)}. Every territory grows troops; kingdoms drag armies across borders to capture land, and armies that clash on a road cancel out. ${M.line}${s.evo ? ' 💰 EVOLUTION: every kingdom earns coins and buys four generations of upgrades — plague, fire or iron, from a disease or fire arrows up to a NUKE, a DRAGON or IRON GIANTS.' : ''} Outcomes from game rules and chance — no real footage, kingdoms are made up.`, '', `🗺️ Kingdoms: ${ks.map((k, i) => `${i ? kName(k).replace(/^The /, 'the ') : kName(k)} ${D.KINGDOMS[k].icon}`).join(' · ')}`],
    cta: SEO.CTA,
    tagsLine: SEO.hashtags(['shorts', 'territoryclash', 'mapgame', 'conquest', 'whowouldwin']),
  });
  const tags = SEO.tags([
    SEO.SEARCH.territory, 'territory clash', ...(s.evo ? ['evolution', 'upgrades', 'nuke'] : []), 'kingdoms', 'strategy game', 'battle simulation', 'capture the map', 'territory battle', 'map war', 'land battle', 'epic conquest', 'clash universe',
    ...names.map(n => n.toLowerCase().replace(/^the /, '')),
    map.name.toLowerCase().replace(/^the /, ''), M.name.toLowerCase(),
    mode === 'feud' ? 'rivals' : mode === 'pact' ? 'alliance betrayal' : mode === 'ember' ? 'underdog battle' : mode === 'crown' ? 'crown battle' : 'kingdom conquest',
  ]);
  // ----- the beat sheet (video time = battle time + PRE) -----
  const sheet = [];
  sheet.push([0, 'FACE-OFF', ks.length === 2 ? `Electric face-off (faceoff.js, as Army/Tower Clash): ${names[0]}'s ${K[0].champion} (top, ${K[0].colour}) vs ${names[1]}'s ${K[1].champion} (bottom, ${K[1].colour}); lightning seam, VS slam. Question: ${M.hook}` : `Crown-split face-off (NEW, faceoff.js variant): the screen splits into ${ks.length} wedges round a centre, each kingdom's champion in a ring on its colour with its crest and motto; lightning down every seam, WAR slams in the middle. Question: ${M.hook}`]);
  sheet.push([2.6, 'THE MAP WAKES', `White flash onto the island (${tc(map.name)}). Capitals raise their banners one by one, kingdom crests over them; READY… (war horn).`]);
  sheet.push([3.7, 'MARCH!', 'MARCH! slams in with each colour slashing across and the war cry (Army Clash\'s charge sound); the first orders draw themselves from every capital.']);
  for (const n of notices) sheet.push([+(n.t + PRE).toFixed(1), n.kind.toUpperCase(), n.text]);
  sheet.push([+((s.how === 'conquest' ? s.endT : (s.FIGHT || FIGHT)) + PRE).toFixed(1), s.how === 'conquest' ? 'CONQUEST' : 'THE BELL', `${s.how === 'conquest' ? 'The last rival falls: CONQUEST! slams in (a boom, not the bell);' : 'The bell tolls;'} the land bar locks; each kingdom's territories tick up one by one beside its crest. ${s.how === 'bell' ? (s.margin === 0 ? 'Level on land: the troop count decides it.' : s.margin === 1 ? 'Decided by a single territory.' : '') : ''}`]);
  sheet.push([+((s.FIGHT || FIGHT) + PRE + 0.8).toFixed(1), 'RESULT (review only)', `${kShort(win)} RULES THE ISLAND · ${K.map((_, k) => `${kShort(ks[k])} ${s.score(k)}`).join(' · ')}${s.how === 'bell' && s.margin === 0 ? ' (level on land, won on troops)' : ''}${mode === 'ember' ? (s.underdogSurvived ? ` · ${kShort(ks[0])} SURVIVED` : ` · ${kShort(ks[0])} FELL`) : ''}`]);
  sheet.push([+((s.FIGHT || FIGHT) + PRE + OUTRO - 0.45).toFixed(1), 'LOOP', 'The borders ink-wash back to the opening map and the frame crossfades into the face-off\'s first frame, so the replay is seamless.']);
  const total = (s.FIGHT || FIGHT) + PRE + OUTRO;
  return { seed: best.seed, tempo: best.tempo, underdogPower: best.up, fight: longFight(mode), drama: +best.d.toFixed(1), mode, kingdoms: ks, theme: s.themeKey, sim: s, notices, sheet, title, titleKind, altTitles, description, tags, thumbT: thumbMoment(s), seconds: total, winner: win, how: s.how, margin: s.margin, rival };
}

module.exports = { makeShort, chooseKingdoms, audition, beats, PRE, OUTRO, tc, kName, kShort, vt, listOf };
