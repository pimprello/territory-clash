# The report card: looks at a finished video the way a scrolling viewer meets it, and measures what the playbook asks for.
#   python3 history/studio/watch.py <video.mp4> [<out folder>] [--title "..."] [--compare folder]     writes card.json, open.jpg (first 3 s, 6 pictures), all.jpg (one picture a second)
# Needs ffmpeg and python packages numpy pillow; with sherpa-onnx and the whisper model folder in $WHISPER it also writes down and checks the words,
# with praat-parselmouth the pitch. It only measures: whether a picture is any good is for the two reviewers to say, with open.jpg and all.jpg in front of them.
import sys, os, re, json, subprocess, numpy as np
a = sys.argv[1:]; opt = {}
for k in ('--title', '--compare'):
    if k in a: i = a.index(k); opt[k] = a[i + 1]; del a[i:i + 2]
V = a[0]; OUT = a[1] if len(a) > 1 else os.path.splitext(V)[0] + '_card'; os.makedirs(OUT, exist_ok=True)
run = lambda *c: subprocess.run(c, capture_output=True)
p = json.loads(run('ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height:format=duration', '-of', 'json', V).stdout); D = float(p['format']['duration'])
v = next(s for s in p['streams'] if s['codec_type'] == 'video'); tall = v['height'] > v['width']; W, H = (72, 128) if tall else (128, 72); FPS = 10
g = np.frombuffer(run('ffmpeg', '-v', 'error', '-i', V, '-vf', f'fps={FPS},scale={W}:{H}:flags=area', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-').stdout, 'uint8').reshape(-1, H, W, 3).astype('float32') / 255
C = dict(file=os.path.basename(V), seconds=round(D, 1), shape='Short' if tall else 'long'); bad = []
# --- pictures. A "layout" is the colours of the picture in 6 x 8 fields without the caption band; it counts as new when it differs clearly from the one before
pic = g[:, :int(H * .72)] if tall else g[:, :int(H * .82)]
def fields(f, ny=8, nx=6): h, w = f.shape[:2]; return f[:h // ny * ny, :w // nx * nx].reshape(ny, h // ny, nx, w // nx, 3).mean((1, 3))
F = np.array([fields(f) for f in pic]); shots = [0]; ref = F[0]; hold = 0
for i in range(1, len(F)):
    d = np.abs(F[i] - ref).mean(); still = i + 2 < len(F) and np.abs(F[i + 2] - F[i]).mean() < .02
    jump = np.abs(F[i] - F[i - 1]).mean(); cut = i + 1 < len(F) and jump > .06 and jump > 2.5 * np.abs(F[i + 1] - F[i]).mean()   # a hard cut into a picture that moves a lot (drums, a chase) counts too
    if d > .075 and (still or cut) and i - shots[-1] > 3: shots.append(i); ref = F[i]
    elif still and d < .03: ref = .9 * ref + .1 * F[i]
L = np.diff(shots + [len(F)]) / FPS; C['pictures'] = dict(count=len(L), seconds_each=round(D / len(L), 1), longest=round(float(L.max()), 1), longest_at=round(shots[int(L.argmax())] / FPS, 1), starts=[round(s / FPS, 1) for s in shots])
if tall and D / len(L) > 2.6: bad.append(f'B1: a new picture only every {D / len(L):.1f} s (2 is the aim)')
if tall and L.max() > 4.2: bad.append(f'B1: the same picture for {L.max():.1f} s from {shots[int(L.argmax())] / FPS:.0f} s')
rep = [round(shots[k + 2] / FPS, 1) for k in range(len(shots) - 2) if np.abs(F[min(shots[k] + 5, len(F) - 1)] - F[min(shots[k + 2] + 5, len(F) - 1)]).mean() < .05]
C['pictures']['back_to_the_one_before_last'] = rep
m = np.abs(np.diff(g[:FPS + 1], axis=0)).mean((1, 2, 3)); C['opening'] = dict(moves=[round(float(x), 4) for x in m[:10]], first_move=next((round((i + 1) / FPS, 1) for i, x in enumerate(m) if x > .004), None))
if tall and (C['opening']['first_move'] is None or C['opening']['first_move'] > .3): bad.append('A1: nothing clearly moves in the first 0.3 s')
for name, t, n, w in (('open', 0, 6, 300), ('all', 0, None, 170)):
    n_ = n or int(D); vf = f'fps=2,scale={w}:-1,tile=6x1' if n else f'fps=1,scale={w}:-1,tile=10x{-(-n_ // 10)}'
    run('ffmpeg', '-v', 'error', '-y', '-i', V, '-vf', vf, '-frames:v', '1', '-q:v', '3', os.path.join(OUT, name + '.jpg'))
o = g[5]; np.save(os.path.join(OUT, 'open.npy'), fields(o, 16, 9))
if '--compare' in opt:
    far = []
    for d_, _, fs in os.walk(opt['--compare']):
        if 'open.npy' in fs and os.path.abspath(d_) != os.path.abspath(OUT):
            x = np.load(os.path.join(d_, 'open.npy'))
            if x.shape == fields(o, 16, 9).shape: far.append((round(float(np.abs(x - fields(o, 16, 9)).mean()), 3), os.path.basename(d_)))
    C['openings_like_this_one'] = sorted(far)[:3]
    if far and min(far)[0] < .07: bad.append(f'D1: opens almost like {min(far)[1]}')
# --- does a caption run under YouTube's buttons? The strip is cream or red paper between 71 and 84% of the height; right of 860 (of 1080) the like and comment buttons lie on it
if tall:
    cw, chh = 270, 480; q_ = np.frombuffer(run('ffmpeg', '-v', 'error', '-i', V, '-vf', f'fps=4,scale={cw}:{chh}:flags=area', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-').stdout, 'uint8').reshape(-1, chh, cw, 3).astype(int); ends = []
    for i, f in enumerate(q_):
        b = f[int(chh * .715):int(chh * .835)]; m_ = ((b[..., 0] > 205) & (b[..., 1] > 195) & (b[..., 2] > 165)) | ((b[..., 0] > 140) & (b[..., 1] < 65) & (b[..., 2] < 65)); best = (0, 0)
        for y in range(0, b.shape[0] - 14, 2):
            ix = np.where(m_[y:y + 14].mean(0) > .35)[0]
            if len(ix) < 40: continue
            for r_ in np.split(ix, np.where(np.diff(ix) > 9)[0] + 1):
                if r_[-1] - r_[0] > best[1] - best[0]: best = (r_[0], r_[-1])
        if best[1] - best[0] > 70: ends.append((i / 4, int(best[1]) * 4 + 4))
    far_ = [t for t, e in ends if e > 868]; C['captions'] = dict(reach_right_to=int(np.percentile([e for _, e in ends], 95)) if ends else None, share_under_buttons=round(len(far_) / max(1, len(ends)), 2))
    if len(far_) > .08 * max(1, len(ends)): bad.append(f"H1: captions reach x {C['captions']['reach_right_to']}, under YouTube's buttons (860 at most), in {100 * len(far_) / len(ends):.0f}% of the pictures with a caption, first at {far_[0]:.0f} s")
# --- how many pictures stand in front of striped sun rays instead of a real place? The strong edges of the upper 72% all point at one spot (29 Dec, five films: it found 31, the Viewer counted 41 by eye, one of ours was a street: it says too few rather than too many)
if tall:
    from PIL import Image, ImageFilter
    rw, rh, ray = 270, 480, []
    for s_, e_ in zip(C['pictures']['starts'], C['pictures']['starts'][1:] + [D]):
        t = round((s_ + e_) / 2, 1); b = run('ffmpeg', '-v', 'error', '-ss', str(t), '-i', V, '-frames:v', '1', '-vf', f'scale={rw}:{rh},format=gray', '-f', 'rawvideo', '-').stdout
        if len(b) < rw * rh: continue
        gy, gx = np.gradient(np.asarray(Image.frombytes('L', (rw, rh), b).filter(ImageFilter.GaussianBlur(1.2)), float)); m_ = np.hypot(gx, gy); m_[int(rh * .72):] = 0; m_[:4] = 0; m_[:, :4] = 0; m_[:, -4:] = 0
        y, x = np.where(m_ > 2.5); nx, ny = gx[y, x] / m_[y, x], gy[y, x] / m_[y, x]; best = (0, 0)
        for cy in range(168, 312, 8):
            for cx in range(108, 164, 8):
                dx, dy = x - cx, y - cy; r_ = np.hypot(dx, dy) + 1e-6; far_r = r_ > 70; al = far_r & (np.abs(dx * nx + dy * ny) / r_ < .045)
                h_ = np.histogram(np.arctan2(dy[al], dx[al]), 36, (-np.pi, np.pi))[0]; h_[[0, 8, 9, 17, 18, 26, 27, 35]] = 0   # straight up, down and sideways is any wall or shelf
                best = max(best, (int((h_ > 25).sum()), float(h_.sum() / max(1, far_r.sum()))))
        if best[0] >= 15 and best[1] >= .05: ray.append(t)
    C['pictures']['sun_rays'] = ray
    if len(ray) > 3: bad.append(f"D4: {len(ray)} pictures in front of striped sun rays, three at most, the others in a real place: at {', '.join(str(t) for t in ray)} s")
# --- sound
x = np.frombuffer(run('ffmpeg', '-v', 'error', '-i', V, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-').stdout, 'float32').copy()
eb = run('ffmpeg', '-hide_banner', '-nostats', '-i', V, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-').stderr.decode(); q = lambda k: (re.findall(k + r':\s+(-?[\d.]+)', eb) or [None])[-1]
C['sound'] = dict(lufs=q('I'), range=q('LRA'))
lv = 20 * np.log10(np.sqrt((x[:len(x) // 800 * 800].reshape(-1, 800) ** 2).mean(1)) + 1e-6); low = np.append(lv < np.median(lv) - 16, False); C['sound']['silences'] = []; s0 = None   # M4: everything out, 16 dB under the usual, for 0.35 s or more
for i, z in enumerate(low):
    if z and s0 is None: s0 = i
    if not z and s0 is not None:
        if i - s0 >= 7 and 1 < s0 / 20 < D - 1.5: C['sound']['silences'].append([round(s0 / 20, 1), round((i - s0) / 20, 2)])
        s0 = None
if tall and not C['sound']['silences']: bad.append('M4: not one real silence (0.35 s with everything out, music and place too) before the biggest line')
if tall and len(C['sound']['silences']) > 2: bad.append(f"M4: {len(C['sound']['silences'])} silences, one is the strong one")
try:
    import parselmouth
    f0 = parselmouth.Sound(x.astype('float64'), 16000).to_pitch_ac(time_step=.01, pitch_floor=60, pitch_ceiling=600).selected_array['frequency']; f0 = f0[f0 > 0]; C['sound']['pitch_hz'] = int(np.median(f0))
except Exception: pass
W_ = os.environ.get('WHISPER')
if W_:
    import sherpa_onnx as so
    n = next(f for f in os.listdir(W_) if f.endswith('encoder.int8.onnx'))[:-len('encoder.int8.onnx')]
    R = so.OfflineRecognizer.from_whisper(encoder=f'{W_}/{n}encoder.int8.onnx', decoder=f'{W_}/{n}decoder.int8.onnx', tokens=f'{W_}/{n}tokens.txt', language='en', num_threads=2)
    def hear(y): s = R.create_stream(); s.accept_waveform(16000, y); R.decode_stream(s); return s.result.text.strip()
    parts = []; i = 0
    while i < len(x):   # cut in quiet places, so no word is split
        j = min(len(x), i + 26 * 16000)
        if j < len(x):
            e = [np.abs(x[k:k + 1600]).mean() for k in range(j - 5 * 16000, j, 1600)]; j = j - 5 * 16000 + int(np.argmin(e)) * 1600 + 800
        parts.append(hear(x[i:j])); i = j
    T = ' '.join(parts); C['words'] = T; ws = re.findall(r"[a-z0-9'-]+", T.lower()); S = [s.strip() for s in re.split(r'(?<=[.!?])\s+', T) if s.strip()]
    first = S[0] if S else ''; n1 = len(first.split()); C['script'] = dict(words=len(ws), words_a_minute=round(60 * len(ws) / D), first_sentence=first, first_sentence_words=n1, you=sum(w in ('you', 'your', "you're", 'yours', "you'd") for w in ws), but_so=len(re.findall(r'(?:^|[.!?] )(?:but|so|then suddenly|except)\b', T.lower())), years=re.findall(r'\b(?:1\d\d\d|20\d\d|\d+ (?:BC|AD))\b', T), sentences=len(S))
    if tall:
        if n1 > 11: bad.append(f'A2: the first sentence has {n1} words (10 at most)')
        if re.match(r'(in|around|by)\s+(the year\s+)?\d', first.lower()): bad.append('A2: it opens on a date')
        if len(C['script']['years']) > 1: bad.append(f"B4: {len(C['script']['years'])} years said out loud (1 at most): {', '.join(C['script']['years'])}")
        if C['script']['you'] < 2: bad.append('B6: "you" is said less than twice')
        if opt.get('--title'):
            small = set('a an the of to in on at and or is was were did do how why what who it its his her he she they their that this with for from by not no so as had have has be been'.split())
            tw = {w for w in re.findall(r"[a-z']+", opt['--title'].lower()) if w not in small}; late = ' '.join(S[int(len(S) * .75):]).lower(); C['script']['title_words_in_first_sentence'] = sorted(w for w in tw if w in first.lower())
C['to_fix'] = bad; json.dump(C, open(os.path.join(OUT, 'card.json'), 'w'), indent=1, ensure_ascii=False); print(json.dumps(C, indent=1, ensure_ascii=False)); subprocess.call([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'layers.py'), V, OUT])
