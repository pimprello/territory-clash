"""Reads a script for the narrator and says what would make people swipe or what looks machine-made (rules: ../PLAYBOOK.md). Only the standard library.

  python3 history/studio/voice/check.py <script.json>     one script, compared with the three that go up before it
  python3 history/studio/voice/check.py                   all waiting scripts, in their order

It can't judge whether a story is good or true. The Viewer (../VIEWER.md) and two sources do that."""
import sys, os, re, json, glob
HERE = os.path.dirname(os.path.abspath(__file__)); ACTS = {'plain', 'shock', 'whisper', 'warm', 'disbelief', 'dread', 'laugh', 'chase', 'reveal', 'sad', 'build'}
word = lambda s: re.findall(r"[A-Za-z0-9'-]+", s); first = lambda s: (word(s) or [''])[0].lower(); sent = lambda s: [x for x in re.split(r'(?<=[.!?…:])\s+', s) if x]
YEAR = re.compile(r'\b(1\d{3}|20\d\d|(?:nineteen|eighteen|seventeen|sixteen|fifteen|fourteen) (?:hundred|[a-z]+ty|[a-z]+teen))\b')
def look(S, before=()):
    L = S['lines']; say = [l['say'] for l in L]; n = len(L); o = []; W = sum(len(word(x)) for x in say); secs = W / 180 * 60 + sum(l.get('pause') or 0 for l in L) + .1 * n
    if S.get('length_test'): secs > 105 and o.append(f'about {secs:.0f} s long: a length test ends at 105')   # playbook T2
    elif secs > 62: o.append(f'about {secs:.0f} s long: Shorts are 45 to 60 (Rellz: around 45)')
    if len(word(sent(say[0])[0])) > 10: o.append(f'the first sentence has {len(word(sent(say[0])[0]))} words, 10 at most: "{sent(say[0])[0]}"')
    if YEAR.search(say[0]): o.append('a year in the first line')
    if '?' not in ' '.join(say[:2]) and not re.search(r'nobody|has to|will|should not|never', say[1]): o.append('after two lines nobody knows which question gets answered')
    y = [m for x in say for m in YEAR.findall(x)]
    if len(y) > 1: o.append(f'{len(y)} years said out loud, one at most: {", ".join(y)}')
    c = [i + 1 for i, x in enumerate(say) if first(x) in ('so', 'but', 'and')]
    if len(c) > .45 * n: o.append(f'{len(c)} of {n} lines start with So, But or And (lines {", ".join(map(str, c))}): leave the word out where the line stands without it')
    a = [first(x) for x in say]; r = [i + 2 for i in range(n - 2) if a[i] == a[i + 1] == a[i + 2]]
    if r: o.append(f'three lines in a row start with the same word (line {r[0]})')
    k = sum(len(re.findall(r'\? No\b', x)) for x in say)
    if k > 1: o.append(f'"...? No." {k} times, once at most')
    g = [i + 1 for i, l in enumerate(L) if l.get('act') == 'laugh']
    if len(g) > 1: o.append(f'she laughs in lines {", ".join(map(str, g))}: one real joke a video')
    if sum(l.get('act') == 'shock' for l in L) > 3: o.append('more than three shocks: nothing is a shock any more')
    d = [i + 2 for i in range(n - 1) if L[i].get('act') == L[i + 1].get('act')]
    if d: o.append(f'the same act twice in a row (line {", ".join(map(str, d))})')
    b = sorted({l.get('act') for l in L} - ACTS - {None})
    if b: o.append(f'she does not know: {", ".join(b)}')
    for i, l in enumerate(L):
        if max(len(word(x)) for x in sent(l['say'])) > 20: o.append(f'line {i + 1} has a sentence of more than 20 words')
        if len(word(l['say'])) > 26: o.append(f'line {i + 1} is too long for one picture change every 2 seconds and one breath')
        miss = [h for h in l.get('hit', []) if not all(re.sub(r"[^a-z0-9']", '', w.lower()) in {re.sub(r"[^a-z0-9']", '', q.lower()) for q in re.split(r'[\s-]+', l['say'])} | {re.sub(r"[^a-z0-9']", '', q.lower()) for q in l['say'].split()} for w in h.split())]
        if miss: o.append(f'line {i + 1}: the word to hit is not in it: {", ".join(miss)}')
        if re.search(r'\b(historians (think|say)|chroniclers?|scholars|it is said that|according to)\b', l['say'], re.I): o.append(f'line {i + 1} sounds like school: "{l["say"][:50]}"')
    if g and not any(L[i - 1].get('pause') for i in g if i < n) and g[0] < n: o.append(f'no rest after the joke in line {g[0]}: give it "pause": 0.35, people laugh or they don\'t')
    if not S.get('sound_idea') or not S.get('film_idea'): o.append('no "sound_idea" or no "film_idea" in it (playbook M1): one sound that belongs to the story, comes back and changes; one picture idea')
    u = [i + 1 for i, l in enumerate(L) if l.get('act') == 'sad']
    if len(u) > 1: o.append(f'sad in lines {", ".join(map(str, u))}: one at most, say what may still go wrong instead (playbook K3)')
    if len(S.get('sources') or []) < 2: o.append('no two sources in it ("sources": [...])')
    if '—' in ' '.join(say): o.append('a long dash: she reads it as a stumble')
    if S.get('ending') == 'comments' and 'comments' not in say[-1].lower(): o.append('the ending is "comments", but the last line does not ask')
    if S.get('ending') == 'loop' and 'comments' in say[-1].lower(): o.append('the ending is "loop", but the last line asks for comments')
    t = re.sub(r'#\S+', '', S.get('title') or '').strip(); q = re.sub(r'[^\x00-\x7f]', '', t).strip()
    if not 34 <= len(q) <= 60: o.append(f'the title has {len(q)} letters, 36 to 60 do best')
    if [w for w in word(q) if len(w) > 3 and w.isupper()]: o.append('a word in capitals in the title')
    B = list(before)[-3:]
    for name, f in (('the first word she says', lambda s: first(s['lines'][0]['say'])), ('the first word of the title', lambda s: first(s.get('title') or ''))):
        same = [s['slug'] for s in B if f(s) == f(S)]
        if len(same) > (1 if 'title' in name else 0): o.append(f'{name} ("{f(S)}") is the same as in {", ".join(same)}')
    if B and S.get('ending') and len(B) > 1 and all(s.get('ending') == S['ending'] for s in B[-2:]): o.append(f'the third "{S["ending"]}" ending in a row')
    return W, secs, o
if __name__ == '__main__':
    A = [json.load(open(f)) for f in glob.glob(HERE + '/scripts/*.json')]; A.sort(key=lambda s: s.get('rank', 100)); bad = 0
    P = json.load(open(HERE + '/../../posted.json')) if os.path.exists(HERE + '/../../posted.json') else {}
    if len(sys.argv) > 1: S = json.load(open(sys.argv[1])); todo = [(S, [s for s in A if s.get('rank', 100) < S.get('rank', 100) and s['slug'] != S.get('slug')])]
    else: todo = [(s, A[:i]) for i, s in enumerate(A) if s['slug'] not in P]
    for S, before in todo:
        W, secs, o = look(S, before); bad += len(o); print(f"{'!!' if o else 'ok'} {S.get('rank', '')} {S.get('slug')}: {len(S['lines'])} lines, {W} words, about {secs:.0f} s"); [print('     - ' + x) for x in o]
    sys.exit(1 if bad else 0)
