// Decides whether a My History Animated video goes out now, and which one.
//   node history/next.js auto|short|long [--force]   prints go/skip and writes go=, slug=, kind=, left= to GITHUB_OUTPUT
// Rellz, 27 Dec 2026: "Make sure they're uploaded 2 hours apart but right before that, post a long, then ... 3 shorts and repeat":
// one video 30 minutes after the last one (3 hours once the updated batch is out), whatever the clock says (Rellz, 27 Dec, 08:48: "Keep uploading the rest but this time 30 minutes apart"; before that 3 hours, 05:31: "you can generate videos in the 3 hour cooldown then upload"; an "upload now" starts the wait again), in the order long, Short, Short, Short, long ... forever, each kind in the order of queue.json.
// The very first video is a long. Rellz, 27 Dec, 10:31: "3 shorts were posted now it's time for a long, then 3 more ... for ever": when a long is due but not finished, the Shorts wait for it. Only after 12 hours with nothing posted (the generator is stuck) does a Short go out instead.
// Anything already in posted.json, whatever its status, is never sent again.
'use strict';
const fs = require('fs'), path = require('path');
const R = require('../rules.json'), TZ = 'Europe/London';
const J = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, f), 'utf8')); } catch (e) { if (e.code === 'ENOENT') return d; throw e; } };
const local = d => { const p = {}; for (const x of new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit' }).formatToParts(d)) p[x.type] = x.value; return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) }; };

// Rellz, 27 Dec 2026, after 08:55: "Do 3 hours apart after all updated videos are out": 30 minutes while a video of the updated batch is ready, 3 hours after that.
// (He also wants 2 hours apart later: then SLOW becomes 118 minutes.)
const BATCH = ['caesar', 'samurai', 'moonpen', 'beer', 'anne-frank', 'napoleon-short', 'napoleon-elba', 'napoleon-rabbits', 'genghis-khan-tomb', 'genghis-khan-jebe', 'mansa-musa-gold', 'mongol-post', 'cleopatra-moon'];
const FAST = 28 * 6e4, SLOW = 178 * 6e4, SHORTS_PER_LONG = 3;
// a video without a thumbnail in history/thumbs never goes up
const thumb = s => { try { const n = fs.statSync(path.join(__dirname, 'thumbs', `${s}.jpg`)).size; return n > 5000 && n <= 2e6; } catch (e) { return false; } };
// have: the file names on the stock branch. Returns { go, why, slug, kind, left }.
function decide({ kind = 'auto', now = new Date(), force = false, queue = J('queue.json', []), posted = J('posted.json', {}), have = [] }) {
  const P = Object.values(posted), count = k => P.filter(p => (p.kind || 'short') === k).length;
  const ready = k => queue.filter(q => (q.kind || 'short') === k && !posted[q.slug] && !q.hold && thumb(q.slug) && have.some(f => f === `${q.slug}.mp4` || f.startsWith(`${q.slug}.mp4.`)));
  const due = Math.floor(count('short') / SHORTS_PER_LONG) + 1 > count('long') ? 'long' : 'short';   // L S S S L S S S ...
  let k = kind === 'auto' ? due : kind;
  if (kind === 'auto' && k === 'long' && !ready('long').length && P.length && now - Math.max(...P.map(p => Date.parse(p.at || p.day + 'T23:59:59Z'))) > 12 * 36e5) k = 'short';
  const R_ = ready(k), no = why => ({ go: false, why, kind: k, left: R_.length });
  if (!R.history || !R.history.on) return no('paused (rules.history.on is false)');
  if (!force) {
    const COOLDOWN = ['long', 'short'].some(x => ready(x).some(q => BATCH.includes(q.slug))) ? FAST : SLOW;
    const last = Math.max(0, ...P.map(p => Date.parse(p.at || p.day + 'T23:59:59Z')));
    if (now - last < COOLDOWN) return no(`cooling down: the next one goes up at ${new Date(last + COOLDOWN).toLocaleTimeString('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit' })}`);
  }
  if (!R_.length) return no(`no ${k} is ready (in queue.json, not on hold, and its video on the stock branch)`);
  return { go: true, why: `${k}: ${R_[0].slug}`, slug: R_[0].slug, kind: k, left: R_.length - 1 };
}
if (require.main === module) {
  const have = (process.env.STOCK_FILES || '').split(/\s+/).filter(Boolean);
  const d = decide({ kind: ['long', 'short'].includes(process.argv[2]) ? process.argv[2] : 'auto', force: process.argv.includes('--force'), have });
  console.log(`${d.go ? 'go' : 'skip'}: ${d.why}; ${d.left} left after this`);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `go=${d.go ? 'yes' : 'no'}\nslug=${d.slug || ''}\nkind=${d.kind}\nleft=${d.left}\n`);
}
module.exports = { decide };
