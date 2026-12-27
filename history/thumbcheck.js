// Looks at the pictures YouTube really shows for our own videos and compares them with history/thumbs/<slug>.jpg. Reads only, needs no sign-in.
//   node history/thumbcheck.js [slug ...]     prints "<slug> <picture> <how alike, 0-1>"; SHEET=file.jpg also makes a sheet to look at
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const P = require('./posted.json'), NAMES = ['oardefault', 'oar2', 'maxresdefault', 'hq720', 'hqdefault', 'frame0'];
// a picture as W x H grey values, cut to the shape of the video from its middle
function grey(file, long) {
  const [w, h, a] = long ? [32, 18, '16/9'] : [18, 32, '9/16'];
  return execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-vf', `crop='min(iw,ih*${a})':'min(ih,iw/(${a}))',scale=${w}:${h}:flags=area,format=gray`, '-frames:v', '1', '-f', 'rawvideo', '-']);
}
function alike(a, b) {   // correlation
  const m = x => x.reduce((s, v) => s + v, 0) / x.length, A = m(a), B = m(b); let n = 0, p = 0, q = 0;
  for (let i = 0; i < a.length; i++) { n += (a[i] - A) * (b[i] - B); p += (a[i] - A) ** 2; q += (b[i] - B) ** 2; }
  return p && q ? n / Math.sqrt(p * q) : 0;
}
async function look(slug, id, dir) {
  const long = P[slug] && P[slug].kind === 'long', ours = grey(path.join(__dirname, 'thumbs', `${slug}.jpg`), long), out = {};
  for (const n of NAMES) {
    const r = await fetch(`https://i.ytimg.com/vi/${id}/${n}.jpg?t=${Date.now()}`).catch(() => null);
    if (!r || !r.ok) continue;
    const f = path.join(dir, `${slug}-${n}.jpg`); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer()));
    try { out[n] = { alike: Number(alike(ours, grey(f, long)).toFixed(2)), file: f }; } catch (e) { /* not a picture */ }
  }
  return out;
}
module.exports = { look };
if (require.main === module) (async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'thumbs-')), all = [];
  for (const slug of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(P)) {
    if (!P[slug] || !P[slug].id) continue;
    const pub = await fetch(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${P[slug].id}`).then(r => r.ok ? 'public' : `NOT public (${r.status})`, () => '?');
    const o = await look(slug, P[slug].id, dir); console.log(slug, pub, Object.entries(o).map(([n, x]) => `${n}=${x.alike}`).join(' ') || 'no picture found');
    for (const x of Object.values(o)) all.push(x.file);
  }
  if (process.env.SHEET && all.length) {
    const list = path.join(dir, 'in'); fs.mkdirSync(list);
    all.forEach((f, i) => execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-vf', 'scale=120:160:force_original_aspect_ratio=decrease,pad=124:164:(ow-iw)/2:(oh-ih)/2', path.join(list, `${String(i).padStart(3, '0')}.png`)]));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(list, '%03d.png'), '-vf', `tile=12x${Math.ceil(all.length / 12)}`, '-frames:v', '1', '-q:v', '5', process.env.SHEET]);
    console.log('sheet order: ' + all.map(f => path.basename(f, '.jpg')).join(' '));
  }
})();
