# The narrator (since 28 December 2026)

Rellz: "make the voice ... different and unique. Because right now it's just a generic female voice. And maybe people skip away because it's boring."

She is a low, husky British storyteller, made up from scratch: a mix of free Kokoro voices that nobody else has. No real person is copied and nothing costs anything. She runs in the generator's own engine, so nothing has to be recorded on GitHub.

| | Until now (af_heart) | Now (laila2) |
| --- | --- | --- |
| Usual pitch | 199 Hz | about 150 Hz |
| Up and down (spread) | 4.9 semitones, read plainly | 6.9 semitones, acted |
| Huskiness (HNR, lower = huskier) | 13.5 dB | about 10 dB |
| Heard as | the stock voice of thousands of channels | clearly a woman, far from every stock voice (0.6 at most to the nearest one, 0.33 to af_heart; the same voice gives about 0.9) |
| Understood by a speech recogniser | all of it | all of it, 0 to 2% of the sounds |

These are measurements. No Claude can hear her: Rellz decides whether she is right. Until he says otherwise, she is the narrator.

## Three ways to use her

1. **Finished recordings.** On the branch `voice`: `<slug>.wav` (24 kHz, no music) and `<slug>.json` with `words` = `[[word, start, end], ...]` in seconds, exactly the words of the script in order, and `lines` = start and end of every line. For `engine/voicein.py`.
2. **Record a new script:** `python3 history/studio/voice/laila.py <script.json> <out folder>` (about 2 minutes for a Short on two cores; what it needs stands at the top of the file). Same files as above. Set `WHISPER` to the folder of a sherpa-onnx whisper model, then she is listened to line by line, and a line that isn't understood is read again more plainly.
3. **Inside `engine/kokoro_voice.py`:** `z = np.load('laila2.npz')`, then `s.V['laila2'], s.V['laila2_whisper'], s.V['laila2_dark'] = z['plain'], z['whisper'], z['dark']`, British pronunciation (`british=True`), voice `laila2`; `laila2_whisper` for whisper, `laila2_dark` for dread and sad. Your own acts work on top of it.

## A script for her

`{"slug": "...", "title": "...", "ending": "loop or comments", "lines": [{"say": "...", "act": "shock", "hit": ["word"], "pause": 0.35}]}`

- `act`: shock, whisper, warm, disbelief, dread, laugh, chase, reveal, sad, build, plain. Change it nearly every line: that is what keeps her from sounding like a list.
- `hit`: one or two words a line that carry it. `pause`: a real rest after the line, in seconds, only before the big moments.
- `pron`: `{"Schabowski": "ʃəbˈɒfski"}` for a name she gets wrong.
- She has opinions and talks to "you". Sad subjects: `warm`, `sad` and `whisper`, no `laugh`.

In `history/queue.json` a video with this voice has `"voice": "laila2"`, so that the manager can compare it with the old one.
