// Puts the chosen video's words and thumbnail where upload.js looks: out/meta.json and out/thumb.jpg. (The video is out/history.mp4.)
//   node history/prepare.js <slug>
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const slug = process.argv[2], q = require('./queue.json').find(x => x.slug === slug);
if (!q) throw new Error(`${slug} is not in history/queue.json`);
const out = path.join(__dirname, '..', 'out'), file = path.join(out, 'history.mp4');
const bad = [];
// Rellz, 27 Dec 2026: every Short's title ends with #animation #history (added here, so queue.json holds the plain title)
if (q.title && q.kind !== 'long') for (const h of ['#animation', '#history']) if (!q.title.toLowerCase().split(/\s+/).includes(h) && `${q.title} ${h}`.length <= 100) q.title += ` ${h}`;
if (!q.title || q.title.length > 100) bad.push('title missing or over 100 characters');
if (!q.description || q.description.length > 4900) bad.push('description missing or over 4,900 characters');
if (q.bytes && fs.statSync(file).size !== q.bytes) bad.push(`the video is ${fs.statSync(file).size} bytes, queue.json says ${q.bytes}`);
const p = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=codec_type,width,height:format=duration', '-of', 'json', file]));
const pic = path.join(__dirname, 'thumbs', `${slug}.jpg`), PUBLIC_IN = 25;   // minutes between the upload and the moment people see it: the thumbnail goes on in between
if (!fs.existsSync(pic) || fs.statSync(pic).size > 2e6 || fs.statSync(pic).size < 5000) bad.push('thumbnail missing or over 2 MB');
const v = p.streams.find(s => s.codec_type === 'video'), long = q.kind === 'long';
if (!v || !p.streams.some(s => s.codec_type === 'audio')) bad.push('picture or sound missing');
else if (long ? v.width <= v.height : v.width >= v.height) bad.push(`a ${long ? 'long must be landscape' : 'Short must be upright'}, this is ${v.width}x${v.height}`);
if (!long && Number(p.format.duration) > 180) bad.push('a Short can be 3 minutes at most');
if (bad.length) { console.log(`::error title=${slug} not posted::${bad.join('; ')}`); process.exit(1); }
fs.rmSync(path.join(out, 'thumb.jpg'), { force: true });
fs.copyFileSync(pic, path.join(out, 'thumb.jpg'));
fs.writeFileSync(path.join(out, 'meta.json'), JSON.stringify({ file: 'history.mp4', publicIn: PUBLIC_IN, category: '27', title: q.title, description: q.description, tags: q.tags || [] }, null, 2));
console.log(`${slug}: ${v.width}x${v.height}, ${Math.round(p.format.duration)} s, ready`);
