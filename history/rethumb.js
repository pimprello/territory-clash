// Puts the newest history/thumbs/<slug>.jpg on a video that is already up:  node history/rethumb.js <slug> [video id]
'use strict';
const fs = require('fs'), path = require('path');
const { accessToken } = require('../upload.js');
const slug = process.argv[2], P = require('./posted.json')[slug];
(async () => {
  const id = (P && P.id) || process.argv[3];
  if (!P || !id) throw new Error(`${slug} has no video id yet`);
  const r = await fetch(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${encodeURIComponent(id)}&uploadType=media`, { method: 'POST', headers: { Authorization: `Bearer ${await accessToken()}`, 'Content-Type': 'image/jpeg' }, body: fs.readFileSync(path.join(__dirname, 'thumbs', `${path.basename(slug)}.jpg`)) });
  if (!r.ok) throw new Error(`YouTube said ${r.status}: ${(await r.text()).slice(0, 300)}`);
  console.log(`New thumbnail on ${slug} (${id})`);
})().catch(e => { console.log(`::error title=Thumbnail::${e.message}`); process.exit(1); });
