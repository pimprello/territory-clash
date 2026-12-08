# The 300 upgrades (Rellz, 2026-12-06)

Rellz: "upgrade all 3 channels in terms of everything for shorts and longs add more elements and aspects, improve ui, make it more realistic in terms of graphics ui and logic and animations and everything else that you can think of i want at least 100 updates ... 100 bullet points ... for each channel for the longs and shorts so in total 300 bullet points then execute it without asking me anything ... make everything way better increase viewers retention and views".

The same file in all three repos: 100 upgrades per channel, 60 for the Shorts and 40 for the longs. `[x]` = done and pushed; `[ ]` = still to do (the next session or the daily run picks these up, top first). All 300 were done by 7 December 2026; new ideas go on the bottom of each channel's list, numbered on (A101, T101, R101...). An upgrade made in a shared file (life.js, eggs.js, ambience.js, master.js, post.js, atmos.js, broadcast.js, long.js) is built once and lands in every channel; it is listed under each channel it changes. A few bullets that turned out to exist already were replaced by new ones on the day. Every rule still holds: looks never change a battle, nothing gives the result away, UI stays in the phone-safe area, nothing teleports, the sun is on the upper left, no real flags or people.

## Army Clash (A001-A115): 115 done

### Shorts: hook and retention
- [x] A001 **Multi-kills**: DOUBLE KILL, TRIPLE KILL, RAMPAGE and UNSTOPPABLE pop over a troop that takes lives within 1.6 s of each other (at most one every 4 s), with an impact or air-horn sting (engine.js onDeath, render.js).
- [x] A002 **Rewatch prompt**: late in the fight the fun lane asks HOW MANY EGGS DID YOU FIND? (render.js prompts; no number, since not every egg is always on screen).
- [x] A003 **Heartbeat**: a low heartbeat under the music while the top two sides are within a few troops of each other late on (ambience.js heartbeat/tension, rules.tension).
- [x] A004 **Kills on the hero tag**: the troop the camera follows shows its kill count from 3 kills (engine.js).
- [x] A005 **More hooks**: eleven opening captions for the cold open instead of eight (WAIT FOR IT..., NOBODY SAW THIS COMING..., MOMENTS EARLIER... and more; coldopen.js).
- [x] A006 **CLOSE ONE!** banner once, after the halfway, when both armies are within 3 troops of each other (engine.js, Army; looks only).
- [x] A007 **End card question**: PURPLE OR WHITE? over WHO WINS?! on the cliffhanger card (cliffhanger.js `pick`).
- [x] A008 **Loop-friendly last frame** (already there: render.js's seamless loop fade eases the cliffhanger's end toward the first frame).

