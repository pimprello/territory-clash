"""The narrator of My History Animated, since 28 December 2026: a low, husky British storyteller that exists nowhere else.

  python3 history/studio/voice/laila.py <script.json> <out folder>     reads a script (scripts/<slug>.json) and writes <slug>.wav (24 kHz, no music) and <slug>.json (the start and end of every word)
  python3 history/studio/voice/laila.py --say "One line." shock out.wav

She is made up, not copied: laila2.npz holds a mix of Kokoro voices (Apache-2.0) whose sound comes from one mix and whose way of speaking comes from another, chosen out of about 200 mixes
because it is clearly a woman, lower and huskier than any stock voice, has a wide melody, and is far from af_heart, which thousands of channels use.
The acting happens inside the model: how long every sound lasts and how high it is get changed before the sound is made, so nothing is stretched, bent or cut afterwards.
Every line is listened to by a speech recogniser (when $WHISPER points at a sherpa-onnx whisper folder); a line it can't follow is read again more plainly.
A line that was read before is kept in $KOKORO_DIR/lines: change one line of a script and only that one is read again.
Needs: pip install onnx onnxruntime kokoro-onnx misaki spacy num2words phonemizer espeakng-loader numpy scipy soundfile, and spaCy's en_core_web_sm (from its GitHub release). The two model files are fetched from GitHub."""
import sys, os, re, json, hashlib, urllib.request, numpy as np, onnxruntime as ort
HERE = os.path.dirname(os.path.abspath(__file__)); MODELS = os.environ.get('KOKORO_DIR', '/tmp/kokoro'); SR, HOP = 24000, 600
URL = 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx'
#            pace  higher  melody  louder  which of her three voices     (pace over 1 = quicker, higher in semitones, melody 1 = as the model reads it)
ACT = {'plain': (1.00, 0.0, 1.05, 1.00, 'plain'), 'shock': (1.03, 1.5, 1.30, 1.08, 'plain'), 'whisper': (.95, -1.1, .95, .82, 'whisper'), 'warm': (.99, .2, 1.10, 1.00, 'plain'),
       'disbelief': (1.01, 1.1, 1.40, 1.02, 'plain'), 'dread': (.92, -2.0, .92, .95, 'dark'), 'laugh': (1.07, 1.6, 1.35, 1.04, 'plain'), 'chase': (1.15, 1.5, 1.18, 1.05, 'plain'),
       'reveal': (.92, -.3, 1.32, 1.04, 'plain'), 'sad': (.93, -1.5, .88, .93, 'dark'), 'build': (1.03, .8, 1.22, 1.02, 'plain')}
SMALL = set("a an the of to in on at and or but so is was were are be been it its his her he she they them their you your i we us our that this with for from by as if then than into out up down over just not no".split())
clean = lambda t: re.sub(r"[^a-z0-9']", '', t.lower()); PUNCT = '.,!?;:—…"“”()'; VOWEL = set('əɐɑɒæɛɜeɪiʊuɔʌɚɝAIOWYQ')
_S = _G = _V = _W = None
def model():
    """Kokoro with two extra inputs, dur_in (how long each sound lasts) and f0_in (its height); left empty, the model decides itself. It also gives back what it decided."""
    os.makedirs(MODELS, exist_ok=True); raw, f = os.path.join(MODELS, 'kokoro-v1.0.onnx'), os.path.join(MODELS, 'kokoro-driven.onnx')
    if not os.path.exists(raw): urllib.request.urlretrieve(URL, raw + '.part'); os.replace(raw + '.part', raw)
    if not os.path.exists(f):
        import onnx
        from onnx import helper as h, TensorProto as T
        m = onnx.load(raw); g = m.graph
        for name, new in (('/encoder/Clip_output_0', 'dur_in'), ('/encoder/F0_proj/Conv_output_0', 'f0_in')):
            for n in g.node:
                for i, x in enumerate(n.input):
                    if x == name: n.input[i] = new + '_sw'
            g.input.append(h.make_tensor_value_info(new, T.FLOAT, None)); g.output.append(h.make_tensor_value_info(name, T.FLOAT, None)); k = next(i for i, n in enumerate(g.node) if name in n.output)
            a = h.make_graph([h.make_node('Identity', [new], [new + '_t'])], new + '_then', [], [h.make_tensor_value_info(new + '_t', T.FLOAT, None)]); b = h.make_graph([h.make_node('Identity', [name], [new + '_e'])], new + '_else', [], [h.make_tensor_value_info(new + '_e', T.FLOAT, None)])
            for j, n in enumerate((h.make_node('Size', [new], [new + '_n']), h.make_node('Constant', [], [new + '_0'], value=h.make_tensor(new + '_z', T.INT64, [], [1])), h.make_node('Greater', [new + '_n', new + '_0'], [new + '_b']), h.make_node('If', [new + '_b'], [new + '_sw'], then_branch=a, else_branch=b))): g.node.insert(k + 1 + j, n)
        onnx.save(m, f)
    o = ort.SessionOptions(); o.intra_op_num_threads = os.cpu_count() or 2; o.log_severity_level = 3; return ort.InferenceSession(f, o, providers=['CPUExecutionProvider'])
