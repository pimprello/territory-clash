# Titles, descriptions, tags and hashtags (seo.js)

Rellz, 2026-12-12: "increase views and subs and impressions can you make descriptions better and especially titles for both longs and shorts i want tags and stuff that will make viewers click and clickbait titles do your research first". `seo.js` is the same file in all three games.

## What the research said (December 2026)
- **Shorts titles:** the mobile feed cuts a title at about 40 characters, so the hook goes first and the title stays near 60. Within a channel, titles that start with a number and "X vs Y" titles do best. Use one or two emojis. Make viewers curious, but the video has to deliver what the title promises: a viewer who swipes away hurts a video more than the click helped.
- **Descriptions:** search and the "more" fold show about the first 100 characters, so the hook and the words people search for go there. Then a question to comment on, a few plain lines and a reason to subscribe. End with 3 to 5 hashtags: more than that dilutes them, and YouTube ignores all of them past 15.
- **Tags:** a small signal, mostly useful for other spellings and exact search phrases. No filler ("viral", "shorts"), never another game's name, and under YouTube's 500-character limit.
- **Long-form:** keep titles under about 70 characters, with the search words early. The first 3 hashtags show above the title.

## What each channel's own views said (stats/views.json)
- **Army Clash:** concrete match-ups won. "The Wolf Pack Hunts Vampires Tonight" got 229 views and "Orcs Storm The Elven Forest" got 73. Teasers with no names did badly: "They Were OUTNUMBERED..." got 14 and "The ... Went DOWN 💀" got 1 to 8. The clickbait slot now names who fights and then adds the hook, and "Went DOWN" is retired.
- **Tower Clash:** questions to the viewer, POV titles and "everything went wrong" titles did best, with 94 to 153 views. Repeating a title did much worse the second time: "Can YOU Predict This Ending?" got 153, then 4. New hooks follow those three shapes, and a title from the last 60 videos is not used again.
- **Territory Clash:** the same "who would win" questions. Titles now give the war's real length (50 s), not "60 Seconds".

## How it works
- `SEO.title` tidies a title to 2 emojis and about 60 characters (70 for a long).
- `SEO.tags` cleans and caps the tags. `SEO.hashtags` gives 5 hashtags for a Short and 3 for a long.
- `SEO.short` lays out a Short's description: hook line, question, details, extras (eggs, guest), `SEO.CTA`, hashtags.
- `SEO.kindOf` sorts a title into a kind (count, versus, vshook, wouldwin, question, pov, tease, claim). `SEO.weights` turns each kind's average views into a weight between 0.5 and 2.5. A kind with no videos yet weighs 1.2, so new kinds get tried. Army titles are picked by these weights. Tower already weights its own kinds.
- `SEO.SEARCH` holds the phrases people type, per channel.
- upload.js sets the video's language (`defaultLanguage`/`defaultAudioLanguage` "en").
- `holiday.js` titles start with "🎄 Christmas: " instead of "🎄 Christmas Special: ", so the hook still fits in the feed.

Every title is still true and never gives the result away. Shorts end on the cliffhanger.
