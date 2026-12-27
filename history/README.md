# My History Animated: the automatic uploads

This channel (@MyHistoryAnimated) was Territory Clash until 25 December 2026. Same YouTube channel, same GitHub secrets, new videos: the paper cut-out history Shorts and longs.

- **When:** four Shorts a day, one every 6 hours: 03:00, 09:00, 15:00 and 21:00 London time (`rules.schedule.hours`; Rellz, 2026-12-26), one long every Sunday at 14:00 when one is waiting (`rules.long`: `from`, `everyDays`, `hour`). One Short per slot, one long a day at most.
- **What:** the first one in `queue.json` that is not on hold, not in `posted.json`, and has its video on the `stock` branch.
- **Pause:** `rules.history.on` to `false`.

Two chats share this folder: read `LINK.md` first.

## Add a video

1. The finished file is named `<slug>.mp4`: small letters, digits and `-`. A Short is upright (1080x1920), a long is landscape (1920x1080). Watch it all first; nothing goes in with a known error.
2. The thumbnail goes to `history/thumbs/<slug>.jpg`: 1080x1920 for a Short, 1280x720 or larger 16:9 for a long, under 2 MB.
3. Add it to `history/queue.json`: `slug`, `kind` (`short` or `long`; left out = Short), `title`, `description`, `tags`, `bytes` (the exact file size).
   - Short titles are one short sentence, with an emoji if the subject allows it.
   - A description is the hook and question, the sources, `Voiceover: Laila Coughman`, then only the hashtags. A long's chapter times go before the sources.
   - Sad or solemn subjects: sober words, no emoji.
4. Push `main`, then `bash history/stock.sh add <slug>.mp4`.

**`hold: true`** keeps a video back. (The first seven came off hold on 2026-12-26: the channel was empty.)

**The words:** the hook in the first 40 characters of the title, about 60 at most, one emoji. The description's first line holds the phrase people search for. Tags: exact search phrases first, 450 characters at most, no filler. No hashtag in the title: it takes room from the hook and brings no views (17,280 Shorts compared, checked 26 Dec 2026). Five hashtags at the end of the description, the video's own ones first (YouTube shows up to three), no #shorts or #viral. Nothing else after `Voiceover: Laila Coughman`.

## If something goes wrong

`posted.json` says `posting` before an upload starts, so nothing is ever sent twice. `check` (or `posting` left behind) means YouTube gave no clear yes: look on the channel. Only if the video isn't there, delete that one entry to try it again.

YouTube only. Instagram and TikTok are uploaded by hand.

Territory Clash's own posting (`post-territory-clash.yml`, `long-territory-clash.yml`) is disabled in GitHub and `rules.launched` is `false`: never turn it back on, it would post battles on the history channel. The game's code stays here untouched.

**Empty the library at once** (only when Rellz asks): run `post-history.yml` with kind=short, force and all. It posts one after the other until none is left; the 6-hour slots go on by themselves afterwards. **New thumbnail on a video that is up:** `history-thumb.yml` with its slug.

## Upload at once (Rellz, 2026-12-27)

"The second you make a video, you upload it." After loading a finished, checked video, start `post-history.yml` with `kind=short`, `force=true`, `all=true` (a long: `kind=long`, `force=true`). An empty library is therefore normal. The 03/09/15/21 slots stay as the safety net for anything left over. `next.js` still never sends a video twice.