def run(ids, style, dur=None, f0=None):
    global _S
    if _S is None: _S = model()
    e = np.zeros((1,), 'float32'); a, d, f = _S.run(None, {'tokens': np.array([ids], 'int64'), 'style': style.reshape(1, 256).astype('float32'), 'speed': np.ones(1, 'float32'), 'dur_in': e if dur is None else dur.astype('float32'), 'f0_in': e if f0 is None else f0.astype('float32')})
    return np.asarray(a).ravel(), np.asarray(d).ravel(), np.asarray(f).ravel()
def say_it(text):
    global _G
    if _G is None:
        import espeakng_loader
        from phonemizer.backend.espeak.wrapper import EspeakWrapper
        EspeakWrapper.set_library(espeakng_loader.get_library_path())
        try: EspeakWrapper.set_data_path(espeakng_loader.get_data_path())
        except Exception: pass
        from misaki import en, espeak
        _G = en.G2P(trf=False, british=True, fallback=espeak.EspeakFallback(british=True))
    return _G(text)[1]
def voices():
    global _V
    if _V is None: z = np.load(os.path.join(HERE, 'laila2.npz')); _V = {k: z[k] for k in z.files}
    return _V
def line(L, strength=1.0, V=None):
    """one line of the script, acted -> audio, [[word, start, end], ...] with exactly the words of L['say'].split()"""
    from kokoro_onnx.config import DEFAULT_VOCAB as VO
    V = V or voices(); act = L.get('act', 'plain'); pace, up, mel, loud, who = ACT.get(act, ACT['plain']); base = ACT['plain'][0]; up *= strength; mel = 1 + (mel - 1) * strength; pace = base + (pace - base) * strength
    tk = say_it(L['say']); ids, own = [0], []; group = []; g = 0
    for i, t in enumerate(tk):
        for ch in ((L.get('pron') or {}).get(t.text) or t.phonemes or ''):
            if ch in VO: ids.append(VO[ch]); own.append((i, ch))
        group.append(g)
        if t.whitespace: ids.append(VO[' ']); own.append((None, ' ')); g += 1
    ids.append(0); n = len(ids) - 2
    if n > 505: raise SystemExit('this line is too long for one breath, split it: ' + L['say'][:60])
    st = V.get(who, V['plain']); st = st[min(max(n, 0), len(st) - 1)]; hit = {clean(w) for h in L.get('hit', []) for w in h.split()}; W = [clean(t.text) for t in tk]; real = [k for k, w in enumerate(W) if w]; big = [k for k in real if W[k] not in SMALL]; last = big[-1] if big else (real[-1] if real else 0); T = []
    for k, w in enumerate(W):
        u = real.index(k) / max(1, len(real) - 1) if k in real else 1.0; p, s, m = pace, up, mel
        if act == 'shock': s += .8 * u * strength
        if act == 'build': s += 1.6 * u * strength; p *= 1 + .05 * u
        if act == 'chase': p *= 1 + .05 * u
        if act in ('dread', 'sad'): s -= .6 * u * strength
        if act == 'reveal' and k >= last: p *= .92
        if act == 'disbelief' and k == last: s += 1.5 * strength; p *= .95
        if w and w in hit: p *= 1 - .14 * strength; s += (1.3 if act not in ('dread', 'sad', 'whisper') else .5) * strength
        T.append((p, s, m))
    _, d, _ = run(ids, st); nd = d.copy(); carry = 0.0
    for k, (i, ch) in enumerate(own):
        if i is not None and ch not in PUNCT: v = d[k + 1] / T[i][0] + carry; nd[k + 1] = max(2 if ch in VOWEL and d[k + 1] >= 2 else 1, round(v)); carry = float(np.clip(v - nd[k + 1], -.6, .6))
        elif ch in '.!?…': nd[k + 1] = np.clip(d[k + 1], 5, 14)
    _, _, f = run(ids, st, nd[None]); c = np.r_[0, np.cumsum(nd)].astype(int) * 2; S = np.full(len(f), up); R = np.full(len(f), mel); now = (pace, up, mel)
    for k, (i, ch) in enumerate(own):
        if i is not None: now = T[i]
        S[c[k + 1]:c[k + 2]] = now[1]; R[c[k + 1]:c[k + 2]] = now[2]
    w = np.hanning(9); w /= w.sum(); S = np.convolve(np.pad(S, 4, 'edge'), w, 'valid'); R = np.convolve(np.pad(R, 4, 'edge'), w, 'valid'); v = f > 55; f2 = f.copy()
    if v.any(): m = np.median(f[v]); f2[v] = np.clip(m * 2 ** ((R[v] * 12 * np.log2(f[v] / m) + S[v]) / 12), 62, 480)
    a, _, _ = run(ids, st, nd[None], f2[None, None]); t = np.cumsum(np.r_[0, nd]) * HOP / SR; out = []; script = L['say'].split()
    for j in range(g + 1):
        ks = [k for k, (i, ch) in enumerate(own) if i is not None and group[i] == j and ch not in PUNCT]
        if ks: out.append([float(t[ks[0] + 1]), float(t[ks[-1] + 2])])
    if len(out) == len(script): words = [[w_, *x] for w_, x in zip(script, out)]
    else: raise SystemExit(f'{len(script)} words written, {len(out)} spoken: "{L["say"]}"')
    return a * loud, words
