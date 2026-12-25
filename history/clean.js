// Takes the old Territory Clash videos off the channel (Rellz, 2026-12-25). Only ids this repo itself posted for the game
// (videos.jsonl, longs.jsonl) are ever touched, never a history video.
//   node history/clean.js            looks only: what the sign-in may do, and what is still up
//   CONFIRM=DELETE node history/clean.js   deletes them for good
'use strict';
const fs = require('fs'), path = require('path'), { accessToken } = require('../upload.js');
const rows = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
const old = [...new Set([...rows('videos.jsonl'), ...rows('longs.jsonl')].map(r => r.id).filter(Boolean))];
const mine = new Set(Object.values(JSON.parse(fs.readFileSync(path.join(__dirname, 'posted.json'), 'utf8'))).map(p => p.id));
const API = 'https://www.googleapis.com/youtube/v3/';
(async () => {
  const token = await accessToken(), H = { Authorization: `Bearer ${token}` };
  const info = await (await fetch('https://oauth2.googleapis.com/tokeninfo', { method: 'POST', body: new URLSearchParams({ access_token: token }) })).json();
  const scopes = String(info.scope || '').split(' ').map(s => s.split('/').pop());
  const can = scopes.some(s => s === 'youtube' || s === 'youtube.force-ssl' || s === 'youtubepartner');
  console.log(`permissions: ${scopes.join(', ')}; may delete: ${can ? 'yes' : 'NO'}; Territory Clash videos on record: ${old.length}`);
  const ids = old.filter(id => !mine.has(id)); let up = [];
  for (let i = 0; i < ids.length; i += 50) {
    const r = await fetch(`${API}videos?part=snippet,status&id=${ids.slice(i, i + 50).join(',')}`, { headers: H }), j = await r.json();
    if (!r.ok) { console.log(`cannot list (${r.status}): ${j.error && j.error.message}`); up = null; break; }
    up.push(...j.items);
  }
  if (up) console.log(`still on the channel: ${up.length}`);
  if (can) {
    const c = await (await fetch(`${API}channels?part=snippet,statistics&mine=true`, { headers: H })).json(), ch = c.items && c.items[0];
    if (ch) console.log(`channel: ${ch.snippet.title} ${ch.snippet.customUrl}, ${ch.statistics.videoCount} public videos`);
  }
  if (process.env.CONFIRM !== 'DELETE') return console.log('looked only, nothing deleted');
  if (!can || !up) throw new Error('this sign-in may not delete videos');
  let n = 0;
  for (const v of up) {
    const r = await fetch(`${API}videos?id=${v.id}`, { method: 'DELETE', headers: H });
    if (r.status === 204) n++; else { const t = (await r.text()).replace(/\s+/g, ' ').slice(0, 300); console.log(`${v.id} not deleted (${r.status}): ${t}`); if (/quota/i.test(t)) break; }
  }
  console.log(`deleted ${n} of ${up.length}`); if (n < up.length) process.exit(1);
})().catch(e => { console.log(`::error::${e.message}`); process.exit(1); });
