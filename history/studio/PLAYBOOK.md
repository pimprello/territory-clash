# Playbook: what makes people stop, stay and come back

Read this before every script and every board. The manager (`MANAGER.md`) keeps it up to date three times a day: a rule stays only while the numbers agree with it.
Where a rule here and an older rule disagree, Rellz's own words win, then this file, then the rest.

Status: **new** = in force, not proven on our channel yet. **works** / **dropped** = decided with our own numbers (see Tests at the bottom).

## What the numbers say (29 Dec 2026, morning)

- Ours: 18 Shorts and 6 longs, 227 views, 2 likes, 0 comments, 2 subscribers. The middle Short older than a day has 6 views. All of it is the old look.
- The same hours, other people: 269 history Shorts published 27 Dec between 06:00 and 15:00 had a middle of 1,097 views a day later. Brand-new channels with under 10 subscribers: 460. So YouTube is hardly showing ours to anyone yet. Too few people have seen them to judge any single video.
- YouTube still files the channel under "strategy video game" and "puzzle video game", left over from the game that was here before.
- 26 small history channels that took off, 883 Shorts: they post 0.7 a day (the busiest 3), a Short is about 60 seconds, and one Short in seven gets 5 times the channel's usual views.

- The newest Shorts of the 32 channels we follow: titles with How or Why reached 5 times their channel's usual views in 71 of 424 (17%), the rest in 82 of 693 (12%). A small lead, not a law. The biggest on small channels show how one physical thing works (a wolf trap, a castle wall, a Roman camp).

**YouTube Studio, 22 to 28 Dec (from Rellz):** all Shorts of the channel together: 24.5% stayed, 75.5% swiped away. Day by day (read off the curve) the old game had about 14 to 20%, the history Shorts 28% on 26 Dec, 45% on the 27th, 47% on the 28th. Other people's figures: the best Shorts keep 70 to 90%, under 60% rarely does well (5,400 Shorts, 2023; YouTube itself names no number). And on 28 Dec all Shorts together had only about 40 views. So both are true: we are hardly shown, AND half of those who do see us swipe. The opening is the first thing to mend. Goal: 60%, then 70%.

## A. The first second

- **A0 (new).** The first second is the only one that decides. Three openings are drawn for every film and shown to the Viewer as pictures without words; the one that makes him ask something wins. A calm wide view with somebody looking at something is not an opening: put the camera where it is dangerous, too big or too close, and let it move at once, with a sound that doesn't fit the picture.

- **A1 (new).** Open on the strangest picture in the story, already moving, filling the frame: the meteor hitting, the hand holding the dagger, the nose with no beard. Never a person standing still and looking at us. A stranger with the sound off can say what is going on.
- **A2 (new).** The first sentence is the odd thing itself, 10 words at most, finished by 3.0 seconds. No date, no name nobody knows, no "In 1925".
- **A3 (new).** Never give the answer away in the title, the thumbnail or the first sentence. "King Tut had a dagger that came from outer space" kills "So where did they get it?" twenty seconds later. Say: "The most valuable thing in King Tut's tomb was not gold."
- **A4 (new).** By second 5 the viewer knows which question gets answered, and it is answered only in the last 5 seconds.

## B. The middle

