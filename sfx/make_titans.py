# The titans' and champions' voices (2026-12-08, Rellz: "create a sound profile for all titans make their voice appropriate to
# whatever titan they are"). The same file in all three games. Reads the lines and the voice profiles from titans.js (node titans.js
# prints them) and writes sfx/titans/<who>-<moment><n>.wav: Kokoro neural voices, then an effects chain that fits the character
# (a rumbling cave for stone, a crackling growl for fire, an icy shimmer, a hollow whisper for bones, three heads for the hydra,
# a choir in a church for the cathedral...). Run once by hand:
#   python3 sfx/make_titans.py <folder with kokoro-v1.0.onnx and voices-v1.0.bin> [--missing] [--only who,who]
# (both from https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0; pip install kokoro-onnx soundfile scipy)
import os, sys, json, subprocess, numpy as np, scipy.io.wavfile as wf, scipy.signal as ss

SR = 48000
MODEL = sys.argv[1] if len(sys.argv) > 1 else '.'
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
RNG = np.random.default_rng(7)

def bp(x, lo, hi): b, a = ss.butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return ss.lfilter(b, a, x).astype(np.float32)
def hp(x, hz): b, a = ss.butter(2, hz / (SR / 2), 'high'); return ss.lfilter(b, a, x).astype(np.float32)
def lp(x, hz): b, a = ss.butter(2, hz / (SR / 2)); return ss.lfilter(b, a, x).astype(np.float32)
def norm(x, peak=0.9): return (x * peak / (np.abs(x).max() + 1e-9)).astype(np.float32)
def shift(x, semis): return ss.resample(x, int(len(x) * 2 ** (semis / 12))).astype(np.float32) if semis else x
def pad(x, n): return np.concatenate([x, np.zeros(max(0, n - len(x)), np.float32)])[:max(n, len(x))]
def add(a, b, g=1.0, at=0):
    n = max(len(a), at + len(b)); y = pad(a, n); y[at:at + len(b)] += b * g; return y
def env(x, ms=12):
    k = max(1, int(ms / 1000 * SR)); return np.convolve(np.abs(x), np.ones(k) / k, 'same').astype(np.float32)
def comp(x, thr=0.3, ratio=3.5, att=0.004, rel=0.12):
    a1, r1 = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR)); e = 0.0; out = np.empty_like(x)
    for i, v in enumerate(np.abs(x)):
        e = a1 * e + (1 - a1) * v if v > e else r1 * e + (1 - r1) * v
        out[i] = x[i] * (1.0 if e <= thr else (thr + (e - thr) / ratio) / e)
    return out
def echo(x, ms, gain, tone=3000):
    d = int(ms / 1000 * SR); return add(x, lp(x, tone), gain, d)
def chorus(x, ms, depth_ms, rate, gain):
    n = len(x); t = np.arange(n) / SR; d = (ms + depth_ms * np.sin(2 * np.pi * rate * t)) / 1000 * SR
    idx = np.clip(np.arange(n) - d, 0, n - 1); return (x + gain * np.interp(idx, np.arange(n), x)).astype(np.float32)
def comb(x, ms, fb):
    d = max(1, int(ms / 1000 * SR)); y = x.copy()
    for i in range(d, len(y)): y[i] += fb * y[i - d]
    return y
def room(x, size=1.0, gain=0.3, tone=3500):
    # a small set of echoes thinning out: a cheap room / hall
    for ms, g in [(23, 0.5), (37, 0.42), (53, 0.35), (79, 0.28), (113, 0.22), (167, 0.16), (241, 0.11), (347, 0.07)]:
        x = add(x, lp(x[:], tone), gain * g * 0.5, int(ms * size / 1000 * SR))
    return x
def whisper(x, amt, lo=3000):
    n = hp(RNG.standard_normal(len(x)).astype(np.float32), lo); return (x + amt * n * env(x, 8) * 3).astype(np.float32)