### Shorts: a living world (life.js, the same in all three games)
- [x] A009 **Birds** cross the battlefield now and then, wings beating, their shadows falling down-right from the sun (life.js).
- [x] A010 **Butterflies** flutter low over grass, garden, candy and rainbow maps (life.js).
- [x] A011 **Fireflies** glow over swamps, graveyards and haunted maps, and take over from the day's creatures as dusk falls (life.js).
- [x] A012 **Falling leaves** drift with the wind over forest, jungle, enchanted and temple maps (life.js).
- [x] A013 **Embers and ash** rise over bombed, city, furnace, trench and volcano maps (life.js).
- [x] A014 **Rain rings**: in rain, drops ring the ground (world space, under the screen's own rain) (life.js).
- [x] A015 **Blowing sand** streaks across desert, dunes, pyramid and canyon maps (life.js).
- [x] A016 **Shooting stars** over moon, galaxy and neon maps (life.js).
- [x] A017 **Wind over the grass**: soft bright waves roll across the field with the wind (life.js).
- [x] A018 **Dandelion seeds** drift over open, garden and castle maps (life.js).
- [x] A019 **Bats** flit over graveyards and haunted maps and come out at dusk (life.js).
- [x] A020 **Magic motes** twinkle over enchanted, crystal, rainbow and candy maps (life.js).
- [x] A021 **Heat haze** shimmers over lava, furnace, volcano and desert maps (life.js).
- [x] A022 **Ground mist** creeps over swamp and graveyard maps (life.js).

### Shorts: the picture
- [x] A023 **The sun in the lens**: a soft warm glare from the picture's top-left corner and two faint lens ghosts, weaker at night and in rain or fog (atmos.js glare).
- [x] A024 **Halation**: the bloom is warmer than the light it comes from, like film (post.js).
- [x] A025 **Sharper picture**: a light unsharp mask in the encode, so detail survives YouTube's compression (post.js).
- [x] A026 **Footprints** in snow, sand and on the beach: soft prints painted into the stains under every walker (engine.js frame; looks only; Tower's paths too).
- [x] A027 **Dust** puffs under running troops on dry ground (looks dice, at most 12 at a time).
- [x] A028 **Arrows that miss** stay stuck in the ground: a shaft and fletching painted into the stains, fading with them.
- [x] A029 **Shell casings** spin out of gunners' weapons (brass particles, looks dice).
- [x] A030 **Muzzle light**: a warm glow on the ground at each shot.
- [x] A031 **Tracers** on bullets (already there: the shot streaks of rules.ui.clean).
- [x] A032 **Breathing**: standing little people bob very slightly (drawHuman).

### Shorts: UI
- [x] A033 **Score shake**: a side's count shakes and flushes red when it loses 3+ troops within half a second (engine.js).
- [x] A034 **Leader glow**: the leading side's end of the strength bar glows, with a white knob where the two meet (engine.js drawBar2).
- [x] A035 **Readable numbers**: damage numbers and floating words on a soft shadow (Army and Tower).
- [x] A036 **Notice icons** by kind on the banners: a skull, a crown, a bolt or a potion (noteIcon/drawNoteIcon).
- [x] A037 **Final seconds** (already there: the clock turns gold and pulses in the last 10 s before the cap).
- [x] A038 **Roster cards** slide in one after another (already there: rosterK's glide).
- [x] A039 **Titan health bar** carries the titan's name while it fights.
- [x] A040 **Smoke follows the wind**: long-lived smoke and dust drift with atmos.js's wind (the clouds' direction).

### Shorts: logic (rules, off = old seeds unchanged)
- [x] A041 **Wounded fall back** towards a friendly healer under 20% health (rules.logic.fallback; off = old seeds unchanged).
- [x] A042 **Fire avoidance**: a troop standing in an enemy's fire steps out of it (rules.logic.fire).
- [x] A043 **Healers triage** (already there: healers go to the most hurt ally in reach).
- [x] A044 **Focus the giant**: shooters switch to an enemy titan in range (rules.logic.giant).
- [x] A045 **Formation hold** while waiting for the charge (already there: the stand-off holds the lines without stepping the battle; now with breathing).
- [x] A046 **Retreat glance**: a troop that has just panicked glances back over its shoulder (looks only).

### Shorts: sound (shared)
- [x] A047 **Rain** on the sound bed when it rains (ambience.js).
- [x] A048 **Distant thunder** rolls on stormy battles (ambience.js).
- [x] A049 **Owls** at night and **frogs** in swamps (ambience.js).
- [x] A050 **Wind gusts** that swell and die back instead of a steady wind (ambience.js).
- [x] A051 **More birdsong**: a warbling trill and a two-note whistle in the woods (ambience.js).
- [x] A052 **Glue**: a gentle bus compressor before the limiter, so the music, effects and voice sit together (master.js).

### Shorts: Easter eggs (eggs.js, shared)
- [x] A053 **Ducklings** follow the golden duck in a little line (eggs.js).
- [x] A054 **A fox** peeks out of a bush, ducks down and blinks (eggs.js).
- [x] A055 **A mole** pops out of its molehill and sniffs (eggs.js).
- [x] A056 **A snowman** on snow maps and anywhere in December (eggs.js).
- [x] A057 **A campfire** with a marshmallow toasting on a stick (eggs.js).
- [x] A058 **A picnic**: a checked blanket, a basket, an apple (eggs.js).
- [x] A059 **A friendly ghost** that fades in and out, on night battles (eggs.js).
- [x] A060 **GG** spelled out in pebbles (eggs.js).

### Longs (long.js, broadcast.js: shared)
- [x] A061 **COMING UP**: the long opens on up to three of its own big moments (never the last phase, never the result), each with a COMING UP tag and a flash, then the title card (long.js).
- [x] A062 **Next war countdown**: the outro says NEXT WAR IN 3 DAYS (rules.long.everyDays) (long.js).
- [x] A063 **Mid-roll subscribe**: a SUBSCRIBE FOR THE NEXT WAR pill with a ringing bell slides into the battlefield's corner at about 40% of the battle, once, for 4.5 s (broadcast.js).
- [x] A064 **FINAL PHASE**: the last chapter band says FINAL PHASE in red (broadcast.js).
- [x] A065 **WAVE n OF 5 INCOMING**: each wave of reinforcements' chapter band now says which wave it is (render.js `kick`, broadcast.js).
- [x] A066 **Phase sweep**: a soft light sweeps across the battlefield as each chapter starts (broadcast.js).
- [x] A067 **Crowd roar** swells under each big moment's lower third (ambience.js crowd, render.js).
- [x] A068 **LEAD CHANGE!** flashes on the strength graph when the lead changes hands (broadcast.js).
- [x] A069 **Lower-third icons**: skull, crown, crossed swords, dagger or horns by the kind of moment (broadcast.js).
- [x] A070 **Turning points**: a little flag on the graph at every change of lead, in the new leader's colour (broadcast.js).
- [x] A071 **Momentum arrow** at the graph's live end, in the colour of the side gaining (broadcast.js).
- [x] A072 **Late clock**: the header clock warms to gold in the battle's last tenth (broadcast.js).
- [x] A073 The living world (life.js) on the long's battlefield too.
- [x] A074 Five Easter eggs in the long, from the bigger pool (eggs.js).
- [x] A075 The place's ambience, rain, thunder and the crowd under the whole long (ambience.js).
- [x] A076 Multi-kills and the hero tag's kills in the long too (engine.js).
- [x] A077 **Thumbnail punch-up**: more colour and contrast in the picture, a glow on the big words (long.js).
- [x] A078 **Thumbnail arrow**: a bold red arrow from the words to the picture (long.js).
- [x] A079 **More titles**: four new title patterns (long.js).
- [x] A080 **Description hook**: the first line asks the viewer to pick before watching (long.js).
- [x] A081 **Emoji chapters**: each chapter gets an emoji that fits it (long.js).
- [x] A082 **Hashtags**: #strategy added to the long's hashtags (long.js).
- [x] A083 **Tags**: five more search tags for long-form videos (long.js).
- [x] A084 **Side card pulse**: a card's rim flashes red when its side loses a tenth or more in a second (broadcast.js).
- [x] A085 **Chapter band shine**: a light streak runs across each chapter band as it lands (broadcast.js).
- [x] A086 **Graph glow**: the graph's line glows and its live end pulses (broadcast.js).
- [x] A087 **Big-moment push**: the battlefield pushes in 3% while a big moment's band is up (broadcast.js).
- [x] A088 **COMING UP starts mid-action**: each clip starts 0.8 s before its moment, with a white flash into it (long.js).
- [x] A089 **Click-free joins**: every COMING UP clip fades its sound in and out (long.js).
- [x] A090 **Cleaner encode**: the long is encoded at CRF 17 (long.js).
- [x] A091 **Sharper picture**: a light unsharp mask in the encode (post.js).
- [x] A092 **Halation and the sun in the lens** in the long too (post.js, atmos.js).
- [x] A093 **Result build-up**: a drum roll speeds up and swells over the last two seconds before the result card, ending on one big hit (ambience.js drumroll).
- [x] A094 **Halfway recap** with the true numbers so far: troops left, fallen, and titans still standing.
- [x] A095 **Title card polish**: each side's plate lands with a puff of dust and a small ground shake (long.js drawOneTitle).
- [x] A096 **Ambient crowd**: a low crowd murmur, breathing slowly, under the whole long (ambience.js murmur).
- [x] A097 **Clearer side colours**: a line naming a side takes that side's colour in WHAT JUST HAPPENED and on the BIG MOMENT band, matching its card and graph (broadcast.js sideCol).
- [x] A098 **Army recap cards** at each new chapter: what each army lost in the phase just ended and who came out ahead (render.js, true numbers).
- [x] A099 **Replay of the biggest moment** of the first half, at half speed, in a window over the battlefield after the halfway (broadcast.js replay).
- [x] A100 **End-screen pointer**: the outro's tiles say NEWEST VIDEO and PICKED FOR YOU with WATCH THIS NEXT pointers (put YouTube's "Most recent upload" and "Best for viewer" elements on them in Studio).

### New ideas (2026-12-07, after the 300)
- [x] A101 **FIRST BLOOD!** over the battle's first fallen troop, with a sting (engine.js onDeath; looks and sound only).
- [x] A102 **Titan footsteps**: tremor rings spread across the ground under a walking titan.
- [x] A103 **Blood trails**: a badly wounded troop (under 30%) leaves drops behind it as it walks (with rules.ui.blood).
- [x] A104 **OVERKILL!** when one blow is worth four times the victim's full health (one every 6 s).
- [x] A105 **Trampled ground**: the field darkens a little where the armies walked, on a layer that never fades.
- [x] A106 **FINAL STATS** tiles under the long's result card: troops fell, phases, the winner's troops left, the best multi-kill (broadcast.js R.stats).

### The fix-up (2026-12-08)
- [x] A107 **Camera moves start gently**: a new shot builds up to its speed instead of jolting (Director softCam).
- [x] A108 **Walking and running**: strides follow the ground covered, legs ease in and out, feet lift, the free arm swings, runners lean in; gallops and sways too.
- [x] A109 **The opening duel lasts**: about 7 s instead of 2-5, with nothing but the other champion able to hurt a duelist (rules.combat.duelStart.minSecs).
- [x] A110 **Titans talk**: speech bubbles with each titan's own voice (titans.js, sfx/titans/).
- [x] A111 **A clearer, richer narrator** (commentary.js voiceFx).
- [x] A112 **No black bars in the intro** (coldopen.js).
- [x] A113 **Better music**: band-limited oscillators and a finishing pass (music.js).
- [x] A114 **A living backdrop**: the map blurred and drifting behind the frame, lights floating up (engine.js drawBackdrop).
- [x] A115 **Renders back to speed**: no full-field extra layer or blurred shadows every frame.

---

## Tower Clash (T001-T115): 115 done

### Shorts: hook and retention
- [x] T001 **PERFECT WAVE!**: a card when a wave (the third on) is beaten without one of its attackers hurting the base, at most one every 12 s (td-sim.js, looks only).
- [x] T002 **Rewatch prompt**: late in the fight the fun lane asks HOW MANY EGGS DID YOU FIND? (render.js prompts; no number, since not every egg is always on screen).
- [x] T003 **Heartbeat** under the music while the base is below 25% (ambience.js heartbeat/tension, rules.tension).
- [x] T004 **Multi-kills**: DOUBLE KILL, TRIPLE KILL, RAMPAGE over a tower or troop that takes lives in quick succession, with a sting (engine.js, render.js).
- [x] T005 **Kills on the hero tag** from 3 kills (engine.js).
- [x] T006 **ONE HIT FROM FALLING** pill under the base bar while the base is under 10% (glides in and out).
- [x] T007 **More hooks** for the cold open (coldopen.js).
- [x] T008 **End card question**: THE TOWERS OR THE HORDE? over WHO WINS?! (cliffhanger.js `pick`).

### Shorts: a living world (life.js, shared)
- [x] T009 **Birds** cross the map now and then, wings beating, their shadows falling down-right from the sun (life.js).
- [x] T010 **Butterflies** flutter low over forest, enchanted, rainbow, sweets and shroom maps (life.js).
- [x] T011 **Fireflies** glow over swamp, graveyard and shroom maps, and take over from the day's creatures as dusk falls (life.js).
- [x] T012 **Falling leaves** drift with the wind over forest and enchanted maps (life.js).
- [x] T013 **Embers and ash** rise over bombed and furnace maps (life.js).
- [x] T014 **Rain rings**: in rain, drops ring the ground (world space, under the screen's own rain) (life.js).
- [x] T015 **Blowing sand** streaks across dunes and pyramid maps (life.js).
- [x] T016 **Shooting stars** over moon and neon maps (life.js).
- [x] T017 **Wind over the grass**: soft bright waves roll across the field with the wind (life.js).
- [x] T018 **Dandelion seeds** drift over castle maps (life.js).
- [x] T019 **Bats** flit over graveyards and come out at dusk (life.js).
- [x] T020 **Magic motes** twinkle over enchanted, crystal, rainbow, sweets and clouds maps (life.js).
- [x] T021 **Heat haze** shimmers over the furnace and the dunes (life.js).
- [x] T022 **Ground mist** creeps over swamp, graveyard and shroom maps (life.js).

### Shorts: the picture
- [x] T023 **The sun in the lens**: a soft warm glare and lens ghosts (atmos.js glare).
- [x] T024 **Halation** on the bloom (post.js).
- [x] T025 **Sharper picture**: unsharp mask in the encode (post.js).
- [x] T026 **Base damage stages** (already there: six stages of cracks, scorch, rubble, fire and smoke in td-draw drawBase).
- [x] T027 **Path wear**: the ground darkens a little under the attackers every fifth of a second, so the busiest stretches end up worn (td-draw drawLiveDecor).
- [x] T028 **Footprints** along the path in snow and sand (engine.js footprints, Tower's snow/dunes/beach/pyramid/frozen maps).
- [x] T029 **Tower recoil** on every shot (already there: tw.kick).
- [x] T030 **Shot trails**: smoke behind cannonballs, shells and grenades, embers behind fireballs (engine.js lobs; arrows already streak).
- [x] T031 **Build dust** when a tower lands (already there: td.js drops it in with dust and a thud).
- [x] T032 **Boss tremor** rings under a moving boss's steps.

### Shorts: UI
- [x] T033 **Gold +N pop** by the counter as the coins land.
- [x] T034 **Wave bar** under NEXT: how much of the newest wave is still to come or standing.
- [x] T035 **Boss bar** across the top while a boss is on the map (already there: drawBossBar).
- [x] T036 **Tower stars**: a gold star per 10 kills on each tower's portrait (up to 5).
- [x] T037 **Base bar quarters** on the scoreboard bar and the base's own bar.
- [x] T038 **Readable numbers** on a soft shadow (the shared engine's floating words).
- [x] T039 **Notice icons** by kind on the cards.
- [x] T040 **Final seconds**: the clock turns gold and pulses in the last 6 s before the cliffhanger.

### Shorts: logic (rules, off = old seeds unchanged)
- [x] T041 **Boss focus**: a boss most of the way to the base comes first (rules.tdLogic.boss).
- [x] T042 **Smart splash**: splash towers aim where the crowd is thickest (rules.tdLogic.splash).
- [x] T043 **Slow first**: frost towers prefer enemies not slowed yet (rules.tdLogic.slow).
- [x] T044 **Leaker priority**: an attacker most of the way down its path is never left for later (rules.tdLogic.leak).
- [x] T045 **Spread out** (already there: walkers make room on the path and roomTick eases any overlap apart).
- [x] T046 **Hurry at the end** of a broken wave: its last two hurry for the base (rules.tdLogic.hurry).

### Shorts: sound (shared)
- [x] T047 **Rain** on the sound bed when it rains (ambience.js).
- [x] T048 **Distant thunder** rolls on stormy battles (ambience.js).
- [x] T049 **Owls** at night and **frogs** in swamps (ambience.js).
- [x] T050 **Wind gusts** that swell and die back instead of a steady wind (ambience.js).
- [x] T051 **More birdsong**: a warbling trill and a two-note whistle in the woods (ambience.js).
- [x] T052 **Glue**: a gentle bus compressor before the limiter, so the music, effects and voice sit together (master.js).

### Shorts: Easter eggs (eggs.js, shared)
- [x] T053 **Ducklings** follow the golden duck in a little line (eggs.js).
- [x] T054 **A fox** peeks out of a bush, ducks down and blinks (eggs.js).
- [x] T055 **A mole** pops out of its molehill and sniffs (eggs.js).
- [x] T056 **A snowman** on snow maps and anywhere in December (eggs.js).
- [x] T057 **A campfire** with a marshmallow toasting on a stick (eggs.js).
- [x] T058 **A picnic**: a checked blanket, a basket, an apple (eggs.js).
- [x] T059 **A friendly ghost** that fades in and out, on night battles (eggs.js).
- [x] T060 **GG** spelled out in pebbles (eggs.js).

### Longs (long.js, broadcast.js: shared)
- [x] T061 **COMING UP**: the long opens on up to three of its own big moments (never the last phase, never the result), each with a COMING UP tag and a flash, then the title card (long.js).
- [x] T062 **Next siege countdown**: the outro says NEXT SIEGE IN 3 DAYS (rules.long.everyDays) (long.js).
- [x] T063 **Mid-roll subscribe**: a SUBSCRIBE FOR THE NEXT WAR pill with a ringing bell slides into the battlefield's corner at about 40% of the battle, once, for 4.5 s (broadcast.js).
- [x] T064 **FINAL PHASE**: the last chapter band says FINAL PHASE in red (broadcast.js).
- [x] T065 **Boss lower third**: a boss wave's BIG MOMENT band now carries a horned icon (broadcast.js).
- [x] T066 **Phase sweep**: a soft light sweeps across the battlefield as each chapter starts (broadcast.js).
- [x] T067 **Crowd roar** swells under each big moment's lower third (ambience.js crowd, render.js).
- [x] T068 **LEAD CHANGE!** flashes on the strength graph when the lead changes hands (broadcast.js).
- [x] T069 **Lower-third icons**: skull, crown, crossed swords, dagger or horns by the kind of moment (broadcast.js).
- [x] T070 **Turning points**: a little flag on the graph at every change of lead, in the new leader's colour (broadcast.js).
- [x] T071 **Momentum arrow** at the graph's live end, in the colour of the side gaining (broadcast.js).
- [x] T072 **Late clock**: the header clock warms to gold in the battle's last tenth (broadcast.js).
- [x] T073 The living world (life.js) on the long's battlefield too.
- [x] T074 Five Easter eggs in the long, from the bigger pool (eggs.js).
- [x] T075 The place's ambience, rain, thunder and the crowd under the whole long (ambience.js).
- [x] T076 Multi-kills, the hero tag's kills and PERFECT WAVE! in the long too.
- [x] T077 **Thumbnail punch-up**: more colour and contrast in the picture, a glow on the big words (long.js).
- [x] T078 **Thumbnail arrow**: a bold red arrow from the words to the picture (long.js).
- [x] T079 **More titles**: four new title patterns (long.js).
- [x] T080 **Description hook**: the first line asks the viewer to pick before watching (long.js).
- [x] T081 **Emoji chapters**: each chapter gets an emoji that fits it (long.js).
- [x] T082 **Hashtags**: #strategy added to the long's hashtags (long.js).
- [x] T083 **Tags**: five more search tags for long-form videos (long.js).
- [x] T084 **Side card pulse**: a card's rim flashes red when its side loses a tenth or more in a second (broadcast.js).
- [x] T085 **Chapter band shine**: a light streak runs across each chapter band as it lands (broadcast.js).
- [x] T086 **Graph glow**: the graph's line glows and its live end pulses (broadcast.js).
- [x] T087 **Big-moment push**: the battlefield pushes in 3% while a big moment's band is up (broadcast.js).
- [x] T088 **COMING UP starts mid-action**: each clip starts 0.8 s before its moment, with a white flash into it (long.js).
- [x] T089 **Click-free joins**: every COMING UP clip fades its sound in and out (long.js).
- [x] T090 **Cleaner encode**: the long is encoded at CRF 17 (long.js).
- [x] T091 **Sharper picture**: a light unsharp mask in the encode (post.js).
- [x] T092 **Halation and the sun in the lens** in the long too (post.js, atmos.js).
- [x] T093 **Result build-up**: a drum roll into the result card (ambience.js drumroll).
- [x] T094 **Halfway recap** with the true numbers so far: base, towers, waves, attackers left, defeated, towers lost.
- [x] T095 **Title card polish**: the sides land with dust and a ground shake (shared long.js).
- [x] T096 **Ambient crowd** murmur under the whole long (ambience.js murmur).
- [x] T097 **Clearer side colours**: one colour per side everywhere (shared broadcast.js sideCol).
- [x] T098 **Act recap cards** at each new act: what the base lost, attackers defeated, towers lost (true numbers).
- [x] T099 **Replay of the biggest moment** of the first half, at half speed (shared broadcast.js).
- [x] T100 **End-screen pointer**: NEWEST VIDEO / PICKED FOR YOU tiles with WATCH THIS NEXT pointers (set the elements in YouTube Studio).

### New ideas (2026-12-07, after the 300)
- [x] T101 **FIRST BLOOD!** over the first fallen attacker, with a sting (shared engine).
- [x] T102 **Path chevrons** flow along every path in the first seconds, so the route reads at a glance.
- [x] T103 **The keep's banner** slides down its pole as the base loses health.
- [x] T104 **OVERKILL!** on a blow worth four times the victim's health (shared engine).
- [x] T105 **Blood trails** behind badly wounded attackers (shared engine).
- [x] T106 **FINAL STATS** tiles under the long's result card: waves, defeated, towers built, destroyed, upgrades.

### The fix-up (2026-12-08)
- [x] T107 **Camera moves start gently** (shared Director).
- [x] T108 **Walking and running** (shared engine).
- [x] T109 **The builders**: whole little people walking, running, hammering and strolling home.
- [x] T110 **The boss talks**: its taunt, a line at half health and its last words, heard in its own voice.
- [x] T111 **A clearer, richer narrator** (commentary.js).
- [x] T112 **No black bars in the intro** (coldopen.js).
- [x] T113 **Map-matched music**: the newer themes (spooky, heroic, shanty, cosmic, rainbow, candy, sky, jungle) on the maps they fit.
- [x] T114 **A living backdrop** (shared engine).
- [x] T115 **Renders back to speed** (shared engine, atmos.js).

---

## Territory Clash (R001-R109): 109 done

### Shorts: hook and retention
- [x] R001 **Rank arrows**: a green ▲ or red ▼ by a kingdom's count in the HUD when it moves up or down the table (tc-draw.js).
- [x] R002 **Rewatch prompt**: late in the fight the fun lane asks HOW MANY EGGS DID YOU FIND? (render.js prompts; no number, since not every egg is always on screen).
- [x] R003 **Heartbeat** under the music while the top two kingdoms are within a land or two late on (ambience.js, rules.tension).
- [x] R004 **UNDER SIEGE** tag under a capital while enemy troops on their way outnumber its garrison two to one (12 or more).
- [x] R005 **NECK AND NECK** seal on the scoreboard's bottom edge when the top two are level or one hold apart late on (steps aside for notices).
- [x] R006 **More hooks** for the cold open (coldopen.js).
- [x] R007 **Fallen kingdom**: its name is struck through as it greys out, under its gravestone.
- [x] R008 **End card question**: the top two kingdoms by name over WHO RULES?! (cliffhanger.js `pick`).

### Shorts: a living island (life.js, shared)
- [x] R009 **Seagulls** glide over sea and land, their shadows below (life.js).
- [x] R010 **Birds** cross the island now and then (life.js).
- [x] R011 **Butterflies** over Thornvale's and Goldmarch's meadows (life.js).
- [x] R012 **Fireflies** at dusk, and over Duskfen all the time (life.js).
- [x] R013 **Wind over the grass**: bright waves rolling across the island (life.js).
- [x] R014 **Dandelion seeds** over the land (life.js).
- [x] R015 **Gold motes** over Goldmarch (life.js).
- [x] R016 **Marsh mist** over Duskfen and Saltreach (life.js).
- [x] R017 **Embers** over Ashen (life.js).
- [x] R018 **Leaves** blowing off the woods of Thornvale and Ashen (life.js).
- [x] R019 **Bats** over Duskfen, and at dusk (life.js).
- [x] R020 **Dragonflies** over Saltreach's marshes (life.js).
- [x] R021 **Fish** leap out of the sea now and then, with splashes (life.js).
- [x] R022 **Whitecaps** come and go on the open sea (life.js).

### Shorts: the island
- [x] R023 **Ships**: little sailing ships with wakes sail in lanes round the island (life.js, under the land).
- [x] R024 **Chimney smoke** from every lived-in town, farm and capital, leaning with the wind (tc-draw.js).
- [x] R025 **Lighthouse** on a rock off the upper-right shore: its lamp blinks, and at dusk its beam sweeps the sea (tc-draw.js).
- [x] R026 **The sun in the lens**: a soft warm glare and lens ghosts (atmos.js glare).
- [x] R027 **Halation** on the bloom (post.js).
- [x] R028 **Sharper picture**: unsharp mask in the encode (post.js).
- [x] R029 **Marching dust** behind the columns on land.
- [x] R030 **Town lights**: as dusk falls, lived-in towns light their windows (tc-draw.js).
- [x] R031 **Capital glint**: each capital's crown glints every few seconds (tc-draw.js).
- [x] R032 **Shore foam swells** with the waves (already there: the surf's width and brightness breathe with the swell).

### Shorts: UI
- [x] R033 **Count deltas** (+N / -N) float up by a hold when its count swings by 8 or more.
- [x] R034 **Readable counts** on a soft shadow.
- [x] R035 **Notice icons** by kind on the ribbon: a crown, a skull, a dagger.
- [x] R036 **Final seconds** (already there: the clock turns red under 10 s and beats each second in the last 5).
- [x] R037 **HUD rows** (kept fixed on purpose: the columns never reorder, so nothing jumps; the ▲▼ arrows show the moves).
- [x] R038 **Capital banners** in the kingdom's colours, waving in the wind.
- [x] R039 **Capture ripple** rings in the new owner's colour.
- [x] R040 **Leader's share** (%) written on its stretch of the land bar.

### Shorts: logic (rules, off = old seeds unchanged)
- [x] R041 **Guard the crown**: neighbours rush help to a capital sooner and harder (rules.logic.crown).
- [x] R042 **Finish them**: a rival down to its last two holds is worth more (rules.logic.finish).
- [x] R043 **No suicide runs** (already there: a kingdom only attacks when it sends more than the hold needs plus a margin).
- [x] R044 **Border walls** (already there: troops in safe holds march to the front).
- [x] R045 **Rest and recover** (already there: a move leaves a quarter behind to regrow in the safe holds).
- [x] R046 **Revenge** on whoever took the capital (rules.logic.revenge).

### Shorts: sound (shared)
- [x] R047 **Seagull cries** over the sea bed (ambience.js).
- [x] R048 **Distant thunder** on rainy and Ashen islands (ambience.js).
- [x] R049 **Owls** at dusk and on Duskfen (ambience.js).
- [x] R050 **Frogs** on Saltreach and Duskfen (ambience.js).
- [x] R051 **Rain** on the sound bed when it rains (ambience.js).
- [x] R052 **Glue** compression before the limiter (master.js).

### Shorts: Easter eggs at sea (eggs.js, shared)
- [x] R053 **A whale** whose tail lifts and whose spout blows (eggs.js).
- [x] R054 **A rubber ring** bobbing on the waves (eggs.js).
- [x] R055 **A tiny lighthouse** on a rock, its beam sweeping (eggs.js).
- [x] R056 **Ducklings** follow the golden duck (eggs.js).
- [x] R057 **A shark fin** cutting slowly across the sea (eggs.js).
- [x] R058 **A snowman on an iceberg** in December (eggs.js `berg`, at sea).
- [x] R059 **A ghost ship** at night (eggs.js).
- [x] R060 **A friendly ghost** at night (eggs.js).

### Longs (long.js, broadcast.js: shared)
- [x] R061 **COMING UP**: the long opens on up to three of its own big moments (never the last phase, never the result), each with a COMING UP tag and a flash, then the title card (long.js).
- [x] R062 **Next war countdown**: the outro says NEXT WAR IN 3 DAYS (rules.long.everyDays) (long.js).
- [x] R063 **Mid-roll subscribe**: a SUBSCRIBE FOR THE NEXT WAR pill with a ringing bell slides into the battlefield's corner at about 40% of the battle, once, for 4.5 s (broadcast.js).
- [x] R064 **FINAL PHASE**: the last chapter band says FINAL PHASE in red (broadcast.js).
- [x] R065 **Kingdom falls** gets a skull or crown icon in its lower third (broadcast.js).
- [x] R066 **Phase sweep**: a soft light sweeps across the battlefield as each chapter starts (broadcast.js).
- [x] R067 **Crowd roar** swells under each big moment's lower third (ambience.js crowd, render.js).
- [x] R068 **LEAD CHANGE!** flashes on the strength graph when the lead changes hands (broadcast.js).
- [x] R069 **Lower-third icons**: skull, crown, crossed swords, dagger or horns by the kind of moment (broadcast.js).
- [x] R070 **Turning points**: a little flag on the graph at every change of lead, in the new leader's colour (broadcast.js).
- [x] R071 **Momentum arrow** at the graph's live end, in the colour of the side gaining (broadcast.js).
- [x] R072 **Late clock**: the header clock warms to gold in the battle's last tenth (broadcast.js).
- [x] R073 The living world (life.js) on the long's battlefield too.
- [x] R074 Five Easter eggs in the long, from the bigger pool (eggs.js).
- [x] R075 The place's ambience, rain, thunder and the crowd under the whole long (ambience.js).
- [x] R076 Ships, chimney smoke, the lighthouse and rank arrows in the long too (tc-draw.js; the long has no HUD, so the arrows stay in the Shorts).
- [x] R077 **Thumbnail punch-up**: more colour and contrast in the picture, a glow on the big words (long.js).
- [x] R078 **Thumbnail arrow**: a bold red arrow from the words to the picture (long.js).
- [x] R079 **More titles**: four new title patterns (long.js).
- [x] R080 **Description hook**: the first line asks the viewer to pick before watching (long.js).
- [x] R081 **Emoji chapters**: each chapter gets an emoji that fits it (long.js).
- [x] R082 **Hashtags**: #strategy added to the long's hashtags (long.js).
- [x] R083 **Tags**: five more search tags for long-form videos (long.js).
- [x] R084 **Side card pulse**: a card's rim flashes red when its side loses a tenth or more in a second (broadcast.js).
- [x] R085 **Chapter band shine**: a light streak runs across each chapter band as it lands (broadcast.js).
- [x] R086 **Graph glow**: the graph's line glows and its live end pulses (broadcast.js).
- [x] R087 **Big-moment push**: the battlefield pushes in 3% while a big moment's band is up (broadcast.js).
- [x] R088 **COMING UP starts mid-action**: each clip starts 0.8 s before its moment, with a white flash into it (long.js).
- [x] R089 **Click-free joins**: every COMING UP clip fades its sound in and out (long.js).
- [x] R090 **Cleaner encode**: the long is encoded at CRF 17 (long.js).
- [x] R091 **Sharper picture**: a light unsharp mask in the encode (post.js).
- [x] R092 **Halation and the sun in the lens** in the long too (post.js, atmos.js).
- [x] R093 **Result build-up**: a drum roll into the result card (ambience.js drumroll).
- [x] R094 **Halfway recap** with the true numbers so far: kingdoms standing, the leader, how many times the land changed hands.
- [x] R095 **Title card polish**: the sides land with dust and a ground shake (shared long.js).
- [x] R096 **Ambient crowd** murmur under the whole long (ambience.js murmur).
- [x] R097 **Clearer side colours**: one colour per side everywhere (shared broadcast.js sideCol).
- [x] R098 **Kingdom recap cards** at each chapter: who gained and who lost the most land in the last phase.
- [x] R099 **Replay of the biggest moment** of the first half, at half speed (shared broadcast.js).
- [x] R100 **End-screen pointer**: NEWEST VIDEO / PICKED FOR YOU tiles with WATCH THIS NEXT pointers (set the elements in YouTube Studio).

### New ideas (2026-12-07, after the 300)
- [x] R101 **x3 ON A ROLL!** over the latest of three or more holds a kingdom took from rivals within 6 s.
- [x] R102 **Smouldering holds**: a hold taken from a rival smokes for a few seconds.
- [x] R103 **Crown topple**: a fallen capital's old crown tumbles off as the new one takes its place.
- [x] R104 **FINAL STATS** tiles under the long's result card: holds held, land changed hands, capitals fell, kingdoms fell.

### The fix-up (2026-12-08)
- [x] R105 **Champions talk** in their own voices, with speech bubbles.
- [x] R106 **A clearer, richer narrator** (commentary.js).
- [x] R107 **Map-matched, humanised music** (the shared music.js now has the themes Territory asked for).
- [x] R108 **Tilt-shift**: the far sea softly out of focus, the island in focus.
- [x] R109 **Renders back to speed**: the troop counts' shadow is no longer a blur.

---
