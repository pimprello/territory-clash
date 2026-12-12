# Territory Clash: retention and beauty pass (2026-12-12)

Rellz: "do research before updating and add your own ideas, do bug fixes, make this prompt better, send it to yourself then execute. The goal is to increase viewer retention and make it look beautiful."

## The prompt (improved)

> Territory Clash Shorts, one pass, Territory only. Goal: fewer swipe-aways in the first 2 seconds, more viewers reaching the cliffhanger, more loops, and a picture that looks finished.
>
> 1. **Research first.** What decides a Short's reach in 2026, and what our own video does second by second (stills every few seconds of a real render).
> 2. **Cut the waiting.** Every second before the war starts and every dead second inside it costs viewers. Shorten the run-up and the war itself, keep every beat.
> 3. **Fix bugs** found on the way, especially anything that would break a war of a different length.
> 4. **Beauty with no clutter**: nothing new on top of the armies; nothing in the notch strip, the like column or under YouTube's title.
> 5. Rules that still hold: the island stays still between the cinematic zooms (Rellz 2026-11-29), looks never change a battle, nothing gives the result away, test on stills, no test uploads, log it in CHANGELOG.md.

## What the research says

- The first 1-2 seconds decide whether a Short is shown more: swipe-away rate is the main signal, and slow intros or logo openers lose viewers before the content starts (vidIQ, 2026 Shorts algorithm guides).
- 15-35 seconds tends to give the best completion; a 60-second Short works only if it holds attention throughout. Completion and loops are what get rewarded.
- Loops: an ending that flows into the start counts as a rewatch.

## What our video did (render of 2026-12-12, 71.4 s)

0.0 thumbnail card · 0.3-3.7 cold open (best moment, caption) · 3.7-6.3 face-off · 6.3-8.3 READY / MARCH · 8.3-66 the war (60 s) · 66-70 cliffhanger. So 8.3 s before the war starts and a 71-second Short, double the length that completes best.

## Changes

1. **The war is 50 s in Shorts** (`rules.video.fightSeconds`, was 60): last orders, the bell, events and the zooms follow the war's own length; balance checked at 50 s.
2. **A shorter run-up:** cold open 3.4 → 3.0 s, face-off 2.6 → 1.9 s, READY/MARCH 2.0 → 1.5 s, cliffhanger card 3.4 → 3.0 s. The Short goes from about 71 s to about 57 s, and the war starts at 6.7 s instead of 8.3 s.
3. **Bug fixes:** the clock counted from a fixed 60 whatever the war's length (it now uses the war's own); the AI's last-10-seconds hurry used the fixed 60 (long wars hurried at 50 s in, not at their end); the review beat sheet's bell time likewise.