def fx(x, kind):
    x = hp(x, 60)
    if kind == 'stone':
        x = x + 0.6 * bp(x, 80, 320); x = np.tanh(x * 2.2) / np.tanh(2.2); x = lp(x, 3400); x = x + 0.4 * lp(x, 160)
        x = comp(norm(x)); x = room(x, 1.4, 0.55, 1800); x = echo(x, 140, 0.18, 1500)
    elif kind == 'giant':
        x = x + 0.7 * bp(x, 90, 360); x = np.tanh(x * 1.6) / np.tanh(1.6); x = lp(x, 4800)
        x = comp(norm(x)); x = echo(x, 110, 0.25, 2000); x = echo(x, 260, 0.15, 1500); x = room(x, 1.6, 0.4, 2200)
    elif kind == 'bone':
        x = x + 0.55 * comb(x * 0.5, 4.5, 0.55); x = whisper(x, 0.18, 2500); x = chorus(x, 9, 2, 0.4, 0.35)
        x = comp(norm(x)); x = echo(x, 300, 0.25, 2600); x = echo(x, 600, 0.12, 2000)
    elif kind == 'fire':
        x = x + 0.5 * bp(x, 200, 520); x = np.tanh(x * 3.0) / np.tanh(3.0); x = lp(x, 4500)
        e = env(x, 20); cr = (RNG.random(len(x)) < 0.0016).astype(np.float32) * RNG.uniform(-1, 1, len(x)).astype(np.float32)
        x = x + 0.5 * hp(np.convolve(cr, np.hanning(40), 'same').astype(np.float32), 1500) * (0.3 + e * 2)
        x = comp(norm(x)); x = echo(x, 90, 0.18, 2500); x = room(x, 1.0, 0.3, 3000)
    elif kind == 'ice':
        x = chorus(x, 18, 4, 0.6, 0.45); up = shift(x, 12); x = add(x, up, 0.16)
        x = x + 0.25 * hp(x, 6000); x = comp(norm(x)); x = echo(x, 230, 0.26, 7000); x = echo(x, 460, 0.14, 6000)
    elif kind == 'storm':
        x = np.tanh(x * 1.6) / np.tanh(1.6); x = comp(norm(x))
        r = lp(RNG.standard_normal(len(x)).astype(np.float32), 90) * 2.5 * env(x, 60); x = x + 0.35 * r
        x = echo(x, 300, 0.32, 2200); x = echo(x, 600, 0.18, 1600); x = room(x, 1.5, 0.35, 2600)
    elif kind == 'acid':
        t = np.arange(len(x)) / SR; x = x * (1 - 0.35 + 0.35 * np.sin(2 * np.pi * 22 * t)).astype(np.float32)
        x = lp(x, 4200); x = x + 0.3 * bp(x, 150, 400); x = comp(norm(x)); x = echo(x, 120, 0.22, 1800); x = room(x, 1.2, 0.3, 2400)
    elif kind == 'beast':
        t = np.arange(len(x)) / SR; x = x * (1 - 0.22 + 0.22 * np.sin(2 * np.pi * 34 * t)).astype(np.float32)
        x = x + 0.6 * bp(x, 70, 260); x = np.tanh(x * 2.6) / np.tanh(2.6); x = lp(x, 3800); x = comp(norm(x)); x = echo(x, 80, 0.16, 1800); x = room(x, 1.1, 0.3, 2500)
    elif kind == 'spider':
        t = np.arange(len(x)) / SR; x = x * (1 - 0.25 + 0.25 * np.sin(2 * np.pi * 9 * t)).astype(np.float32)
        x = whisper(x, 0.32, 4000); x = chorus(x, 10, 3, 1.2, 0.5); x = comp(norm(x)); x = echo(x, 160, 0.2, 5000)
    elif kind == 'cosmic':
        t = np.arange(len(x)) / SR; x = x * (0.75 + 0.25 * np.sin(2 * np.pi * 30 * t)).astype(np.float32)
        x = chorus(x, 22, 6, 0.25, 0.5); x = comp(norm(x))
        for ms, g in [(250, 0.32), (500, 0.22), (750, 0.14), (1000, 0.08)]: x = echo(x, ms, g, 2600)
    elif kind == 'holy':
        x = x + 0.3 * bp(x, 180, 500); x = comp(norm(x)); x = room(x, 2.6, 0.7, 4200); x = echo(x, 420, 0.2, 3000)
    elif kind == 'wood':
        x = chorus(x, 25, 6, 0.8, 0.5); x = lp(x, 5000); x = x + 0.4 * bp(x, 90, 300); x = comp(norm(x)); x = echo(x, 140, 0.2, 1800); x = room(x, 1.3, 0.35, 2200)
    elif kind == 'knight':
        x = x + 0.5 * bp(x, 400, 3200); x = x + 0.45 * comb(x * 0.4, 2.5, 0.6); x = comp(norm(x)); x = echo(x, 120, 0.2, 2600); x = room(x, 1.2, 0.3, 3000)
    elif kind == 'gravity':
        x = chorus(x, 3, 2.5, 0.25, 0.7); x = x + 0.5 * bp(x, 70, 250); x = comp(norm(x)); x = echo(x, 400, 0.26, 1800); x = echo(x, 800, 0.12, 1400)
    elif kind == 'hydra' or kind == 'swarm':
        x = comp(norm(x)); x = room(x, 1.2, 0.35, 3000)
    elif kind == 'room':
        x = comp(norm(x), 0.35, 3.0); x = room(x, 0.7, 0.25, 4500)
    elif kind == 'whisper':
        x = whisper(x, 0.22, 3500); x = comp(norm(x)); x = room(x, 0.8, 0.25, 5000)
    # trim, a soft start, a fade
    on = np.where(np.abs(x) > 0.02 * np.abs(x).max())[0]
    if len(on): x = x[max(0, on[0] - int(0.02 * SR)):on[-1] + int(0.35 * SR)]
    f = int(0.01 * SR); x[:f] *= np.linspace(0, 1, f); g = int(0.25 * SR); x[-g:] *= np.linspace(1, 0, g) ** 1.6
    # every character equally loud: the voiced part to -16 dB RMS, peaks kept under 0.95 by a soft limiter
    act = np.abs(x) > 0.05 * np.abs(x).max(); r = np.sqrt(np.mean(x[act] ** 2)) if act.any() else 1e-3
    x = x * (10 ** (-16 / 20) / max(r, 1e-6)); x = np.tanh(x / 0.95) * 0.95
    return x.astype(np.float32)

