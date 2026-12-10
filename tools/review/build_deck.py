"""Build a flick-through review deck from the latest renders.
Each render is split into shots by cut detection; each shot becomes a small proxy mp4 (640x360) with its narration.
Shots not yet rendered come from the plan rows (review/film_plan_v2.html data) as text slides.
Output: review/deck/ (index.html + media/). Usage: python3 tools/review/build_deck.py"""
import json, os, re, subprocess, glob, html, hashlib
R = '/home/user/Dawn/'
OUT = R + 'review/deck/'; MED = OUT + 'media/'
os.makedirs(MED, exist_ok=True)

def words(path, line):
    w = json.load(open(R + path))
    return w.get(line) or w.get(line.replace('L0', 'L')) or []
def latest(pattern):
    fs = sorted(glob.glob(R + pattern), key=os.path.getmtime)
    return fs[-1] if fs else None
def dur(f):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).decode())

# ---- sources in film order: (part, title, render glob, [(line, at_s_in_render, words_json, words_key)])
p2 = json.load(open(R + 'vo/P2/lines.json'))['lines']; p3 = json.load(open(R + 'vo/P3/lines.json'))['lines']
def span(lines, a, b):   # lines between ids a..b with starts relative to the first line's start
    ids = [l['line'] for l in lines]; s = lines[ids.index(a)]['start'] - (0 if a in ('L37', 'L63') else 0)
    return [l for l in lines[ids.index(a):ids.index(b) + 1]]
def rel(lines, t0, wj):
    return [(l['line'], l['start'] - t0, wj, l['line']) for l in lines]
P1L = {l['line']: l for l in json.load(open(R + 'vo/P1/lines.json'))['lines']}
secA_latest = latest('renders/P1/SECTION-A_v0[2-9].mp4'); secA2 = secA_latest is not None
SOURCES = [
 ('1', 'Cold open', 'renders/P1/OPENING_v08_score.mp4', [('L1', 9.0, 'vo/P1/words.json', 'L1'), ('L15', 33.59, 'vo/P1/words.json', 'L15'), ('L17', 39.19, 'vo/P1/words.json', 'L17')]),
]
if secA2:
    tl = json.load(open(R + 'motion/src/sectionA/timeline.json'))
    aud = []
    for a in tl['audio']:
        m = re.search(r'L0?(\d+)(v2)?', a['src']); L = 'L' + m.group(1)
        wj = 'vo/P1v2/L%02d.words.json' % int(m.group(1)) if m.group(2) else 'vo/P1/words.json'
        aud.append((L, a['at'], wj, L, a.get('from', 0) / 24, a.get('to', 10**6) / 24))
    SOURCES.append(('1', 'Section A', secA_latest[len(R):], aud))
else:
    SOURCES.append(('1', 'Section A (v01, before tonight\'s fixes)', 'renders/P1/SECTION-A_v01.mp4',
        [(L, at, 'vo/P1/words.json', L) for L, at in [('L3', 0), ('L5', 16.08), ('L7', 45.66), ('L9', 69.76), ('L11', 91.84), ('L13', 113.84)]]))
for sec, a, b in (('B', 'L19', 'L27'), ('C', 'L29', 'L35')):
    f = latest(f'renders/P1/SECTION-{sec}_v*.mp4')
    if f:
        ls = [l for l in P1L.values() if int(a[1:]) <= int(l['line'][1:]) <= int(b[1:])]
        t0 = ls[0]['start']
        SOURCES.append(('1', f'Section {sec}', f[len(R):], [(l['line'], l['start'] - t0, 'vo/P1/words.json', l['line']) for l in ls]))
for part, name, lines, a, b in (('2', 'P2A', p2, 'L37', 'L46'), ('2', 'P2B', p2, 'L47', 'L61'), ('3', 'P3A', p3, 'L63', 'L73'), ('3', 'P3B', p3, 'L75', 'L87')):
    f = latest(f'renders/P{part}/{name}_v*.mp4')
    if not f: continue
    ls = span(lines, a, b); t0 = 0.0 if a in ('L37', 'L63') else ls[0]['start']
    SOURCES.append((part, name, f[len(R):], [(l['line'], l['start'] - t0, f'vo/P{part}/words.json', l['line']) for l in ls]))

