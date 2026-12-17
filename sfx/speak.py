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
#   python3 sfx/speak.py serve <port> <folder with kokoro-v1.0.onnx and voices-v1.0.bin> <army|tower|territory> <out folder>
#   python3 sfx/speak.py say <model folder> <game> <out.wav> <narrator|char> "<text>" [voice]     (one line, for a test)
# (model files: https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0; pip install kokoro-onnx scipy)
import os, sys, json, hashlib, numpy as np, scipy.signal as ss, scipy.io.wavfile as wf

SR = 48000
VERSION = 5   # (in the file names: a change to the chains makes new files)
NARR = {
    'army': dict(mix=[('bm_george', 0.7), ('bm_daniel', 0.3)], speed=1.04, semis=-0.7, tone='royal'),
    'tower': dict(mix=[('bf_isabella', 0.65), ('af_nicole', 0.35)], speed=1.02, semis=0.3, tone='witch'),
    'territory': dict(mix=[('bm_fable', 0.55), ('bm_lewis', 0.45)], speed=1.04, semis=-0.4, tone='herald'),
}
SQUEAK = 1.75   # the squeaky sped-up voice: said a little slowly (0.8), then sped up 1.75 times: 1.4 times quicker, nearly 10 semitones higher

def bq(x, kind, f, q=0.707):
    b, a = ss.butter(2, f / (SR / 2), kind) if kind in ('low', 'high') else ss.butter(2, [f[0] / (SR / 2), f[1] / (SR / 2)], 'band')
    return ss.lfilter(b, a, x).astype(np.float32)
def delay(x, ms, gain, tone=None):
    d = int(ms / 1000 * SR); y = np.zeros(len(x) + d, np.float32); y[:len(x)] += x
    y[d:] += (bq(x, 'low', tone) if tone else x) * gain; return y
def fit(*xs):
    n = max(len(x) for x in xs); return [np.pad(x, (0, n - len(x))) for x in xs]
def comp(x, thr_db=-20, ratio=3.0, ms=25):
    # a gentle compressor: a smoothed level (about 25 ms) and 3:1 above the threshold, from the line's own loudest part
    env = ss.lfilter([1 - np.exp(-1 / (ms / 1000 * SR))], [1, -np.exp(-1 / (ms / 1000 * SR))], np.abs(x))
    pk = env.max() + 1e-9; thr = pk * 10 ** (thr_db / 20 + 0.5)
    g = np.where(env > thr, (thr + (env - thr) / ratio) / np.maximum(env, 1e-9), 1.0)
    return (x * g).astype(np.float32)
def loud(x, rms_db):
    # the same loudness for every line: the RMS of the voiced part (above a gate) to rms_db, the peaks kept under -1 dBFS
    a = np.abs(x); gate = a.max() * 0.03; v = x[a > gate]
    r = np.sqrt(np.mean(v ** 2)) if len(v) else 1e-6
    y = x * (10 ** (rms_db / 20) / max(r, 1e-6)); p = np.abs(y).max()
    return (y * (0.89 / p) if p > 0.89 else y).astype(np.float32)
def trim(x, tail=0.22):
    a = np.abs(x); on = np.where(a > 0.02 * a.max())[0]
    if len(on): x = x[max(0, on[0] - int(0.012 * SR)):on[-1] + int(tail * SR)]
    f = int(0.008 * SR); x[:f] *= np.linspace(0, 1, f); g = int(0.08 * SR); x[-g:] *= np.linspace(1, 0, g) ** 1.5
    return x
def pan(x, p):
    p = max(-1.0, min(1.0, p)); a = (p + 1) * np.pi / 4
    return x * np.cos(a) * np.sqrt(2), x * np.sin(a) * np.sqrt(2)

def narrator(x, tone):
    x = bq(x, 'high', 75)
    x = x + 0.22 * bq(x, 'band', (120, 380))          # warmth, close to the microphone
    x = x + 0.2 * bq(x, 'band', (2400, 5200))         # clear words
    if tone == 'witch':                                # (her shimmer and a faint double: still the fortune-teller)
        x = x + 0.12 * bq(x, 'high', 6500)
        n = len(x); t = np.arange(n) / SR; d = (12 + 2.5 * np.sin(2 * np.pi * 0.3 * t)) / 1000 * SR
        x = x + 0.14 * np.interp(np.clip(np.arange(n) - d, 0, n - 1), np.arange(n), x).astype(np.float32)
    x = bq(x, 'low', 11500); x = comp(x, -18, 3.0)
    x = trim(x)
    # a small room: a few early reflections, soft and short, so it sounds like a voice in a booth and not on a phone
    y = delay(delay(delay(x, 17, 0.09, 5000), 29, 0.06, 4200), 47, 0.04, 3200)
    y = loud(y, -17)
    L, R = fit(y, delay(y, 9, 0.0)); R = R.copy(); R[int(0.009 * SR):] += 0.07 * y[:len(R) - int(0.009 * SR)]   # a hair of width
    return L, R

def char(x, night=0.0, side_pan=0.0):
    x = ss.resample_poly(x, 100, int(round(100 * SQUEAK))).astype(np.float32)   # the squeaky sped-up voice
    x = bq(x, 'high', 170)
    x = x + 0.25 * bq(x, 'band', (1800, 4200))                                  # cutting through the battle
    x = np.tanh(x / (np.abs(x).max() + 1e-9) * 1.7).astype(np.float32) / np.tanh(1.7)   # a shouting edge
    x = bq(x, 'low', 8500 - 2500 * night); x = comp(x, -16, 3.5, 15)
    x = trim(x, 0.18)
    # the battlefield behind them: the slap off the field, and at night the voice carries further
    y = delay(delay(x, 85, 0.15 + 0.07 * night, 3000), 160, 0.07 + 0.06 * night, 2400)
    if night > 0.4: y = delay(y, 270, 0.05 * night, 1800)
    y = loud(y, -18.5)
    return pan(y, side_pan)

class Voice:
    def __init__(self, model, game):
        from kokoro_onnx import Kokoro
        self.k = Kokoro(os.path.join(model, 'kokoro-v1.0.onnx'), os.path.join(model, 'voices-v1.0.bin'))
        self.N = NARR.get(game, NARR['army']); self.game = game
        self.nstyle = sum(self.k.get_voice_style(v) * w for v, w in self.N['mix'])
    def speak(self, text, role='narrator', voice=None, night=0.0, side_pan=0.0):
        if role == 'char':
            st = self.k.get_voice_style(voice) if voice else self.nstyle
            a, sr = self.k.create(text, voice=st, speed=0.8, lang='en-us' if (voice or 'a')[0] == 'a' else 'en-gb')
            x = ss.resample_poly(np.asarray(a, np.float32), SR, sr).astype(np.float32)
            return char(x, float(night), float(side_pan))
        a, sr = self.k.create(text, voice=self.nstyle, speed=self.N['speed'], lang='en-gb')
        x = ss.resample_poly(np.asarray(a, np.float32), SR, sr).astype(np.float32)
        if self.N['semis']: x = ss.resample(x, int(len(x) * 2 ** (self.N['semis'] / 12))).astype(np.float32)
        return narrator(x, self.N['tone'])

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
