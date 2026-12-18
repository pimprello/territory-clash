# The film's voices (2026-12-17, Rellz: "make the narrator actually speak throught the netflix captions should be said outloud
# and the captions speach marks on screen should be the asquaky sped up voice effect, try to avoid overlapping voices and sound
# effects and always make the narrator lyrics captions accurate to the audio voice being played, add effects to make every type of
# audio better and enhanced in context"). The same file in all three games.
#
# A small voice server for the long-form film (cinema.js): render.js starts it, and as each caption comes up on screen it asks for
# exactly the words of that caption and gets back a finished WAV and its length, so the caption stays up as long as the voice and
# what you read is what you hear. Kokoro neural voices (the same family as the channels' narrators), each with its own chain:
#   narrator   the channel's own narrator voice (Army the royal announcer, Tower the fortune-teller, Territory the royal herald),
#              told like a film narrator: close and warm, clear in the middle, an even level, a small room around it, centred
#   char       the commanders' lines (captions in speech marks): the squeaky sped-up voice (sped up 1.75 times, so it is much
#              higher and quicker together, still clear), then put on the battlefield: a shouting edge, the slap of the field behind it,
#              panned to their side; at dusk and night darker and carrying further
# Every line is trimmed, faded and brought to the same loudness, so no line jumps out or gets lost.
#
# Less robotic (2026-12-18, Rellz: "make the voices sound less roboty"): the words are turned into sounds by misaki, the
# pronunciation dictionary Kokoro was trained with (stress and intonation as a person says them; espeak only for words it doesn't
# know), instead of espeak alone; only Kokoro's best-rated voices (no thin D/F voices); no pitch-shifting of the narrator; the
# squeaky voice made by one clean high-quality resample from a natural-speed read; no distortion; gentle compression; and the
# space around every voice is a smooth, natural room or field (a diffuse decaying reverb), not the fixed echoes that made it
# sound metallic. Each line is read at its own slightly different pace, as a person would.
#
#   python3 sfx/speak.py serve <port> <folder with kokoro-v1.0.onnx and voices-v1.0.bin> <army|tower|territory> <out folder>
#   python3 sfx/speak.py say <model folder> <game> <out.wav> <narrator|char> "<text>" [voice]     (one line, for a test)
# (model files: https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0; pip install kokoro-onnx scipy)
import os, sys, json, hashlib, numpy as np, scipy.signal as ss, scipy.io.wavfile as wf

SR = 48000
VERSION = 6   # (in the file names: a change to the chains makes new files)
# the narrators: each channel's own voice, from Kokoro's best-rated voices only
NARR = {
    'army': dict(mix=[('bm_george', 0.75), ('bm_fable', 0.25)], speed=1.0, tone='royal', british=True),
    'tower': dict(mix=[('bf_emma', 0.55), ('bf_isabella', 0.45)], speed=0.98, tone='witch', british=True),
    'territory': dict(mix=[('bm_fable', 0.7), ('bm_george', 0.3)], speed=1.0, tone='herald', british=True),
}
SQUEAK = 1.6    # the squeaky sped-up voice: read at 0.9, then sped up 1.6 times: about 1.45 times quicker, 8 semitones higher
GOOD = {'af_heart', 'af_bella', 'af_nicole', 'af_aoede', 'af_kore', 'af_sarah', 'am_michael', 'am_fenrir', 'am_puck', 'bf_emma', 'bf_isabella', 'bm_george', 'bm_fable'}

def bq(x, kind, f):
    b, a = ss.butter(2, f / (SR / 2), kind) if kind in ('low', 'high') else ss.butter(2, [f[0] / (SR / 2), f[1] / (SR / 2)], 'band')
    return ss.lfilter(b, a, x).astype(np.float32)
def fit(*xs):
    n = max(len(x) for x in xs); return [np.pad(x, (0, n - len(x))) for x in xs]
def comp(x, thr_db=-16, ratio=2.0, ms=40):
    # gentle: a smoothed level (about 40 ms) and 2:1 above the threshold, from the line's own loudest part
    k = np.exp(-1 / (ms / 1000 * SR)); env = ss.lfilter([1 - k], [1, -k], np.abs(x))
    thr = (env.max() + 1e-9) * 10 ** (thr_db / 20 + 0.5)
    g = np.where(env > thr, (thr + (env - thr) / ratio) / np.maximum(env, 1e-9), 1.0)
    return (x * g).astype(np.float32)