# characters that speak with several voices at once: [(voice, weight-in-mix, semis offset, delay ms)]
LAYERS = {
    'hydra': [('am_fenrir', 1.0, 0, 0), ('am_echo', 0.7, 3, 28), ('am_onyx', 0.7, -4, 47)],
    'swarm': [('am_adam', 1.0, 0, 0), ('am_michael', 0.7, -1, 18), ('am_eric', 0.6, 1, 33), ('am_liam', 0.6, -2, 51), ('am_puck', 0.5, 2, 69)],
    'holy': [('bm_fable', 1.0, 0, 0), ('bm_george', 0.8, -12, 12), ('bf_emma', 0.55, 7, 20)],
}

def main():
    from kokoro_onnx import Kokoro
    k = Kokoro(os.path.join(MODEL, 'kokoro-v1.0.onnx'), os.path.join(MODEL, 'voices-v1.0.bin'))
    data = json.loads(subprocess.check_output(['node', os.path.join(ROOT, 'titans.js')]))
    V, jobs = data['voices'], data['lines']
    if '--only' in sys.argv: keep = set(sys.argv[sys.argv.index('--only') + 1].split(',')); jobs = [j for j in jobs if j['who'] in keep]
    if '--missing' in sys.argv: jobs = [j for j in jobs if not os.path.exists(os.path.join(HERE, j['file']))]
    def say(text, style, speed, lang):
        a, sr = k.create(text, voice=style, speed=speed, lang=lang)
        return ss.resample_poly(np.asarray(a, np.float32), SR, sr).astype(np.float32)
    for j in jobs:
        P = V[j['voice']]; kind = P['fx']
        if kind in LAYERS:
            x = np.zeros(1, np.float32)
            for v, w, so, dms in LAYERS[kind]:
                y = shift(norm(say(j['text'], k.get_voice_style(v), P['speed'], 'en-gb' if v[0] == 'b' else 'en-us')), P['semis'] + so)
                x = add(x, y, w, int(dms / 1000 * SR))
        else:
            style = sum(k.get_voice_style(v) * w for v, w in P['mix'])
            x = shift(say(j['text'], style, P['speed'], 'en-gb' if P['mix'][0][0][0] == 'b' else 'en-us'), P['semis'])
        x = fx(norm(x), kind)
        out = os.path.join(HERE, j['file']); os.makedirs(os.path.dirname(out), exist_ok=True)
        # (mono at 32 kHz: the voices are made at 24 kHz, so nothing is lost, and the files are a third of the size)
        y = ss.resample_poly(x, 2, 3).astype(np.float32)
        wf.write(out, 32000, (np.clip(y, -1, 1) * 32767).astype(np.int16))
    # every line's length, for the bubbles (titans.js lenOf)
    lens = {}
    for f in sorted(os.listdir(os.path.join(HERE, 'titans'))):
        if f.endswith('.wav'): r, y = wf.read(os.path.join(HERE, 'titans', f)); lens[f] = round(len(y) / r, 3)
    with open(os.path.join(HERE, 'titans', 'lens.json'), 'w') as fh: json.dump(lens, fh, indent=0, sort_keys=True)
    print('ok', len(jobs), 'lines')

if __name__ == '__main__':
    main()
