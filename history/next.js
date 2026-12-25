// Decides whether a My History Animated video goes out now, and which one.
//   node history/next.js short|long [--force]   prints go/skip and writes go=, slug= to GITHUB_OUTPUT
// A Short goes out at rules.schedule.hours, a long every rules.long.everyDays days at rules.long.hour (London time).
// Anything already in posted.json, whatever its status, is never sent again.
'use strict';
const fs = require('fs'), path = require('path');
const R = require('../rules.json'), TZ = 'Europe/London';
const J = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, f), 'utf8')); } catch (e) { if (e.code === 'ENOENT') return d; throw e; } };
const local = d => { const p = {}; for (const x of new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit' }).formatToParts(d)) p[x.type] = x.value; return { day: `${p.year}-${p.month}-${p.day}`, hour: Number(p.hour) }; };

// have: the file names on the stock branch. Returns { go, why, slug, left }.
function decide({ kind, now = new Date(), force = false, queue = J('queue.json', []), posted = J('posted.json', {}), have = [] }) {
  const l = local(now);
  const ready = queue.filter(q => (q.kind || 'short') === kind && !posted[q.slug] && !q.hold && have.some(f => f === `${q.slug}.mp4` || f.startsWith(`${q.slug}.mp4.`)));
  const no = why => ({ go: false, why, left: ready.length });
  if (!R.history || !R.history.on) return no('paused (rules.history.on is false)');
  if (!force) {
    if (Object.values(posted).some(p => p.kind === kind && p.day === l.day)) return no(`a ${kind} already went out today (${l.day})`);
    if (kind === 'short') { if (!R.schedule.hours.some(h => l.hour >= h)) return no(`before today's slot (${R.schedule.hours.join(', ')}:00)`); }
    else {
      const n = Math.round((Date.parse(l.day) - Date.parse(R.long.from)) / 864e5);
      if (n < 0 || n % R.long.everyDays) return no(`${l.day} is not a long-form day`);
      if (l.hour < R.long.hour) return no(`before ${R.long.hour}:00`);
    }
  }
  if (!ready.length) return no(`no ${kind} is ready (in queue.json, not on hold, and its video on the stock branch)`);
  return { go: true, why: `${kind}: ${ready[0].slug}`, slug: ready[0].slug, left: ready.length - 1 };
}
if (require.main === module) {
  const have = (process.env.STOCK_FILES || '').split(/\s+/).filter(Boolean);
  const d = decide({ kind: process.argv[2] === 'long' ? 'long' : 'short', force: process.argv.includes('--force'), have });
  console.log(`${d.go ? 'go' : 'skip'}: ${d.why}; ${d.left} left after this`);
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `go=${d.go ? 'yes' : 'no'}\nslug=${d.slug || ''}\nleft=${d.left}\n`);
}
module.exports = { decide };
