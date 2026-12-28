// Decides whether a My History Animated video goes out now, and which one.
//   node history/next.js auto|short|long [--force]   prints go/skip and writes go=, slug=, kind=, left=, reserve= to GITHUB_OUTPUT
// THE PACE (Rellz, 28 Dec 2026: "I think we upload too many videos a day. That could be what's going on ... Just do whatever is the best."):
// one Short a day at rules.history.shortAt, and after every third Short one long at rules.history.longAt (London time). Dials in rules.json:
// "history": { "on", "shortAt": [17], "longAt": [12], "shortsPerLong": 3 }. This replaces one every 30 minutes and one every 3 hours (27 Dec).
// Why: 16 went out on 27 Dec and got 3 views each (median) while 269 other history Shorts from the same hours got 1,097; small history channels that took off post 0.7 a day.
// The order stays long, Short, Short, Short, long ... for ever (Rellz, 27 Dec, 10:31). A long that is not finished never stops the daily Short.
// Within a kind: the lowest "rank" in queue.json first (no rank = 100), then the order of the file. Anything in posted.json, whatever its status, is never sent again.
// Videos in the old look or with the old voice (28 Dec 2026, "old" in queue.json): "remake" = a better film with the same name is coming, so this one never goes up; "reserve" = a Short that
// goes up only when no new one is ready and none has gone up for 40 hours. A day without a video costs nothing; an old one in place of its own remake would waste the story.
// As soon as a video has a "voice" it counts as new.
'use strict';
const fs = require('fs'), path = require('path');
const R = require('../rules.json'), TZ = 'Europe/London';
const J = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, f), 'utf8')); } catch (e) { if (e.code === 'ENOENT') return d; throw e; } };
const local = d => { const p = {}; for (const x of new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit' }).formatToParts(d)) p[x.type] = x.value; return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) }; };

const H = R.history || {}, AT = { short: H.shortAt || [17], long: H.longAt || [12] }, SHORTS_PER_LONG = H.shortsPerLong || 3, GAP = 4 * 36e5;   // never two videos within 4 hours
const RESERVE = 40 * 36e5, old = q => (q.voice ? '' : q.old || '');
const LATE = { short: 6, long: 4 };   // hours a missed time can still be filled the same day; after that it waits for the next day
// a video without a thumbnail in history/thumbs never goes up
const thumb = s => { try { const n = fs.statSync(path.join(__dirname, 'thumbs', `${s}.jpg`)).size; return n > 5000 && n <= 2e6; } catch (e) { return false; } };
// have: the file names on the stock branch. Returns { go, why, slug, kind, left }.
function decide({ kind = 'auto', now = new Date(), force = false, queue = J('queue.json', []), posted = J('posted.json', {}), have = [] }) {
  const P = Object.values(posted), count = k => P.filter(p => (p.kind || 'short') === k).length;
  const all = k => queue.filter(q => (q.kind || 'short') === k && !posted[q.slug] && !q.hold && old(q) !== 'remake' && thumb(q.slug) && have.some(f => f === `${q.slug}.mp4` || f.startsWith(`${q.slug}.mp4.`)))
    .map((q, i) => [q, i]).sort((a, b) => (a[0].rank ?? 100) - (b[0].rank ?? 100) || a[1] - b[1]).map(x => x[0]);
  const when = p => Date.parse(p.at || p.day + 'T23:59:59Z'), today = local(now);
  const quiet = now - Math.max(0, ...P.filter(p => (p.kind || 'short') === 'short').map(when)) >= RESERVE;   // no Short for 40 hours
  const ready = k => { const R = all(k), fresh = R.filter(q => !old(q)); return fresh.length || quiet || force ? (fresh.length ? fresh : R) : []; };
  // has a time for this kind come round today that is not used yet? (a video sent by hand earlier that day counts too)
  const open = k => { const h = AT[k].filter(x => x <= today.hour); return h.length > P.filter(p => (p.kind || 'short') === k && local(new Date(when(p))).day === today.day).length && today.hour < h[h.length - 1] + LATE[k]; };
  const due = Math.floor(count('short') / SHORTS_PER_LONG) + 1 > count('long') ? 'long' : 'short';   // L S S S L S S S ...
  // the long's time comes round only when three Shorts have gone out since the last one; the Short's time comes every day
  let k = kind === 'auto' ? (due === 'long' && open('long') && ready('long').length ? 'long' : 'short') : kind;
  const R_ = ready(k), no = why => ({ go: false, why, kind: k, left: R_.length });
  if (!R.history || !R.history.on) return no('paused (rules.history.on is false)');
  if (!force) {
    const last = Math.max(0, ...P.map(when));
    if (!open(k)) return no(`the next Short goes up at ${AT.short.map(h => h + ':00').join(', ')}${due === 'long' ? `, the next long at ${AT.long.map(h => h + ':00').join(', ')}` : ''} (London)`);
    if (now - last < GAP) return no(`the last one went up less than ${GAP / 36e5} hours ago`);
  }
  if (!R_.length) return no(all(k).length ? `no new ${k} is finished; the ${all(k).length} in the old look go up only after 40 hours without one` : `no ${k} is ready (in queue.json, not on hold, and its video on the stock branch)`);
  return { go: true, why: `${k}: ${R_[0].slug}${old(R_[0]) ? ' (from the reserve)' : ''}`, slug: R_[0].slug, kind: k, left: R_.length - 1, reserve: !!old(R_[0]) };
}
if (require.main === module) {
  const have = (process.env.STOCK_FILES || '').split(/\s+/).filter(Boolean);
  const d = decide({ kind: ['long', 'short'].includes(process.argv[2]) ? process.argv[2] : 'auto', force: process.argv.includes('--force'), have });
  console.log(`${d.go ? 'go' : 'skip'}: ${d.why}; ${d.left} left after this`);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `go=${d.go ? 'yes' : 'no'}\nslug=${d.slug || ''}\nkind=${d.kind}\nleft=${d.left}\nreserve=${d.reserve ? 'yes' : 'no'}\n`);
}
module.exports = { decide, AT };