def hear(a):
    global _W; d = os.environ.get('WHISPER')
    if not d: return None
    if _W is None:
        import sherpa_onnx as so
        n = next(f for f in os.listdir(d) if f.endswith('encoder.int8.onnx'))[:-len('encoder.int8.onnx')]; _W = so.OfflineRecognizer.from_whisper(encoder=f'{d}/{n}encoder.int8.onnx', decoder=f'{d}/{n}decoder.int8.onnx', tokens=f'{d}/{n}tokens.txt', language='en', num_threads=2)
    from scipy.signal import resample_poly
    s = _W.create_stream(); s.accept_waveform(16000, resample_poly(np.r_[np.zeros(4800), a, np.zeros(7200)], 2, 3).astype('float32')); _W.decode_stream(s); return s.result.text
def misheard(text, heard):
    """how many sounds of the line were not understood, 0 to 1: compared as sounds, so numbers, spelling and "their / they're" don't count"""
    p = lambda s: re.sub(r'[^\w]', '', ''.join(t.phonemes or '' for t in say_it(re.sub(r'[-–—"“”]', ' ', re.sub(r'\$(\d+)', r'\1 dollars', s)))).replace('ˈ', '').replace('ˌ', '').replace('ː', '')); a, b = p(text), p(heard); d = np.arange(len(b) + 1)
    for i in range(1, len(a) + 1):
        q = d.copy(); d[0] = i
        for j in range(1, len(b) + 1): d[j] = min(q[j] + 1, d[j - 1] + 1, q[j - 1] + (a[i - 1] != b[j - 1]))
    return float(d[-1]) / max(1, len(a))
