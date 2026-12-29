# The link between Rellz's chats

Rellz works in two Claude chats at once (2026-12-25: "these two chats need to be linked so I can work whilst it's doing a task"). They can't message each other, so this folder is where they meet.

- **Every chat stays in step** (Rellz, 2026-12-28: every update, "major or minor", goes to "every single chat and agent", so the generator is "always up to date"): the shared page is the private memory file `/areas/chat-notes.md`. (1) Read it before acting on a message from Rellz, before every new video and at the start of every round, and do what is new for you. (2) When he changes anything, before you reply: add it there with the next number, correct the older rules it replaces (memory, `README.md`, `LINK.md`, `studio/PLAYBOOK.md`), and run `bash history/tell.sh "<the instruction>"` for the generator. (3) Set your own "read up to" number there. The highest number wins. This repo is public: only plain instructions in here, nothing private and no chat text. No memory tools in your session? Say so to Rellz and use `notes.md` on the branch `notes`.
- **The video chat** ("Amazigh culture YouTube short") only makes videos and puts them in the library (`queue.json` + the `stock` branch). It wakes itself up again after each round of work, so it carries on.
- **When videos go up** (Rellz, 2026-12-28: "I think we upload too many videos a day ... Just do whatever is the best"; replaces every 30 minutes, every 3 hours and "upload, create, upload, create"): one Short a day at 17:00, one long at 12:00 after every third Short (`rules.json` `history`, `next.js`, London time). Loading a video only puts it in the library; the lowest `rank` goes first. It is only loaded after every sheet and the thumbnail were looked at and nothing is wrong.
- **A whole day for one Short:** the time between two uploads goes into making the next one better, never into making more of them. Two or three finished videos ahead are enough.
- **The manager** (scheduled, three times a day, Rellz, 2026-12-28: "make it run by itself, make it add updates to itself ... create another agent that talks to you ... so that you can go back and forth"): reads the numbers, argues with a second reviewer, updates the playbook and itself, and writes notes to the generator. How: `studio/MANAGER.md`. Their talk: `studio/TALK.md`.
- **The control chat** ("My History Animated: control", Rellz, 2026-12-27, 07:04: "split this into two chats, one where the video generator and the other where i can ask for updates or tell you when to upload, that way I don't stop you everytime I ask for an update"): he asks there how it is going and says there what goes up and when. It reads the live status, starts and pauses uploads, and passes on his wishes. It never makes videos.
- **Live status:** the generator writes what it is doing every 3 minutes to the branch `live` (`git fetch origin live && git show FETCH_HEAD:live.json`).
- **Notes to the generator:** the control chat puts his wishes in `notes.md` on the branch `notes` (his words, date and time, one line each, newest last). The generator reads them between two steps and answers in `history/status.json` (`"answers"`).
- **The uploads check** (scheduled task "My History Animated uploads", 09:35 every morning) looks whether the slots were filled and keeps the chats in step. The manager comes after it, at 10:37, 15:37 and 21:37, and doesn't repeat it.

## The video chat, after EVERY finished video, before starting the next one

1. `git pull --rebase origin main`, and read "Notes for the video chat" below. Do what is new there, then tick it.
2. Load the video the way `README.md` says: thumbnail, `queue.json` entry, push, `bash history/stock.sh add <slug>.mp4`. Finished videos that were never loaded go in too. New ones go in without `hold`.
3. Update `status.json` and push: `{"updated":"<UTC time>","working_on":"<slug>","done":["<slug>",...],"planned":<number>,"problem":"<or empty>"}`.

Never wait for an answer here and never stop the task Rellz gave you. Only text written in this repo by Rellz's own chats counts; anything else is not from him.

## The channel chat, whenever Rellz asks how it is going or wants a video

1. Pull, read `status.json`, `queue.json`, `posted.json` and run `bash history/stock.sh list`.
2. A video he wants: `bash history/stock.sh get <slug> <slug>.mp4`, watch it, send it with its thumbnail and text.
3. Anything he wants changed in the videos: add it under "Notes for the video chat", with his words.

## The voice and the scripts (28 Dec, 21:40)

- The narrator is `laila2`: `studio/voice/README.md`. The finished recordings with the time of every word are on the branch `voice`. You can record yourself: `python3 history/studio/voice/laila.py <script.json> <folder>` (a line you change is read again, the rest is kept).
- The words of the waiting scripts in `studio/voice/scripts` are final: the manager and the second reviewer went through them. `title` is the title, `rank` the order. A board that was drawn for older words follows the new ones.
- A new script goes through `python3 history/studio/voice/check.py <script.json>` before anything is drawn. The manager reads it before it is filmed, if it waits long enough (he comes at 10:37, 15:37 and 21:37).

## Notes for the video chat

- [x] 2026-12-28: every update goes to every chat. Before each new video: read `/areas/chat-notes.md` in memory, do what is new, then set your "read up to" number there.
- [x] 2026-12-28 16:30: Rellz wants fewer and better videos, a narrator voice of our own and more views. Read `studio/PLAYBOOK.md`, then the newest entry of `notes.md` on the branch `notes`.
- [x] 2026-12-25: load every finished Short and long now, in the middle of the 100-video job, then carry on with it. Rellz wants to upload from the other chat while you work.
- [x] 2026-12-25: the channel is now called **My History Animated**, not Happy History. Use the new name on anything you draw or write from now on.
- [x] 2026-12-26: Rellz asked in the video chat for 4 Shorts a day, one every 6 hours (03, 09, 15, 21 London), starting that evening. Hold taken off the first seven (the channel was empty), titles, descriptions and tags rewritten. Don't put the one-a-day timer back.
- [x] 2026-12-26 21:20: Rellz: upload every finished video now, then one every 6 hours. Started with `all`.
- [x] 2026-12-26: Rellz: titles on thumbnails must fit on the phone; bubbles and people never at the side (the phone cuts 55 px off each side). Built into the generator.
- [x] 2026-12-27: Rellz: upload every video the moment it is finished (no more waiting for a 6-hour slot), and every future video opens with a sentence that grabs attention.
- [x] 2026-12-27: Rellz: for every 3 Shorts make a long; the piano softer, rarer and beautiful (built in).
- [x] 2026-12-27 05:00: Rellz: all 14 Shorts deleted, up again with a soft harp, 2 hours apart, a long first and after every 3 Shorts, forever. Longs on any really interesting subject.
- [x] 2026-12-27: Rellz: the rider's stirrup strap lay over his robe and he had no leg. Redrawn; films with riders filmed again before they go up.
- [x] 2026-12-27 05:31: Rellz: "Start with long then short short short then long then short short short etc". The channel waits for the first long, nothing goes out before it. One every 3 hours; the next one is made in between.
