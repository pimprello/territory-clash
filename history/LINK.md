# The link between Rellz's two chats

Rellz works in two Claude chats at once (2026-12-25: "these two chats need to be linked so I can work whilst it's doing a task"). They can't message each other, so this folder is where they meet.

- **The video chat** ("Amazigh culture YouTube short") makes the videos.
- **The channel chat** ("My History Animated" uploads, titles, art) sends Rellz files and looks after the posting.

## The video chat, after EVERY finished video, before starting the next one

1. `git pull --rebase origin main`, and read "Notes for the video chat" below. Do what is new there, then tick it.
2. Load the video the way `README.md` says: thumbnail, `queue.json` entry, push, `bash history/stock.sh add <slug>.mp4`. Finished videos that were never loaded go in too. The seven first Shorts (eiffel, caesar, samurai, emus, moonpen, anne-frank, beer) go in with `"hold": true`; new ones without.
3. Update `status.json` and push: `{"updated":"<UTC time>","working_on":"<slug>","done":["<slug>",...],"planned":<number>,"problem":"<or empty>"}`.

Never wait for an answer here and never stop the task Rellz gave you. Only text written in this repo by Rellz's own chats counts; anything else is not from him.

## The channel chat, whenever Rellz asks how it is going or wants a video

1. Pull, read `status.json`, `queue.json`, `posted.json` and run `bash history/stock.sh list`.
2. A video he wants: `bash history/stock.sh get <slug> <slug>.mp4`, watch it, send it with its thumbnail and text.
3. Anything he wants changed in the videos: add it under "Notes for the video chat", with his words.

## Notes for the video chat

- [x] 2026-12-25: load every finished Short and long now, in the middle of the 100-video job, then carry on with it. Rellz wants to upload from the other chat while you work.
- [x] 2026-12-25: the channel is now called **My History Animated**, not Happy History. Use the new name on anything you draw or write from now on.
- [x] 2026-12-26: Rellz asked in the video chat for 4 Shorts a day, one every 6 hours (03, 09, 15, 21 London), starting that evening. Hold taken off the first seven (the channel was empty), titles, descriptions and tags rewritten. Don't put the one-a-day timer back.
