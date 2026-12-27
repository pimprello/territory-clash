// No video without its thumbnail (Rellz, 27 Dec 2026, 14:10: "don't ever let a video upload without a thumbnail").
// What went wrong: every video sent its thumbnail 4 times, YouTube has a limit on that per channel ("uploaded too many thumbnails recently", 429),
// and a thumbnail sent before YouTube has finished processing a Short is replaced by a frame of the video.
// So now: a video goes up private with a time to go public (history/prepare.js PUBLIC_IN), its thumbnail is sent once, after processing (upload.js), and only then do people see it.
// YouTube took about 100 thumbnails in a day (26-27 Dec 2026), then only one now and then. thumblog.json keeps the times of the ones it took; no upload starts
// when 80 went out in the last 24 hours, or when YouTube's last answer was no.
//   node history/thumbs.js before    before every upload: checks the pictures YouTube shows for the last videos, puts right the ones that are missing (posted.json thumb "missing").
//                                    Writes ok=yes|no to GITHUB_OUTPUT: "no" = nothing is uploaded now, the video waits.
//   GO=yes|no: is a video about to go up?  FORCE=true: started by hand
'use strict';
const fs = require('fs'), path = require('path'), { accessToken } = require('../upload.js');
const F = path.join(__dirname, 'posted.json'), pic = s => path.join(__dirname, 'thumbs', `${path.basename(s)}.jpg`);
async function send(id, slug, token) {
  const r = await fetch(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(id)}&uploadType=media`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'image/jpeg' }, body: fs.readFileSync(pic(slug)) });
  return r.ok ? '' : `${r.status}: ${(await r.text()).replace(/\s+/g, ' ').slice(0, 250)}`;
}
const LOG = path.join(__dirname, 'thumblog.json'), MAX_A_DAY = 80, DAY = 864e5;
const readLog = () => { try { return JSON.parse(fs.readFileSync(LOG, 'utf8')); } catch (e) { return { sent: [], refused: '' }; } };
function note(L, ok, now = new Date()) {   // one answer from YouTube
  if (ok) L.sent.push(now.toISOString()); else L.refused = now.toISOString();
  L.sent = L.sent.filter(t => now - Date.parse(t) < 2 * DAY);
  fs.writeFileSync(LOG, JSON.stringify(L, null, 1) + '\n');
}
// is there room for one more video? '' = yes, else why not
function room(L, now = new Date()) {
  const n = L.sent.filter(t => now - Date.parse(t) < DAY).length, last = Math.max(0, ...L.sent.map(Date.parse));
  if (n >= MAX_A_DAY) return `${n} thumbnails in the last 24 hours, YouTube stops at about 100`;
  if (L.refused && Date.parse(L.refused) > last && now - Date.parse(L.refused) < DAY) return 'the last thumbnail was refused';
  return '';
}
const missingOf = P => Object.keys(P).filter(s => P[s].id && P[s].status === 'posted' && P[s].thumb === 'missing').reverse();   // newest first
async function before() {
  const P = JSON.parse(fs.readFileSync(F, 'utf8')), L = readLog(), go = process.env.GO === 'yes', force = process.env.FORCE === 'true', save = () => fs.writeFileSync(F, JSON.stringify(P, null, 1) + '\n');
  if (go) {   // what does YouTube really show?
    const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'thumbs-')), recent = Object.keys(P).filter(s => P[s].id && P[s].thumb === 'ok' && Date.now() - Date.parse(P[s].at) > 40 * 6e4).slice(-4);
    for (const s of recent) {
      const o = await require('./thumbcheck.js').look(s, P[s].id, dir).catch(() => ({})), v = ['maxresdefault', 'hq720', 'hqdefault'].filter(n => o[n]).map(n => o[n].alike);
      if (v.length && Math.max(...v) < 0.7) { P[s].thumb = 'missing'; save(); console.log(`::warning title=Thumbnail not shown::${s}: YouTube shows another picture`); }
    }
  }
  const missing = missingOf(P);
  if (missing.length && (force || new Date().getUTCMinutes() < 15)) {   // asked once an hour
    const token = await accessToken();
    for (const s of missing) {
      const no = await send(P[s].id, s, token).catch(e => e.message);
      if (!no || no.startsWith('429')) note(L, !no);
      if (no) { console.log(`::warning title=Thumbnail refused::${s}: ${no}`); break; }
      P[s].thumb = 'ok'; save(); console.log(`Thumbnail on ${s} (${P[s].id})`);
    }
  }
  const left = missingOf(P), why = left.length ? `still without its thumbnail: ${left.join(', ')}` : room(L);
  console.log(why ? `no uploads now: ${why}` : 'thumbnails are fine, uploads may go');
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `ok=${why ? 'no' : 'yes'}\n`);
}
module.exports = { room, readLog, note };
if (require.main === module) before().catch(e => { console.log(`::error title=Thumbnails::${e.message}`); process.exit(1); });
