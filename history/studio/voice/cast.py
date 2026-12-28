# Casting: lets the open voice-design model (Qwen3-TTS VoiceDesign, Apache-2.0, free) invent brand-new narrators from a description.
# No real person's voice is copied: every voice is made up from words.
#   python3 cast.py <persona> <out folder>
import sys, os, json, time, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
who, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
CLEAR = ' Every word is crystal clear. Close to the microphone, dry studio sound, no music, no echo.'
P = {
 'smoky':   'A woman of about sixty with a low, smoky, raspy voice like an old jazz singer. British accent. Wry, mischievous and conspiratorial, as if she is sharing outrageous gossip about dead kings beside a fire. Lively rhythm, sudden whispers, amused little chuckles, sharp bursts of disbelief.',
 'gossip':  'A woman in her forties with a bright, husky London voice, telling a friend the juiciest gossip of her life. Fast, breathless, big gasps of disbelief, laughing while she talks, huge ups and downs in pitch.',
 'witch':   'A very old storyteller woman with a crackly, creaky, theatrical voice, like a delighted fairy-tale witch reading a bedtime story. Sing-song, playful, thrilled by terrible things, with a creaky laugh. British accent.',
 'deadpan': 'A posh, elderly English aristocrat woman with a dry, deep, velvety voice. Totally deadpan and unimpressed while describing the most absurd events, with tiny contemptuous pauses and razor-sharp timing.',
 'ringmaster': 'A female circus ringmaster with a rich, booming, theatrical low voice. Enormous dynamic range: she drops to a secret whisper, then erupts with excitement. Rolling, dramatic, playful, British.',
 'imp':     'A tiny mischievous storybook creature with a raspy, squeaky, cartoonish voice. Quick, cheeky, giggling, constantly surprised, extremely expressive, like a paper goblin who saw all of history happen.',
 'grandad': 'A man in his seventies with a warm, gravelly, crackling voice, a grandfather telling the best true story he knows, as excited as a child. Whispers the secrets, booms the surprises, chuckles at the stupid parts. British accent.',
 'noir':    'A woman with a low, husky, dangerous voice, like a detective in an old black-and-white film. Slow-burning suspense, half whispered, dark humour, sudden hard punches on the important words.',
 'souk':    'A woman of about fifty with a warm, husky, musical voice and a light North African accent, a master storyteller in a crowded market square. Theatrical, teasing, fast when it gets exciting, hushed when it gets dangerous, laughing at the foolish kings.',
 'radio':   'A wildly over-excited woman announcer from a 1930s radio adventure show. Rapid, bright, mid-Atlantic accent, every sentence a cliffhanger, dramatic gasps, theatrical disbelief.',
}[who]
T = {
 'hook':  "King Tut had a dagger... that came from outer space. No, really! Back then, nobody in Egypt knew how to make iron. So where on earth did he get it? Well. That's the thing. He didn't get it from Earth.",
 'story': "Somebody snapped the beard off King Tut's mask. Three thousand years old, solid gold... and it just came off in their hands! So what did they do? They panicked. They grabbed a tube of glue. And they hoped that nobody would ever notice.",
}
torch.set_num_threads(os.cpu_count()); t0 = time.time()
m = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', device_map='cpu', dtype=torch.float32); print('loaded', round(time.time() - t0), 's', flush=True)
log = []
for seed in (11, 29):
    for k, text in T.items():
        torch.manual_seed(seed); t = time.time()
        w, sr = m.generate_voice_design(text=text, language='English', instruct=P + CLEAR)
        f = f'{who}_{seed}_{k}.wav'; sf.write(os.path.join(out, f), w[0], sr); log.append(dict(file=f, who=who, seed=seed, text=text, secs=len(w[0]) / sr, took=time.time() - t)); print(f, round(len(w[0]) / sr, 1), 's of speech in', round(time.time() - t), 's', flush=True)
json.dump(dict(persona=P, takes=log), open(os.path.join(out, f'{who}.json'), 'w'), indent=1)
