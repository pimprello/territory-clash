# Changelog

## 2026-12-25: Territory Clash becomes My History Animated

- (Rellz: "I'm replacing territory clash with My History Animated ... it auto uploads our shorts we generate and longs") new `history/` and `post-history.yml`: one Short a day at 17:00 and a long on Sundays at 14:00 London time, from `history/queue.json` and the `stock` branch. Saved as "posting" before each upload, so nothing goes out twice.
- `rules.launched` false, `rules.history.on` true, `rules.schedule.hours` 17, `rules.long` weekly from 27 December. The clock wakes the new job. `upload.js` takes its file and category from `out/meta.json`, unchanged for the game.
- The game's posting workflows stay in the repo, disabled. Nothing is deleted.

## 2026-12-25: Uploads paused

- (Rellz, Tower Clash chat: "pause the other two, territory clash is going to be rebranded to My History Animated") the Shorts and long-form posting workflows are disabled in GitHub; nothing is deleted and every setting is kept.

## 2026-12-18: the film's voices less robotic (sfx/speak.py, narrate.js, cinema.js)

Rellz: "i love i but you can make the voices sound less roboty i know it!, do it please".

- **Pronounced like a person**: the words are now turned into speech sounds by misaki, the pronunciation dictionary Kokoro was trained with (natural stress and intonation; espeak only for invented names it doesn't know), instead of espeak alone. long.js installs it with the voice (`misaki`, `spacy` and its small English model); without it the voice still works the old way.
- **Only the best voices**: the narrators and every commander now use only Kokoro's best-rated voices (Heart, Bella, Emma, Nicole, Kore, Sarah, Aoede; Michael, Fenrir, Puck, George, Fable). The thin, buzzy ones (Adam, Liam, Eric, Onyx, Echo, Daniel, Lewis, Alice, Lily, River, Sky, Nova) are out. Army's announcer: George with a touch of Fable; Territory's herald: Fable with a touch of George; Tower's fortune-teller: Emma and Isabella.
- **No more metallic effects**: the fixed echoes, the delayed copy for width and the double behind the witch (they made the voice phasey, like a robot) are gone; every voice now sits in a smooth natural space (a soft decaying room for the narrator, the open field with its ground reflections for the commanders, wider and darker at night), wide from left and right tails that differ, never from copies of the voice.
- **Squeaky, but clean**: the sped-up voice is read at a natural pace and sped up 1.6 times in one high-quality resample (still about 8 semitones higher and 1.45 times quicker); no distortion and gentler compression. The titans', bosses' and champions' sped-up lines and every rate change in the mix now use a proper windowed-sinc resampler (narrate.js `resample`) instead of straight-line interpolation, which left a digital fizz.
- **A person's pace**: the narrator is no longer pitch-shifted, and each line is read at its own slightly different speed (within 3%), as a person would.
- **Fixed**: when the battle ended in the middle of a spoken line, the ending's lines started over it; now the line being said is finished first (cinema.js `ending`), and the log names any overlap it finds.
- My four more: the best-voices-only cast, the natural field around the commanders (darker and further at night), the clean resampler for every voice in the film, and each line's own pace.

## 2026-12-17 (night): flat land, a real nuke, smoother emoji

Rellz: "everything should have the 3d effect except the land it looks too beveled and embossed also the nuke and emoji animations are horrible, fix it and make it better".

- **Flat land, 3D everything else** (Shorts): the post pass's relief and shading (`rules.post.shade`) now skip the land. render.js draws a small land mask each frame (`tc-draw.js drawLandMask`: the coast black, the castles, towns, troops, packets and streams white) and sends it to ffmpeg as extra rows under the picture; `post.js` (Territory's copy: `vf(..., { mask })`, off unless asked, so the other games are unchanged) crops it off and uses it to keep the land flat while castles, trees, mountains, troops, the scoreboard and the sea keep their depth. The wake and the cliffhanger's frozen frame get their own masks. The land's drawn bevel became a faint rim. `LAND_MASK=0` or `rules.post.landMask: false` turns it off. The long keeps its own camera, with no relief on the land.
- **The nuke, redone** (`tc-draw.js drawNukeBlast`): a white flash, a fireball that rises and cools, a shockwave racing out over the ground with a skirt of dust, burning debris thrown out in arcs, a dust skirt round the foot, a stalk of soft smoke and a rolling mushroom cap with a dark overhang. The cap glows orange from inside and cools to grey-brown, all lit from the sun on the upper left. The blast lasts 4.6 s and leaves a scorched crater with dying embers. The ground shakes for 1.5 s; the screen's UI stays still.
- **Smoother emoji and hearts** (`fun.js`, `iemoji.js`): fewer hearts at a time (1, 2-4 or 5-7), each one popping in a touch over size and settling. They rise fast and then slow, with a sway that grows and calms, and shrink a little as they fade. The reaction faces now float up the right side with the hearts, like live-stream reactions, two or three at a time. Ambient hearts come less often. The emoji have soft shadows instead of hard sticker edges. All of it stays out of the like column.
- Fixes: the plague's green and the fire's glow no longer spill over the sea as a coloured wedge (now clipped to the coast). The sea is drawn past the frame's edges, so the shake never shows an edge.
- Looks only; no battle changes.
## 2026-12-17 (evening): the captions spoken, squeaky commanders, one voice at a time (narrate.js, sfx/speak.py)

Rellz: "make the narrator actually speak throught the netflix captions should be said outloud and the captions speach marks on screen should be the asquaky sped up voice effect, try to avoid overlapping voices and sound effects and always make the narrator lyrics captions accurate to the audio voice being played, aff effects to make th every type of audio better and enhanced in context".

- **Every caption is said out loud, word for word** (new shared `narrate.js` + `sfx/speak.py`, the same in all three games): as each caption comes up in the long film, render.js asks a small Kokoro voice server for exactly those words and the caption stays on screen exactly as long as the voice (plus a breath). What you read is what you hear: numbers and signs are written the way they are said (`6:00` is "6 minutes", `x5` "times 5", `vs` "versus"). The narrator is the channel's own narrator voice (Army the royal announcer, Tower the fortune-teller, Territory the royal herald), read like a film narrator: close and warm, clear words, an even level, a small room around it.
- **Speech marks = the squeaky sped-up voice**: the commanders' lines are now captioned in speech marks (`[GENERAL ULRIC] "Push! Push now!"`) and spoken in a voice of their own (each commander a different Kokoro voice, women for the queens) sped up 1.75 times (about 1.4 times quicker and nearly 10 semitones higher, still clear), with a shouting edge and the slap of the battlefield behind it, panned to their side of the screen.
- **One voice at a time, no clashes**: captions follow each other, so no two voices ever overlap; the titans', bosses' and champions' own lines are captions too now (in speech marks, sped up the same way: 1.6 times, from their own voices) and they wait for a gap between captions; the old Shorts commentator stays out of the film (its narrator speaks instead); cartoon stings and duck quacks that would land on a spoken line are dropped; and everything else (music, battle effects, crowd, ambience) dips smoothly under each line, starting just before the first word and coming back up after it, so nothing fights the voice.
- **Sound captions are real now**: [swords clashing], [war drums pounding], [horns blowing], [arrows whistling], [cannon fire], [waves crashing], [marching feet]... each one plays its own sound as it's shown (made in narrate.js, outdoors with the field's echo), and the sounds that had no sound behind them ([tense music building]) are gone.
- **Audio in context**: the commanders' voices get darker and carry further at dusk and at night; each line is trimmed, faded and brought to the same loudness so none jumps out or gets lost; the narrator stays centred and dry (he's telling the story, not on the field), the commanders sit on their side of the field.
- My four more: the titans/bosses/champions captioned and voiced the same way, the sound captions made real, the night-time voices, and the stings/quacks kept off the voice.
- Setup: `long.js` installs the voice (`pip install kokoro-onnx`, the Kokoro model files, about 350 MB, once per long) before the film renders; if anything fails, the film is made exactly as before with silent captions. Dial: `rules.long.one.voice` (`on`, `duck` in dB). Workflows unchanged.

## 2026-12-17 (afternoon): Netflix captions, a cast that talks, no black bars (cinema.js)

Rellz: "Make it like Netflix captions and make the storyline have more text and characters like a commentary make it interesting", then "Remove the black bars use a different cinematic effect".

- **Netflix captions**: the film's words are now captions the way Netflix shows them: white, sentence case, a soft black edge and shadow, centred low in the frame, at most two lines (the lower one the longer), each on screen long enough to read (about 1.5 s plus a second per 15 letters) with a breath between them. The speaker is in brackets: `[NARRATOR]` in italics, as narration is, the characters upright; sounds are captioned too: `[swords clashing]`, `[war drums pounding]`, `[arrows whistling]`, `[waves crashing]`.
- **A cast, like a commentary**: a narrator and one commander per side, named from the side's name (the same side, the same name): Army Clash a GENERAL for each army; Tower Clash the defenders' WARDEN and the attackers' WARLORD; Territory Clash each kingdom's QUEEN or KING. The narrator introduces them after the opening lines and they speak in their own words.
- **They talk about what really happens**: the narrator reads out every event the battle reports, each new chapter and its real numbers, the halfway report, who takes the upper hand (and the commanders cheer or curse it), the evening and the night; a commander reacts to good and bad news for their side, to a heavy loss (Tower's Warden: the walls cracking), to fresh reinforcements; when the battle goes quiet the narrator gives the true count (troops left, the base's health and attackers still coming, the lands each kingdom holds) or a sound. At the ending: the result, the winner's commander and the loser's. Every line only says what has already happened: nothing gives the result away before the ending.
- **No black bars** (`cinema.js` `lens`): the 2.39:1 letterbox is gone; the picture fills the whole 16:9 frame. Instead, the lens: a vignette that darkens the edges like a real lens and deepens in close for the big moments and at the ending, and warm light leaking in across the frame (and drifting off) at each new chapter and each big moment, like film catching the light; the opening still fades up from black. The war table sits in the top corner of the full frame.
- My four more: sound captions in the quiet moments, the commanders' lines when the light goes (dusk, night), the halfway and prediction cards read out by the narrator, and the lead changes called (with both commanders reacting).
- Looks only, the same file in all three games. First seen in today's long at 14:00 (London) if the run checks out this commit; otherwise the next one.

## 2026-12-17: the long as one film (cinema.js)

Rellz: "Fix longs, change the whole structure of the video, it shouldn't be a compilation. It should be 1 very long landscape video with a storyline and cinematic throughout. Add 4 unique ideas to visually improve longs and make them unique from shorts and then execute all".

