# My History Animated: the automatic uploads

This channel (@MyHistoryAnimated) was Territory Clash until 25 December 2026. Same YouTube channel, same GitHub secrets, new videos: the paper cut-out history Shorts and longs.

- **When:** one Short a day at 17:00 London time (`rules.schedule.hours`), one long every Sunday at 14:00 when one is waiting (`rules.long`: `from`, `everyDays`, `hour`). At most one of each a day.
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

**`hold: true`** keeps a video back. Caesar, Anne Frank and the Eiffel Tower are on hold because Rellz may have uploaded them by hand: ask him, delete the ones that are up, and take the hold off the rest.

## If something goes wrong

`posted.json` says `posting` before an upload starts, so nothing is ever sent twice. `check` (or `posting` left behind) means YouTube gave no clear yes: look on the channel. Only if the video isn't there, delete that one entry to try it again.

YouTube only. Instagram and TikTok are uploaded by hand.

Territory Clash's own posting (`post-territory-clash.yml`, `long-territory-clash.yml`) is disabled in GitHub and `rules.launched` is `false`: never turn it back on, it would post battles on the history channel. The game's code stays here untouched.