- **B1 (new).** A new picture every 2 seconds, never the same layout twice in a row, none longer than 4 seconds (the one big pause may be). Moving an arm in the same scene is not a new picture.
- **B2 (new).** People are big: 45% of the height of the frame or more, cut off at the knees by the caption if needed. Feelings get a face that fills the frame. In the Shorts so far people are 27% tall and the top half is empty sky.
- **B3 (new).** The planet with the bunting stays for travelling between places, not parked under every scene. The bottom fifth is hidden by YouTube's own buttons and title anyway: let the scene itself run down there.
- **B4 (new).** Every line follows from the last one with "but" or "so". No list of facts. One year at most is said out loud, the rest are small signs.
- **B5 (new).** At two thirds something turns round: what you believed until now was wrong.
- **B6 (new).** Talk to "you". The narrator has opinions and says them ("Idiots."). One comparison with today, one real joke. Sad subjects: no jokes, but still "you".
- **B8 (new).** Not a machine: of our first ten scripts all ten had a question in line 2, five began with "This", six times came "...? No.", half of all lines began with So, But or And, and she laughed 26 times (the Viewer counted, 28 Dec). Now: one laugh and one "...? No." a video, no first word that one of the last three videos had, So/But/And only where the line doesn't stand without it. `voice/check.py` counts it; run it before anything is drawn.
- **B9 (new).** Nothing that sounds like school: no "historians think", no letter from a king without a name, no photo the viewer "may know". If a line can go without anybody missing it, it goes.
- **B7 (new).** Show how it works: cutaways, hands at work, things coming apart. "How ..." is the strongest title in our field.

**Shots to choose from, so that no two in a row are alike:** a huge thing (70% of the width, falling, turning, breaking) · a face · hands doing something · a cutaway of a building, ship or body · from above, a table or a map with things sliding over it · a giant and a tiny one · from behind, over a shoulder or a crowd · two halves, then and now · through your own eyes (a helmet, a keyhole, your own hands) · a chase with the ground flying past · black paper shapes in front of a light · one huge number with the thing it counts.

## C. The end

