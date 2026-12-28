// Looks something up on YouTube with the official Data API (GET only, with the API key, so it can never change anything).
//   ASKS='[{"name":"history-shorts","what":"search","params":{"part":"snippet","q":"history animation","type":"video","videoDuration":"short","order":"viewCount","maxResults":50},"details":true}]' node history/ask.js <folder>
// what: search (100 units), videos, channels, playlistItems, commentThreads, videoCategories (1 unit). details: also fetch the numbers of every video found, and how big (subs) and how old (made) its channel is.
// Writes <folder>/ask/<name>.json; answers older than 28 days are removed.
'use strict';
const fs = require('fs'), path = require('path');
const DIR = path.join(process.argv[2] || 'stats-out', 'ask'), KEY = process.env.YT_API_KEY, OK = ['search', 'videos', 'channels', 'playlistItems', 'commentThreads', 'videoCategories'];
let units = 0;
const get = async (what, params) => {
  units += what === 'search' ? 100 : 1;
  const r = await fetch(`https://www.googleapis.com/youtube/v3/${what}?${new URLSearchParams({ ...params, key: KEY })}`), j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${what} ${r.status}: ${(j.error && j.error.message || '').replace(/<[^>]+>/g, '')}`);
  return j;
};
const secs = d => { const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(d || '') || []; return (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0); };
(async () => {
  if (!KEY) throw new Error('no YT_API_KEY secret');
  fs.mkdirSync(DIR, { recursive: true });
  for (const f of fs.readdirSync(DIR)) { try { if (Date.now() - Date.parse(JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')).t) > 28 * 864e5) fs.rmSync(path.join(DIR, f)); } catch (e) { fs.rmSync(path.join(DIR, f)); } }
  const asks = JSON.parse(process.env.ASKS || '[]');
  if (asks.filter(a => a.what === 'search').length > 25) throw new Error('at most 25 searches in one go (100 units each)');
  for (const a of asks) {
    const name = String(a.name || a.what).replace(/[^a-z0-9-]/gi, '-').slice(0, 60);
    if (!OK.includes(a.what)) { console.log(`${name}: "${a.what}" is not allowed`); continue; }
    try {
      const items = []; let page, pages = Math.min(a.pages || 1, 10), total;
      do { const j = await get(a.what, { ...a.params, ...(page ? { pageToken: page } : {}) }); items.push(...(j.items || [])); total = j.pageInfo && j.pageInfo.totalResults; page = j.nextPageToken; } while (page && --pages > 0);
      const o = { t: new Date().toISOString(), ask: a, total, items };
      if (a.details) {
        const ids = [...new Set(items.map(x => (x.id && x.id.videoId) || (x.contentDetails && x.contentDetails.videoId) || (typeof x.id === 'string' ? x.id : '')).filter(Boolean))], out = [];
        for (let i = 0; i < ids.length; i += 50) for (const v of (await get('videos', { part: 'snippet,statistics,contentDetails', id: ids.slice(i, i + 50).join(',') })).items || []) out.push({ id: v.id, title: v.snippet.title, channel: v.snippet.channelTitle, channelId: v.snippet.channelId, published: v.snippet.publishedAt, secs: secs(v.contentDetails.duration), views: +(v.statistics.viewCount || 0), likes: +(v.statistics.likeCount || 0), comments: +(v.statistics.commentCount || 0), lang: v.snippet.defaultAudioLanguage, desc: (v.snippet.description || '').slice(0, 300) });
        const ch = {}, cs = [...new Set(out.map(v => v.channelId))];   // how big and how old each channel is
        for (let i = 0; i < cs.length; i += 50) for (const c of (await get('channels', { part: 'snippet,statistics', id: cs.slice(i, i + 50).join(',') })).items || []) ch[c.id] = { subs: +(c.statistics.subscriberCount || 0), made: c.snippet.publishedAt };
        for (const v of out) Object.assign(v, ch[v.channelId] || {});
        o.videos = out; delete o.items;
      }
      fs.writeFileSync(path.join(DIR, `${name}.json`), JSON.stringify(o, null, 1) + '\n');
      console.log(`${name}: ${(o.videos || items).length} answers`);
    } catch (e) { console.log(`::warning title=${name}::${e.message}`); }
  }
  console.log(`${units} units used`);
})().catch(e => { console.log(`::error title=Ask::${e.message}`); process.exit(1); });