- **One film, start to finish** (new shared `cinema.js`, the same file in all three games; `rules.long.one.style` `cinema`, `broadcast` = the old layout): the long is no longer a broadcast with panels round a window, a COMING UP montage and a title card. It is one full-screen 16:9 film of the whole war: it opens on its own titles over the battlefield, tells the war in chapters, ends on its result and its credits, and the end screen sits over the battlefield after the war (`afterWar` in long.js). The chapters in the description still come from the film's chapters.
- **4K, filmed by its own camera**: the battle is drawn at 4K (`rules.long.one.scale` 2) and the film's camera crops a landscape view out of it, so the picture is sharp at 1080p even in close. Only what the camera sees is drawn (each render.js calls `BC.begin` before a frame: the camera moves and the vertical canvas is clipped to its view; every 12th frame is drawn whole for the war table). Measured: a frame costs about what the broadcast's did at 1x. The games' own vertical cameras stay wide for the film (their state is put back after each frame, so the directors' slow motion and pacing are unchanged).
- **The four ideas**:
  1. **The camera crew (cinemascope)**: an establishing crane over the whole field under the opening titles; a steady tracking shot on the fiercest fighting (Army: the director's hotspot; Tower: the densest knot of attackers; Territory: its planned close shots, else the armies on the march), followed with weight and a dead zone; slow push-ins on the big moments; the wide shot under each chapter's title and for the ending; 2.39:1 letterbox bars that open like a curtain, close in a little for big moments and more for the ending.
  2. **A day passes**: the war starts at dawn (rose light, haze from the upper left), runs through the day into a golden evening and dusk, and the last act is fought in a blue night with firelight round the fighting.
  3. **The storyteller**: film titles instead of cards: CHANNEL PRESENTS, the war's title and its stakes over the opening crane; CHAPTER II with its name and real numbers at each phase; the story in subtitles in the lower bar (opening lines, what just happened, the halfway point, each chapter's recap, the sun setting, night falling); the ending as a last scene (the winner's title) and end credits rolling with the war's cast and true totals.
  4. **The war table**: a small living map of the whole battlefield in the top corner (a real picture of it, refreshed five times a second) with the camera's view marked on it, the balance of power under it, the chapter and the clock.
- The long's thumbnail uses a clean frame of the film (no titles, bars or map), kept by cinema.js at the moment render.js picks (`long-thumb.png`). New description text for the film (`ONE[...].story` in long.js).
- Safety: a film frame that fails goes out as the plain picture (logged once), and if the film fails to render, long.js makes its second try the broadcast way, so a long still goes out.
- Tests: `CINE_STILLS=2,10.5,30` saves those moments of the film as pictures in out/.

## 2026-12-17 (night): a different intro for each channel, and the shader pass

Rellz: "Improve all intros they all like same make each channel have a different type and make it look better not just the boring lightning. Also make all games more realistic add a shader mod to make it a more realistic game like 3d hd graphics and smoother real life animations".

- **Each channel's own intro** (new shared `intros.js`, the same file in all three games; `faceoff.js` hands over to it when `rules.intro.style` names one; `lightning` brings back the electric face-off):
  - **Army Clash, `banners`**: dusk over the battlefield, low sun on the upper left; each army's war banner unrolls from its crossbar and waves in the wind (strips of cloth swaying more towards the swallowtail, folds of light and shade travelling across it), its champion alive in a gold-rimmed heraldic shield, name, line and count stitched on; two swords swing in and clash in a shower of sparks, a steel buckler with VS slams onto the cross; embers rise past the lens; the banners are hauled up and away as a warm flash opens onto the battle. Two or three armies.
  - **Tower Clash, `tarot`**: the oracle reads the cards: a magic circle of runes turns behind, violet mist drifts low, two tarot cards fly in face down (an eye, a moon and stars on their backs), land and turn over one after the other with a sheen and a burst of gold sparkles, the towers on card XVI and the boss on card XIII, each in a gold arch with its name on a ribbon; a crystal ball on a gold stand wakes and VS glows through its swirling mist; at the end the ball flares and swallows the cards into the fight.
  - **Territory Clash, `map`**: a war map unrolls on the table by candlelight, the island itself inked on old parchment (stains, burnt edges, a chart grid, a compass rose); each kingdom's wax seal (ribbons, a pressed rim, its champion alive inside) drops and stamps down with a thud, a puff of dust and a little shake, its name, motto and count written on a paper label beside it; two kingdoms get dashed ink arrows marching at each other round a red VS stamp, more get a red WAR stamp; the question is inked on the map; at the end the ink spreads out from the stamp and the map comes alive as the real island. Two, three or four kingdoms.
  - Four more of my own in the same spirit: each intro has its own sound (war drums, a horn of wind, a sword clash and a boom; a magic swell, card swishes, a chime and a crackle; paper, wax thuds, a bell and a drum), its own way into the battle (hauled away, swallowed by the ball, the ink spreading), a real lens's depth of field (the battlefield behind melted out of focus, specks of light drifting in front of the lens) and the one sun's shadows (banners, swords, cards, seals and the map all cast them down and to the right).
  - Kept from the old one: the champions are alive and taunt in turn, the question sits at y 1480 left of the like/comment column, every word stays in the phone-safe area, nothing teleports, looks only with their own dice, and the same lengths as before (Army 3 s, Tower 2.4 s, Territory 1.9 s). `INTRO_STYLE=<name>` tries another style in a test.
- **The shader pass** (`post.js` step 0, `rules.post.shade`, the same file in all three games; runs in ffmpeg beside the drawing):
  - **relief** (0.5): every shape lit as if it had depth from the sun on the upper left: a softened height map from the frame's brightness, its slope towards the sun laid back over the frame (lit upper-left edges, shaded lower-right ones);
  - **ambient occlusion** (0.45): whatever is darker than its surroundings is darkened a little more (the ground hugging troops, walls, towers and the creases of things), the soft contact shading a 3D renderer gives;
  - **motion blur** (0.5): each frame is blended with a share of the one before, like a film camera's open shutter, so fast moves read as smooth motion instead of steps;
  - both maps are worked out at a quarter of the frame's size and laid over it with one blend; measured at 4K: +80 ms a frame of ffmpeg's time (236 to 318 ms on two cores, filters and encoding), on its own cores beside the drawing. `SHADE=0` (or `post.shade.on` false) turns it off.

## 2026-12-12 (evening): EVOLUTION and nine more updates

Rellz: "add 10 different updates, i will tell you the first and you come up with 9 other yourself, the first update is add an evolution style mechanism ... upgrades that can be bought by coins ... a disease ... sending rats ... after a few generations and more money they end up sending nukes ... make the videos much better both long and short". The engineered prompt is in `EVOLUTION.md`.

1. **EVOLUTION** (`tc-evo.js`, `rules.evo`; mixed into tc-sim.js; `EVO=0` or `on: false` = old seeds unchanged): every kingdom earns coins and buys four generations of its own tree the moment it can pay (18, 42, 76, 120 coins). PLAGUE: DISEASE → PLAGUE RATS → BLACK DEATH → NUKE. FIRE: FIRE ARROWS → CATAPULTS → WILDFIRE → DRAGON. IRON: SWORDSMEN (march 15% faster) → KNIGHTS (every soldier hits 40% harder) → CANNONS → IRON GIANTS (ten giants, each worth 2.5 men). The seed deals the trees so rivals differ. In 150 test wars: generation 1 at about 9 s, 2 at 19 s, 3 at 33 s, the ultimate at about 44 s in two wars out of three (just before the cliffhanger). Fair: the three trees win ×1.03, ×0.95, ×1.02 of a fair share; kingdoms ×0.75-×1.46 (`balance.js 40`).
2. **The purse and the generations on the scoreboard:** each kingdom's coins count up beside its crest (bouncing when a bounty comes in), and four diamonds in its tree's colour light up as it buys each generation (the new one pops).
3. **Bounties:** a gold coin with +3 (+10 for a capital) rises off every hold the moment it's taken; losing a hold pays a +2 war chest.
4. **Every weapon drawn:** a volley of fire arrows, catapult boulders and cannon balls flying in arcs with their shadows and landing in dust, plague haze bubbling over a sick town, flames on burning ones, the rats marching in, the missile with its smoke trail diving onto a red blinking crosshair, then the flash, a shockwave across the island and a mushroom cloud, and the dragon flapping across the land breathing fire on every town under its path.
5. **The ultimates are the big moment:** a nuke or a dragon landing gets the cinematic zoom first (priority 11 and 10, above a capital falling), and can come as late as 2.6 s before the end.
6. **Sound:** coins and an evolve chime for every generation (louder for the 3rd and 4th), an air-raid siren as the nuke launches, the dragon's roar, the blast (boom, falling stone, thunder), boulders and cannon balls landing.
7. **The story on the ribbon:** "EMBERHOLD EVOLVES: CATAPULTS (GEN 2)", "TIDECROWN LAUNCHES A NUKE AT FENBURY!", "NUKE! FENBURY IS WIPED OUT" (red, ahead of every other notice), "THE DRAGON BURNS ...".
8. **Titles that sell it, truthfully:** "They Bought A NUKE?! ☢️", "From Plague Rats To A NUKE ☢️", "They Bought A DRAGON 🐉", "They Bought IRON GIANTS 🛡️" (only when it lands before the cliffhanger), else "Every Kingdom Evolves... Who Evolves Best? 🧬"; the description explains the upgrades; tags add evolution, upgrades, nuke.
9. **Comebacks:** a kingdom with less land than average earns 35% more coins, so the one behind can buy the big weapon first.
10. **The long war:** coins come at 28% of the Shorts' pace (`rules.evo.longSlow`), so its generations spread over the six minutes and its nukes come late; a nuke's "WIPED OUT" is a BIG MOMENT on the broadcast.

Render time: about 15% more per video at 1080p (the weapons and the scoreboard's purse).

## 2026-12-17 (later): iPhone-style emojis and Instagram-Live hearts

Rellz: "That's are android make the emojis hearts like instagram live and iPhone so basically many hearts burts and sometimes one or multiple and use realistic iPhone emojis". The 3D set from earlier tonight is gone (it read as Android). New shared `iemoji.js` draws the emojis in the glossy iPhone style (a warm sphere lit from above, a shine across the top, shading round the lower edge, glossy tears and hearts; Apple's own pictures are licensed only for Apple devices, so these are drawn here in that style): tears of joy, rolling laughing, screaming, mind-blown, heart eyes, skull, fire, 100, eyes and glossy hearts in seven colours. And Instagram-Live hearts rise up the right side (left of the like column) with every caption, sometimes one, sometimes a few, sometimes a burst of 9 to 15, plus the odd heart or little burst every few seconds between captions; each pops in, sways up and fades. The cliffhanger's reaction storm has hearts and heart eyes too. Looks only, their own dice.

## 2026-12-17: reaction emojis that look real

Rellz: "Make emojis look realistic and like iPhone emojis". The reaction faces that float up during a Short and in the cliffhanger's reaction storm (fun.js `drawFace`, the same file in all three games) are now glossy 3D emoji pictures with a soft shadow down and right from the sun, instead of flat cartoon drawings: Microsoft's Fluent Emoji 3D (MIT licence, `emoji/`, licence in `emoji/LICENSE-fluentui-emoji.txt`), the open set closest to Apple's look (Apple's own emoji are licensed only for Apple devices). Laughing, rolling-on-the-floor, screaming, mind-blown, skull, fire and 100. A missing picture falls back to the old drawing. Looks only.

## 2026-12-12: titles, descriptions, tags and hashtags (seo.js, SEO.md)

Rellz: "increase views and subs and impressions ... make descriptions better and especially titles for both longs and shorts ... tags ... clickbait titles do your research first". Researched first (SEO.md), then: new shared `seo.js`; Shorts descriptions start with a hook line holding the search words ("who would win", "battle simulation", "tower defense", "map war"), then the question, the details, a subscribe line, and 5 hashtags (was 9 to 10); tags cleaned of filler and capped; Army titles picked by kind weighted by views, the clickbait slot names who fights, "Went DOWN" retired, "Who Would Win?" titles added; Tower: six new hooks in the shape of its best titles, no title from the last 60 videos again; Territory: "who would win" and "guess" hooks, titles give the war's real length (50 s, not 60), no repeats; longs: new titles (search words early, under 70 characters, never one an earlier long used), a keyword first line, 3 hashtags, cleaned tags; upload.js sets the language; holiday titles say "🎄 Christmas: " so the hook still fits the feed.

## 2026-12-12: shorter, faster to the war (retention)

Rellz: "do research before updating and add your own ideas, do bug fixes, make this prompt better, send it to yourself then execute; the goal is to increase viewer retention and make it look beautiful". The improved prompt, the research and the second-by-second look at a real render are in `RETENTION.md`.

- **A 58-second Short instead of 71** (research: the first 1-2 s and completion decide a Short's reach; 15-35 s completes best): the war is 50 s (`rules.video.fightSeconds`, was 60; `pick.js` passes it to every Short's war, never to the long), the cold open 3.0 s (3.4), the face-off 1.9 s (2.6), READY/MARCH 1.5 s (2.0), the cliffhanger card 3.0 s (3.4). The war now starts at about 6.7 s instead of 8.3 s. Balance at 50 s (`balance.js 60`, which now uses the same length): every kingdom ×0.75-×1.19.
- **Bug fixes:** the scoreboard clock counted down from a fixed 60 whatever the war's length (now the war's own, so it reads 0:50); the AI's last-10-seconds hurry used the fixed 60 (a long war hurried at 50 s in, not at its end); `stills.js` and the review beat sheet ignored a war's own length.

## 2026-12-08 (evening): eggs under lava

`eggs.js` (the same file in all three games) takes an optional `hide(x, y)`: an Easter egg on ground that something covers is neither drawn nor counted as seen. Army Clash and Tower Clash pass it for their new realistic lava (`lava.js`); Territory Clash has no lava and passes nothing, so its eggs are unchanged.

## 2026-12-08 (afternoon): render time after the fix-up

The first posts with the fix-up (13:00) all went out, but Tower Clash's render took 71 minutes (about 40 before), Army Clash's 50 and Territory Clash's 42, against a 100-minute limit. Profiled at 4K (`node --cpu-prof`) and fixed; looks unchanged:
- **The cause: node-canvas stretches the whole destination of a scaled picture, even the part that falls off the canvas.** The living backdrop stretched a 96 px picture over a 2496-unit square every frame (~0.4 s a frame at 4K: half of Tower's frame time). It is now stretched once onto a canvas the size of the frame plus its drift and laid down 1:1 a whole pixel at a time (a 1 px step on a picture that soft can't be seen; its slow breathing in and out is gone, the drift stays): ~20 ms a frame (Army and Tower `engine.js` `drawBackdrop`).
- **`visImg` (engine.js, `api.visImg`; a copy in atmos.js):** draws only the part of a big layer that can land on the canvas (the canvas's corners mapped back through the camera), with a little spare round the cut so its filtering stays off-screen: the same pixels. Used for the map's obstacle layer laid back over the ground effects (Army ~0.45 s a frame when zoomed in), the light layer of atmos.js (all three, ~0.43 s in Army), and Tower's path wear (`td-draw.js`).
- **life.js (all three):** the wind's bright wave over the grass fills only the band it covers, cut to the field, instead of the whole field every frame.
- **faceoff.js (all three):** the glow round each champion's ring was a blurred canvas shadow (~0.13 s a frame at 4K); now a soft gradient halo that looks the same. The names' sizes are measured once instead of every frame.
- Measured on the same battles at 4K: Tower 690 s → ~340 s for its first 7 s, Army 695 s → 511 s.

## 2026-12-08: camera, walking, the builders, the opening duel, titans that talk, no intro bars, music, narration, backdrops, render speed

Rellz: "Fix/improve: camera movement, all animations especially walking and running, overlaying issues. Fix the builders animation in tower clash, in army clash we didn't get to see a cool 1v1 at the start because he died straight away, fix narration make it sound better with effects and create a sound profile for all titans make their voice appropriate to whatever titan they are so that when they send a speech bubble in tower clash we can hear them and in army clash or territory they can talk, remove black bars that come in the intro, improve music quality make it different range of different music that reflects the maps fix all visual issues. Make the backgrounds for all 3 game look visually better idea and maybe blur it a bit and make it move you have full creative control. Fix sound fix animation fix layering fix everything".
- **Posting time (found first):** the 4K renders had grown from about 30-37 minutes to 43-73 since 7 December (the 17:00 Army Clash post of 7 Dec ran out of its 100 minutes during the upload and was lost; ffmpeg's install also took 19 minutes that time). A profile showed why: a full-field "trampled ground" layer blitted every frame (a fifth of the drawing time), the sun glare filling the whole picture, blurred canvas shadows under Territory's troop counts (a quarter of its drawing time) and under floating numbers. All four now cost next to nothing: trampled ground is painted into the stains layer that is drawn anyway, the glare fills only its corner, and the shadows are offset copies instead of blurs.
- **Camera (all three, engine.js Director):** a cut to a new shot no longer hands the camera the new shot's full speed in one frame: every move starts gently and builds up (`softCam`, camera only). Measured over three battles: sudden jolts went from 25-56 to 2-5 per battle, the biggest from 10-16 to 3-5 screen pixels per frame², zoom jerks from 37-51 to 1-6.
- **Walking and running (Army and Tower, engine.js):** the stride follows the ground actually covered (no more legs pedalling at one speed while the body glides), legs ease in and out of a stride instead of snapping straight, the lifted foot comes off the ground, the free arm swings, and a runner leans in with a longer stride and more bounce. Mounts' gallops, mechs' stomps, riders' bobs and the walking sway use the same distance-based step (`gph`), on the battle clock, so they slow down in slow motion too.
- **Tower Clash's builders (td-draw.js):** whole little people in hard hats with hammers (no more portrait badges sliding over the map); they walk out of the base on a curve, run when the job is short, face the tower and swing (a slow lift, a quick blow, sparks), then stroll home. The floating hammer over a rebuild is gone.
- **Army Clash's opening duel (rules.combat.duelStart.minSecs 7):** a heavy hitter's blows are scaled down as well as a weak one's up, only the other champion can hurt a duelist while it lasts (no stray shot, airdrop or meteor), and a champion's health can't fall faster than evenly over 7 s. Eight recent battles: the duel used to end after 1.9-5.5 s; now 7.2-7.9 s.
- **Titans talk (titans.js and sfx/make_titans.py, the same in all three games; sfx/titans/, 228 lines):** every titan and boss has its own voice (Kokoro neural voices and an effects chain that fits it: a rumbling cave for stone, a crackling growl for the magma colossus, an icy shimmer for the glacier behemoth, a hollow whisper for the bone colossus, three heads at once for the hydra, a choir in a church for the walking cathedral, a hiss for the spider queen...), and Territory Clash's twelve champions theirs. The words in the speech bubble are the words you hear. Tower Clash: the boss's taunt as it walks in, a line at half health, its last words. Army Clash: the first titan to strike taunts, one that has crushed three boasts, one at half health shrugs it off, a falling one has its last words. Territory Clash: a champion's motto on its first capture, a cry when its capital calls a retreat, a run of captures, a duel won, despair when its capital falls. At most 3 lines a Short, one at a time; the narrator makes way (`rules.titanVoices`).
- **Narration (commentary.js, all three):** a clean voice chain instead of the narrow band that made it sound like a radio next door: rumble out, a soft top, a little presence, an even level, a wide stereo double, and a short pre-delay before the hall.
- **No black bars in the intro (coldopen.js, Army and Tower):** the cold open's letterbox bars, the dark tape-tracking bands, the torn bottom edge and the scanlines are gone (as Territory Clash did on 21 Nov).
- **Music (music.js, the same file in all three games again):** band-limited saws and squares (no more aliased fizz), and a finishing pass on the soundtrack (mono lows, a touch more width, glue, a soft top, warmth). Tower Clash now uses the map-matched, humanised themes too (graveyard organ and harpsichord, castle and temple brass and choir, beach shanty, moon and crystal bells, rainbow pop, sweets marimba, clouds flute and harp, swamp jungle drums), and Territory Clash, which asked for them, now has them.
- **Backdrops:** Army and Tower Clash: round the battlefield, the map's own ground blurred right down and drifting slowly behind the channel's colours, with soft lights floating up (`rules.video.backdrop`). Territory Clash: a tilt-shift, the far sea at the top and the bottom going softly out of focus so the island stands out like a model (`rules.video.tilt`).
- No test uploads; from the next scheduled posts. Posted videos don't change.

## 2026-12-07 (morning): new ideas after the 300 (16 more, in UPGRADES.md as A101-A106, T101-T106, R101-R104)

Rellz: "Continue". With the list done, new ideas go on the bottom of each channel's list and are built the same day.
- **Army and Tower Clash** (`engine.js`, looks and sound only): FIRST BLOOD! over the first fallen troop with a sting; OVERKILL! when one blow is worth four times the victim's health (one every 6 s); blood trails behind badly wounded troops. Army also gets tremor rings under walking titans and trampled ground that darkens where the armies walked (a layer of its own that never fades).
- **Tower Clash** (`td-draw.js`): chevrons flow along every path in the first seconds so the route reads at a glance; the keep's banner slides down its pole as the base loses health.
- **Territory Clash** (`tc-draw.js`; `tc-sim.js` only notes the previous owner, for the drawing): x3 ON A ROLL! when a kingdom takes three or more rivals' holds within 6 s; a hold taken from a rival smoulders for a few seconds; a fallen capital's old crown topples off as the new one takes its place.
- **Longs, all three** (`broadcast.js`, shared; render.js gives the numbers): FINAL STATS tiles pop in one after another under the result card, with the war's true totals (Army: troops fell, phases, the winner's troops left, best multi-kill; Tower: waves, defeated, towers built, destroyed, upgrades; Territory: holds held, land changed hands, capitals fell, kingdoms fell). The card is shorter when it has no lines.
- Checked: a test Short of each of Army and Tower (no crashes; FIRST BLOOD and the chevrons on screen), Territory stills, and the result card with its tiles. From the next posts; posted videos don't change.

## 2026-12-07: the upgrade queue, round 3 (the last 81; all 300 of 300 done)

Rellz: "I want you finish updating based on the rest of the list". Every line of UPGRADES.md is now ticked (a few turned out to be there already and say so).
- **Army Clash, the picture** (`engine.js`, looks only, Tower's copy too where it applies): footprints in snow, sand and on the beach and dust under runners; arrows that miss stay stuck in the ground; brass casings from gunners; a warm muzzle light on the ground; smoke trails behind shells, cannonballs and grenades and embers behind fireballs; long-lived smoke drifts with the wind; standing troops breathe; a panicked troop glances back over its shoulder before it runs; floating numbers on a soft shadow; banner icons by kind (skull, crown, bolt, potion); the titan's name on its health bar; CLOSE ONE! once after the halfway when the armies are within 3 troops.
- **Army Clash, the fighting** (`rules.logic`, off = old seeds unchanged; no dice): the wounded (under 20%) fall back to a friendly healer, troops step out of an enemy's fire, shooters switch to an enemy titan in range.
- **Tower Clash** (`td-draw.js`, `td-sim.js`): ONE HIT FROM FALLING under the base bar below 10%; quarter marks on the base bars; a +N gold pop as the coins land; a wave bar under NEXT; a gold star per 10 kills on each tower's portrait; card icons by kind; the clock pulses gold in the last 6 s before the cliffhanger; path wear where the attackers walk most; tremor rings under a moving boss. Smarter towers (`rules.tdLogic`, off = old seeds unchanged): a boss near the base comes first, splash aims at the thickest crowd, frost prefers the unslowed, leakers are never left for later, and the last two of a broken wave hurry for the base. Test batch: 40 battles, no crashes, no stalls.
- **Territory Clash** (`tc-draw.js`, `tc-sim.js`, `eggs.js`): UNDER SIEGE under a capital outnumbered two to one; a NECK AND NECK seal late on; a fallen kingdom's name struck through; the leader's share (%) on the land bar; +N / -N by a hold whose count swings by 8 or more; counts on a soft shadow; notice icons (crown, skull, dagger); capital banners waving in the kingdom's colours; capture ripples in the new owner's colour; marching dust behind the columns; a snowman on an iceberg at sea in December. Smarter kingdoms (`rules.logic`): guard the crown, finish off a rival down to two holds, take revenge on whoever took the capital. Balance: 100 battles a mode, every kingdom within x0.79 to x1.20 of a fair share.
- **Longs, all three** (`broadcast.js`, `long.js`, shared): the biggest moment of the first half plays again at half speed in a REPLAY window after the halfway; a line that names a side takes that side's colour everywhere; a recap card at each new chapter (what each army lost / what the base lost / who gained and lost the most land; true numbers) and a fuller halfway report; the title card's sides land with dust and a ground shake; the outro's tiles say NEWEST VIDEO and PICKED FOR YOU with WATCH THIS NEXT pointers (put YouTube's "Most recent upload" and "Best for viewer" end-screen elements on them in Studio).
- From the next posts (Shorts from 13:00, the long on 8 Dec at 14:00); posted videos don't change.

## 2026-12-07: the upgrade queue, round 2 (17 more; 219 of 300 done)

Rellz: "Continue with the updates". Ticked in UPGRADES.md:
- **End card question** (`cliffhanger.js` `pick`, shared): the sides by name over WHO WINS?! (Army: PURPLE OR WHITE?; Tower: THE TOWERS OR THE HORDE?; Territory: the top two kingdoms at the freeze, which the HUD already shows).
- **More hooks**: eleven cold-open captions instead of eight (`coldopen.js`).
- **Longs**: a drum roll that speeds up and swells into the result card, ending on a big hit (`ambience.js` drumroll); a low crowd murmur under the whole long (`ambience.js` murmur); Army's wave chapters say WAVE n OF 5 INCOMING (render.js `kick`, `broadcast.js`).
- **Army Clash**: a side's count shakes and flushes red when it loses 3+ troops in half a second; the strength bar's leading end glows, with a white knob where the two sides meet (`engine.js`).
- **Territory Clash**: towns light their windows as dusk falls; each capital's crown glints every few seconds (`tc-draw.js`).
- From the next posts; posted videos don't change.

## 2026-12-06: the 300 upgrades (202 done today, the rest queued in UPGRADES.md)

Rellz: "upgrade all 3 channels in terms of everything for shorts and longs ... i want at least 100 updates make a prompt with 100 bullet points worth of updates for each channel ... then execute it ... increase viewers retention and views". The full list of 300 (100 a channel: 60 for the Shorts, 40 for the longs), with what's done and what's next, is `UPGRADES.md`, the same in all three repos; the daily run works down the unticked ones (AUTOPILOT.md).

- **A living world** (`life.js`, new, the same in all three games; `rules.life`): birds crossing with their shadows, butterflies, fireflies, falling leaves, embers and ash, rain rings on the ground, blowing sand, shooting stars, the wind rolling over the grass, dandelion seeds, bats, magic motes, heat haze, ground mist, seagulls and dragonflies, each map its own; round Territory Clash's island, little sailing ships with wakes, leaping fish and whitecaps (under the land). The day's creatures give way to the night's as dusk falls. Drawn in the weather pass, worked out from the clock alone, its own dice: looks only.
- **The picture**: the sun in the lens (a soft warm glare and two lens ghosts from the top-left, `atmos.js` glare, screen space), halation on the bloom and a light unsharp mask in the encode (`post.js`: `rules.post.halation`, `rules.post.sharpen`).
- **Sound**: rain, distant thunder, owls, frogs, gulls' cries, gusts that swell and die back, more birdsong (`ambience.js` extras); a heartbeat under the music when it's neck and neck late on (`ambience.js` heartbeat/tension, `rules.tension`: Army the top two sides within a few troops, Tower the base under 25%, Territory the top two kingdoms within a land or two); a crowd roar under each of the long's big moments; glue compression before the limiter (`master.js`).
- **Easter eggs** (`eggs.js`): ducklings behind the golden duck, a fox in a bush, a mole, a snowman (snow maps and December), a campfire with a marshmallow, a picnic, a friendly ghost and a ghost ship (night battles only), GG in pebbles, a whale, a rubber ring, a tiny lighthouse, a shark fin.
- **Rewatch prompt**: late in each Short the fun lane asks HOW MANY EGGS DID YOU FIND? (render.js prompts; no number, since not every egg is always on screen).
- **Longs** (`long.js`, `broadcast.js`): a COMING UP open from the war's own big moments (never the last phase or the result), NEXT WAR (SIEGE) IN 3 DAYS in the outro, a mid-roll SUBSCRIBE pill, a FINAL PHASE band, a light sweep and a band shine at each chapter, icons in the lower thirds, LEAD CHANGE! flags and a momentum arrow on the glowing graph, a gold clock late on, a red pulse on a card when its side takes a big loss, a 3% push-in during big moments, four more titles each, a first line that asks the viewer to pick, emoji chapters, more hashtags and tags, a punchier thumbnail (more colour, glowing words, a red arrow), CRF 17.
- **Army and Tower Clash**: multi-kills (DOUBLE KILL, TRIPLE KILL, RAMPAGE, UNSTOPPABLE, with a sting; engine.js `onDeath`, looks and sound only) and the followed troop's kills on the hero tag.
- **Tower Clash**: PERFECT WAVE! when a wave is beaten without one of its attackers hurting the base (td-sim.js, looks only); boss lower thirds carry a horned icon.
- **Territory Clash**: rank arrows (▲ ▼) in the HUD, chimney smoke from lived-in towns, a lighthouse off the upper-right shore whose beam sweeps the sea at dusk.
- From the next posts (the Shorts from 13:00 on 7 Dec, the long on 8 Dec); posted videos don't change.

## 2026-12-02 (night): mastered sound, the sound of the place, a big-moment lower third, and a sweep for bugs

Rellz: "fix all visual bugs minor or major make the video more enjoyable and entertaining to watch and more realistic and better audio quality and more professional for both shorts and longs".

- **Mastered sound** (`master.js`, new, the same in all three games; `rules.master`): every Short and every long is mastered before it goes into the video: a high-pass at 28 Hz, a gain to -14 LUFS (the loudness YouTube plays at) and an oversampled true-peak limiter at -1.5 dBTP, then AAC at 384 kbps, 48 kHz (it was 160 kbps for Shorts and 192 kbps for longs). Measured before: the loudness drifted between -15.8 and -12.3 LUFS from video to video and peaks touched 0 dBFS, which clips once YouTube re-encodes.
- **The sound of the place** (`ambience.js`, new, the same in all three games; `rules.ambience`): a quiet bed under every video, about 13 dB under the music: waves round Territory Clash's island and on the beach maps, wind on snow, canyon and dunes, birdsong in forests and jungles, a crackling fire in bombed cities and furnaces, crickets in graveyards and swamps, a low hum in space. Its own dice; sound only.
- **Longs: the big-moment lower third** (`broadcast.js`, the same in all three games): when something big happens (a capital falls, a last stand, a boss, traitors, a slayer, a wipe-out, match point, the base below 25%), a broadcast-style band slides up at the foot of the battlefield: BIG MOMENT, the clock time and what happened, in that side's colour, with a soft whoosh. At most one every 12 s, never over a chapter change or a callout, only while the battle is live. Tower Clash marks its big cards (not the chapter ones), Territory Clash its notices of weight 9 and up.
- **Bugs fixed** (found in a frame-by-frame sweep of full test Shorts of all three games):
  - Tower Clash: the scoreboard read WAVE 6/7 under a WAVE 5 card during the fast-forward. A wave's card still on screen now fades out (0.4 s, after at least 0.6 s on screen) as soon as the next wave starts, so the card and the counter always agree (`td.js` `card`).
  - Army and Tower Clash: tactic tags (HOLD THE LINE!, FALL BACK...) could sit on top of the CHAMPION and hero names; the name tags now also make room for the tags shown in the last quarter-second (`engine.js`).
  - Army and Tower Clash: fog weather was drawn as flat grey ovals with hard edges; now soft fog banks that fade out at their edges (`engine.js` `fogBank`).
  - Army and Tower Clash: wild monsters' banners read MONSTERS ANCIENT TITAN · PHASE 2 and MONSTERS DRAGON SLAIN; now WILD ANCIENT TITAN · PHASE 2 and WILD DRAGON SLAIN (the neutral side's name, `TEAMS[MONSTERS].name`).
  - Army Clash: a drawn duel says THE DUEL IS A DRAW: CHARGE! (it said NO WINNER: CHARGE!).
  - Territory Clash: a notice about a town must still be true while it is on screen. A test showed EMBERHOLD RETAKES CINDERKEEP! 1.6 s late (it waited its turn behind LAST ORDERS), after Verdance had taken the town back and Emberhold had no land left (the scoreboard read 0). A town's notice is now dropped if the town changes hands again before the notice goes, and a kingdom's if the kingdom is already out (`pick.js` `beats`).
- From the next posts (the Shorts from 13:00 on 3 Dec, the long on 5 Dec); posted videos don't change.

## 2026-12-02 (evening): Easter eggs hidden in the map

Rellz: "duck should be placed in the map like easter egg not on the screen more easter eggs".

- **The golden duck lives in the map now** (`eggs.js`, a new file, the same in all three games; looks and one quack only, its own dice `seed ^ 0xE66E66`). It no longer pops over the screen for 1.5 s: it floats in a puddle (Army Clash's swamp), out at sea round the island (Territory Clash) or sits on the ground tucked beside a rock, a bush or a tree, all video long, drawn in the world pass with the map's own things, under the troops, in the map's light with its shadow falling down and to the right. Once the fight is on, the first time it is on screen it wakes up: a hop, a flap of its wing and a soft quack (a clue for anyone listening). One in ten is still a rare rainbow duck.
- **More Easter eggs**: two more in every Short and four more in every long battle (`rules.eggs`: `shorts` 3, `long` 5 with the duck), from what the map can hide: a sleeping cat (its tail flicks, a little z drifts up), a fairy ring of mushrooms with a glowing red one, buried treasure under a red X with a glint on its gold, a very slow snail that crosses a little of the map over the whole video and leaves a silver trail, a garden gnome who blinks, a message in a bottle (bobbing at sea or lying on the ground), a frog on a lily pad in a puddle (it blinks and puffs its throat), a sea monster's tentacle curling out of the water, a sea turtle swimming slowly past, a sunken ship's mast and torn sail, a rare crashed UFO with blinking lights and smoke, and a visitor from another Clash channel (Tower Clash's little stone tower with a violet pennant, Territory Clash's keep with an emerald one, Army Clash's toy soldier with a sky-blue banner; at sea on a rock or in a rowing boat). On a holiday its own egg joins in, on its days only: a Christmas present by a little tree, a jack-o'-lantern, a nest of painted eggs, a heart balloon, a four-leaf clover, a party hat, a sparkler, a whoopee cushion, a festive lantern, a dropped ice cream.
- **Where they hide**: each game hands over its free places. Army Clash (`render.js` `armyEggPlaces`): never in a rock, tree, wall, fire or crater, never under the armies' starting lines, tucked beside an obstacle when one is near, in the middle of the field the camera keeps in view. Tower Clash (`towerEggPlaces`): off the paths, the tower pads, the base, the lava and the ground patches, clear of the scenery (`td-draw.js` `propSpots`, the scenery's places worked out once and shared with its painting: the map is unchanged). Territory Clash (`tc-draw.js` `eggPlaces`): out on the open sea past the shallows and the foam, drawn with the sea under the land (`drawWorld` `o.eggs`). Always inside the part of the frame every phone shows. Engine hook: `engine.js` `eggsDraw` (Army Clash and Tower Clash), drawn with the map's obstacles, before the troops.
- **Only what was really seen**: the description lists the eggs that were on screen, in the phone-safe part of the frame, for a second or more ("🥚 3 Easter eggs are hidden on this map: a golden duck, a sleeping cat and buried treasure. Found them all? Comment the times you spotted them!"); a long battle's line goes into its description through `meta.eggLine` (long.js), and the old 7-battle format's card and description count eggs, not ducks. Tower Clash's "There's A Golden Duck Hiding In This Siege" title is only used when the duck was really on screen (and says rainbow when it is one); a Territory Clash war whose title promises a golden duck always hides a golden one.
- The fun layer's first prompt is now SPOT THE HIDDEN EASTER EGGS, with a painted egg in its pill instead of the duck (`fun.js` `drawEgg`); its old duck no longer draws or quacks (its dice still roll, so the captions after it are unchanged).
- From the next posts (the Shorts from 13:00 on 3 Dec, the long on 5 Dec); posted videos don't change.

## 2026-12-02: the long-form videos stand on their own

Rellz: "Fix the longs it shows a weird portrait and intro at the start with a blurred background. Longs have nothing to do with shorts".

- **No more portrait opening.** The long-form video opens on its own landscape title card and goes straight into the broadcast (`long.js`, the same file in all three games): the teaser (a vertical crop of the battlefield over a blurred copy of itself) is gone, and render.js no longer plays the Shorts' electric face-off in a window before the long battle (`LONG=1 LONG_ONE=1`), nor Army Clash's READY... CHARGE! stand-off or Territory Clash's READY... TO ARMS! wake. The first chapter starts at 0:00 with the first phase (the title card is part of it), so the chapters still pass YouTube's 10 s rule.
- **None of the Shorts' screen UI on the long's battlefield.** The scoreboard, banners, notices, roster strips, tribe stories, shop cards, the WHO WINS? poll, the combo counter, the Shorts' ending (FINAL BLOW, the tally, the MVP card, DID YOU CALL IT?), the end replay and the seamless-loop fade are off in the long battle; `broadcast.js` draws everything the viewer needs (the timeline, the cards, the graph, the event log, the chapter bands, the result card). The world's own words stay: health bars, status marks, names, floating numbers, the hero tag, the troop counts on Territory Clash's map, Tower Clash's base damage, the merchant's badges and the boss's taunt (`engine.js` `noUi` + `worldUi` and `worldLayer()` in Army Clash and Tower Clash, `td-draw.js` for Tower Clash's words; Territory Clash's render.js skips `drawHUD` and `drawGuess` in the long). Looks only: the battles play out the same.
- **No fun layer in the long** (`fun.js` `extrasOnly`, the same file in all three games): no captions, reaction faces, duck, prompts or guest star; it only carries the broadcast's chapter and result stings, and the duck line is gone from the long's description. The Shorts are unchanged.
- **The kingdoms' ranking** (`broadcast.js`, the same file in all three games; Territory Clash's long): two kingdoms swapping places no longer print across each other: the one going up is drawn on top, nudged right on a soft shadow, the one going down under it, and every row has a solid card under its colour.
- **The hero tag stays inside the battlefield** (`engine.js`, Army Clash and Tower Clash, Shorts and longs; looks only): the followed troop's kill count and its type line are kept inside what the camera shows, so a troop at the edge never has its words cut off by the frame (the marker stays on the troop). A test of the long battle had "...ARMOUR-PIERCING" and "...ILLS" at the left edge.
- Small things in `long.js`: when a war has too few phases for three chapters, the extra "The second half" chapter goes in its place in the order and only where it fits (a one-phase test listed it after "The result"); the title card says "1 PHASE", not "1 PHASES". Tower Clash's crickets on a fast-forward (a Shorts gag) are off in the long.
- The three longs posted today (2 Dec) keep the old opening; the change shows from the next long (5 Dec, 14:00).

## 2026-12-02: the long war's news runs to its end

A full-length test of the long war (6:37, four kingdoms, won by conquest at 5:57, chapters Four Kingdoms / Three Kingdoms Left / The Final Two / The result) showed WHAT JUST HAPPENED stuck on the first minute's news for the rest of the war: `pick.js` `beats()` dropped every notice after 60 s, the Shorts' length. It now uses the war's own length (`s.FIGHT`; 60 for the Shorts, so they're unchanged): a test war has 88 notices, 70 of them after the first minute. The result card now reads THE LAND CHANGED HANDS n TIMES (the count of every hold taken, back and forth, in the war).

