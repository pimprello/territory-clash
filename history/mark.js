// Writes one video's status into posted.json:  node history/mark.js <slug> posting|posted|failed|check
// "posting" is saved BEFORE the upload, so a run that dies half way can never send the same video twice.
'use strict';
const fs = require('fs'), path = require('path');
const [slug, status] = process.argv.slice(2), f = path.join(__dirname, 'posted.json');
const P = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}, q = require('./queue.json').find(x => x.slug === slug);
const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
P[slug] = { ...P[slug], kind: q.kind || 'short', day: (P[slug] || {}).day || day, at: (P[slug] || {}).at || new Date().toISOString(), status };
const u = path.join(__dirname, '..', 'out', 'uploaded.json');
if (status === 'posted') { const U = JSON.parse(fs.readFileSync(u, 'utf8')); P[slug].id = U.id; if (U.thumb) P[slug].thumb = U.thumb === 'ok' ? 'ok' : 'missing'; if (U.public) P[slug].public = U.public; }
if (status === 'posted' && P[slug].thumb) { const T = require('./thumbs.js'); T.note(T.readLog(), P[slug].thumb === 'ok'); }
fs.writeFileSync(f, JSON.stringify(P, null, 1) + '\n');
