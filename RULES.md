# rules.json

| Dial | What it does |
| --- | --- |
| `launched` | false: plan and package only, nothing is uploaded. true (only on Rellz's "autopilot on"): the workflow renders and posts. |
| `schedule` | Upload slots, London time: 10, 14, 18, 22 (the same as Army Clash and Tower Clash), up to 110 minutes late. |
| `video` | 4K (`scale` 2), 60 s of battle, 4.6 s before it (face-off 2.6 s + the map wakes 2.0 s), 3 s after; `pace` 1. |
| `quality` | How many seeds each Short auditions, and the tempos each is tried at; the most dramatic is kept. |
| `modes` | How often each format comes up (weights). No mode twice in a day except Crown War. |
| `launchDay` | The four formats of the very first day. |
| `minColourGap` | How far apart any two kingdoms' colours must be in one battle (Army Clash's value). |
| `events`, `eventChance` | Which world events can happen, and how often a battle gets one. |
| `music` | `music.js` styles in turn (`epic`, `ancient`), volume and ducking, as in Tower Clash. |
| `sound.sfx` | Battle sounds under the music. |
| `thumbnail`, `intro`, `wake` | The thumbnail, the face-off and the map-wakes / MARCH! opening. |
| `ui.noStack`, `ui.noticeSeconds` | One notice at a time; how long each stays. |

