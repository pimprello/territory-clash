// The voices of the big characters (2026-12-08, Rellz: "create a sound profile for all titans make their voice appropriate to
// whatever titan they are so that when they send a speech bubble in tower clash we can hear them and in army clash or territory
// they can talk"). The same file in all three games.
//
// Every titan and boss (Army Clash's titans, Tower Clash's bosses) and every kingdom's champion (Territory Clash) has a voice
// profile: a blend of Kokoro neural voices, a speed, a pitch and an effects chain that fits what it is (a stone golem rumbles in a
// cave, the magma colossus crackles and growls, the glacier behemoth has an icy shimmer, the bone colossus is hollow with a whisper
// under it, the hydra speaks with three heads at once, the walking cathedral is a choir in a church). sfx/make_titans.py reads the
// lines below (node titans.js prints them) and writes sfx/titans/<who>-<moment><n>.wav; each game shows the same words in a
// speech bubble while the line plays, so what you read is what you hear.
//
// Moments: taunt (a boss walks in / a titan joins the fight), kill (it has just crushed a few), hurt (half its health gone),
// fall (it falls); Territory's champions: duel, siege, roll (a run of captures), fall (its capital falls), win (a duel won).
// Looks and sound only: the battles never read any of this.
'use strict';

// voice profiles: Kokoro voices and weights, speed, pitch (semitones) and the effects chain in make_titans.py
const VOICES = {
  stone:   { mix: [['am_onyx', 0.6], ['am_fenrir', 0.4]], speed: 0.82, semis: -7, fx: 'stone' },     // golems, fortresses: a rumbling cave
  giant:   { mix: [['am_fenrir', 0.6], ['bm_george', 0.4]], speed: 0.84, semis: -5, fx: 'giant' },    // giants, cyclops, the titan: a booming chest
  bone:    { mix: [['bm_lewis', 0.6], ['am_echo', 0.4]], speed: 0.86, semis: -4, fx: 'bone' },       // the bone colossus: hollow, a whisper under it
  fire:    { mix: [['am_onyx', 0.7], ['am_michael', 0.3]], speed: 0.86, semis: -6, fx: 'fire' },     // the magma colossus: a crackling growl
  ice:     { mix: [['bm_daniel', 0.6], ['am_echo', 0.4]], speed: 0.85, semis: -4, fx: 'ice' },       // the glacier behemoth: an icy shimmer
  storm:   { mix: [['am_fenrir', 0.7], ['bm_fable', 0.3]], speed: 0.86, semis: -5, fx: 'storm' },    // the storm colossus: thunder in the echo
  acid:    { mix: [['am_puck', 0.5], ['am_onyx', 0.5]], speed: 0.9, semis: -6, fx: 'acid' },         // the acid leviathan: a bubbling gurgle
  hydra:   { mix: [['am_fenrir', 0.5], ['am_echo', 0.5]], speed: 0.9, semis: -4, fx: 'hydra' },      // three heads at once
  beast:   { mix: [['am_onyx', 0.5], ['am_fenrir', 0.5]], speed: 0.88, semis: -6, fx: 'beast' },     // ironhorn, mammoths, elephants: a growl
  spider:  { mix: [['bf_isabella', 0.6], ['af_nicole', 0.4]], speed: 0.9, semis: 1, fx: 'spider' },  // the spider queen: a hissing whisper
  cosmic:  { mix: [['am_echo', 0.6], ['am_onyx', 0.4]], speed: 0.82, semis: -9, fx: 'cosmic' },     // the star eater: from the void
  holy:    { mix: [['bm_fable', 0.5], ['bm_george', 0.5]], speed: 0.84, semis: -3, fx: 'holy' },     // the walking cathedral: a choir
  wood:    { mix: [['bm_george', 0.7], ['am_onyx', 0.3]], speed: 0.78, semis: -7, fx: 'wood' },      // the worldroot: slow, creaking
  knight:  { mix: [['bm_daniel', 0.6], ['am_onyx', 0.4]], speed: 0.86, semis: -4, fx: 'knight' },   // the dread knight: a voice in a helmet
  gravity: { mix: [['am_onyx', 0.7], ['am_echo', 0.3]], speed: 0.82, semis: -8, fx: 'gravity' },    // the gravity tyrant: bending space
  swarm:   { mix: [['am_adam', 0.5], ['am_michael', 0.5]], speed: 0.92, semis: -2, fx: 'swarm' },    // the thousand-man: many voices
  fraud:   { mix: [['am_puck', 0.7], ['am_eric', 0.3]], speed: 1.02, semis: 0, fx: 'room' },         // the immortal fraud: smug, in a small room
  // Territory Clash's champions
  pyro:        { mix: [['am_michael', 0.6], ['am_puck', 0.4]], speed: 0.95, semis: -1, fx: 'fire' },
  frostwitch:  { mix: [['bf_emma', 0.6], ['af_nicole', 0.4]], speed: 0.9, semis: 0, fx: 'ice' },
  druid:       { mix: [['bm_fable', 0.7], ['bm_lewis', 0.3]], speed: 0.88, semis: -2, fx: 'wood' },
  royalguard:  { mix: [['bm_george', 0.7], ['bm_daniel', 0.3]], speed: 0.9, semis: -1, fx: 'knight' },
  assassin:    { mix: [['bf_lily', 0.6], ['af_nicole', 0.4]], speed: 0.92, semis: -1, fx: 'whisper' },
  musketeer:   { mix: [['am_eric', 0.6], ['am_puck', 0.4]], speed: 0.98, semis: 0, fx: 'room' },
  knight:      { mix: [['bm_daniel', 0.6], ['am_onyx', 0.4]], speed: 0.86, semis: -4, fx: 'knight' },
  paladin:     { mix: [['bm_fable', 0.6], ['bm_george', 0.4]], speed: 0.88, semis: -2, fx: 'holy' },
  berserker:   { mix: [['am_fenrir', 0.7], ['am_onyx', 0.3]], speed: 0.95, semis: -3, fx: 'beast' },
  stormcaller: { mix: [['bf_alice', 0.6], ['af_sky', 0.4]], speed: 0.9, semis: 0, fx: 'storm' },
  duelist:     { mix: [['bm_lewis', 0.6], ['am_eric', 0.4]], speed: 1.0, semis: 0, fx: 'room' },
  lich:        { mix: [['bm_lewis', 0.5], ['am_echo', 0.5]], speed: 0.82, semis: -5, fx: 'bone' },
};

