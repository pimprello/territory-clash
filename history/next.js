// Decides whether a My History Animated video goes out now, and which one.
//   node history/next.js auto|short|long [--force]   prints go/skip and writes go=, slug=, kind=, left= to GITHUB_OUTPUT
// Rellz, 27 Dec 2026: "Make sure they're uploaded 2 hours apart but right before that, post a long, then ... 3 shorts and repeat":
// one video per slot in rules.schedule.hours (every 3 hours; Rellz, 05:31: "you can generate videos in the 3 hour cooldown then upload"), in the order long, Short, Short, Short, long ... forever, each kind in the order of queue.json.
// The very first video is a long. Later, when a long is due but not finished yet, the next Short takes the slot and the long goes out as soon as it is ready.
// Anything already in posted.json, whatever its status, is never sent again.
'use strict';
const fs = require('fs'), path = require('path');
const R = require('../rules.json'), TZ = 'Europe/London';
const J = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, f), 'utf8')); } catch (e) { if (e.code === 'ENOENT') return d; throw e; } };
const local = d => { const p = {}; for (const x of new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit' }).formatToParts(d)) p[x.type] = x.value; return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) }; };

const MIN_GAP = 140 * 6e4, SHORTS_PER_LONG = 3;
// the start (ms) of the slot we are in: the last full hour, London time, that is in rules.schedule.hours
function slotStart(now) {
  let t = Math.floor(now / 36e5) * 36e5;
  for (let i = 0; i < 48 && !R.schedule.hours.includes(local(new Date(t)).hour); i++) t -= 36e5;
  return t;
}

// have: the file names on the stock branch. Returns { go, why, slug, kind, left }.
function decide({ kind = 'auto', now = new Date(), force = false, queue = J('queue.json', []), posted = J('posted.json', {}), have = [] }) {
  const P = Object.values(posted), count = k => P.filter(p => (p.kind || 'short') === k).length;
  const ready = k => queue.filter(q => (q.kind || 'short') === k && !posted[q.slug] && !q.hold && have.some(f => f === `${q.slug}.mp4` || f.startsWith(`${q.slug}.mp4.`)));
  const due = Math.floor(count('short') / SHORTS_PER_LONG) + 1 > count('long') ? 'long' : 'short';   // L S S S L S S S ...
  let k = kind === 'auto' ? due : kind;
  if (kind === 'auto' && k === 'long' && !ready('long').length && P.length) k = 'short';
  const R_ = ready(k), no = why => ({ go: false, why, kind: k, left: R_.length });
  if (!R.history || !R.history.on) return no('paused (rules.history.on is false)');
  if (!force) {
    const last = Math.max(0, ...P.map(p => Date.parse(p.at || p.day + 'T23:59:59Z'))), slot = slotStart(+now);
    if (last >= slot) return no(`the ${local(new Date(slot)).hour}:00 slot already has its video`);
    if (now - last < MIN_GAP) return no('the last video went out less than 140 minutes ago');
    if (now - slot > 45 * 6e4 && now - last < 4 * 36e5) return no('waiting for the next slot, so the videos stay on the full hour');   // a slot missed for hours is filled at once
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