- **C0 (new).** The strongest consequence comes last, right before the last question. (The glue on King Tut's beard: the court comes at the end, not in the middle. After it nobody stays.)
- **C1 (new).** The answer lands in the last 5 seconds and the film stops within half a second of the last word.
- **C2.** Loop: the last sentence opens the story again (rule from Rellz, 23 Dec). Comments ending: a choice with two sides people argue about ("genius or thief?"), never "what do you think?".
- **C3 (new).** Read only the first line and the last two. If the end does not answer the beginning, rewrite before anything is drawn. And what the title promises has to carry the middle: a title about a hotel can't have a middle about shops (`manage.py state` prints these lines side by side).

## D. Never a template

YouTube's spam rules name channels that use AI tools for large numbers of similar videos with the same music and repeated pictures, each reading out a script. They can close a channel for it. So:

- **D1 (new).** No two videos in a row share the kind of story, the first shot, the main colours or the kind of scene changes. What stays the same is the paper, the voice and the fox.
- **D2.** A video that was deleted is never uploaded again, on any channel.
- **D4 (new, taste, no number behind it yet).** Counted on 29 Dec in five finished films: 41 of 166 pictures stand in front of striped sun rays instead of a real place (the parcel girl 11, the crown 12, the warship only 4, and the warship feels most like a place). Three at most a film. Eggs lie on the post office counter, a number is scratched into a tent post. `watch.py` counts them.
- **D5 (new).** Mostly plain cuts. The ray burst, the burning hole, the torn edge and the falling card come once each at most, and only where something really bursts, burns, tears or falls (the Roman film had 13 of them).
- **D6 (new).** Thumbnails: a real place behind the hero (Rellz's own rule of 24 Dec). All eight new ones have the rays, seven end in "?!". The arrow and the two colours of the words stay, they are his. No two neighbours in one main colour.

## E. Stories and titles

- **E1 (new).** Take turns: **How did they really ...** (how Romans washed their clothes, how a castle trapped you at its own door) · **one person's strange true story** (he walked 1,600 miles for a haircut) · **Why ...** (why nobody ever took India) · **What if you ...** (you wake up in the Roman army) · **the thing everybody gets wrong**. Famous names alone do not carry a Short.
- **E2 (new).** A good subject is strange, physical, and clear to someone who knows no history.
- **E3 (new).** Titles of 36 to 60 letters, plain words, one emoji is fine. **No words in capitals**: in our field 7% of those titles did 5 times the usual, against 15% without. Titles that start with "How" 21%, with "The" 8%, under 36 letters 9%. The two hashtags at the end make no difference, so they stay (Rellz, 27 Dec).

- **E5 (new).** What the title promises must be what we see in the middle too: a film about a hotel shows the screws under the hotel, not under the shops next door.
- **E4 (new).** Every script names its sources, and the claim people will not believe has two that don't copy each other. One wrong detail in the comments costs more than a dull line.

## F. The voice

- **F1 (new).** The narrator is a character of our own, not the stock voice that thousands of channels use (Rellz, 28 Dec: "make the voice ... different and unique. Because right now it's just a generic female voice"). How to get it: `voice/README.md`.
- **F2.** She acts every line (`act` in script.json). Clear words come first.

## G. Pace

- **G1 (new).** One Short a day at 17:00 and a long after every third Short at 12:00, London time (Rellz, 28 Dec: "I think we upload too many videos a day"). The time this frees goes into each video: write three openings, board them all, film the best one.
- **G2.** The strongest finished video goes first (`rank` in `history/queue.json`, the lowest number goes first). Loop endings and comments endings take turns.
- **G3 (new).** A film that isn't ready doesn't go up. An old version never takes the place of its remake, and a day without a Short costs nothing.

## H. Nothing lies on top of what it shouldn't (Rellz, 29 Dec)

Look at every `layers_*.jpg` before a film goes into the library; found in the dancing plague of 29 Dec, each one is a rule now:

- **H1.** Captions stay between x 90 and x 860. YouTube's like and comment buttons lie on everything right of that: "dances", "neighbours" and "drums" ended at x 936, under the buttons. `watch.py` measures it.
- **H2.** Who stands, stands ON something. The dancers hung a hand's height above their own stage; tiny people stood on the sleeves of the doctor and the saint. Feet touch the board, the ground or an open hand, and the shadow starts at the feet.
- **H3.** Two people never melt into one: no face touches another face, no arm lies over somebody else's face or body unless they really hold on to each other. Crowds: every head in the first two rows is free.
- **H4.** A body holds together at the waist, neck and wrist in every pose, above all while it leans or dances (the woman's skirt hung beside her waist at 9 to 11 s).
- **H5.** Two solid things never go through each other (the drumsticks crossed like one piece). They meet, stop and bounce.
- **H6.** No holes: the background is closed behind every gap (the yellow block between the houses at 12 s).
- **H7.** A caption never covers feet that dance, hands that do something, or a small person. Move the action up, not the caption down.
- **H8.** Signs and answers (STAY, RUN) keep their own free sky for the whole shot. When something rises or drives into them, the sign leaves first (the hotel, 48.6 s: both signs lay on the guests' faces).

## I. More real, still paper (Rellz, 29 Dec)

The paper look and the faces of the characters stay. What gets more real is everything round them:

- **I1.** Weight: a step begins in the hip, knees bend, the body sinks when a foot lands, things that fall bounce once, cloth and hair follow half a beat later.
- **I2.** Size: a candle is as big as a hand, a door is a head higher than a person, a loaf fits under an arm. Giants only when the story needs one.
- **I3.** One light a scene. Everything is lit from there and every shadow falls away from it and has the shape of the thing that throws it. Darker where things touch the ground.
- **I4.** The right things of that year and place: clothes, hats, tools, houses, looked up, not guessed. No peaked caps before 1800.
  Found on 29 Dec: fir trees on a jungle coast (warship, 2.6 and 25 s), timbered houses from the Alps and tower blocks in the Chicago of 1855 (hotel, 11 to 19 and 25 s). A background from the library is only right when place AND century fit.
- **I4b.** A costume belongs to one film. The girl with the stamps (1914) wears the same white bonnet with the blue band as the dancing woman of 1518, in the film and on the thumbnail, two days apart: it looks like the same video again.
- **I4c.** One person, one face, from the first picture to the last: same beard, hair and nose, and nobody else in the film looks like that (the crown: Blood has a moustache at 21 and 47 s and none in between, and the king has the same one).
- **I5.** Real stuff behaves like itself: water moves, metal shines, smoke rises, breath shows in the cold, mud sticks.
- **I6.** Once a film, close to the end, the real thing itself, drawn as exactly as we can after the original: the beard coin, the ship under its trees, the stamps on the coat. A small sign says REAL. People stay because it is true, so show them. Only things that still exist or were photographed; never a guess. The sign FROM THE REAL PHOTO, REAL PHOTO or DRAWN FROM A REAL PICTURE only when the original lay beside the drawing and it has the same view, the same things in the same places (warship, 48 s on 29 Dec: our own cartoon island in brown). Otherwise no sign.
- **I7.** The sound of the place under the voice: cobbles, wood, crowd, wind. Quiet.

## J. Why nobody subscribes, and what to do (29 Dec)

- The number first: on 19 small history channels like ours the middle one gets one subscriber for about 1,300 views (`rivals.json`: all subscribers divided by all views). We have 233 views and 2 subscribers. So it is not the subscribe button, it is the views. One Short that is shown to 10,000 people brings about eight.
- Still, a reason to come back costs nothing: **J1.** films with a loop ending carry a small paper sign in the top third for the last 2 to 3 seconds: NEXT: and the next strange story in at most five words (NEXT: THE GIRL SENT BY POST). Never spoken, never over a face, no extra second, and only a story whose film comes next. **J2.** The same narrator, the paper look and the hidden fox in every film: whoever sees three knows the channel. **J3.** Never "like and subscribe".
- Check on 11 January: subscribers per 1,000 views against 0.75, the middle of those channels.

## K. How to tell it: what research says (29 Dec)

Read as hints, not laws: nearly all of it was measured on films, articles and radio, not on Shorts, and most effects are small. What our own numbers say wins.

- **K1.** *Stay with one thing first, speed up later.* In about 42,000 films and 10,578 TV episodes those were liked better whose neighbouring passages were close together at the start and far apart at the end (a link, not a proof). So: until about second 12 one person, one place, one question, seen from new sides; new places and turns come faster and faster after that. A new picture every 2 seconds is still right, a new subject every 2 seconds is not.
- **K2.** *Let them guess.* We are most curious when we half know something, and more so when we have possible answers in mind. So give two answers before the true one and let them fall (Poison? A curse?), the first by second 10.
- **K3.** *Worry holds, sadness lets go.* The same article was read to the end by 80% when it was worded anxiously, 71% angrily, 52% sadly. So say what may still go wrong, not what was lost. At most one sad line a film.
- **K4.** *Show the danger before the hero sees it.* While suspense rises the brain narrows to the middle of the picture. So the danger is seen early, in the middle, and the way out late.
- **K5.** *Wonder, worry and anger get passed on, sadness does not* (about 7,000 newspaper articles). The last picture is one you want to show somebody.
- **K6.** *Three faces, not ten.* In an animated film with one to ten close-ups people thought most about what the character feels with three. So three frame-filling faces of the MAIN person, at the turns. The other close shots are hands and things.
- **K7.** No fixed three-act form: across 40,000 stories, sticking to the usual form had nothing to do with being popular.

## L. Cinema, sometimes (Rellz, 29 Dec)

Three to five shots a film, not all of them, and never the same one two films running. The first shot is one of them. It stays paper: light, lens and camera change, not the drawing.

- **L1.** Light tells the story: one lamp in the dark, light from behind through smoke, a gate that opens and lets the light in, long shadows that arrive before the person.
- **L2.** The camera has a place: a child's height, the bottom of a boat, over a shoulder, behind a keyhole. Low makes things mighty, high makes people small.
- **L3.** Depth: something dark and out of focus in front, the story behind it, haze far away. Focus moves once from one to the other.
- **L4.** One move with a reason: slowly closer while something dawns on somebody, slowly up to show how big it is. Otherwise the camera stands.
- **L5.** Once a film a wide picture that is held for up to 3 seconds and in which something tiny moves. It is the pause.

## M. Sounds that mean something (Rellz, 29 Dec)

- **M1.** Every film has ONE sound idea, written in the script (`sound_idea`): a sound that is part of the story, comes back and changes (a ship engine under birdsong; a murmur that grows into a roar). `film_idea` is the same for the pictures. `voice/check.py` asks for both.
- **M2.** Hear it before you see it: the sound of the next scene starts up to half a second early.
- **M3.** Whose ears? Dull inside a helmet, under water, behind a door; wide open when we step out.
- **M4.** Silence is the strongest effect: everything out for 0.4 seconds before the biggest line. Once.
  Measured on 29 Dec: not one of the five finished films had it, the music or the place always ran on. `watch.py` now looks for it (0.35 s, 16 dB under the rest).
- **M5.** A second voice makes people listen up, again and again; jingles and effects wear off when they repeat. So one line a film, one that somebody in the story says, comes from that person, with a voice clearly higher or lower than hers.
- **M6.** No sound without a reason: music and effects that had nothing to do with the matter made people understand and remember less. If a sound can't be named in one word ("razor", "wheels"), it goes. Under a line with a key word the music goes down.

## N. What two channels do that took off just now (Rellz's links, 29 Dec)

Counted with the YouTube Data API (all their Shorts, titles, descriptions, top comments). Nobody of us has watched the pictures themselves. We learn the way they build a story; their stories, words and figures are theirs, so never one of theirs again.

**Zelva** (@zelvastudio): 24 Shorts since 17 November, 18.2 million views, 55,400 subscribers, that is one subscriber for 329 views (the middle of channels like ours: 1,300). True stories of one person. The middle Short is 100 seconds long (77 to 141, one of 200).
**Oddly Deep Daily** (@oddlydeepdaily): one Short a day. Five in a row had 800 to 2,700 views, the sixth had 1.37 million, the next ones 3,000 to 43,000. So five flops say little; the next one can be the one.

- **N1.** *Somebody who acts beats somebody who suffers.* I split Zelva's 24 by hand: ten in which a person outwits somebody or saves people with an idea had a middle of about 1.1 million, the other fourteen about 0.1 million (burned alive, eaten by maggots, survived an execution). His early ones had more views anyway, so it is a hint. Our stories: one person, one impossible spot, one clever move, and the strong one pays for it.
- **N2.** *The title is a contradiction with a person in it:* He Paid To Feed His Killers. Why Millions Cheer a Real Killer. 36 to 60 letters, and the reader asks "why would he?".
- **N3.** *Lay it down early, use it late.* In the dog story the man feeds the dogs for ten days, and only at the end do we see what for. One small thing in the first third (a hat, a bed sheet) must decide the end.
- **N4.** *The strong one gets surer, the hero stays calm and explains nothing.* Then the turn, shown and not explained, and no moral after it. (Also the advice in revid.ai's guide to such Shorts.)
- **N5.** *People write when they can take sides:* was he a killer or an avenger, was it her fault or the king's, were the orphans brave or forced? The best comments argue about right and wrong or about "is that true?". So the last question is about right and wrong or "would you have dared?", and what is not certain is said openly in the description.
- **N6.** *The description talks:* first one or two honest sentences about the story, then "Here is the whole story" with names, place and date, then the sources. She may have an opinion; she never invents a life of her own.
- **N7.** *Everyday money and tricks travel far* (a hot dog for ten dollars). Once in ten films: the history of a trick everybody knows (the first shop that ..., why prices end in 99).

## Tests

One line per change, so that we learn from every video. `check` is the day the manager decides.

| # | What changed | From video | Expected | Check | Result |
| --- | --- | --- | --- | --- | --- |
| T1 | **The relaunch, all of it together:** one Short a day, the new look, the new voice, openings by A1 to A4, scripts by B8 and B9, new titles | dancing-plague-1518 (29 Dec) | the middle of the first five, 24 hours after each went up, is at least a quarter of what other channels under 100 subscribers get for history Shorts from the same hours (`numbers` prints that bar; 28 Dec: a quarter of 360, 29 Dec: a quarter of 671) | first look when three new-look Shorts have a full day, decision when five have (counted in films, not dates; 1 and 4 Jan 2027 at the earliest) | |

The dancing plague was first loaded with the older recording (28 Dec, 22:10). If that version is the one that goes up, it counts for the look and the voice, not for the script.

| T2 | **Longer:** one true story of about 90 seconds, one person, built by N1 to N5 | he-stole-a-ship-in-the-captains-hat (8 Jan) | more minutes watched and at least as many who stay as the three Shorts before and after it (Rellz's screenshot, "stayed to watch" and "average percentage viewed") | 10 Jan | |

It is one test, because it all starts with the same video. What the decision means:
- **Bar reached:** the videos were the problem. Carry on, and from then on change one thing at a time (next: two different openings for two similar stories; then the hour).
- **The first three all have 10 views or fewer after a day:** the channel is not being shown, whatever is in the videos. That happens to about a quarter of the Shorts of new channels (23 of 94, 28 Dec), so three times in a row by chance about once or twice in a hundred. "Shown in feed" in YouTube Studio settles it for certain: ask Rellz for that number first. Stop spending the best scripts on it, tell Rellz so in plain words, and let him decide about a fresh channel. Nothing that was public here goes up there again.
- **In between:** carry on and look again on 11 January.
- **"Shown in feed" is large but few stay:** the first second is the problem. Work on nothing else.

**Decided without a test of our own**
- *Shorter is not better* (28 Dec, 991 Shorts of 29 channels): inside the same channel the shorter half beat the longer half in only 7 of 25 channels. On channels under 30,000 subscribers 20% of the Shorts of 60 to 75 seconds got five times the usual views, 9% of those of 30 to 40 seconds. So 45 to 60 seconds stays, but every line has to earn its place.

## Sources

- K1: Laurino Dos Santos and Berger, The Speed of Stories: https://faculty.wharton.upenn.edu/wp-content/uploads/2016/11/Speed-of-Stories-1.pdf ; Toubia, Berger, Eliashberg 2021: https://pmc.ncbi.nlm.nih.gov/articles/PMC8256009/
- K2: https://journalofcognition.org/articles/10.5334/joc.501 ; https://www.psy.ox.ac.uk/publication/2440158
- K3: Berger and others, what holds attention (35,448 articles, two experiments): https://faculty.wharton.upenn.edu/wp-content/uploads/2016/11/main-paper.pdf
- K4: Bezdek and others 2015: https://control.gatech.edu/wp-content/uploads/pubs/Bezdek-et-al-2015-Neuroscience.pdf
- K5: Berger and Milkman 2012: https://faculty.wharton.upenn.edu/wp-content/uploads/2011/11/Virality.pdf
- K6: Balint, Blessing, Rooney 2020 (495 people; earlier studies differ on which faces work): https://opus.bibliothek.uni-augsburg.de/opus4/files/83435/1-s2.0-S0304422X20302175-main.pdf
- K7: Boyd, Blackburn, Pennebaker 2020: https://pmc.ncbi.nlm.nih.gov/articles/PMC7413736
- M5: Potter and others 2018: https://journalofcognition.org/articles/10.5334/joc.43 (abstract only) ; M6: Moreno and Mayer 2000: https://tecfa.unige.ch/tecfa/teaching/methodo/Moreno_Mayer00.pdf ; fitting sounds neither helped nor harmed in a smaller study (Curran 2012)
- Stayed to watch, what is good: https://www.shortimize.com/blog/youtube-shorts-retention-rate
- YouTube, spam rules (mass production with AI): https://support.google.com/youtube/answer/2801973
- YouTube, performance questions (growth does not depend on the time between uploads): https://support.google.com/youtube/answer/141805
- 18,148 Shorts, time between uploads (less than 1 hour apart did worst, 12 to 48 hours better on most channels): https://www.overseeros.com/blog/how-long-to-wait-between-youtube-shorts
- What YouTube's own people said about Shorts (fewer and better, do not delete and post again): https://fliki.ai/blog/youtube-shorts-algorithm
- Our own counts: branch `stats` (`latest.json`, `log.jsonl`, `rivals.json`), read with the YouTube Data API.