## 2026-12-02: long.js update (shared file)

- `long.js` is the same file in all three games: Army Clash's long battle now picks a fair match-up first (see Army Clash's changelog); nothing changes for this game.

## 2026-12-02: the rest of the realism and UI pass (Shorts and long-form)

Rellz: "make everything more realistic in every aspect ... ui beautifier" (1 Dec), then "finish all tasks" (2 Dec).

- **One sun** (`atmos.js`, the same file in all three games): the light now always comes from the upper left, where every shadow in the three games already falls from (trees, rocks, creatures: down and to the right), so the warm side, the cool side and the shadows agree. New in the same pass, all looks only and painted into its quarter-size layer: soft **shafts of light** slanting down across the field from the sun, each breathing slowly (`rules.atmos.shafts`, 4; 0 = none), and a pale **haze** over the far (top) edge of the field.
- **The HUD's counts pop** (`tc-draw.js`, looks only): when a kingdom's count changes it bounces, gold for a gain and red for a loss, in exactly its old place (each war keeps its own memory, so the cold open never makes the war's first count pop).

## 2026-12-02: a safety net for the long-form post

- `long.js` (the same file in all three games): if the one long battle can't be made (both tries crashed) within 90 minutes (`rules.long.fallbackMinutes`), the video of several battles is made instead, so the long-form post is never missed. Tested by making the battle fail on purpose: both tries, then the switch.

## 2026-12-01: one long battle for the long-form videos, and a finishing pass on every frame

Rellz: "majore ui updates across all 3 games longs and shorts and also add post processing to make it look better also make everything more realistic in every aspect ... this applies for long, shorts and all clash games and dont make it 7 battles 1 vid long make it 1 long battle with visible and understandable progression it should be a different style video to shorts"

- **Post-processing on every frame** (`post.js`, the same file in all three games, `rules.post`): the Shorts, the long-form videos, their title cards and outros, and every thumbnail go through one finishing chain in ffmpeg: a bloom (the brightest lights glow softly), a filmic curve (deeper shadows, rounder highlights), a light grade in the channel's own colours (Army sky blue, Tower violet, Territory emerald), then the existing saturation grade, a soft vignette and a fine film grain. It runs inside the encoder, so the drawing is untouched (`rules.post.on` false or `POST=0` = the old chain exactly). Tested on stills of all three games: deeper blacks, glowing spells and fire, colours kept.
- **The light of a real day over every battlefield** (`atmos.js`, the same file in all three games, `rules.atmos`; Shorts and longs): the shadows of a few high clouds drift slowly across the ground with the wind, warm sunlight falls from one side of the field and a cool shade sits on the other, and motes of dust drift through the sunlit side. The seed picks the sun's side, the wind and the clouds. It's drawn in the weather pass, over the troops, buildings, shots and effects and under the world's words (bars, names, troop counts), so the layering rule holds; it's softer at night, in an eclipse or in weather. Painted at a quarter size into its own layer and laid over in one go (about a tenth more time per frame at 4K). Looks only (`ATMOS=0` or `rules.atmos.on` false = off).
- **The long-form video is now ONE long battle** (`long.js`, the same file in all three games; `rules.long.format` "one", "many" = the old video of 7 battles): render.js plays one battle of several minutes (`LONG=1 LONG_ONE=1`, `rules.long.one`) to its real ending, and draws it as a 1920x1080 broadcast, a different style from the Shorts (`broadcast.js`, the same file in all three games):
  - the battlefield big in the middle, in a glass frame, cut straight from the battle (pixel for pixel);
  - across the top, the channel, a LIVE pill, the phase now and a timeline of the whole battle: one segment per phase, filling as it goes, with a glowing playhead and the clock (0:00 / 6:00);
  - each side's live card (two sides: one down each column; more: a ranked list whose rows glide when the order changes), with a rolling number, a bar with a white trail that drains after a loss, and four stats;
  - the strength graph: the whole battle's story as one line, drawn as it happens, the phases marked on it;
  - WHAT JUST HAPPENED: the battle's own news with its time, newest on top;
  - a chapter band at each new phase (PHASE 2 OF 5, its name and what it means), a stakes card, a HALFWAY REPORT, a LOCK IN YOUR PREDICTION card, and a results card at the end;
  - the face-off keeps the vertical frame, in a window between the stakes on each side.
  Before the battle: a few seconds of its busiest moment as a teaser (the battlefield alone, over a blurred copy of itself, LATER IN THIS BATTLE..., never the ending), then a 4.5 s title card (the stakes slam in, the sides slide in, the numbers pop, a riser into the battle). After it: the end-screen outro (DID YOU CALL IT?). One chapter per phase in the description (each starts a phase, YouTube's 10 s rule kept), titles and a description that are true and never give the result, and a landscape thumbnail built from the battle's best moment. A crashed render is tried again with another battle.
- **The broadcast is fast** (30 000 frames a video): everything that never moves (the background, the cards' glass and shadows, the titles) is drawn once into a layer; each frame only draws what changes, with no shadow blurs (soft shadows are a few stacked shapes) and text sizes worked out once per text: 16 ms a frame, down from 132.
- **Territory Clash's long war: THE WAR FOR THE ISLAND** (`render.js` `LONG1`, `tc-sim.js` `opts.fight`, `tc-data.js` mode `long`, `pick.js`, `rules.long.one.territory`): four kingdoms on a bigger island (32 to 36 holds), up to six minutes, won by the last kingdom standing or the most land when the war ends. A world event every 40 to 60 seconds; the audition tries 14 candidate wars and prefers a conquest with the kingdoms falling one by one through the war (not all at once or all at the end). A new phase starts every time a kingdom falls (FOUR KINGDOMS, THREE KINGDOMS LEFT, THE FINAL TWO); the kingdoms are ranked down the left (holds, troops, capital held or lost, share of the island; a fallen kingdom greys out with when it fell), the graph shows who holds the land, stacked; the camera goes in close up to 10 times, 20 s apart. The `long` mode is never in the Shorts' rotation, and a war without `opts.fight` plays exactly as before.

## 2026-11-30: layering by visual logic, a hook on the cold open

Rellz: "fix all layering issues based on visual logic for all 3 games, for example, the speech bubble should be layered on top of the totem because that visually makes sense. fix all layering and minor ui across all 3 games for the last time. update all 3 games to increase viewer retention, impression". The order everything is drawn in now follows what sits on what: the ground and what lies on it, then whatever stands (troops, towers, totems), then what flies or explodes, then the world's own words (health bars, names, speech bubbles, damage numbers, troop counts), then the screen's UI.

- **The troop counts are always on top** (`tc-draw.js`): every hold's castle, town or chest goes down first, then the capture bursts and the capitals' crests over all of them (a neighbour's castle no longer covers a crest), and the counts last of all, after the champions, the moments, the shields and the rain: a duel's crossed swords hid a count in a test, and the rain dimmed them.
- **Words on the cold open** (`coldopen.js`, `rules.coldOpen.hook`, all three games): so a viewer swiping past knows at once that something is coming, WAIT FOR IT... (or DON'T BLINK..., WATCH THIS..., KEEP WATCHING...) pops in as the moment builds (the impact knocks it away), then HOW DID IT COME TO THIS? (or HOW DID WE GET HERE?, RUN IT BACK..., LET'S REWIND...) sits over the rewind, big, bold and tilted, in the family style (white, then gold), drawn over the finished frame and never into the rewind's copies. The pair is picked by the video's seed, so the channel doesn't open every Short with the same words. All are true of every cold open and none tells the result. `hook: false` turns them off; a list of two lines uses other words.
- **The cliffhanger's frozen frame is softer** (`cliffhanger.js`, all three games): the blur behind WHO WINS?! is stronger, so words that were on screen at the freeze (a boss's speech bubble, a card) can no longer be read through it.
- **The face-off question fits every phone** (`faceoff.js`, all three games): at most 600 px wide and a hair left of the middle, so even its pop overshoot stays left of x 860, clear of the like/comment column (WILL THE BASE SURVIVE? reached x 952).

## 2026-11-30: polish pass (true notices, the clock, the cliffhanger, the long outro)

Rellz: "improve logic, overlays, ui and everything make everything visually pleasing and fix all visual bugs". Full test renders of all three games were checked second by second at full size, and every bug found was fixed:

- **TAKES THE LEAD is always true** (`pick.js`): the notice is shown only if that kingdom stays alone at the top for the whole time it is on screen (checked against the war's half-second snapshots). A test showed STORMHOWL TAKES THE LEAD while the scoreboard read 6 to 9: the lead had flipped back while the notice waited its turn. On 24 headless wars: 16 lead notices, all true.
- **Retaking a capital** (`pick.js`): a kingdom winning back its own capital now reads "STORMHOWL RETAKES HOWLMARCH!" instead of "CAPITAL FALLS! STORMHOWL TAKES HOWLMARCH".
- **The clock** (`tc-draw.js`): it starts at 1:00, not 0:60.

Shared with the other two games:

- **The cliffhanger** (`cliffhanger.js`): the storm of reaction faces now rises only in the lower part of the frame (y 1560 to 1030) and fades out below the words, so no face sits on WHO WINS?! or SUBSCRIBE TO SEE THE ENDING; and the frozen picture goes soft over half a second (a blur made once from the frozen frame), so the question stands out from whatever cards and bubbles were up at the freeze (a test had a boss's speech bubble peeking out from behind WHO WINS?!).
- **The fun layer** (`fun.js`): a `hold` option lets a game keep the prompt lane clear while a card of its own sits next to it (a prompt due then waits, one already up bows out early with its usual fade). Only Army Clash uses it, for its WHO WINS? poll; without it nothing changes.
- **Long-form videos** (`long.js`): the info card's lines are centred in the card with even gaps, the results rows are never taller than 92 px, and when the results card has room left a dashed YOUR SCORE box asks viewers to keep count. The outro now moves: it is drawn frame by frame (the rays turn slowly and the sparkles twinkle, HOW MANY DID YOU GET RIGHT? pops in, the score line fades up, the two video tiles slide in from the sides, SUBSCRIBE pops and then breathes with a ring, with a whoosh and a pop), everything is settled by 1.4 s and stays put so YouTube's end-screen elements sit on still placeholders, and the last half second fades to black. The old outro's push-in had zoomed to 1.43x by the end, cutting off the edges of the tiles and the headline. If drawing it fails, the still with a gentle push-in is used as before.

Already-posted videos don't change; the next scheduled posts show it.

## 2026-11-29: WHO RULES? centred

Rellz: "who rules comment doesnt look centred fix that". The WHO RULES? COMMENT! card sat left of centre (x 105-845) to stay out of the like/comment column. It is now centred on the frame and 640 wide (x 220-860), so it is centred and still clear of the column, with two to four kingdoms (`tc-draw.js` `drawGuess`).

## 2026-11-29: a true ghost title

The ghost in a war is a knight who leads a kingdom's first head-on clash for 2 s, but its titles said "A GHOST Kingdom Joined The War 👻" and "The Map Is HAUNTED 👻" (today's 13:00 test render had that title with only two kingdoms on the map). They now say "A GHOST KNIGHT Joined The War 👻" and "A Ghost Knight Led The Charge 👻", and because the ghost knight turns up in most wars, its title moved down the list of hooks (after the lead changes), so the rarer, bigger moments get the headline first (`pick.js`).

## 2026-11-29: a still camera, cinematic zooms on the big moments

Rellz: "for territory clash dont move the camera that much, cinematic zoom in on important events, update all 3 ... make it better for viewer retention".

1. **The island holds still.** The action camera (1.2x on the hottest front, always drifting from front to front) is gone (`rules.actionCam.on: false`): between the big moments the whole island is on screen and nothing moves but the war, so every kingdom and the whole map changing colour can be read at a glance.
2. **Cinematic zooms on the big moments only** (`rules.cineCam`: on, max 4, gap 8 s, zoom 1.6 for the biggest moments, 1.45 for the rest). The headless copy already knows the whole war, so the moments are chosen in advance from its log, by importance: a capital falling (10); a kingdom wiped out or a betrayal (9); a traitor or a new heir on the throne (8); a last stand (7); walls falling, a golem splitting, the hill's match point (6); a gate duel, a bridge collapsing, a hostage (5); a big ambush (4). At most four, at least 8 s apart, never in the first 5 s or the last 6 s before the end or the cliffhanger.
3. **Each shot has a shape:** the camera starts gliding in 1.35 s before the moment (eased with a smootherstep curve, so it starts and stops gently and arrives just before it happens), holds on it for about 1.3 s, then glides back out to the whole island over 1.2 s. It is a function of the war's clock, so it never jitters. A whoosh marks the move in (a capital also gets the drum roll), a capital keeps its golden light and slow motion, a kingdom wiped out or a betrayal also slows for a moment, and the others get a soft vignette.
4. The log prints the shots (`Camera: traitor@30.27 ambush@42.16 bridge@51.29`). The WAIT FOR IT... prompt still comes before a capital shot.

## 2026-11-29: the battlefield's rim closes at the bottom (long-form)

Rellz, on the first Territory Clash long: "fix longs border should be here". The battlefield in the landscape layout ran to the bottom edge of the picture, so its white rim had no bottom. It now ends 22 px above the bottom (a little smaller: Army/Tower 940x934, Territory 860x932) and the rim goes all the way round (`long.js` `landPlan`, `landFrames`).

## 2026-11-29: each channel's own look, title cards and effects (all three channels)

Rellz: "fix all ui and bugs, also give some personality to each channel especially for longs they all have that black theme, make their themes resemble their pfp/banner ... add effects like booms shakes pops sfx like risers but not too much ... visually easy to understand yet complex and beautiful".

1. **The channel's own colours in the long-form videos** (`long.js` `THEME`, `burst`, `glass`, `tab`): everything sits on the ray burst from the channel's profile picture and banner (`brand.js`): sky blue for Army Clash, violet for Tower Clash, emerald for Territory Clash, with white rays and twinkling sparkles. It replaces the dark blurred backdrop behind the battle in both layouts, the outro card and the long-form thumbnail (Army's red/blue split, Tower's dark red and Territory's parchment are gone).
2. **Cards in the game's own style**: dark glass with a white rim, a soft shadow and a tab in the channel's colour (ARMY CLASH / TOWER CLASH / TERRITORY CLASH, RESULTS SO FAR). Every cut-out piece of the battle (score cards, clock, strength bar, tribes, towers) sits on a matching glass plate with a white rim, and the battlefield has a white rim with a glow in the channel's colour.
3. **A title card before every battle** (`titleCard`, `drawTitle`, 3 s): the rays turn; BATTLE 3 / 7 (FINAL BATTLE! in gold for the last one) slams in with a cinematic hit, a white flash, a shockwave ring and a camera shake that settles; a dot per battle shows how far through the video is (done, now, to come) under a line that counts ("7 BATTLES · CAN YOU GUESS EVERY WINNER?", "2 DOWN · 5 TO GO", "THE LAST ONE... MAKE IT COUNT"); the sides slide in from the edges with a whoosh each (three or four rise up in a row), VS pops with a ring; PAUSE & PICK A WINNER! pops, a 3-2-1 ticks down while a riser swells, and it fades through black into the battle. From the second battle on it also says how the last one ended (LAST BATTLE: RED PEASANT ARMY WINS), for anyone keeping score. Chapters start at each battle's title card.
4. **New sounds** (`sfx/make_fun.py long`, the same in all three games): `impact` (a deep hit with a slam and a metal ring), `riser`, `whoosh`, `tick`; synthesised from sine waves and noise, so original. The title card mixes them with the crowd bed, about 2 dB under the battle's own sound. The outro card lands with the impact and a short fanfare.
5. **Results so far shows the whole video**: every battle has a row: the ones shown with their result, this one highlighted NOW PLAYING..., the rest ???. The info card has the same dots under BATTLE n / N.
6. **Shorts: the channel's own colour round the battlefield** (Army Clash and Tower Clash; `rules.brand`, `engine.js` `background`): the frame behind the scoreboard and panels is the channel's colour deepening downwards (Army: sky blue to deep navy; Tower: violet to deep indigo) with faint rays and a few sparkles, like the profile picture and banner, instead of the same near-black for both. Looks only; `BRAND=0` or `rules.brand.on: false` brings back the navy. Territory Clash keeps its ocean, which is the island's own sea.
7. **Shorts: a riser into the cliffhanger** (`cliffhanger.js`, the same in all three games): the new riser swells for 1.6 s and ends as the freeze's boom lands. It is the only riser in a Short.
8. Army Clash: the merchant's wares card waits until the tribes' story card at the start has gone (a test render showed the two on top of each other).

## 2026-11-29: long-form videos laid out for landscape (all three channels)

Rellz: "the long versions shouldn't be exactly the same ui/layout as shorts, these are landscape so make the game visuals applied for landscape for longs for all 3 games. do a final update on all 3 games to make everything smooth and look nice for shorts and longs".

1. **Landscape layout** (`long.js` `landPlan`/`landPanel`/`landFrames`/`landGraph`, the same file in all three games): once a battle's face-off is over, the vertical frame is taken apart and laid out for 16:9. The battlefield fills the middle at full height (about 1.3x the size it had in the old vertical window; Territory: the island), the clock and the strength bar (Territory: the land bar) sit above it, and the scoreboard is cut into a card per side down the side columns (Army: each army's colour, count and name, three-way battles two cards left and one right; Tower: DEFENDERS left, ATTACKERS right; Territory: a card per kingdom, the first half left, the rest right). Each side's own panel sits at the foot of its column (Army: its tribes; Tower: the gold and towers left, the next wave right). The battle's info card (battle n/N, who fights, PAUSE & PICK A WINNER, the duck) and the results so far fill the space between, re-laid for the new columns.
2. The face-off before the battle and the result after it (winner card, replay) keep the vertical window, because they are drawn for the full frame; each switch is a quick dip through black (0.2 s out, 0.25 s in), like a cut to another camera. `render.js` writes the times into `meta.land` (`intro`, `outro`).
3. Each battle now dips in from black and out to black (sound too), so one battle flows into the next instead of cutting.
4. A long-form battle no longer fades back into its own first frame at the end (the Shorts' seamless loop): it read as a flash of the face-off between battles.
5. The blurred backgrounds are made at a quarter size and scaled up: the same look, about half the work, so the extra layout costs no time on the run.
6. If the landscape layout ever fails for a battle, that battle falls back to the vertical window (logged as a warning); `LONG_LAND=0` forces the old layout.
7. The first battle's results card says what's coming ("7 BATTLES · 7 REAL ENDINGS", "Write down your picks!") instead of standing empty.

## 2026-11-29: the bug sweep (all three channels)

Rellz: "make an update for all three shorts and longs make them all to the highest standard ... fix every bug major or minor". Fresh test renders of every game, stills every 1.5 s, read frame by frame.
1. Checked frame by frame: the kingdom faces, the RIP gravestone, the poll, captions, prompts and the cliffhanger storm all sit where they should.
2. Shared: the titan caption "GG BIG GUY" is now "BYE BIG GUY" ("GG" reads like the end of the battle).
3. Shared: `long.js` can be required to check its outro card and thumbnail as stills (it still runs as a script as before).
4. Long-form: each kingdom's name on the battle panel is written in its own colour (they used a fixed palette, so Stormhowl could be written in red).
5. Titles: every war has a mimic chest and bomb rats, so those titles are now fillers near the end of the list instead of headlines (four test wars in a row were all called "The Treasure Chest Was A MIMIC").
6. Captions: the mimic's and the rats' "big hit" captions get one turn a video (`maxPerKind`), so they don't turn up in every war twice.
7. Notices keep a clear 18 px gap (`noteFit` in the engine copy).
8. The hidden duck always shows: it was held back while captions were quiet (e.g. during the roster strips), and then the description would have promised a duck that never appeared.
9. A guest star only when the line fits before the video freezes: otherwise there's no voice, and now no title or description line claiming one either (`dropGuest`).
10. Title: "Only 1% Can Predict This Map" was a made-up number; it's now "Can YOU Predict This Map? 🤔".

## 2026-11-28: ENTERTAINMENT MODE (updates 66-76, all three channels)

Rellz: "add a variety of crazy ideas turn this to a crazy sophisticated long prompt then execute make everything much more entertaining ... ENTERTAINMENT!!!". The brief (sent in chat): a cast not a narrator, foresight hooks, sound comedy, big readable reactions, running jokes, truthful clickbait, rhythm, never cluttered, prove it.
66. Guest stars: about one video in three, a narrator from another Clash channel crashes the battle with one line (Army Clash's royal announcer, Tower Clash's witch or Territory Clash's herald), announced by a spinning-star GUEST STAR prompt in a free gap of the lane; the line is always heard (other lines make way: `commentary.js` `guest`). Cross-promotion inside the videos.
67. Six guest recordings (`sfx/guest/`, the same folder in all three games; `sfx/make_kokoro.py` writes them): "The witch from Tower Clash here. I already know who wins.", "The herald of Territory Clash salutes you!", "The Army Clash announcer approves of this battle!" and more.
68. A guest gets a line in the description, and a true title option ("A Surprise GUEST Crashed The Battle 😳" on Army Clash, "A Surprise Guest Crashed This Siege 😳" on Tower Clash).
69. Comebacks (Army Clash): an army that was down to three quarters of the other's count or less and takes the lead by 3+ raises a comeback cue: "No way! They're coming back!" / "What a comeback!" / "Don't count them out yet!", a COMEBACK?! / THEY'RE BACK caption and an air horn.
70. New stings: an air horn (streaks, comebacks), a deep boom (giants falling), crickets (Tower Clash, as a quiet stretch fast-forwards, twice a video at most).
71. The cliffhanger ending (`cliffhanger.js`, all three games): a storm of sixteen reaction faces floats up behind WHO WINS?!, like a live chat losing it.
72. Territory Clash foresight: the war is played out in advance, so a few seconds before the first capital the camera goes in close for, the video says WAIT FOR IT... (and only if the lane is free in time).
73. Game-raised prompts (`trigger`) wait for a free slot and give up when they'd come too late (`maxWait`), so nothing ever overlaps or arrives after its moment.
74. `FUN_GUEST=1` forces a guest for test renders.
75. Fixed (found in a test render): Tower Clash's cartoon stings and quack were silent, because `commentary.js` looked for them in the narrator's own folder (`sfx/oracle`); stings now always come from `sfx/fun/`.

## 2026-11-28: the logic and polish pass (updates 54-65, all three channels)

Rellz: "make a sophisticated prompt to make everything logical and more realistic ... make things in the video make sense, don't let weird things happen and fix all bugs too ... more professional". The brief (sent in chat): context before comedy, truth everywhere, one voice per channel, one thing on screen at a time, physical sense, professional copy, retention by design, prove every change.
54. Captions fit the exact event, not just its kind (`WHAT` in `fun.js`; Territory Clash's cues now carry `what`): a mimic chest gets "IT WAS A MIMIC" / "NEVER TRUST A CHEST", rats "WHO LET THE RATS IN", a ghost "BOO!", the plague "ACHOO!", walls "KNOCK KNOCK", a split "TORN IN TWO", match point "MATCH POINT".
55. Lines that didn't fit their game are gone: the herald no longer says "Timber!" for a captured capital ("Down come the banners!"), and nobody asks "Who invited the wizard?" when there may be no wizard ("Magic? That's cheating!"); "HE HAD ONE JOB" and "WITCHCRAFT" left the general caption pool.
56. Captions are a size smaller (66 px) on a lighter burst, so the action still shows through them.
57. The like prompt reads like the channel's own voice: LIKE IF YOU'RE ENJOYING THE BATTLE.
58. Tower Clash: the last-chance prompt and the caption cut-off go by the real freeze point (a Short can freeze early, at `cliffhanger.at` of the finale), so the prompt always shows and the frozen frame is always clean (a caption was caught on it in testing).
59. Army Clash: no new captions in the last seconds before a calm-camera Short runs out of time either.
60. The rare rainbow duck is consistent everywhere: the prompt says RAINBOW, the narrator never says "golden duck" that time (`commentary.js` `avoid`), and a long-form panel and description say so too.
61. Tower Clash: two titles that hinted at the result are gone ("Bro Thought He Could Just Walk In", "The Towers Had ONE Job").
62. Army Clash: three special titles that hinted at the result were reworded ("Sirens Sang To A Pirate Crew...", "Arrows vs Rotor Blades: Who Wins?", "Zombies Want To Eat ROBOTS?!").
63. Every change checked: `node --check`, full test renders of all three games with stills every 2 s, the narrator, sting and caption logs read against what happened.
64. Army Clash: with the calm camera a Short can run out of time before the finale, so the last-chance prompt also comes 7 s before that freeze (in testing it never showed).
65. At most two captions of one kind a video (an army with four titans got three titan jokes in testing), and streak captions never comment on how close the battle is ("NOT EVEN CLOSE" and "TOO EASY" are out; "ON FIRE" and "RAMPAGE" in).

## 2026-11-28: the funny update (53 updates across the three channels)

Rellz: "make the videos funnier, add prompts with context ... incorporate clickbait and viewer retention, make at least 50 updates minor and major ... make some want to watch the same short and longs 100 times because of how funny and engaging". Based on what keeps Shorts watched in 2026 (viewers decide in the first 1-2 s; retention and rewatches are the strongest signals; a re-hook where people drop off; comments are heavily weighted; Shorts that lead viewers on to long videos get pushed) and on what makes battle-sim videos funny (comic timing, captions, absurd match-ups, recurring jokes). Most of it lives in `fun.js` (new, the same file in all three games: looks and sound only, its own dice `seed ^ 0xF00D`, never touches a battle; `rules.fun`: `on`, `maxCaps` 4, `capGap` 7).

All three channels:
1. Comic captions on big moments ("BONK", "TIMBER!", "PLOT TWIST", "SNAKE!", "KNOCK KNOCK", about 60 lines), at most 4 a video, 7 s apart, never two at once.
2. Caption style: tilted, popping in with an overshoot and a wobble, on a spiky comic burst coloured by the moment, thick outline, kept clear of the like/comment column.
3. Ten original cartoon stings (boing, bonk, slide whistle, ta-da, dun-dun-dun, record scratch, knock-knock, sparkle, pop, quack), synthesised by `sfx/make_fun.py` into `sfx/fun/`.
4. Each caption gets one of its moment's stings, mixed into the effects by `commentary.js` (`stings`), never on top of a spoken line.
5. Reaction faces (laughing, skull, shocked, fire) float up the left edge on each caption, like a live chat.
6. The hidden golden duck: every video hides one small golden rubber duck on the battlefield for 1.5 s, at a time and place picked by the seed (rewatch bait).
7. One video in ten hides a rare rainbow duck instead.
8. A soft quack as the duck appears, a clue for anyone listening.
9. Every description asks viewers to comment the time they spotted it (the rainbow one says so).
10. Prompt: FIND THE HIDDEN GOLDEN DUCK, with a duck icon, just after the fight starts.
11. Prompt: LIKE IF YOU'RE ENJOYING THE BATTLE, with a beating heart, about a third in.
12. Prompt: STILL SURE ABOUT YOUR PICK? about two thirds in (a re-hook where viewers drop off).
13. Prompt: LAST CHANCE TO LOCK IN YOUR PICK about 7 s before the end (LOCK IN YOUR PICK NOW! in long-form battles).
14. The prompts share one lane, one at a time, sliding in and out.
15. No new captions in the last seconds before the cliffhanger freezes, so the frozen frame stays clean.
16. Long-form battles, which play to their real end, can close on a "GG" / "CERTIFIED CLASSIC" caption with a ta-da.
17. Twelve new funny narrator lines per voice ("Somebody stop them, please!", "Timber!", "I can't watch! I'm watching!", "Knock knock! Who's there? Everyone!", "Who invited the wizard?", "Poof! Gone!"): 42 new Kokoro recordings through Tower Clash's effects.
18. Two new spoken hooks per voice: the duck hunt ("A golden duck hides in this battle. Find it!") and "Grab your snacks!".
19. `rules.fun` dials and this list in `RULES.md`.
20. Long-form: a duck-hunt title in each channel's rotation ("7 Army Battles, 7 Hidden Ducks... Find Them ALL").
21. Long-form: a snacks title in each channel's rotation.
22. Long-form: the description asks for each viewer's duck count.
23. Long-form: every battle's side panel shows a duck and "1 GOLDEN DUCK IS HIDDEN HERE".

Territory Clash (24-44 are Army Clash's and Tower Clash's own):
45. The kingdoms react on their crests: laughing on taking a capital, shocked on losing one, on fire on grabbing the lead, a skull when betrayed or wiped out.
46. A wiped-out kingdom gets a little RIP gravestone over its crest.
47. Title (a mimic): "The Treasure Chest Was A MIMIC 😂".
48. Title (rats): "RATS Invaded The Map?! 🐀".
49. Title (a ghost kingdom): "A GHOST Kingdom Joined The War 👻".
50. Title (a capital fell): "Someone Just Got EVICTED From Their Castle 😂" / "New Landlord Just Dropped 🏰😂".
51. Title (6-9 lead changes): "Nobody Can Keep The Lead 😂".
52. Title: "There's A Golden Duck Hiding On This Map 🦆".
53. Captions that fit the island: a capital taken is CAPITAL DOWN / EVICTED / NEW LANDLORD / HOUSE: STOLEN, a new leader TAKEOVER / COMEBACK?! / MAIN CHARACTER.

## 2026-11-28: more quips, only on big moments, and a spoken hook (all three games)

- Rellz: "add a variety of more narrator quips for all 3 channels but also dont make it say a quip every 5 seconds make it only when something important happens but make sure there is a variety so every video feels unique". Every moment now has three to seven lines in each voice (Army's royal announcer 51, Tower's witch 52, Territory's herald 52, all Kokoro through Tower Clash's effects; `sfx/make_kokoro.py --missing` adds new ones without touching old files), picked fresh each video with a stirred seed so videos one slot apart don't repeat. Only moments that matter are spoken (`rules.picks.minPrio` 3: a titan or capital, the last stand, a traitor, a split, a gate, magic, a streak or new leader, the finish; never the first hit or an ordinary big hit), still at most 3 lines a video, 15 s apart.
- The spoken hook (from what keeps Shorts watched in 2026: viewers decide in the first one or two seconds, and a question opens a loop they want closed): 0.6 s into every video the narrator asks the viewer something over the face-off ("Place your bets!", "Two armies enter. Only one leaves!", "Will it stand, or will it fall?", "Who rules? Tell me in the comments!"), seven per voice (`rules.picks.hookAt`; it counts as one of the 3 lines). Territory's herald now calls a captured capital a capital ("A capital falls!") instead of a titan.
- `commentary.js` (identical in all three): `plan`/`mix` take `min` and `hook`; both off by default, so a game without them sounds as before.

## 2026-11-28: the herald gets Tower Clash's effects

- The royal herald keeps his voice (the same two Kokoro voices and pitch) but now goes through Tower Clash's effects: the air on top, a ghostly double a hair behind, a gentle squeeze and two soft echoes (Rellz: "add effects to all of them like tower clash"; `sfx/make_kokoro.py`, the same file in all three games; `sfx/call-*.wav` and `sfx/march-*.wav` remade).

## 2026-11-28: floating calls kept on screen (shared engine)

- `drawFloats` in `engine.js` keeps floating texts inside the arena (the same fix as Tower Clash and Army Clash; Territory Clash draws its own texts in `tc-draw.js`, so nothing here changes on screen).

## 2026-11-28: the poll card (from Tower Clash)

- Ten seconds into the fight a card over the bottom of the map asks **WHO RULES? COMMENT!** with every kingdom as a coloured choice, for 3.8 s (`drawGuess` in `tc-draw.js`, called after the HUD in `render.js`). Tower Clash's guess card is why its comments run so high. It sits clear of the like/comment column and the side crop (centre x 475, x 105-845, y 1325-1465). Looks only: no battle dice touched. Off with `rules.ui.guess: false`; start time `rules.ui.guessAt` (10).

## 2026-11-28: Long-form videos every 3 days

- Rellz: "make longs that are posted once every 3 days with cool thumbnail". `long.js` (same file in all three games) + `.github/workflows/long-territory-clash.yml` + `long-slot.js`: every 3 days from 29 Nov at 14:00 London (the clock wakes it), a 16:9 video of 7 brand-new battles played to their REAL endings (the Shorts stop on the cliffhanger, so the long is where the answers are): the battle sharp in the middle (cropped to the game, a third bigger than the full vertical frame), a blurred copy behind, a left panel (BATTLE n/7, who fights, PAUSE & PICK A WINNER) and a right panel (the results of the battles already shown, subscribe), a 12 s outro laid out for YouTube's end screen, chapters in the description (0:00 Battle 1 ...), ~8-9 minutes (long enough for mid-roll ads later). Thumbnail 1280x720 in the channel's own look with three of the battles' own thumbnails as cards, "7 BATTLES", the question and a FULL ENDINGS tag. Recorded in longs.jsonl.
- render.js: `LONG=1` (no cliffhanger: the battle plays to its end, with a minute more room in Army Clash), `SLOT=<n>` (Tower and Territory: which slot's map and line-ups), and `matchup`/`result` in meta.json.

## 2026-11-28: Clickbait videos

- **More clickbait hooks** (Rellz: "make more clickbait videos"): element match-ups ("FIRE vs ICE: Who Rules The Island?" when Emberhold meets Frostmere; sea vs fire; wolves vs the forest), "One Kingdom Was Gone In Under 30 Seconds" (when one was), "This Map Changed Hands N Times" (60+ captures), the Skull Kingdom's return, and generic hooks ("Watch The Whole Map Change Colour", "Only 1% Can Predict This Map"...) at the back of the queue. Checked on 60 plans: all valid, longest title 53 characters.

## 2026-11-28: Human narrator voices, richer colour, no overlapping banners

- **New voice** (Rellz: "use a better voice not the robot voice ... like the one in circuit academy ... then add your own effects"): the royal herald (calls and the war cries) is now made with Kokoro, the open neural voice family Circuit Academy uses (Piper before), from a blend of two Kokoro voices with this channel's own effects (`sfx/make_kokoro.py`, the same script in all three games: army = deep blended general with chest, grit and a field slap; tower = airy witch with a ghostly double and echo; territory = warm herald with stone-hall echoes). Same files, same mix rules (rare, blended, hall reverb).
- **More saturated** (Rellz: "make it more saturated"): a colour grade on the way out of every video (`rules.video.grade`, default saturation 1.4, contrast 1.06, gamma 0.97; ffmpeg `eq`), the same in all three games. Looks only.
- **No overlapping banners**: a new banner waits until the old one has lifted away (0.3 s) instead of popping in on top of it ("SUPPLY DROP!" over "PINK CHALLENGES ... TO THE DUEL!").

## 2026-11-28: The clock (no more missed posts)

- From 27 Nov GitHub's own timer fired the posting workflows only twice in 28 hours (one of them five hours late), so the 17:00 slot on 27 Nov and today's 13:00 and 17:00 were missed on all three channels. New: a clock (`.github/workflows/clock.yml`, `clock.js`) that stays awake in a GitHub job and starts the posting workflow on the minute at 13:00, 17:00 and 21:00 London, then hands over to the next clock every ~5.5 hours. The posting run still checks its slot, so nothing can post twice; the old timer stays as a backup.

## 2026-11-26: every troop visible in the cold open (from Army Clash)

- `engine.js`: the troops' shine layer and the on-screen check took their size from the video's scale, but the cold open draws 1.5x sharper, so troops in the lower right were cut off. Both now size from the canvas they draw onto. Looks only.

## 2026-11-24: hazy rectangle fix (from Army Clash)

- `engine.js`: the rim light left a faint white film over see-through things, showing as a hazy box with hard edges; now only solid troops get a rim. Looks only.

## 2026-11-23: Manual runs no longer post extra videos

- (Rellz, Tower Clash chat: "tower clash accidentally uploads two, fix that, only upload one") manual runs (Run workflow) were posting a video every time they were started (three were started on 23 Nov, besides the scheduled ones). Now every run, manual or scheduled, posts only into an upload slot that is still empty, and checks again just before uploading; a manual run posts regardless only with the new "force" box ticked. Same in all three channels.

## 2026-11-23: Tower Clash profile picture: crown of thorns

- Rellz: the wizard's hat was too big and touched the white ring. Tower Clash's profile picture (`node brand.js tower`) now wears a golden crown of thorns instead of the tall wizard hat (`heroHead: 'thorncrown'`, a new head in `engine.js` used only for channel art; Rellz found the smaller wizard hat ugly); position and scale unchanged, Army and Territory Clash's pictures unchanged.

## 2026-11-23: 3 Shorts a day, same times on all three

- Rellz, 2026-11-23: "make all 3 channels post at the same time, it should be 3 times a day". Every channel posts at 13:00, 17:00 and 21:00 London time (`rules.schedule.hours`); the workflow wakes 12:00-14:59, 16:00-18:59 and 20:00-22:59 UTC (summer time covered). One extra post each was started by hand at 11:50 the same day, as he asked.

## 2026-11-23: Distinct, more clickable thumbnails; actions v5

- **Thumbnail: the royal war map** (Territory Clash's own look, 2026-11-23): an old parchment chart with the real island, sharp and in full colour, in a gilded frame (at the thumbnail moment, when nobody is clearly winning), a gold crown on the frame, each kingdom's champion on a wax seal at the map's corners with its name, the mode on a red ribbon, the question on top. It used to be a copy of Army Clash's layout. Nothing that matters below y 1500.
- War titles count the kingdoms ("4 Kingdoms...") from the actual line-up instead of always saying 4.
- GitHub Actions moved to v5 (`checkout`, `setup-node`, `upload-artifact`): the "Node.js 20 is deprecated" warning on every run is gone before GitHub turns Node 20 off.

## 2026-11-23: The yellow mode tag no longer covers the team names

- (Rellz: "the yellow text that says siege or whatever shouldn't cover the team names/colour", all three channels) in the face-off, the yellow tag (SIEGE, RARE GOLDEN BOSS...) sat at the top on top of the first side's name and colour line. With two sides it now sits in the empty corner of the top band, beside the top ring and above its count; with three it stays at the top where there was room. `faceoff.js`.

## 2026-11-23: as satisfying as Tower Clash

Rellz: "Tower Clash is getting more views than this, come up with ideas to fix this ... polished and satisfying to watch like Tower Clash, no issues with any overlay or intricate detail", then "remove black bars from intro".

- Action camera (`rules.actionCam`, zoom 1.2): after the opening the island fills the picture (bigger holds, soldiers and counts on a phone), drifting a little towards the hottest front, kept below the scoreboard and its notices; it opens wide for the last seconds before the cliffhanger. Looks only.
- Paint-flood captures: a taken territory's new colour floods out from the hold with a bright wave on its edge, and a burst of the new colour and gold pops from the hold.
- Counts pop: a small bounce as they grow, a bigger red-hot jolt when an attack knocks them down.
- Soldiers drawn 20% bigger (heroes 45%).
- A round capture pop that climbs a step for every quick capture in a row by the same kingdom (combo).
- Intro without bars: the cold open's rewind keeps its motion but drops the tape look (tracking bands rolling up the screen, the torn bottom edge, scanlines), which read as black bars.

## 2026-11-23: 2 Shorts a day

- Rellz, 2026-11-23: "make all upload 2 a day". Every channel now posts at 12:00 and 18:00 London time (`rules.schedule.hours` [12, 18]); the workflow also wakes from 10:00 to 13:59 UTC for the new slot (summer time covered). One extra post each was started by hand the same night, as he asked.

## 2026-11-23: Posting never fails or doubles

- Why Tower Clash's 22 Nov 18:00 run failed: YouTube refused the upload for "invalid video keywords" (a bad tag). Tags were already cleaned at 18:40 (all three games); a manual re-run posted the video, but the 18:59 scheduled run, queued behind it, had checked out the older commit, did not see that post and put up a second video for the same slot.
- Fixed in all three: the workflow checks out the latest `main`; a scheduled run checks again just before uploading and skips if the slot is already filled (`slot.js`, `SLOT_WINDOW`); a render that crashes is retried once with another battle; `upload.js` retries once with no tags and a plain title and description if YouTube still refuses the words; the step that records the upload runs only after one and can't fail on a missing folder (Territory Clash's 21 Nov failures: `thumbs` missing).

## 2026-11-23: One mix for all three channels; a rarer, softer narrator

- Measured the mix of one video from each game. Music as heard: Tower Clash -21.4 dB, Army Clash -22.6, Territory Clash -21.1. Narrator: Tower Clash -21.6 dB, Army Clash -13.4, Territory Clash -10.9 (it rode on the effects' level, so a quiet battle pushed it up), with 7 or 8 lines a video.
- Now all three: the music is set by how loud it is as heard (`music.levels.heard` -21.5, Tower Clash's level) and the narrator from the music (`levels.voice` -1, with a 3 dB dip in the music under it), so the balance is the same on every channel and in every video.
- The narrator is rare: at most 3 lines a video, at least 15 s apart (was 8, 6 s), keeping the biggest moments.
- Blended in: its own bus, faded in and out, rounded off (no rumble or hiss), sent into a hall reverb (wet 0.4) and landed on the beat (`rules.picks.blend`; Army Clash's general uses the same settings).
- `music.js` `mix()` and `commentary.js` are now the same code in all three games; with the new options off, the mix is unchanged (checked sample by sample).

## 2026-11-23: the sea keeps its colour

Rellz (screenshot): "fix the map water, it changes colour which shouldn't happen". Three causes: the dusk pick darkened and reddened the picture as the war went on, and its lamp glows were drawn at the island's old coordinates, so they floated over the sea as yellow blobs (dusk is now off: `rules.picks.dusk` false); rain and fog tinted only a band from y 330 to 1540, so the sea above and below it was a different colour (they now cover the whole frame); and the cinema's golden soft-light grade turned the sea olive (the vignette is now neutral dark and the light shafts a faint white).

## 2026-11-22 (evening): steadier marching, the thumbnail as the opening frame

Rellz: "they go too fast and sometimes they overshoot, the army should march straight towards the tower; also thumbnails stopped working".

- Pace (`rules.marchSpeed` 0.8): armies march at 80% of the old speed (balance.js 60: every kingdom ×0.76–×1.23), and the capital cinema no longer fast-forwards after its slow motion (the video is under a second longer instead).
- Straight to the hold: side-by-side ranks close into single file over the last stretch, every man keeps to the road's line, and each fades into the gate as he reaches the hold instead of walking on through the castle.
- Thumbnails: YouTube accepts the custom thumbnail ("Thumbnail set", re-set 3 times), but the Shorts shelf and feed show a frame of the video, and since the cold open that was a dark battle frame. The video now opens on the thumbnail itself for 0.25 s (`rules.thumbnail.leadSeconds`), then flashes into the cold open; the loop's crossfade lands on it too.

## 2026-11-22: uploads can't be refused over a tag any more

- Tower Clash's 18:00 post on 22 November was refused by YouTube ("invalid video keywords"): the tags added up to more than YouTube's 500 characters once it counts the quotes it puts round every tag with a space. `upload.js` (the same fix in all three games) now cleans the tags before uploading: no < > " , # or emoji, at most 30 characters each, no empties or repeats, under 450 characters in all counting those quotes; the title and description lose < and > too.

## 2026-11-22: Fits on every phone

- Checked every piece of text each game draws, frame by frame, against what phones and YouTube cover (top notch, bottom title and channel line, the like/comment column, side crop on tall 20:9 phones). Fixed: the face-off question (WHO WINS? / WILL THE BASE SURVIVE? / WHO RULES THE MAP?) and the bottom side's name sat under YouTube's title; the face-off is lifted (rings smaller and higher, question at y 1480) for 2, 3 and 4 sides.
- Territory Clash: the face-off no longer draws the TERRITORY CLASH logo and mode tag at the top (they collided with the top kingdom's name, and Army and Tower Clash dropped theirs on 2026-11-21 for the notch rule).

## 2026-11-22: No links in descriptions

- Removed the "Watch the last battle / Watch next" line and its YouTube link from every description (Rellz, 2026-11-22). Other videos are to be linked only through YouTube's related-video link (Shorts) and end screens (long-form, when they start); neither can be set through the upload API.

## 2026-11-22: Franchise consistency + invisible-overlay fix

- **Franchise subscribe CTA** (all 3 channels): every description now ends with "New battle every day on Army Clash · Tower Clash · Territory Clash — subscribe and hit the bell!" so viewers discover the other two channels.
- **Franchise tags**: added `clash game` and `clash universe` tags on every video and `#clashuniverse` to the hashtag line for cross-channel YouTube search.
- **Invisible-overlay fix** (`render.js`): added `ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'` after the main draw call in every game's render loop. Any `globalCompositeOperation` or `globalAlpha` leaked by an internal draw function is now reset before overlays paint — so roster cards, the cliffhanger pill and the subscribe CTA are always visible.

Newest first. Each entry says what changed and why, in plain words for Rellz.

## 2026-11-22 (later): the armies are the picture

Rellz: "remove the weird logo king thing that follows armies sometimes, it was better with less UI like that, I want the visual part to be the actual armies". Champions lose their portrait badge, glow and crown: one on the move is just a bigger soldier of its kind walking with the army (dust at its heels, fading out near a hold so it never sits on a castle or count); one resting in a hold isn't drawn. Spies lose the eye over the rival capital, and mercenaries the gold ring under each man. Drawing only.

## 2026-11-22: real bridges

Rellz: "fix the bridges in the map ... make it so the people have to use them instead of running across water". Every road over the river now crosses on a bridge centred where it meets the drawn (winding) river and long enough to reach both banks (it used to sit on the straight line, off the water). Bridges are broad and railed; fords (slower in the battle) are narrow rope footbridges; a fallen bridge that became a ford is patched into a footbridge; a cut road shows two stubs. Nobody wades. Drawing only.

## 2026-11-22 (Rellz, for all three games, asked in the Tower Clash chat): the cliffhanger ending

Rellz: "instead of fully ending and saying game over just end at the cliff hanger and say subscribe instead of game over or the end or whatever it says currently" (all three channels; long-form videos come later, once their format is worked out).

- New `cliffhanger.js` (the same file in Army Clash, Tower Clash and Territory Clash; `rules.cliffhanger`). A headless copy of the war finds when it ends; 2 s before the bell (1 s before a conquest) the picture freezes with a flash and a jolt, drains of colour and darkens while it slowly pushes in; WHO RULES?! slams in, SUBSCRIBE / TO SEE THE ENDING comes up under it, and a red SUBSCRIBE button pulses until a hand taps it and it turns into SUBSCRIBED with a ringing bell. 3.4 s, then the video ends; the sound fades out over the last 0.9 s. The bell, the result card, the replay and the end call are no longer reached in a Short.
- The war is still run to its end without drawing, so the records keep who won (for the long-form videos later). Titles were already result-free.
- Checked: a full stills run (froze at 58.1 s with 0:02 on the clock; the card reads WHO RULES?!).

## 2026-11-21 (later): nothing under the phone's camera

Rellz: "remove the title/time from the top ... covered by the iPhone notch ... remove anything in UI covered by the camera on top". Nothing is drawn in the top 190 px now: the scoreboard, clock and notices sit 130 px lower (HUD_DY), the island 30 px lower to make room, the face-off title and mode tag lower, the REPLAY tag below the scoreboard.

## 2026-11-21: cinema, royal voice, map music, a new island look

Rellz: remove episode names and make clickbait titles; a cinematic zoom when a base is attacked; no black bars, our own cinematic look; tighter marching, sometimes side by side; bigger troops over smaller and all layering fixed; a royal voice with echo and a fade that blends with the music (and fix it saying "em dash"); music that matches the map and sounds less robotic; a smaller map with better shapes; better UI and water; better arrows.

- **Fixed (urgent):** since 18 Nov every post failed to log (`git add ... thumbs` failed once thumbnails started working, so no thumbs/ folder existed), so each timer run posted again: 28 uploads, many duplicates. The workflow now makes the folder; the 28 are recorded in uploads.md and videos.jsonl.
- **Fixed:** a merge left two `module.exports` lines in tc-draw.js, so `drawSky` was missing and every render crashed.
- Titles: no kingdom or feud names; several hook wordings per kind (seed picks), new "The Lead Changed N Times" for wild wars.
- Cinema (`rules.cinema`): on one or two capital falls the camera glides in (1.6x), the light goes warm with shafts and dust, the blow lands in slow motion, then the war runs slightly fast while the camera pulls back (same length, same battle).
- No black bars anywhere: the wake gets a warm vignette, the replay a vignette, the cold open drops its bars, colour split and inverted frame for the same castle-window light.
- Voice: a royal herald (en_GB alan, slower, a little deeper, warm), a throne-room hall, two soft echoes and a long fade (sfx/make_royal.py); no more made-up roar words that the voice spelled out; calls reworded for a kingdom war; quieter so it sits in the music.
- Music: the medieval style follows the map (two per map, the seed picks); every note and drum hit is humanised (a few ms off the grid, a little louder or softer).
- Island: drawn at 90% with sea round it, a coast with bays and headlands, gently bowed borders; holds that change hands every few hundredths of a second no longer strobe.
- Sea: depth contours ringing the island, curled wave marks in drifting rows, glints.
- Marchers: single file held close to the road, some orders two or three abreast; every marcher on the island drawn in one sorted crowd (heroes and bigger troops on top), with shadows; arrows under the troops, arrowheads over them, holds and counts over everything.
- UI: one royal scoreboard panel (dark glass, gold rim, drifting sheen), a crown over the leader with a glow, a gold-rimmed clock, a gold-trimmed land bar, ribbon notices.

## 2026-11-17 (Rellz's request, all three games): Rellz's 26 picks (`rules.picks`)

Rellz picked 26 of my 30 ideas (1 to 23 and 25 to 27) and asked for them in Army Clash, Tower Clash and Territory Clash, with only game-specific details different. Everything sits behind `rules.picks` (one dial per idea, the same names in every game); with it off, old seeds play exactly as before (checked in all three). Battle logic runs on the battle clock with no dice or with its own dice; the looks have their own. Already-posted videos don't change: the 10:00 post on 17 November is the first with them, in every channel.

**Shared by all three** (identical files): `music.js` (map music themes), `commentary.js` and `sfx/call-*.wav`, `sfx/crowd-bed.wav`, `sfx/make_commentary.py` (the commentator and the crowd), `holiday.js`. Army's and Tower's `engine.js` are back in step (Tower's and Territory's are Army's plus the `api._` line, now also exporting `lumOf`, `PK_SET`, `PK_SPELLS`).

- **25 Commentator:** 21 short lines ("What a hit!", "Titan down!", "Traitor!", "The gate is down!", "What a finish!"...) in a Piper voice that is not the war cry's (en_GB-northern_english_male-medium), made punchy with a little stadium room. The battle raises cues (first kill, a streak, a titan down, a big hit, the last stand, a split, a traitor, a gate, a spell, the finish); `commentary.js` says at most 8 a video, at least 6 s apart, never during the face-off or the charge, picks the line with looks dice, and mixes it into the effects, so the music ducks under the voice. (Fixed while building: the first batch of lines came out 18 s long each; the script's piper call is fixed and they're 0.6 to 1.2 s.)
- **26 Crowd swell:** a murmuring crowd bed under the fight that swells +3 dB on a kill and +6 dB on a titan, a gate, a capital (attack 0.2 s, release 1.5 s). It's part of the effects, measured before the levels are matched, so the mix still lands on effects -14 dB, music -19 dB.
- **27 Map music themes:** the map picks the instruments (desert: hand drums and a plucked oud-like lead; snow: sleigh bells and glassy bells; forest: breathy flute and plucked strings; neon and city: synth lead and arpeggio; furnace and bombed: war drums), on top of the era's style. Tower's Pharaoh's Sands, Mushroom Grove and Blossom and Territory's six island themes have themes too. At Christmas the snow theme goes festive (more bells, a counter-melody). Loudness is unchanged (the levels set it).
- Test renders: Army -12.7 LUFS, Tower -13.9 LUFS, Territory -12.9 LUFS; all within about 1 LU of YouTube's -14.

**Four more ideas of my own for each pick** (rule 7; built ones marked ✓, the rest are in IDEAS.md for later):
1 Stone Golem: ✓ the halves keep half the health each and walk on; ✓ a heavy single hit also splits it; little golems that merge back if they meet; a golem that splits three ways when titan-sized.
2 Bard: ✓ every 9 s the song becomes a war cry (bigger, faster); ✓ notes drifting off; a bard duel when two meet; a lullaby that slows enemies.
3 Plague Doctor: ✓ the cloud is acid, so acid troops are fed by it; ✓ in Tower it chokes towers (fire a third slower); a cure that cleans a cloud; a plague that spreads hold to hold.
4 Mimic Chest: ✓ the lid snaps with teeth when it bites; ✓ in Tower and Army it fights on after the bite; a golden mimic that drops gold; a mimic that eats a spell.
5 Ghost Knight: ✓ translucent while it walks through; ✓ once a battle only; a ghost army event at midnight; ghosts that can't be hit by arrows while phasing.
6 Battering Ram: ✓ gathers speed on a long run (Army); ✓ breaks walls and gates and pounds the base harder; a ram crew that repairs it; a flaming ram for fire tribes.
7 Traitor: ✓ the colour fades from the old army's to the new one's; ✓ Territory: three defectors march off to the attacker; a double agent who switches back; a traitor who steals the enemy's gold.
8 Bomb Rats: ✓ a pack of eight from one nest; ✓ rats never take land (Territory); a rat king that leads them; cheese bait that pulls rats off course.
9 Lightning Chain: ✓ storm troops are fed by it; ✓ ties broken by troop number, no dice; chains that jump further in rain; a chain that jumps to a tower and back.
10 Frost Nova: ✓ never hurts ice troops; ✓ titans freeze for half as long; frozen troops shatter on a big hit; a frost trail behind the nova.
11 Healing Rain: ✓ it falls over the most hurt towers (Tower) and the weakest hold's area (Territory); ✓ rain drawn under the troops; a rainbow when it ends; rain that also douses fires.
12 Smoke Bomb: ✓ a shot counter decides the misses (no dice); ✓ Territory: enemies can't even see the holds inside it; smoke that hides a flank attack; fire turning smoke black.
13 Shield Wall: ✓ shields across the path in Tower stop shots at the towers; ✓ Territory: the hold blocks every other arriving troop; shields that crack and glow as they're hit; a shield wall that walks forward.
14 Vampire Bite: ✓ drain particles from the victim to the killer; ✓ Tower: the base drinks what the towers deal; a vampire bat swarm; a blood moon making it stronger.
15 King of the Hill: ✓ match point when the score is reached early (the battle still runs its length); ✓ a ring that fills as they hold it; a hill that moves halfway through; a crown for the holder.
16 Tug of War: ✓ the losing side pulls harder (Territory grows 15% faster); ✓ a knot riding the rope; a rope snap at the end; both armies' chants.
17 Siege: ✓ a gate in the middle of the wall; ✓ the gate falling is a big moment (banner, shake, commentator); ladders over the wall; boiling oil from the walls.
18 Boss Rush: ✓ the boss is picked by era (no dice); ✓ Territory: three kingdoms ally against a Titan Empire for 30 s; a boss rage phase at half health; a second boss in overtime.
19 Last Stand: ✓ the last troop heals a third and runs 20% faster; ✓ Tower: the base below a fifth enrages every tower; a last stand speech card; allies' ghosts fighting beside it.
20 Weather: ✓ snow always on snowy maps and at Christmas; ✓ no weather during a blackout; puddles after rain; lightning flashes in storms.
21 Dusk to night: ✓ torches, banners and fire troops glow as it gets dark; ✓ Territory's holds light lamps; stars coming out; a full moon rising.
22 Slow-motion replay: ✓ half speed with a slow push in, film bars and a pulsing REPLAY tag; ✓ no extra length (it plays over the start of the outro); replay from another angle; a freeze frame on the killing blow.
23 MVP card: ✓ Army: the troop itself in a ring of its colour; ✓ Tower: the best tower and its title; Territory: the hold that launched the most captures; an MVP streak across videos; the MVP's line in the description.
25 Commentator: ✓ never twice the same line in a video; ✓ reacts 0.15 s after the moment, like a person; a second commentator for banter; lines in Rellz's own voice later.
26 Crowd: ✓ a seamless loop; ✓ bigger swells for titans, gates and capitals; boos when a traitor turns; a hush in the last seconds.
27 Map music: ✓ festive at Christmas; ✓ Territory's island themes too; a theme per holiday; the map's theme in the outro fanfare.

**In Territory Clash** (new `tc-picks.js` mixed into `TCSim`; drawing in `tc-draw.js`; `render.js`, `pick.js`, `plan-day.js`):
- Every kingdom gets the same heroes: its capital's Stone Golem splits when attackers kill 40% of the capital's troops in 2 s (the halves march to its nearest holds, +4 each); its Bard sings every 9 s (its orders march 30% faster for 3 s, notes over the troops); a Plague Doctor leads an attack on a big hold (it stops growing, its own orders crawl); one neutral village is a Mimic chest that bites the first six arrivals; a Ghost Knight takes its first head-on clash straight through; a Battering Ram leads attacks of 16+ on forts and capitals (and breaks walls); three Traitors defect from a big hold falling below half; once a battle, eight Bomb Rats (each kills two defenders, never takes land). The hero leads its order (drawn at the front; golem halves and rats are the whole order).
- Spells: each kingdom casts twice (24 s and 42 s) the one it wants most, no dice: Lightning Chain, Frost Nova, Healing Rain, Smoke Bomb (enemies can't see its holds), Shield Wall, Vampire Bite.
- New formats in the rotation (`rules.picks.modes`): King of the Hill (hold the middle 25 s in all and win at the bell), Tug of War (a knot on the land bar; the side behind grows 15% faster), The Siege (one kingdom walled, the other one hold bigger; rams break walls), Boss Rush (a Titan Empire against three allied kingdoms for 30 s). With titles, descriptions and notices. Last Stand: a kingdom down to its last hold defends and grows 50% harder.
- Looks: weather (the Frostwild and Christmas always snow) and dusk with lamps lighting in the holds, the replay over the start of the result, and an MVP pill on the result (the winner's hold that launched the most captures). Sound: Territory now also has `music.levels` (effects -14, music -19), the commentator and the crowd.
- Holidays (`holiday.js`, now in Territory too): the holiday in the title, description and tags, and a fitting island look (Christmas: the Frostwild).
- Checked: picks off = the pushed version (`balance.js`); with picks on, `node balance.js 100` over all ten formats: no crashes, every kingdom between x0.83 and x1.14 of a fair share; Siege's walled kingdom wins 42%, the Titan Empire 46% (tuned from 15% and 75%). The golem first split in every battle because orders leaving a capital counted as losses; only troops killed by attackers count now.
- `CLAUDE.md`: the "start the workflow by hand after every change" rule is replaced by Rellz's 2026-11-16 rule (no test uploads; the next scheduled post shows the change), as in the other two.

## 2026-11-17: the family look, medieval sound

Rellz asked for an electric intro like the other two games, a march like Army Clash's charge, medieval music with variety, clearer voices, arrows that don't touch the numbers, water, unique medieval sounds, a polished thumbnail like Army/Tower Clash, and polish everywhere.

- Intro: the electric face-off (faceoff.js, Army Clash's newer copy with taunting champions) for every line-up; this copy also draws four kingdoms (three seams).
- The march: Army Clash's charge move for move (film bars, READY…, camera push, flash, shockwave, speed lines, colour slashes, the word trembling then rushing at the camera). The cry varies (MARCH! / TO ARMS! / FOR THE CROWN!) and the voice says the same word: new clearer takes in sfx/march-N.wav (sfx/make_march.py: less distortion, more presence, a shorter hall).
- Music: four medieval styles (crusade, tavern, court, highland) with drones, frame drums, lute and horn/recorder/fiddle/chanter; the style turns with the slot and day. Levels match the other games (music.levels).
- Sounds: Territory Clash's own medieval set (tc-sfx.js): horn calls, sword clashes, bells, drum rolls, a herald for lead changes, a horn chord for a conquest.
- Arrows start and end clear of the holds and counts, draw out with a bright tip, and chevrons flow along them.
- The sea: deep water with drifting light, wave crests, glints, turquoise shallows and breathing foam.
- Thumbnail: Army Clash's layout (blurred battle, slanted kingdom bands split by gold bolts, logo, mode ribbon, champions on glowing badges, VS, name plates, the question in gold), all inside the Shorts shelf crop.

## 2026-11-16 (late): live, plus fixes

Rellz: "do autopilot thing but dont open new project i will personally tell you updates then you add your owns especially when i suggest characters, fix all bugs and update more stuff and just start uploading".

- **Live:** `rules.launched` is now true, so the timer posts 4 a day at 10:00, 14:00, 18:00 and 22:00 London time. No daily scheduled session for now: Rellz gives updates in this chat, and each one gets four more ideas of my own (above all for characters he suggests).
- Fixed: a battle won by taking the whole island before the bell still said THE BELL! and rang the bell. It now says CONQUEST! in gold, with a boom instead of the bell; the review beat sheet says so too.
- Fixed: the result card's counts were fixed numbers, though the beat sheet promised they tick up. Every kingdom's count now ticks up from nothing, the winner's last.
- New: the last five seconds beat. The clock swells and settles once a second with a red glow, and a clock tick sounds each second, rising in pitch.
- New: confetti in the winner's colours (and gold and white) falls and turns over the result card. It is hashed from the seed, so a battle always looks the same.
- Tested: a full 1080x1920 render with sound (67.7 s, 60 fps, H.264 + AAC, peak -2.6 dB) and stills of a conquest finish at 59.6 s looked at.

## 2026-11-16 (evening): the video maker and posting

Rellz: "continue making the auto shorts maker now", then "push it".

- `render.js` makes the slot's Short in 4K at 60 fps (about 68 s): the face-off (faceoff.js for two kingdoms, the crown-split sliding in for three or four, with its sounds), READY... then MARCH! with Army Clash's war cry and every kingdom's colour slashing across, the sixty-second war (two fixed ticks a frame, troops drawn from cached sprites, the land bar gliding, one notice at a time), THE BELL! and the winner's card with every kingdom's count, then a crossfade into the first frame so it loops. music.js writes the soundtrack from the seed (epic and ancient in turn); captures, fallen capitals, clashes, events, betrayals and mercenaries each have a sound.
- `plan-day.js`: the packages and the video use the same plan for a slot, so the video is the battle its package describes.
- Posting copied from Tower Clash (`slot.js`, `upload.js`, `log-upload.js`, `stats.js` with Territory Clash's groupings, `fix-thumbs.js`, `set-channel.js`, the workflow). `slot.js` says skip on the timer while `rules.launched` is false, so nothing posts by itself until "autopilot on"; a manual run posts.
- `brand.js`: the profile pictures and banners for all three channels, one style.
- Tested: syntax of every file; a full still run of a four-kingdom war at 1080x1920 (68 s of video in 131 s on one core), stills looked at.

## 2026-11-16: Territory Clash, from nothing to its first day of packages

Rellz: a third Clash game, "a drag-to-capture territory game ... multiple warring kingdoms fighting over territory — no single lead character", matching Army Clash and Tower Clash, with the Clash Auto Pilot covering it, and "output for my review unless I say autopilot on".

- **The game** (`tc-sim.js`): an island of 16–26 Voronoi territories; every hold grows troops; each kingdom's mind drags orders to its neighbours (attack, expand, defend, move troops to the front); armies march in streams, cancel out head-on, take holds one for one times their defence. Last Orders in the final 10 s; the bell at 60 s (most land wins, troops break ties). Fixed 1/120 s ticks, its own dice per system.
- **The world** (`tc-data.js`, `LORE.md`): Vael and the War of Shards; twelve kingdoms with fixed colours (chosen so 105 four-kingdom line-ups keep every colour pair 30 apart), crests from Army Clash's tribe emblems, champions and marching troops from the shared cast, capitals, mottos and one signature trait each; six feuds; six formats (Crown War, Three Crowns, Blood Feud, The Pact, Last Ember, Crown Rush); four world events; running jokes that only show when true.
- **Picking a Short** (`pick.js`): the least-seen line-up with clear colours (so day one shows all twelve kingdoms), then 5 seeds × 6 tempos auditioned and the most dramatic kept (late lead changes, fallen capitals, a one-territory margin; Last Ember's 50/50 survival target like Tower Clash's close finish). True, spoiler-free titles from what really happened; Tower Clash's description layout; tags; the beat sheet; one notice at a time, queued instead of stacked.
- **Looks** (`tc-draw.js`): the bevelled island with thick ink borders between kingdoms, holds as little castles, towers, farms, mines and the Great Crown, drag strokes with a glowing tip, upright marching troops and boats, the scoreboard with crests and the land bar; the crown-split face-off for 3–4 kingdoms (two kingdoms use the shared faceoff.js); the thumbnail in Tower Clash's layout, from the most even busy moment where the eventual winner isn't ahead.
- **Packages** (`package.js`): tomorrow's four Shorts as copy-pasteable packages (`packages/<date>.md`), a review page with copy buttons (`packages/<date>.html`), upload-ready thumbnails and review stills (`out/`).
- **Balance** (`balance.js`, 900 battles): every kingdom between ×0.82 and ×1.10 of a fair share after tuning (Gilded Throne's mercenaries 6→5, Sunspire's dawn 3→2, Ironreach's defence 1.15→1.1, Emberhold steadier, Bramblemoor and Stormhowl a little stronger).
- **Clash Auto Pilot v2** (`CLASH-AUTOPILOT.md`, for Rellz to paste into the one daily task): all three games; health for all three before any building; a report-only shared-file check (today it shows Army Clash's engine.js and faceoff.js ahead of Tower Clash's, from the Army Clash-only charge and live face-off); no idea built twice by accident; Territory Clash in review mode; a budget order; one summary.
- Tested: syntax of every file; 900 headless battles (no crashes, every battle ends); the four packages for 2026-11-17 with their thumbnails and stills, looked at.
- **For Rellz:** make an empty public repo `pimprello/territory-clash` and push this folder (or let Claude do it); paste `CLASH-AUTOPILOT.md` into the Clash Auto Pilot task; when you want it live, make the channel (@TerritoryClashShorts) and say "autopilot on".
