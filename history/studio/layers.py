# The overlap sheets: every shot of a finished video, big enough to see what lies on top of what.
#   python3 history/studio/layers.py <video.mp4> <out folder>      reads card.json there (watch.py makes it), writes layers_1.jpg, layers_2.jpg ...
# Three pictures a shot: just after it opens, in the middle, just before it ends (things collide while they move, not when they rest). The red lines are where YouTube's own
# buttons (right) and title (bottom) lie on a phone: words and faces stay out of there. A machine can't tell a hand IN FRONT of a face from one drawn on it by mistake, so these are for eyes.
import sys, os, json, subprocess
from PIL import Image, ImageDraw
V, OUT = sys.argv[1:3]; C = json.load(open(os.path.join(OUT, 'card.json'))); S = C['pictures']['starts'] + [C['seconds']]; tall = C['shape'] == 'Short'
w, h = (290, 516) if tall else (480, 270); per = 6 if tall else 3; rows = 3 if tall else 5; T = []
for a, b in zip(S, S[1:]):
    d = b - a; T += [(round(a + min(.35, d * .25), 2), a), (round(a + d * .55, 2), a), (round(max(a, b - .15), 2), a)]
for f in os.listdir(OUT):
    if f.startswith('layers_'): os.remove(os.path.join(OUT, f))
n = per * rows
for k in range(0, len(T), n):
    im = Image.new('RGB', (per * (w + 6), rows * (h + 22)), (25, 25, 25)); d = ImageDraw.Draw(im)
    for i, (t, a) in enumerate(T[k:k + n]):
        r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(t), '-i', V, '-frames:v', '1', '-vf', f'scale={w}:{h}', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], capture_output=True).stdout
        if len(r) < w * h * 3: continue
        x, y = (i % per) * (w + 6), (i // per) * (h + 22); im.paste(Image.frombytes('RGB', (w, h), r[:w * h * 3]), (x, y + 18)); d.text((x + 3, y + 3), f'{t:.1f} s', fill=(255, 230, 120))
        if tall: d.line([(x + w * 860 / 1080, y + 18 + h * 900 / 1920), (x + w * 860 / 1080, y + 18 + h * 1560 / 1920), (x, y + 18 + h * 1560 / 1920)], fill=(230, 40, 40), width=1)
    im.save(os.path.join(OUT, f'layers_{k // n + 1}.jpg'), quality=85)
print(f'{len(T)} pictures on {-(-len(T) // n)} sheets')
