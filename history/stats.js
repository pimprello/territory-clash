// The numbers of every video on the channel: views, likes, comments and what the comments say. Reads only, never changes anything on YouTube.
//   node history/stats.js <folder>        writes latest.json, log.jsonl (one line per run, so growth can be seen), comments.json, rivals.json into <folder>
// Run by .github/workflows/history-stats.yml, which keeps the folder on the branch "stats" (always one commit, so the repo never grows).
// Needs YT_API_KEY (a YouTube Data API key). Cost: about 5 units a run, plus 1 per video with comments, plus 2 per rival once a day (10,000 units a day are free).
// Comments are kept without the names of the people who wrote them.
// With the secret YT_ANALYTICS_TOKEN (read-only, made by Rellz: history/studio/ANALYTICS.md) it also reads how long people stay: analytics.json.
'use strict';
const fs = require('fs'), path = require('path');
const DIR = process.argv[2] || 'stats-out', KEY = process.env.YT_API_KEY, CH = 'UC57ARvI1a0A7YPIBSKNPRUQ';
const J = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return d; } };
let units = 0;
async function api(what, params, cost = 1) {
  const q = new URLSearchParams({ ...params, key: KEY });
  for (let k = 0; ; k++) {
    const r = await fetch(`https://www.googleapis.com/youtube/v3/${what}?${q}`), j = await r.json().catch(() => ({}));
    units += cost;
    if (r.ok) return j;
    const why = `${what} ${r.status}: ${(j.error && j.error.message || '').replace(/<[^>]+>/g, '')}`;
    if (r.status >= 500 && k < 3) { await new Promise(s => setTimeout(s, 4000 * (k + 1))); continue; }
    const e = new Error(why); e.reason = j.error && j.error.errors && j.error.errors[0] && j.error.errors[0].reason; throw e;
  }
}
const secs = d => { const m = /P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(d || '') || []; return (+m[1] || 0) * 86400 + (+m[2] || 0) * 3600 + (+m[3] || 0) * 60 + (+m[4] || 0); };
async function uploads(channel, max = 500) {   // ids of a channel's public videos, newest first
  const ids = []; let page;
  do {
    const j = await api('playlistItems', { part: 'contentDetails', playlistId: 'UU' + channel.slice(2), maxResults: 50, ...(page ? { pageToken: page } : {}) });
    ids.push(...(j.items || []).map(x => x.contentDetails.videoId)); page = j.nextPageToken;
  } while (page && ids.length < max);
  return ids.slice(0, max);
}
async function videos(ids) {
  const out = [];
  for (let i = 0; i < ids.length; i += 50) {
    const j = await api('videos', { part: 'snippet,statistics,contentDetails', id: ids.slice(i, i + 50).join(','), maxResults: 50 });
    for (const v of j.items || []) out.push({ id: v.id, title: v.snippet.title, published: v.snippet.publishedAt, secs: secs(v.contentDetails.duration), views: +(v.statistics.viewCount || 0), likes: v.statistics.likeCount === undefined ? null : +v.statistics.likeCount, comments: v.statistics.commentCount === undefined ? null : +v.statistics.commentCount });
  }
  return out;
}
(async () => {
  if (!KEY) throw new Error('no YT_API_KEY secret');
  fs.mkdirSync(DIR, { recursive: true });
  const now = new Date(), posted = J(path.join(__dirname, 'posted.json'), {}), queue = J(path.join(__dirname, 'queue.json'), []);
  const slugOf = {}; for (const [s, p] of Object.entries(posted)) if (p.id) slugOf[p.id] = s;
  const c = (await api('channels', { part: 'snippet,statistics,contentDetails', id: CH })).items[0];
  const ids = [...new Set([...await uploads(CH), ...Object.keys(slugOf)])];
  const V = (await videos(ids)).map(v => { const s = slugOf[v.id], q = queue.find(x => x.slug === s) || {}; return { ...v, slug: s || null, kind: s ? (posted[s].kind || 'short') : (v.secs <= 180 ? 'short' : 'long'), hook: q.hook || undefined, voice: q.voice || undefined }; })
    .sort((a, b) => a.published < b.published ? 1 : -1);
  // what people write (public comments, without names)
  const C = {};
  for (const v of V) if (v.comments) try {
    const j = await api('commentThreads', { part: 'snippet,replies', videoId: v.id, maxResults: 100, order: 'time', textFormat: 'plainText' });
    C[v.slug || v.id] = (j.items || []).map(t => { const s = t.snippet.topLevelComment.snippet; return { at: s.publishedAt, text: s.textDisplay, likes: s.likeCount, ours: (s.authorChannelId || {}).value === CH, replies: ((t.replies || {}).comments || []).map(r => ({ at: r.snippet.publishedAt, text: r.snippet.textDisplay, likes: r.snippet.likeCount, ours: (r.snippet.authorChannelId || {}).value === CH })) }; });
  } catch (e) { C[v.slug || v.id] = { error: e.message }; }
  const L = { t: now.toISOString(), subs: +c.statistics.subscriberCount, total: +c.statistics.viewCount, n: +c.statistics.videoCount };
  fs.writeFileSync(path.join(DIR, 'latest.json'), JSON.stringify({ ...L, channel: c.snippet.title, handle: c.snippet.customUrl, videos: V }, null, 1) + '\n');
  fs.writeFileSync(path.join(DIR, 'comments.json'), JSON.stringify(C, null, 1) + '\n');
  fs.appendFileSync(path.join(DIR, 'log.jsonl'), JSON.stringify({ ...L, v: Object.fromEntries(V.map(v => [v.id, [v.views, v.likes, v.comments]])) }) + '\n');
  // the channels we learn from (history/studio/rivals.json), once a day
  const RF = path.join(DIR, 'rivals.json'), old = J(RF, {});
  if (process.env.RIVALS === 'yes' || !old.t || now - Date.parse(old.t) > 20 * 36e5) {
    const list = J(path.join(__dirname, 'studio', 'rivals.json'), { channels: [] }).channels, out = [];
    for (const r of list) try {
      const h = (await api('channels', { part: 'snippet,statistics', ...(r.id ? { id: r.id } : { forHandle: r.handle }) })).items;
      if (!h || !h[0]) { out.push({ ...r, error: 'not found' }); continue; }
      const x = h[0], v = await videos(await uploads(x.id, 50));
      out.push({ handle: x.snippet.customUrl, id: x.id, name: x.snippet.title, why: r.why, subs: +x.statistics.subscriberCount, total: +x.statistics.viewCount, n: +x.statistics.videoCount, videos: v });
    } catch (e) { out.push({ ...r, error: e.message }); }
    if (list.length) fs.writeFileSync(RF, JSON.stringify({ t: now.toISOString(), channels: out }, null, 1) + '\n');
  }
  // how long people stay (YouTube Analytics API, reads only)
  if (process.env.YT_ANALYTICS_TOKEN) try {
    const t = await (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', body: new URLSearchParams({ client_id: process.env.YT_CLIENT_ID, client_secret: process.env.YT_CLIENT_SECRET, refresh_token: process.env.YT_ANALYTICS_TOKEN, grant_type: 'refresh_token' }) })).json();
    if (!t.access_token) throw new Error('sign-in refused: ' + (t.error || ''));
    const day = d => d.toISOString().slice(0, 10), get = async p => {
      const r = await fetch('https://youtubeanalytics.googleapis.com/v2/reports?' + new URLSearchParams({ ids: 'channel==MINE', startDate: '2026-12-25', endDate: day(now), ...p }), { headers: { Authorization: `Bearer ${t.access_token}` } }), j = await r.json();
      if (!r.ok) throw new Error(`${r.status}: ${j.error && j.error.message}`);
      return (j.rows || []).map(x => Object.fromEntries(x.map((v, i) => [j.columnHeaders[i].name, v])));
    };
    const A = { t: now.toISOString(), videos: {} };
    for (const r of await get({ dimensions: 'video', metrics: 'views,engagedViews,averageViewDuration,averageViewPercentage,subscribersGained,shares', sort: '-views', maxResults: '200' })) A.videos[r.video] = r;
    A.sources = await get({ dimensions: 'insightTrafficSourceType', metrics: 'views,averageViewPercentage' });
    for (const v of V.filter(v => (A.videos[v.id] || {}).views >= 30).slice(0, 25)) A.videos[v.id].curve = (await get({ dimensions: 'elapsedVideoTimeRatio', metrics: 'audienceWatchRatio', filters: `video==${v.id}` })).map(r => [r.elapsedVideoTimeRatio, +r.audienceWatchRatio.toFixed(3)]);
    fs.writeFileSync(path.join(DIR, 'analytics.json'), JSON.stringify(A) + '\n'); console.log(`how long people stay: ${Object.keys(A.videos).length} videos`);
  } catch (e) { console.log(`::warning title=Analytics::${e.message}`); }
  console.log(`${V.length} videos, ${V.reduce((s, v) => s + v.views, 0)} views, ${V.reduce((s, v) => s + (v.comments || 0), 0)} comments, ${L.subs} subscribers; ${units} units used`);
})().catch(e => { console.log(`::error title=Numbers::${e.message}`); process.exit(1); });