def read(lines, gap=.10, lead=.06, V=None, log=print):
    """a whole script -> audio, words, [[start, end] of every line]. gap = the rest after a line in seconds, plus its own "pause"."""
    out, W, spans, at = [np.zeros(int(lead * SR))], [], [], int(lead * SR) / SR
    for k, L in enumerate(lines):
        best = None; kept = os.path.join(MODELS, 'lines', hashlib.sha1(json.dumps([L['say'], L.get('act'), L.get('hit'), L.get('pron'), ACT.get(L.get('act', 'plain')), os.path.getsize(os.path.join(HERE, 'laila2.npz')), bool(os.environ.get('WHISPER')), hashlib.sha1(open(os.path.abspath(__file__), 'rb').read()).hexdigest()]).encode()).hexdigest()[:20] + '.npz') if V is None else ''
        if kept and os.path.exists(kept): z = np.load(kept); q = json.loads(str(z['q'])); best = (q['e'], q['s'], z['a'], q['w'], q['h'])
        for s in () if best else (1.0, .7, .4, 0.0):
            a, w = line(L, s, V); h = hear(a); e = 0.0 if h is None else misheard(L['say'], h)
            if best is None or e < best[0] - .02: best = (e, s, a, w, h)
            if e <= .10: break
        e, s, a, w, h = best
        if kept and not os.path.exists(kept): os.makedirs(os.path.dirname(kept), exist_ok=True); np.savez(kept, a=a, q=json.dumps(dict(e=e, s=s, w=w, h=h)))
        on = np.where(np.abs(a) > .012)[0]; i0, i1 = max(0, on[0] - int(.02 * SR)), min(len(a), on[-1] + int(.06 * SR)); a = a[i0:i1].copy(); n = int(.006 * SR); a[:n] *= np.linspace(0, 1, n); n = int(.03 * SR); a[-n:] *= np.linspace(1, 0, n)
        if log: log(f"{k + 1:2} {L.get('act', 'plain'):9} {len(a) / SR:4.1f} s  acting {s:.1f}  not understood {100 * e:.0f}%" + (f'   heard: {h}' if e > .10 else ''))
        spans.append([round(at, 3), round(at + len(a) / SR, 3)]); W += [[x, round(max(at, at + b - i0 / SR), 3), round(min(at + len(a) / SR, at + c - i0 / SR), 3)] for x, b, c in w]; r = gap + float(L.get('pause') or 0) if k < len(lines) - 1 else .08; out += [a, np.zeros(int(r * SR))]; at += len(a) / SR + int(r * SR) / SR
    x = np.concatenate(out); v = np.abs(x) > .02 * np.abs(x).max(); x = x * (.1 / np.sqrt(np.mean(x[v] ** 2))); p = np.abs(x).max(); return (x * min(1, .92 / p)).astype('float32'), W, spans
if __name__ == '__main__':
    import soundfile as sf
    if sys.argv[1] == '--say': a, W, _ = read([dict(say=sys.argv[2], act=sys.argv[3])]); sf.write(sys.argv[4], a, SR); print(W); sys.exit()
    J = json.load(open(sys.argv[1])); slug = J.get('slug') or os.path.splitext(os.path.basename(sys.argv[1]))[0]; os.makedirs(sys.argv[2], exist_ok=True); a, W, spans = read(J['lines']); sf.write(f'{sys.argv[2]}/{slug}.wav', a, SR, subtype='PCM_16')
    json.dump(dict(slug=slug, voice='laila2', seconds=round(len(a) / SR, 3), words=W, lines=spans), open(f'{sys.argv[2]}/{slug}.json', 'w'), ensure_ascii=False); print(f'{slug}: {len(a) / SR:.1f} s, {len(W)} words, {60 * len(W) / (len(a) / SR):.0f} a minute')