def loud(x, rms_db):
    a = np.abs(x); v = x[a > a.max() * 0.03]
    r = np.sqrt(np.mean(v ** 2)) if len(v) else 1e-6
    y = x * (10 ** (rms_db / 20) / max(r, 1e-6)); p = np.abs(y).max()
    return (y * (0.89 / p) if p > 0.89 else y).astype(np.float32)
def level(L, R, rms_db):
    # the same loudness for every line (the RMS of its voiced part), the peaks of both sides kept under -1 dBFS
    m = (L + R) / 2; a = np.abs(m); v = m[a > a.max() * 0.03]
    k = 10 ** (rms_db / 20) / max(np.sqrt(np.mean(v ** 2)) if len(v) else 1e-6, 1e-6)
    p = max(np.abs(L).max(), np.abs(R).max()) * k
    if p > 0.89: k *= 0.89 / p
    return (L * k).astype(np.float32), (R * k).astype(np.float32)
def trim(x, tail=0.22):
    a = np.abs(x); on = np.where(a > 0.02 * a.max())[0]
    if len(on): x = x[max(0, on[0] - int(0.015 * SR)):on[-1] + int(tail * SR)].copy()
    f = int(0.008 * SR); x[:f] *= np.linspace(0, 1, f); g = int(0.08 * SR); x[-g:] *= np.linspace(1, 0, g) ** 1.5
    return x
def room(seed, rt, pre_ms, tone, early=None):
    # a smooth space: two decorrelated tails of decaying noise (left and right differ, so it is wide without any phasey copy),
    # darker as it fades, after a short gap; for the field, a soft wash of early reflections first, smeared, never a clean echo
    r = np.random.default_rng(seed); n = int((rt * 1.3 + pre_ms / 1000) * SR); t = np.arange(n) / SR
    env = np.exp(-6.9 * np.maximum(0, t - pre_ms / 1000) / rt) * (t >= pre_ms / 1000)
    out = []
    for c in range(2):
        h = r.standard_normal(n).astype(np.float32) * env
        if early:   # (a burst 30-110 ms after the voice: the ground and the walls of the field)
            a, b2, g = early; m = (t >= a) & (t < b2); h[m] += r.standard_normal(m.sum()).astype(np.float32) * g * np.exp(-(t[m] - a) * 30)
        h = bq(h, 'low', tone); h = bq(h, 'high', 180); out.append(h / np.sqrt(np.sum(h ** 2) + 1e-9))
    return out
def space(x, wet, rt, pre_ms, tone, seed, early=None, pan_=0.0):
    hl, hr = room(seed, rt, pre_ms, tone, early)
    p = max(-1.0, min(1.0, pan_)); a = (p + 1) * np.pi / 4; gl, gr = np.cos(a) * np.sqrt(2), np.sin(a) * np.sqrt(2)
    L = x * gl; R = x * gr
    wl = ss.fftconvolve(x, hl)[:len(x) + len(hl)].astype(np.float32) * wet; wr = ss.fftconvolve(x, hr)[:len(x) + len(hr)].astype(np.float32) * wet
    L, R, wl, wr = fit(L, R, wl, wr)
    # (the reverb mostly from the voice's own side: it sits in its place on the field)
    return L + wl * (1 + 0.3 * p) / 1.15, R + wr * (1 - 0.3 * p) / 1.15

def narrator(x, tone, seed):
    x = bq(x, 'high', 70)
    x = x + 0.14 * bq(x, 'band', (110, 320))           # warmth, close to the microphone
    x = x + 0.10 * bq(x, 'band', (2600, 5200))         # clear words, never harsh
    if tone == 'witch': x = x + 0.08 * bq(x, 'high', 7000)   # (her air)
    x = bq(x, 'low', 12500); x = comp(x, -15, 2.0, 40)
    x = trim(x)
    L, R = space(x, 0.16 if tone == 'witch' else 0.12, 0.45 if tone == 'witch' else 0.32, 9, 6000, seed)   # a warm small room
    return level(L, R, -17)

def char(x, night=0.0, side_pan=0.0, seed=1):
    # the squeaky sped-up voice: one clean resample (a long filter, no aliasing): higher and quicker together
    x = ss.resample_poly(x, 10, int(round(10 * SQUEAK)), window=('kaiser', 8.0)).astype(np.float32)
    x = bq(x, 'high', 140)
    x = x + 0.12 * bq(x, 'band', (1800, 4200))
    x = bq(x, 'low', 11000 - 3000 * night); x = comp(x, -15, 2.2, 30)
    x = trim(x, 0.18)
    # out on the battlefield: the ground and the field around them, further and darker at dusk and night
    L, R = space(x, 0.17 + 0.1 * night, 0.55 + 0.6 * night, 25, 4200 - 1400 * night, seed, (0.035, 0.11, 0.9), side_pan)
    return level(L, R, -18.5)

