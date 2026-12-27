// No video without its thumbnail (Rellz, 27 Dec 2026, 14:10: "don't ever let a video upload without a thumbnail").
// What went wrong: every video sent its thumbnail 4 times, YouTube has a limit on that per channel ("uploaded too many thumbnails recently", 429),
// and a thumbnail sent before YouTube has finished processing a Short is replaced by a frame of the video.
// So now: a video goes up private with a time to go public (history/prepare.js PUBLIC_IN), its thumbnail is sent once, after processing (upload.js), and only then do people see it.
//   node history/thumbs.js before    before every upload: puts right any thumbnail that is missing (posted.json thumb "missing"), or, when none is, sends the last video's again as a test.
//                                    Writes ok=yes|no to GITHUB_OUTPUT: "no" = YouTube refuses thumbnails now, so nothing is uploaded and the video waits.
//   GO=yes|no: is a video about to go up?  FORCE=true: started by hand
'use strict';
const fs = require('fs'), path = require('path'), { accessToken } = require('../upload.js');
const F = path.join(__dirname, 'posted.json'), pic = s => path.join(__dirname, 'thumbs', `${path.basename(s)}.jpg`);
async function send(id, slug, token) {
  const r = await fetch(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(id)}&uploadType=media`, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'image/jpeg' }, body: fs.readFileSync(pic(slug)) });
  return r.ok ? '' : `${r.status}: ${(await r.text()).replace(/\s+/g, ' ').slice(0, 250)}`;
}
// what to do now: { send: [slugs], wait } (wait: don't even ask YouTube on this look, so a refusal is only tried every half hour)
function plan(P, { go, force, now = new Date() }) {
  const up = Object.keys(P).filter(s => P[s].id && P[s].status === 'posted'), missing = up.filter(s => P[s].thumb === 'missing').reverse();   // newest first
  if (missing.length) return !force && now.getUTCMinutes() % 30 >= 15 ? { send: [], wait: true } : { send: missing, wait: false };
  const last = up.sort((a, b) => Date.parse(P[b].at) - Date.parse(P[a].at))[0];
  return { send: go && last ? [last] : [], wait: false };
}
async function before() {
  const P = JSON.parse(fs.readFileSync(F, 'utf8')), p = plan(P, { go: process.env.GO === 'yes', force: process.env.FORCE === 'true' });
  let ok = !p.wait, changed = false;
  if (p.send.length) {
    const token = await accessToken();
    for (const s of p.send) {
      const no = await send(P[s].id, s, token).catch(e => e.message);
      if (no) { ok = false; console.log(`::warning title=Thumbnail refused::${s}: ${no}. No video goes up until YouTube takes thumbnails again.`); break; }
      if (P[s].thumb !== 'ok') { P[s].thumb = 'ok'; changed = true; }
      console.log(`Thumbnail on ${s} (${P[s].id})`);
    }
  } else console.log(p.wait ? 'a thumbnail is missing; YouTube is asked again on the next half hour' : 'no thumbnail to send');
  if (changed) fs.writeFileSync(F, JSON.stringify(P, null, 1) + '\n');
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `ok=${ok ? 'yes' : 'no'}\nchanged=${changed ? 'yes' : 'no'}\n`);
}
module.exports = { plan };
if (require.main === module) before().catch(e => { console.log(`::error title=Thumbnails::${e.message}`); process.exit(1); });