## `titanVoices` (2026-12-08): titans and champions talk
`on`, `max` (lines a Short, 3), `gap` (seconds between, 7; Tower `tdGap` 4: its boss's lines), `gain` (1), `longMax`/`longGap` (the long battle). The lines and voices are in titans.js; the sounds in sfx/titans/ (sfx/make_titans.py). Looks and sound only.

## `video.backdrop` (2026-12-08, Army and Tower) / `video.tilt` (Territory)
`backdrop`: `on`, `brand` (how much of the channel's own frame lies over the blurred, drifting map, 0.62), `lights` (16 soft lights floating up). `tilt`: [where the top band ends, where the bottom band starts] in frame units ([430, 1470]), or false. Looks only.

## `picks` (Rellz's 26 picks, 2026-11-17, the same dial names in all three games)

`on` turns them all on or off (off: every old seed plays exactly as before; `PICKS=0` turns them off for one render). One dial per idea, each `true`/`false` unless a number:
- Troops: `golem` (`golemSplit`: health share that splits it, 0.4), `bard`, `plague` (`cloudR`, `cloudSecs` 5, `cloudDps`), `mimic` (`mimicBite` 3), `traitor` (`traitorAt` 0.5), `rats` (8 to a nest), `ram`, `troops` (Army: new troops in invented match-ups).
- Spells: `spells` (the six new ones), `chainJumps` 4, `chainDmg`, `novaR`, `novaSecs` 3, `rainR`, `rainSecs` 6, `rainHeal`, `smokeR`, `smokeSecs` 6, `smokeMiss` 2 (every 2nd shot), `wallLen`, `wallSecs` 6, `vampShare` 0.25, `vampSecs` 8.
- Modes: `modes` (weights added to the mode rotation: tug, siege, boss, hill), `hillScore`, `hillTarget` 25 s, `winFrom` 9 (a mode's win only comes in the last 9 s, so battles keep their length), `wallHp`, `bossHp`, `bossDmg`, `bossArmy`, `lastStand`.
- Looks: `weather`, `weatherChance` 0.4, `dusk`, `duskChance` 0.3, `replay`, `replaySecs` 0.8, `mvp`.
- Sound: `commentator`, `maxCalls` 8, `callGap` 6 s, `voice` 0.62, `crowd`, `crowdBed` 0.075, `mapMusic`.
New looks dice: Army and Tower weather `seed ^ 0x5EA7E2` (dusk with it), particles `^ 0x5EA7E3`, `^ 0x5EA7E4`; commentator lines `^ 0xC0AA7E`; Tower troops in waves `^ 0x91C4A5`; Territory picks `^ 0x91C4A6` (Territory's weather and dusk use hashes of the seed).

## `life` (2026-12-06): the living world
`life.js`, the same in all three games, looks only (its own dice; every creature's place comes from the clock alone): birds and their shadows, butterflies, fireflies, falling leaves, embers, rain rings, blowing sand, shooting stars, the wind over the grass, seeds, bats, magic motes, heat haze, ground mist, seagulls, dragonflies, and at sea (Territory) ships, fish and whitecaps. Each map's own kinds are in `KINDS` in life.js (Territory picks by island look in render.js). `on` (true), `density` (1: how many of each).

## `logic` (2026-12-07): smarter kingdoms
`crown` (neighbours send help to a capital sooner, and it counts for more), `finish` (a rival down to its last two holds is worth 1.4x to attack), `revenge` (a kingdom that lost its capital values the taker's land 1.3x). Battle logic with no dice; `on: false` = old seeds unchanged (tc-sim.js reads it, like `warfare`).

## `tension` (2026-12-06): the heartbeat
A low heartbeat under the music while it's neck and neck late on (`ambience.js` heartbeat and tension; Army the top two sides within a few troops in the last 40%, Tower the base under 25%, Territory the top two kingdoms within a land or two in the last 40%), at most `maxLen` (9) s, ending at the cliffhanger. `heartbeat` (true), `db` (-24).

## `post.sharpen`, `post.halation` (2026-12-06)
`sharpen` (0.32): a light unsharp mask on the brightness in the encode (0 = none). `halation` (1): the bloom is warmer than its light, like film (0 = the old white bloom). `long.comingUp` (true): the long's COMING UP open; `long.crf` (17): the long's final encode.

## `master` (2026-12-02): the finishing pass for the sound
Rellz: "better audio quality and more professional". `master.js`, the same in all three games, sound only: the mixed sound goes through a high-pass at 28 Hz (rumble nobody hears), a gain to `lufs` (-14, the loudness YouTube plays at) and an oversampled true-peak limiter at `truePeak` (-1.5 dBTP, so YouTube's own re-encode never clips), then into the video as AAC 384 kbps at 48 kHz (YouTube's recommended audio; it was 160 kbps). Shorts in render.js, longs in long.js over the whole joined video. Before it, loudness drifted from -15.8 to -12.3 LUFS between videos and peaks touched 0 dBFS. `on: false` = the old unmastered mix.

## `ambience` (2026-12-02): the sound of the place
`ambience.js`, the same in all three games, sound only (its own dice, `seed ^ 0xA3B1E7`): a quiet bed under the whole video: sea, wind, forest (wind and birdsong), fire (rumble and crackle), night (crickets and wind) or space (a low hum), chosen from the map (`KIND` in ambience.js; Territory Clash: the sea round the island), fading in and out with the video. `on` (true), `level` (-35 dB: about 13 dB under the music), `map` (one map's bed for every video, for a test).

## `eggs` (2026-12-02): Easter eggs hidden in the map
Rellz: "duck should be placed in the map like easter egg not on the screen more easter eggs". `eggs.js`, the same in all three games, looks and one quack only (its own dice): the golden duck (a rare rainbow one: `rainbow`, 0.1) and more secrets live IN the map, drawn in the world pass under the troops, never over the screen. `shorts` (3) and `long` (5) are how many a video hides, the duck always one of them; `scale` is their size (Army and Tower 1.15, Territory 1.3, on the island's sea). The others come from what the map can hide: a sleeping cat, a fairy ring, buried treasure, a very slow snail, a garden gnome, a message in a bottle, a frog on a lily pad (in a puddle), a sea monster's tentacle, a swimming sea turtle, a sunken ship, a crashed UFO (rare), a visitor from another Clash channel, and on a holiday its own egg. The description lists only the eggs that were on screen (in the part every phone shows) for a second or more. `on: false` turns them off.

## `fun` (2026-11-28): the fun layer
`fun.js`, the same in all three games, looks and sound only: comic captions with cartoon stings (`sfx/fun/`, made by `sfx/make_fun.py`) on big moments, reaction faces up the left edge, a hidden golden duck (one in ten a rainbow duck) with a soft quack, and context prompts (find the duck, like if you're stressed, still sure about your pick, last chance to lock in your pick). `on` (false = none of it), `maxCaps` (captions a video, 4), `capGap` (seconds between captions, 7).

## cineCam (2026-11-29)

The camera holds the whole island still and zooms in only on the big moments, chosen in advance from the headless run (render.js `SHOTS`): `max` (4) shots a video, at least `gap` (8) s apart, `zoom` (1.6) for a capital falling, a kingdom wiped out or a betrayal, `zoomSmall` (1.45) for the rest. `on: false` = no zooms at all (the island stays still the whole war). `actionCam` (the old always-moving camera) is off.

## coldOpen.hook (2026-11-30)

Words on the cold open, so a viewer swiping past knows at once that something is coming: WAIT FOR IT... (or DON'T BLINK..., WATCH THIS..., KEEP WATCHING..., picked by the seed) pops in as the moment builds (the impact knocks it away), then HOW DID IT COME TO THIS? (or HOW DID WE GET HERE?, RUN IT BACK..., LET'S REWIND...) sits over the rewind. All are true of every cold open and none tells the result. `false` turns them off; a list of two lines (`["...", "..."]`) uses other words (keep them true, short and free of the result). The same `coldopen.js` code in all three games.

## post (2026-12-01)

The finishing pass on every frame of the Shorts and the long-form videos, and on the thumbnails (`post.js`, the same file in all three games; Rellz: "add post processing to make it look better"). In order: `bloom` (how strongly the brightest light glows into its surroundings, 0 = none; `threshold`: how bright a pixel must be to glow, 0-1; `glow`: the glow's size), `curve` (a filmic contrast curve: deeper blacks, rolled-off highlights; 0 = none), `tint` (the channel's own grade in the shadows and highlights: Army Clash cool sky blue, Tower Clash violet, Territory Clash emerald with warm gold light; 0 = none), then the existing `video.grade`, then `vignette` (0-1, a gentle darkening towards the corners) and `grain` (a fine moving grain on the brightness, so gradients never band; 0 = none). `on: false` (or the environment variable `POST=0`) gives exactly the old look. Looks only.

## long.format and long.one (2026-12-01)

The long-form video (`long.js`, every `everyDays` days at `hour`). `format`: `"one"` (the default) = ONE long battle played to its real ending and drawn as a 1920x1080 broadcast (`broadcast.js`: the battlefield in the middle, the phase timeline, each side's card, the strength graph, the event log, chapter cards, the result), with a title card and the end-screen outro (no teaser and nothing of the Shorts: 2026-12-02); `"many"` = the old video of `battles` (7) battles one after another. `LONG_FORMAT=many` forces the old one for a test. In `one`: `outroSeconds` (9: the result card stays up), `calls` (7: the narrator's lines in the long battle), `one.territory.seconds` (360: the war's longest length; mode `long`, four kingdoms, 32 to 36 holds), `one.shots` (10: the camera's close-ups in the war).

## atmos (2026-12-01)

The light over the battlefield (`atmos.js`, the same file in all three games; Rellz: "make everything more realistic in every aspect"): `on`, `strength` (1: how strong the shadows and the light are), `clouds` (4: how many cloud shadows drift over the field), `motes` (28: the dust in the sunlight), `speed` (16: how fast the clouds drift, in world units a second). (2026-12-02) The sun sits on the upper left (`sun` -1, where all the game's shadows already fall from; 1 = upper right); `shafts` (4: soft shafts of light slanting down from it; 0 = none); a pale haze lies over the far edge. Looks only; `ATMOS=0` turns it off for a test.

## `intro.style`, `post.shade` (2026-12-17)

- **`intro.style`**: which intro opens every Short (`intros.js`, the same file in all three games): `banners` (Army Clash: war banners and crossed swords), `tarot` (Tower Clash: tarot cards and a crystal ball), `map` (Territory Clash: a war map and wax seals), or `lightning` (the old electric face-off in `faceoff.js`). `INTRO_STYLE=<name>` overrides it for a test.
- **`post.shade`** `{ on, relief, ao, motion }` (defaults `true`, 0.5, 0.45, 0.5): the shader pass at the start of `post.js`: relief lighting from the sun on the upper left, ambient occlusion, and motion blur (0 = none, 1 = the last frame weighs as much as this one). `SHADE=0` turns it off for a test.

## `long.one.style`, `long.one.scale` (2026-12-17)

- **`long.one.style`**: `cinema` (default): the long as one film (`cinema.js`: its own camera over the 4K battle, no black bars but a lens vignette and light leaks, a day passing from dawn to night, film titles, chapter titles, Netflix-style captions with a narrator and a commander per side, every caption spoken (`voice`: `on`, `duck` dB: narrate.js + sfx/speak.py; the commanders in speech marks in a squeaky sped-up voice), a war table map in the corner, the ending and credits); `broadcast`: the old broadcast layout (`broadcast.js`) with COMING UP and the title card. `LONG_STYLE=` overrides it for a test.
- **`long.one.scale`**: how big the battle is drawn for the film (2 = 4K, so the camera can crop a sharp 1080p view out of it). Only the camera's view is drawn each frame.
- Tests: `CINE_STILLS=2,10.5,30` saves those moments of the film (video seconds) as pictures in `out/`.
