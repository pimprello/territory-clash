// seo.js: titles, descriptions, tags and hashtags written to what gets videos found and clicked (Rellz, 2026-12-12: "increase
// views and subs and impressions can you make descriptions better and especially titles for both longs and shorts i want tags
// and stuff that will make viewers click and clickbait titles do your research first then improve everything"). The same file
// in all three games. Research it follows (December 2026, see SEO.md):
//   - Shorts titles: the mobile feed cuts them at about 40 characters, so the hook goes first and the whole title stays near 60;
//     number-led and "X vs Y" titles do best within a channel; one or two emojis at most; a curiosity gap the video pays off
//     (never a false promise: the viewer leaves, and a swipe-away costs more than a click gains)
//   - descriptions: the first line (about 100 characters) is what search and the "more" fold show, so it carries the hook and
//     the words people search ("who would win", "battle simulation", "tower defense"); then a question to comment on, a few
//     plain lines, a reason to subscribe, and 3 to 5 hashtags at the very end (more dilutes them; past 15 YouTube ignores all)
//   - tags: a small signal, best for alternate spellings and exact search phrases; no filler ("viral", "shorts"), never
//     another game's name, under YouTube's 500-character limit
//   - long-form: titles under ~70 characters, the search words early; the first 3 hashtags show above the title
// Looks only at text: nothing here touches a battle.
'use strict';

// words that say nothing about the video (or game the algorithm's filters): dropped from tags
const JUNK = new Set(['shorts', 'short', 'short video', 'shorts video', 'viral', 'viral shorts', 'viral video', 'viral strategy', 'fyp', 'foryou', 'for you', 'trending', 'trend', 'subscribe', 'like', 'youtube', 'video', 'clash game']);
const EMOJI = /\p{Extended_Pictographic}(️|‍\p{Extended_Pictographic})*/gu;

// a title: spaces tidied, no more than two emojis, cut at a word under max characters (its last emoji kept)
function title(t, max = 62) {
  let s = String(t || '').replace(/\s+/g, ' ').trim();
  let n = 0; s = s.replace(EMOJI, m => (++n <= 2 ? m : '')).replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const lead = (s.match(/^(\p{Extended_Pictographic}(\uFE0F|\u200D\p{Extended_Pictographic})*\s*)+/u) || [''])[0];
  const all = s.slice(lead.length).match(EMOJI) || [], em = all.length ? all[all.length - 1] : '', bare = s.slice(lead.length).replace(EMOJI, '').replace(/\s+/g, ' ').trim();
  let cut = bare.slice(0, max - lead.length - (em ? em.length + 1 : 0)); cut = cut.slice(0, Math.max(cut.lastIndexOf(' '), 20)).replace(/[\s,:;.\-–—]+$/, '');
  return lead + (em ? `${cut} ${em}` : cut);
}

