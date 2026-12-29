# My History Animated: the automatic uploads

This channel (@MyHistoryAnimated) was Territory Clash until 25 December 2026. Same YouTube channel, same GitHub secrets, new videos: the paper cut-out history Shorts and longs.

- **When (since 28 December 2026, 17:00):** one Short a day at 17:00 and one long at 12:00 after every third Short, London time, so the order stays **long, Short, Short, Short, long ...** for ever. The times are in `rules.json` (`history.shortAt`, `longAt`, `shortsPerLong`), `next.js` decides, `clock.js` asks it every 15 minutes. A missed time can still be filled the same day (a Short for 6 hours, a long for 4), never two videos within 4 hours. A long that is not finished never stops the daily Short. (Rellz, 28 Dec: "I think we upload too many videos a day. That could be what's going on ... Just do whatever is the best." This replaces every 30 minutes and every 3 hours. The numbers behind it: `studio/PLAYBOOK.md`.) A long does not have to be about the same thing as the Shorts.
- **What:** the one of that kind with the lowest `rank` in `queue.json` (no rank = 100, then the order of the file) that is not on hold, not in `posted.json`, and has its video on the `stock` branch. Videos in the old look or with the old voice are marked `old`: `remake` never goes up (its better film comes under the same name; also the four longs, until they have the new narrator), `reserve` is a Short that goes up only when no new one is ready and none has gone up for 40 hours. A film that is late just goes up the next day: never hurry one. With `"voice": "laila2"` a video counts as new.
- **Who looks after it:** the channel manager, three times a day (`studio/MANAGER.md`). What we learn is in `studio/PLAYBOOK.md`: read it before making a video.
- **The numbers:** `history-stats.yml` reads views, likes and comments every hour into the branch `stats` (`stats.js`); `ask.js` looks things up on YouTube. Both only read.
- **Pause:** `rules.history.on` to `false`.

Several chats share this folder: read `LINK.md` first.

## Add a video

1. The finished file is named `<slug>.mp4`: small letters, digits and `-`. A Short is upright (1080x1920), a long is landscape (1920x1080). Watch it all first; nothing goes in with a known error.
2. The thumbnail goes to `history/thumbs/<slug>.jpg`: 1080x1920 for a Short, 1280x720 or larger 16:9 for a long, under 2 MB.
3. Add it to `history/queue.json`: `slug`, `kind` (`short` or `long`; left out = Short), `title`, `description`, `tags`, `bytes` (the exact file size).
   - Short titles are one short sentence, with an emoji if the subject allows it.
   - A description is the hook and question, the sources, `Voiceover: Laila Coughman`, then only the hashtags. A long's chapter times go before the sources.
   - Sad or solemn subjects: sober words, no emoji.
4. Push `main`, then `bash history/stock.sh add <slug>.mp4`.

**`hold: true`** keeps a video back. (The first seven came off hold on 2026-12-26: the channel was empty.)

**The words:** the hook in the first 40 characters of the title, about 60 at most, one emoji. The description's first line holds the phrase people search for. Tags: exact search phrases first, 450 characters at most, no filler. **Rellz, 2026-12-27: every Short's title ends with `#animation #history`; `prepare.js` adds them at the upload, so write the title in `queue.json` without them, 78 characters at most.** Longs get none. The older rule, now only for longs: no hashtag in the title: it takes room from the hook and brings no views (17,280 Shorts compared, checked 26 Dec 2026). Five hashtags at the end of the description, the video's own ones first (YouTube shows up to three), no #shorts or #viral. Nothing else after `Voiceover: Laila Coughman`.

## Thumbnails (Rellz, 2026-12-27: "don't ever let a video upload without a thumbnail")

A video goes up private, gets its thumbnail once YouTube has processed it (12 minutes) and goes public by itself 25 minutes after the upload. Before every upload `thumbs.js` compares the pictures YouTube shows for the last videos with ours and puts right any missing one; while one is missing, or 80 thumbnails went out in the last 24 hours (`thumblog.json`; YouTube stopped at about 100), nothing goes up and the video waits. A video without `history/thumbs/<slug>.jpg` is never chosen. YouTube has a daily limit on thumbnails for the whole channel: never send one more often than needed. `history-thumbcheck.yml` shows which picture YouTube really has for every video.

## If something goes wrong

`posted.json` says `posting` before an upload starts, so nothing is ever sent twice. `check` (or `posting` left behind) means YouTube gave no clear yes: look on the channel. Only if the video isn't there, delete that one entry to try it again.

YouTube only. Instagram and TikTok are uploaded by hand.

Territory Clash's own posting (`post-territory-clash.yml`, `long-territory-clash.yml`) is disabled in GitHub and `rules.launched` is `false`: never turn it back on, it would post battles on the history channel. The game's code stays here untouched.

**New thumbnail on a video that is up:** `history-thumb.yml` with its slug.

## The restart (Rellz, 2026-12-27)

He had all 14 Shorts deleted (done in YouTube Studio, both tabs checked empty) and wants them up again with a soft harp instead of the piano. The old list is `posted_round1.json`; the ids in it no longer exist. `posted.json` started again empty.
"The second you make a video, you upload it" (03:32 that night) is replaced by the pace above: loading a video does not start an upload.