for n in ('4', '5', '6', '7'):
    f = latest(f'renders/P{n}/P{n}_v*.mp4')
    if not f: continue
    ls = json.load(open(R + f'vo/P{n}/lines.json'))['lines']
    SOURCES.append((n, f'Part {n}' if n != '7' else 'Ending', f[len(R):], [(l['line'], l['start'], f'vo/P{n}/words.json', l['line']) for l in ls]))

def cuts(f):
    out = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-vf', "scale=320:-2,select='gt(scene,0.16)',showinfo", '-an', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    return [float(m) for m in re.findall(r'pts_time:([0-9.]+)', out)]

slides = []
for part, title, f, aud in SOURCES:
    path = R + f
    if not os.path.exists(path): continue
    D = dur(path); cs = [c for c in cuts(path) if 0.5 < c < D - 0.5]
    b = [0.0]
    for c in cs:
        if c - b[-1] >= 1.8: b.append(c)
    if D - b[-1] < 1.5 and len(b) > 1: b.pop()
    b.append(D)
    nb = [b[0]]                      # split long stretches into ~10 s slides
    for x, y in zip(b, b[1:]):
        k = int((y - x) // 12)
        nb += [x + (y - x) * j / (k + 1) for j in range(1, k + 1)] + [y]
    b = nb
    # narration per segment
    allw = []
    for a in aud:
        L, at, wj, key = a[:4]; f0, f1 = (a[4], a[5]) if len(a) > 4 else (0, 10**6)
        for w in words(wj, key) if not wj.endswith('.words.json') else json.load(open(R + wj)):
            if f0 <= w[1] < f1: allw.append((w[0], at + w[1] - f0, at + w[2] - f0, L))
    tag = hashlib.md5((f + str(os.path.getmtime(path))).encode()).hexdigest()[:6]
    name = f'{os.path.basename(f)[:-4]}_{tag}'
    mp4 = MED + name + '.mp4'
    if not os.path.exists(mp4):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', path, '-vf', 'scale=640:-2,fps=24', '-c:v', 'libx264', '-preset', 'veryfast',
                        '-crf', '31', '-g', '24', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '56k', '-ac', '1', '-movflags', '+faststart', mp4], check=True)
    for i, (s, e) in enumerate(zip(b, b[1:])):
        ws = [w for w in allw if w[1] < e and w[2] > s]
        lines = sorted({w[3] for w in ws}, key=lambda x: int(x[1:]))
        slides.append(dict(part=part, sec=title, kind='video', src='media/' + name + '.mp4', s=round(s, 3), e=round(e, 3),
                           t=f'{int(s // 60)}:{s % 60:04.1f}–{int(e // 60)}:{e % 60:04.1f}', dur=round(e - s, 1),
                           lines=lines, text=' '.join(w[0] for w in ws)))

# ---- planned shots for Parts not rendered yet (and parts of Parts)
rows = json.loads(re.search(r'const R=(\[.*?\]);\n', open(R + 'review/film_plan_v2.html').read(), re.S).group(1).replace('<\\/', '</'))
covered = {(s[0], a[0]) for s in SOURCES if os.path.exists(R + s[2]) for a in s[3]}
for r in rows:
    p = r['part']
    if p == '1': continue
    if (p, r['line']) in covered: continue
    slides.append(dict(part=p, sec='Plan (not rendered yet)', kind='plan', id=r['id'], line=r['line'], words=r['words'], now=r['now'], v=r['v']))
json.dump(slides, open(OUT + 'slides.json', 'w'))
used = {os.path.basename(x['src']) for x in slides if 'src' in x}
for f in os.listdir(MED):
    if f not in used: os.remove(MED + f)
tpl = open(R + 'tools/review/deck_template.html').read()
open(OUT + 'index.html', 'w').write(tpl.replace('/*SLIDES*/[]', json.dumps(slides).replace('</', '<\\/')))
print(len(slides), 'slides', sum(1 for s in slides if s['kind'] == 'video'), 'videos')