// tags: lower case, no # or symbols YouTube refuses, no filler, no repeats, the most specific first (as given), under 480
// characters by YouTube's count (a tag with a space counts its quotes too)
function tags(list, max = 480) {
  const out = [], seen = new Set(); let len = 0;
  for (let t of list.flat()) {
    t = String(t || '').toLowerCase().replace(/[#<>"",]/g, '').replace(EMOJI, '').replace(/\s+/g, ' ').trim();
    if (!t || t.length > 40 || JUNK.has(t) || seen.has(t)) continue;
    const cost = t.length + (t.includes(' ') ? 2 : 0) + (out.length ? 1 : 0);
    if (len + cost > max) continue;
    seen.add(t); out.push(t); len += cost;
  }
  return out;
}

// hashtags: 3 to 5 of them, the channel's first, as one line
function hashtags(list, n = 5) {
  const out = [];
  for (let h of list.flat()) {
    h = String(h || '').toLowerCase().replace(/^#/, '').replace(/[^\p{L}\p{N}]/gu, '');
    if (h && h.length <= 30 && !out.includes(h)) out.push(h);
    if (out.length >= n) break;
  }
  return out.map(h => '#' + h).join(' ');
}

// a Short's description: the hook line first (search shows it), the question, a few plain lines, why subscribe, the hashtags
function short({ hook, ask, lines = [], extra = [], cta, tagsLine }) {
  return [hook, '', ask, ...(lines.length ? ['', ...lines] : []), ...(extra.filter(Boolean).length ? ['', ...extra.filter(Boolean)] : []), '', cta, '', tagsLine]
    .filter(x => x !== undefined && x !== null).join('\n').replace(/\n{3,}/g, '\n\n').slice(0, 4900);
}

// why subscribe, in one line (true for all three channels: three new Shorts a day and a long battle every three days)
const CTA = '🔔 Subscribe for 3 new battles every day (and a full-length war every 3 days) on Army Clash · Tower Clash · Territory Clash!';

// what people really type, per channel: the words the first line and the tags lead with
const SEARCH = {
  army: ['who would win', 'army battle simulation', 'battle simulator', 'army vs army', 'epic battle simulation', 'war simulation', 'animated battle', 'army battle', 'who wins'],
  tower: ['tower defense', 'tower defence', 'will the base survive', 'tower defense simulation', 'base defense', 'boss fight', 'tower defense game', 'strategy game'],
  territory: ['territory war', 'map war simulation', 'map conquest', 'kingdom war', 'conquest simulation', 'who conquers the map', 'map game', 'strategy simulation', 'who wins'],
};

// a title's kind, read from its words, so every title already posted counts towards which kinds pull views
function kindOf(t) {
  const s = String(t || '');
  if (/^POV\b/i.test(s)) return 'pov';
  if (/who would win/i.test(s)) return 'wouldwin';
  if (/^\d[\d,]*\s+\S+.*\bvs\b/i.test(s)) return 'count';
  if (/\bvs\b/i.test(s) && /\.\.\.|!|\?|\(|\bvs\b[^:]*: /i.test(s.replace(/\p{Extended_Pictographic}/gu, ''))) return 'vshook';
  if (/\bvs\b/i.test(s)) return 'versus';
  if (/\?/.test(s)) return 'question';
  if (/\.\.\./.test(s)) return 'tease';
  return 'claim';
}

// weights from views (stats/views.json): each kind's average views, pulled towards the channel's average by two imaginary videos
// so one lucky video doesn't take over, as a weight between 0.5 and 2.5 (a kind never tried weighs 1.2: new things get a go)
function weights(views, kindOfVideo = v => v.titleKind && !['title', 'clickbait', 'special'].includes(v.titleKind) ? v.titleKind : kindOf(v.title)) {
  const vs = (views || []).filter(v => typeof v.views === 'number'), avg = vs.length ? vs.reduce((a, v) => a + v.views, 0) / vs.length : 0;
  const by = {}; for (const v of vs) { const k = kindOfVideo(v); (by[k] = by[k] || []).push(v.views); }
  return k => { if (!avg) return 1; const a = by[k]; if (!a || !a.length) return 1.2; return Math.max(0.5, Math.min(2.5, ((a.reduce((x, y) => x + y, 0) + 2 * avg) / (a.length + 2)) / avg)); };
}
function readViews(dir) { try { return JSON.parse(require('fs').readFileSync(require('path').join(dir, 'stats', 'views.json'), 'utf8')); } catch (e) { return []; } }

// pick one of [kind, title] by weight, never a title used in the last 40 videos while another is left; r in 0..1
function choose(cands, { recent = [], w = () => 1, r = 0.5 } = {}) {
  const used = new Set(recent.map(x => String(x || '').replace(EMOJI, '').trim().toLowerCase()));
  const fresh = cands.filter(c => !used.has(String(c[1]).replace(EMOJI, '').trim().toLowerCase())), pool = fresh.length ? fresh : cands;
  if (!pool.length) return null;
  const ws = pool.map(c => w(c[0]) * (c[2] ?? 1)), sum = ws.reduce((a, b) => a + b, 0); let x = r * sum, i = 0;
  while (i < pool.length - 1 && x >= ws[i]) { x -= ws[i]; i++; }
  return pool[i];
}

module.exports = { title, tags, hashtags, short, CTA, SEARCH, kindOf, weights, readViews, choose, JUNK };