// who speaks with which voice: [voice, lines]; lines per moment (the bubble shows them in capitals)
const L = (taunt, kill, hurt, fall) => ({ taunt, kill, hurt, fall });
const CAST = {
  giant:          ['giant', L(['Fee fi fo fum!', 'Out of my way, little ones!', 'I will step on you!'], ['Squashed!', 'Too small!'], ['That tickles!'], ['Timber...'])],
  elephant:       ['beast', L(['Make way for the herd!', 'Hear me trumpet!', 'I never forget!'], ['Trampled!', 'Stomp!'], ['You will regret that!'], ['The herd... remembers...'])],
  bonecolossus:   ['bone', L(['Your bones will join mine.', 'I rise from a thousand graves.', 'Join the dead!'], ['Another for the pile.', 'Rattle and fall!'], ['Bones mend!'], ['Back to dust...'])],
  cyclops:        ['giant', L(['I see you!', 'One eye is all I need!', 'Nowhere to hide!'], ['Got you!', 'Smashed!'], ['My eye!'], ['Darkness...'])],
  golem:          ['stone', L(['Stone does not fear you.', 'I am the mountain.', 'Crumble before me!'], ['Crushed to gravel!', 'Flattened!'], ['Cracks... only cracks.'], ['I return to the earth...'])],
  hydra:          ['hydra', L(['Three heads! Three bites!', 'Cut one, two grow back!', 'We are hungry!'], ['Delicious!', 'More!'], ['We will grow back!'], ['All... our heads...'])],
  titan:          ['giant', L(['I was here before your kings.', 'Kneel to the titan!', 'I am ancient. You are nothing.'], ['Insects!', 'Like dust!'], ['Impossible!'], ['The ancient one... falls...'])],
  fortress:       ['stone', L(['My walls walk!', 'Knock all you like!', 'You cannot breach me!'], ['Walls win!', 'Crushed!'], ['My walls crack!'], ['The fortress... falls...'])],
  thousandman:    ['swarm', L(['We are a thousand!', 'Many hands, one fist!', 'Count us if you can!'], ['Together!', 'Again!'], ['We scatter!'], ['We... are... done...'])],
  immortal:       ['fraud', L(['I cannot die. Probably.', 'Immortal! Mostly!', 'Fear the immortal one!'], ['Told you!', 'Undefeated!'], ['That was a scratch!'], ['Okay, I lied!'])],
  mammoth:        ['beast', L(['Ice age is back!', 'Feel the tusks!', 'The cold made me strong!'], ['Trampled!', 'Gored!'], ['You dare?'], ['The herd... moves on...'])],
  stareater:      ['cosmic', L(['I have eaten stars.', 'Your world is a snack.', 'Look up. I am coming.'], ['Consumed.', 'Swallowed whole.'], ['The void... hungers...'], ['Back... into the dark...'])],
  cathedral:      ['holy', L(['Hear the bells toll!', 'Repent!', 'The heavens march with me!'], ['Smite them!', 'Judgement!'], ['My bells crack!'], ['The bells... fall silent...'])],
  worldroot:      ['wood', L(['Older than your kingdoms.', 'My roots run deep.', 'The forest walks.'], ['Into the soil!', 'Roots take you!'], ['My bark splits!'], ['I return... to the seed...'])],
  livingfortress: ['stone', L(['The castle is alive!', 'Storm me if you dare!', 'My gates bite!'], ['Crushed!', 'Walled in!'], ['My towers shake!'], ['The castle... crumbles...'])],
  magmacolossus:  ['fire', L(['Everything burns!', 'Feel the heat!', 'I am the volcano!'], ['Ashes!', 'Melted!'], ['You only stoke the fire!'], ['The fire... goes out...'])],
  glaciergiant:   ['ice', L(['Winter is here.', 'Freeze!', 'Your blood will turn to ice.'], ['Frozen solid!', 'Shattered!'], ['I do not melt!'], ['The ice... breaks...'])],
  stormcolossus:  ['storm', L(['Hear the thunder!', 'The storm has come!', 'Lightning strikes twice!'], ['Struck down!', 'Thunderstruck!'], ['The storm grows!'], ['The storm... passes...'])],
  acidwyrm:       ['acid', L(['I will dissolve you.', 'Rise from the deep!', 'Taste the acid!'], ['Dissolved!', 'Melted away!'], ['You burn yourselves!'], ['Back... to the deep...'])],
  ironhorn:       ['beast', L(['Charge!', 'My horn is iron!', 'Nothing stops the ironhorn!'], ['Gored!', 'Rammed!'], ['Still standing!'], ['The horn... breaks...'])],
  siegegolem:     ['stone', L(['Your walls are mine.', 'Siege mode, engaged.', 'Boulders incoming!'], ['Demolished!', 'Rubble!'], ['Systems cracking!'], ['Shutting... down...'])],
  spiderqueen:    ['spider', L(['Come into my web.', 'My children are hungry.', 'So many legs, so little time.'], ['Wrapped up!', 'Caught!'], ['My web tears!'], ['My children... avenge me...'])],
  gravitytyrant:  ['gravity', L(['Everything falls to me.', 'Feel the weight of the world.', 'Kneel. You have no choice.'], ['Crushed flat!', 'Pulled in!'], ['Space bends back!'], ['The weight... lifts...'])],
  deathknight:    ['knight', L(['I ride for death.', 'Your end has come.', 'None escape the dread knight.'], ['Fall!', 'Another soul!'], ['I do not bleed!'], ['Death... claims... me...'])],
};
// Territory Clash's champions (by the kingdom's champion type)
const T = (duel, siege, roll, fall, win) => ({ duel, siege, roll, fall, win });
const CHAMPS = {
  pyro:        T(['Burn bright, burn first!'], ['Hold the fire!'], ['Watch it burn!'], ['My flame... dies...'], ['Ashes!']),
  frostwitch:  T(['The cold waits for you.'], ['Freeze the gates!'], ['Winter spreads!'], ['The ice... melts...'], ['Frozen!']),
  druid:       T(['Root, then reach!'], ['The roots hold!'], ['The forest grows!'], ['The grove... burns...'], ['Back to the earth!']),
  royalguard:  T(['Every sword has a price!'], ['Guard the throne!'], ['More gold for the crown!'], ['The throne... is lost...'], ['Paid in full!']),
  assassin:    T(['Smile, then strike.'], ['They are at the walls.'], ['Quiet and quick.'], ['They saw me coming...'], ['Too slow.']),
  musketeer:   T(['The sea remembers!'], ['All hands to the walls!'], ['Plunder ahoy!'], ['Abandon ship!'], ['Ha! Too easy!']),
  knight:      T(['Nothing gets past the wall!'], ['Shields up!'], ['Onward!'], ['The wall... has fallen...'], ['Yield!']),
  paladin:     T(['Dawn comes for everyone!'], ['The light holds!'], ['Glory to the dawn!'], ['The sun... sets...'], ['Justice!']),
  berserker:   T(['Take it and run!'], ['Let them come!'], ['More! More!'], ['Not like this!'], ['Weak!']),
  stormcaller: T(['The pack never sleeps!'], ['Call the storm!'], ['Ride the storm!'], ['The storm... is gone...'], ['Struck down!']),
  duelist:     T(['Honour before land!'], ['En garde!'], ['Touché!'], ['A fair fight... lost...'], ['Touché!']),
  lich:        T(['We were kings once.'], ['The dead defend us.'], ['The dead march on.'], ['Not again...'], ['Join the dead.']),
};