class Voice:
    def __init__(self, model, game):
        from kokoro_onnx import Kokoro
        self.k = Kokoro(os.path.join(model, 'kokoro-v1.0.onnx'), os.path.join(model, 'voices-v1.0.bin'))
        self.N = NARR.get(game, NARR['army']); self.game = game
        self.nstyle = sum(self.k.get_voice_style(v) * w for v, w in self.N['mix'])
        self.g2p = {}
        try:   # misaki: the pronunciation Kokoro was trained on (espeak for the words it doesn't know)
            import espeakng_loader
            from phonemizer.backend.espeak.wrapper import EspeakWrapper
            EspeakWrapper.set_library(espeakng_loader.get_library_path())
            try: EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
            except Exception: pass
            from misaki import en, espeak
            for br in (True, False): self.g2p[br] = en.G2P(trf=False, british=br, fallback=espeak.EspeakFallback(british=br))
            print('Voice: misaki pronunciation', flush=True)
        except Exception as e:
            self.g2p = {}; print(f'Voice: misaki not available ({e}), espeak pronunciation', flush=True)
    def read(self, text, style, speed, british):
        if self.g2p:
            try:
                ph, _ = self.g2p[british](text)
                if ph and '❓' not in ph: return self.k.create(ph, voice=style, speed=speed, is_phonemes=True)
            except Exception: pass
        return self.k.create(text, voice=style, speed=speed, lang='en-gb' if british else 'en-us')
    def speak(self, text, role='narrator', voice=None, night=0.0, side_pan=0.0):
        h = int(hashlib.sha1(text.encode()).hexdigest()[:8], 16); vary = 0.97 + 0.06 * ((h % 1000) / 1000)   # (each line its own pace)
        if role == 'char':
            v = voice if voice in GOOD else 'am_michael'
            a, sr = self.read(text, self.k.get_voice_style(v), 0.9 * vary, v[0] == 'b')
            x = ss.resample_poly(np.asarray(a, np.float32), SR // 100, sr // 100, window=('kaiser', 8.0)).astype(np.float32)
            return char(x, float(night), float(side_pan), h)
        a, sr = self.read(text, self.nstyle, self.N['speed'] * vary, self.N['british'])
        x = ss.resample_poly(np.asarray(a, np.float32), SR // 100, sr // 100, window=('kaiser', 8.0)).astype(np.float32)
        return narrator(x, self.N['tone'], h)

def write(path, L, R):
    L, R = fit(L, R); wf.write(path, SR, (np.clip(np.stack([L, R], 1), -1, 1) * 32767).astype(np.int16)); return len(L) / SR

def serve(port, model, game, out):
    import http.server
    os.makedirs(out, exist_ok=True); V = Voice(model, game)
    class H(http.server.BaseHTTPRequestHandler):
        def log_message(self, *a): pass
        def reply(self, code, obj):
            b = json.dumps(obj).encode(); self.send_response(code); self.send_header('Content-Type', 'application/json')
            self.send_header('Content-Length', str(len(b))); self.end_headers(); self.wfile.write(b)
        def do_GET(self): self.reply(200, {'ok': True})
        def do_POST(self):
            try:
                q = json.loads(self.rfile.read(int(self.headers.get('Content-Length', 0))) or b'{}')
                key = hashlib.sha1(json.dumps([VERSION, game, q], sort_keys=True).encode()).hexdigest()[:16]
                f = os.path.join(out, f'{key}.wav')
                if os.path.exists(f): sr, d = wf.read(f); return self.reply(200, {'file': f, 'len': len(d) / sr})
                L, R = V.speak(q.get('text', ''), q.get('role', 'narrator'), q.get('voice'), q.get('night', 0), q.get('pan', 0))
                self.reply(200, {'file': f, 'len': write(f, L, R)})
            except Exception as e:
                self.reply(500, {'error': str(e)})
    s = http.server.HTTPServer(('127.0.0.1', int(port)), H)
    print(f'READY {port}', flush=True)
    s.serve_forever()

if __name__ == '__main__':
    if sys.argv[1] == 'serve': serve(sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5])
    elif sys.argv[1] == 'say':
        V = Voice(sys.argv[2], sys.argv[3]); L, R = V.speak(sys.argv[6], sys.argv[5], sys.argv[7] if len(sys.argv) > 7 else None)
        print(round(write(sys.argv[4], L, R), 2), 's')