const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
// every line, with its file name (sfx/titans/<who>-<moment><n>.wav)
function all() {
  const out = [];
  for (const [who, [voice, M]] of Object.entries(CAST)) for (const [m, arr] of Object.entries(M)) arr.forEach((text, i) => out.push({ who, voice, moment: m, n: i + 1, text, file: `titans/${who}-${m}${i + 1}.wav` }));
  for (const [who, M] of Object.entries(CHAMPS)) for (const [m, arr] of Object.entries(M)) arr.forEach((text, i) => out.push({ who, voice: who, moment: m, n: i + 1, text, file: `titans/${who}-${m}${i + 1}.wav` }));
  return out;
}
// a line for a character and a moment, picked by a number (any integer: the caller's own dice or hash); null if it has none
function line(who, moment, pick = 0) {
  const C = CAST[who], arr = C ? C[1][moment] : CHAMPS[who] ? CHAMPS[who][moment] : null;
  if (!arr || !arr.length) return null;
  const i = ((Math.floor(pick) % arr.length) + arr.length) % arr.length;
  return { who, moment, text: arr[i], caps: arr[i].toUpperCase(), file: `titans/${who}-${moment}${i + 1}.wav` };
}
const has = who => !!(CAST[who] || CHAMPS[who]);

// a comic speech bubble (the same look in every game): white, black rim, a tail pointing at the speaker below (up = false: the
// bubble under the speaker, tail pointing up). x, y: the bubble's centre; tx: the tail's x; k: 0..1 pop-in; a: alpha.
// font: (size, weight) => css font string. Returns the bubble's width.
function drawBubble(ctx, x, y, text, { font, k = 1, a = 1, tx = x, up = true, ink = '#0B0E16', fill = '#FFFFFF', size = 26, maxW = 420, accent = null } = {}) {
  ctx.save(); ctx.font = font(size, 800);
  let s = size; while (ctx.measureText(text).width > maxW - 36 && s > 16) { s -= 1; ctx.font = font(s, 800); }
  const tw = ctx.measureText(text).width, w = tw + 36, h = Math.round(s * 1.9), z = k < 1 ? 0.4 + 0.6 * (1 + 2.70158 * Math.pow(k - 1, 3) + 1.70158 * Math.pow(k - 1, 2)) : 1;
  ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(z, z);
  const r = Math.min(18, h / 2), sy = up ? 1 : -1, ox = Math.max(-w / 2 + 22, Math.min(w / 2 - 22, tx - x));
  const shape = () => { ctx.beginPath(); ctx.moveTo(-w / 2 + r, -h / 2); ctx.arcTo(w / 2, -h / 2, w / 2, h / 2, r); ctx.arcTo(w / 2, h / 2, -w / 2, h / 2, r); ctx.arcTo(-w / 2, h / 2, -w / 2, -h / 2, r); ctx.arcTo(-w / 2, -h / 2, w / 2, -h / 2, r); ctx.closePath(); };
  // (a soft shadow falls down and to the right, from the sun on the upper left)
  ctx.save(); ctx.translate(4, 5); shape(); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fill(); ctx.restore();
  shape(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = accent || ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ox - 10, sy * (h / 2 - 2)); ctx.lineTo(ox + 4, sy * (h / 2 + 18)); ctx.lineTo(ox + 12, sy * (h / 2 - 2)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  ctx.beginPath(); ctx.moveTo(ox - 10, sy * h / 2); ctx.lineTo(ox + 4, sy * (h / 2 + 18)); ctx.lineTo(ox + 12, sy * h / 2); ctx.strokeStyle = accent || ink; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = ink; ctx.fillText(text, 0, 2);
  ctx.restore();
  return w;
}

// how long each line is (seconds), written by make_titans.py
let LENS = null;
function lenOf(file) {
  if (!LENS) { try { LENS = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'sfx', 'titans', 'lens.json'), 'utf8')); } catch (e) { LENS = {}; } }
  return LENS[String(file).replace(/^titans\//, '')] || 0;
}
// whether a line's sound exists (a character added to the list before its voice was made stays silent and bubble-less)
function ready(file) { return lenOf(file) > 0; }

// a talker: one character speaking at a time, at most `max` lines a video, `gap` seconds apart (the battle clock), none before
// `from`, and none still up at quietAt (the moment the Short freezes on its cliffhanger: a line must end `quiet` seconds before). say() returns the line said (the caller plays its
// sound: { file, len } at that moment) or null; draw() puts the bubble over the speaker, following it, inside the phone-safe area.
function talker({ font, max = 3, gap = 7, from = 2.5, quiet = 0.3, minDur = 2.2, pad = 0.6, safe = null, top = 250, bottom = 1480, size = 26 } = {}) {
  const S = { cur: null, last: -99, n: 0, said: [] };
  return {
    get n() { return S.n; }, said: S.said,
    busy(now) { return !!(S.cur && now < S.cur.end); },
    can(now, quietAt) { return !(S.cur && now < S.cur.end) && S.n < max && now - S.last >= gap && now >= from && !(quietAt != null && now > quietAt - quiet - 1); },
    say(u, who, moment, now, pick = 0, quietAt = null, at = null) {
      if (!this.can(now, quietAt)) return null;
      const l = line(who, moment, pick); if (!l || !ready(l.file)) return null;
      const len = lenOf(l.file), d = Math.max(minDur, len + pad);
      if (quietAt != null && now + d > quietAt - quiet) return null;
      S.cur = { u, l, t0: now, end: now + d, len, at: at || null }; S.last = now; S.n++; S.said.push(`${who}:${moment}`);
      return { file: l.file, len, text: l.caps, plain: l.text, who, moment };
    },
    // place(u, cur) => { x, y } in world units (the speaker's head); draws in the world pass, under the screen's UI
    draw(ctx, now, place, rs = 1) {
      const c = S.cur; if (!c || now > c.end || now < c.t0) return;
      const k = now - c.t0, a = Math.min(1, k / 0.12, (c.end - now) / 0.3), pop = Math.min(1, k / 0.25);
      const p = place(c.u, c); if (!p) return;
      let x = p.x, y = p.y - 44, up = true;
      // keep it on the phone: in screen pixels, between y 250 and 1480, 90 px in from the sides, out of the like/comment column
      const m = ctx.getTransform(), flat = m.b === 0 && m.c === 0 && m.a > 0;
      if (flat && safe !== false) {
        ctx.save(); ctx.font = font(size, 800); const w = Math.min(420, ctx.measureText(c.l.caps).width + 36); ctx.restore();
        const sx = (m.a * x + m.e) / rs, sy = (m.d * y + m.f) / rs, half = w / 2 * m.a / rs;
        let nx = sx, ny = sy;
        if (ny < top + 30) { ny = (m.d * (p.y + (p.r || 20) + 60) + m.f) / rs; up = false; }
        ny = Math.max(top + 30, Math.min(bottom, ny));
        const right = ny > 880 ? 860 : 990; nx = Math.max(90 + half, Math.min(right - half, nx));
        x = (nx * rs - m.e) / m.a; y = (ny * rs - m.f) / m.d;
      }
      drawBubble(ctx, x, y, c.l.caps, { font, k: pop, a, tx: p.x, up, size });
    },
  };
}

module.exports = { VOICES, CAST, CHAMPS, all, line, has, drawBubble, slug, lenOf, ready, talker };
if (require.main === module) process.stdout.write(JSON.stringify({ voices: VOICES, lines: all() }));
