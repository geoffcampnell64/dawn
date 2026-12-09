"""Build the first Kdenlive edit (an animatic of the whole film) from the shot list.
- edit/slates/<shot>.png : a slate for every shot (ID, Part, line, description, length); a render's frame where one exists
- edit/dawn_v01.kdenlive : made from edit/template.kdenlive (saved by Kdenlive 26.08 on Geoff's PC), V1 = every shot in order
  at its planned length, Part guides; V2 empty for overlays; A1/A2 empty for VO and music.
Usage: python3 -I tools/edit/build_kdenlive.py /path/to/Dawn"""
import csv, hashlib, json, re, sys, textwrap, uuid
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(sys.argv[1]); E = ROOT / 'edit'; SL = E / 'slates'; SL.mkdir(parents=True, exist_ok=True)
FPS = 24
F = lambda n, s: ImageFont.truetype(str(E / 'fonts' / n), s)
PARTS = {'P1': 'Part One · The Two Crossovers', 'P2': 'Part Two · The Takeoff and the Pact', 'P3': 'Part Three · The Mind', 'P4': 'Part Four · The Engine',
         'P5': 'Part Five · The Hands', 'P6': 'Part Six · The Home', 'P7': 'Ending'}
# shots that already have a frame (renders live outside git; copy them in as stills)
R = ROOT / 'renders'
FRAMES = {
    'P1-001': R / 'type/P1-001_v02.png', 'P1-003': R / 'P1-003/P1-003_CODE-ABSTRACT_v04_frame.png', 'P1-004': R / 'P1-004/P1-004_coin_v01_f0.png',
    'P1-005a': R / 'charts/KIT_week.png', 'P1-009': R / 'cubes/P1-009_cubes_v01.png', 'P1-019': R / 'type/P1-019_v03.png',
    'P1-020': R / 'type/TYPE-part1_v03.png', 'P1-027': R / 'P1-027/P1-027_CODE-CHART_v05_f236.png', 'P1-028': R / 'cubes/P1-028_cubes_v01.png',
    'P1-029': R / 'cubes/P1-029_cubes_v01.png', 'P1-029a': R / 'type/TYPE-number_v03.png', 'P1-032a': R / 'charts/KIT_robots.png',
    'P1-036': R / 'ripen/RIPEN_p1_bars.png', 'P2-001': R / 'type/TYPE-part2_v03.png', 'P2-045': R / 'ripen/RIPEN_p2_pfd.png',
    'P3-001': R / 'type/TYPE-part3_v03.png', 'P4-001': R / 'type/TYPE-part4_v03.png', 'P4-004': R / 'charts/KIT_area.png',
    'P5-001': R / 'type/TYPE-part5_v03.png', 'P5-017': R / 'ripen/RIPEN_p5_share.png', 'P6-001': R / 'type/TYPE-part6_v03.png',
    'P6-003': R / 'ripen/V2_terra_emis.png', 'P6-006': R / 'ripen/V2_terra_wetbulb.png', 'P6-024': R / 'ripen/V2_terra_dawn_ppm.png',
}
INK, MIST, BG = (245, 230, 222), (168, 137, 92), (28, 21, 18)

def slate(r, path):
    sid, sec = r['shot_id'], int(r['est_sec'] or 5)
    src = FRAMES.get(sid)
    if src and src.exists():
        im = Image.open(src).convert('RGB').resize((1920, 1080), Image.LANCZOS); d = ImageDraw.Draw(im)
        d.rectangle((0, 1080 - 64, 1920, 1080), fill=(0, 0, 0))  # small ID strip so the edit is readable
        d.text((40, 1080 - 50), f'{sid}  ·  {sec}s  ·  latest render', font=F('IBMPlexMono-Regular.ttf', 26), fill=MIST)
        im.save(path, quality=88); return 'render'
    im = Image.new('RGB', (1920, 1080), BG); d = ImageDraw.Draw(im)
    d.text((110, 90), PARTS[r['part']], font=F('IBMPlexMono-Regular.ttf', 28), fill=MIST)
    d.text((104, 140), sid, font=F('Inter-ExtraLight.otf', 150), fill=INK)
    d.text((110, 330), f"{sec} s  ·  {r['track']}  ·  look {r['look']}  ·  camera: {r['camera']}", font=F('IBMPlexMono-Regular.ttf', 28), fill=MIST)
    y = 420
    for line in textwrap.wrap('“' + r['vo_cue'] + '”', 60):
        d.text((110, y), line, font=F('IBMPlexSerif-Italic.ttf', 46), fill=INK); y += 60
    y += 30
    for line in textwrap.wrap(re.sub(r'\s+', ' ', r['description']), 88)[:9]:
        d.text((110, y), line, font=F('Inter-Light.otf', 32), fill=(230, 214, 204)); y += 44
    d.text((110, 1000), 'NOT MADE YET · slate', font=F('IBMPlexMono-Regular.ttf', 24), fill=(120, 96, 70))
    im.save(path, quality=88); return 'slate'

rows = list(csv.DictReader(open(ROOT / 'shots/film_shots.csv')))
OUT = sys.argv[2] if len(sys.argv) > 2 else 'dawn_v01.kdenlive'
# ---------- voiceover: place recorded lines, then time each shot to where its cue is spoken ----------
import subprocess
PRE = {'L15': 1.3, 'L17': 0.7}  # deliberate beats: silence before the title, and before the Part card
GAP = 0.4  # seconds of air between script lines (little dead air; holds only where a picture needs it)
vo = json.load(open(ROOT / 'vo/P1/lines.json')) if (ROOT / 'vo/P1/lines.json').exists() else {'lines': []}
script = {m.group(1): m.group(2) for m in (re.match(r'^(L\d+):\s*(.*)', l.strip()) for l in open(ROOT / 'script/parts/00_cold_open_and_part1.txt')) if m}
dur = lambda f: float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)]).decode())
lead = sum(float(r['est_sec']) for r in rows if r['part'] == 'P1' and r['script_line'] == 'pre')  # Wells card + burst before the first word
# Minimum holds: an important picture gets the time it needs. When its words are shorter than its hold, silence is
# added at the next natural pause in the voiceover (a breath between sentences, found with silencedetect), never mid-word.
def min_hold(r):
    # every shot moves, so short holds are fine; silence is added only where a picture must be read or felt
    d = r['description']
    if r['shot_id'] in ('P1-002',): return 2.5                 # the first narrated image (voice starts straight after the burst)
    if 'PERSON MOMENT' in d: return 6.0
    if r['track'] in ('CODE-TYPE', 'ARCHIVE'): return 2.5       # a card needs reading time
    return 2.0
def pauses(f):
    out = subprocess.run(['ffmpeg', '-i', str(f), '-af', 'silencedetect=noise=-38dB:d=0.12', '-f', 'null', '-'], capture_output=True, text=True).stderr
    ends = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', out)]
    return ends[:-1]  # the last one is the end of the file
def sentence_pauses(text, d, ps):
    # breaths that fall at the end of a sentence (or a semicolon): map each sentence end to time, keep the nearest pause
    ends = [m.end() / len(text) * d for m in re.finditer(r'[.;?!](\s|$)', text)]
    return sorted({min(ps, key=lambda p: abs(p - e)) for e in ends[:-1] if ps and min(abs(p - e) for p in ps) < 1.2})
LINES = []
for L in vo['lines']:
    f = ROOT / 'vo/P1' / L['file']; d = dur(f); ps = pauses(f)
    LINES.append({'id': L['line'], 'file': f, 'dur': d, 'pauses': sentence_pauses(script[L['line']], d, ps), 'ins': {}})
LIX = {l['id']: k for k, l in enumerate(LINES)}
def film_time(k, rel):
    """time on the film of a moment `rel` seconds into line k, with every inserted silence so far"""
    t = float(lead)
    for j in range(k):
        t += LINES[j]['dur'] + GAP + sum(LINES[j]['ins'].values()) + PRE.get(LINES[j + 1]['id'], 0)
    return t + rel + sum(e for pos, e in LINES[k]['ins'].items() if pos <= rel)
WORDS = json.load(open(ROOT / 'vo/P1/words.json')) if (ROOT / 'vo/P1/words.json').exists() else {}
norm = lambda w: re.sub(r"[^a-z0-9]", '', w.lower())
def cue_words(r, est):
    # the cue's first words found in the recorded line (local Whisper timings); start just before the first word
    ws = WORDS.get(r['script_line']); toks = [norm(w) for w in r['vo_cue'].split() if norm(w)][:4]
    if not ws or not toks: return None
    lw = [norm(w[0]) for w in ws]; best = None
    for k in range(len(lw)):
        sc = sum(1 for a, b in zip(lw[k:k + len(toks)], toks) if a == b)
        if sc >= min(2, len(toks)) and (best is None or (sc, -abs(ws[k][1] - est)) > (best[0], -abs(ws[best[1]][1] - est))):
            best = (sc, k)
    return None if best is None else max(0.0, ws[best[1]][1] - 0.12)
def cue_rel(r):
    L = LINES[LIX[r['script_line']]]; text = script[r['script_line']].lower(); cue = re.sub(r'[“”"…]', '', r['vo_cue']).lower().strip()
    i = text.find(cue[:40]); rel = L['dur'] * i / max(1, len(text)) if i > 0 else 0.0
    if i > 0:
        w = cue_words(r, rel)
        if w is not None: return w
    # snap to the pause just before the cue, so a cut lands on a breath rather than mid-word
    prior = [p for p in L['pauses'] if p <= rel + 0.4]
    return max(prior) if (prior and i > 0 and rel - max(prior) < 2.5) else rel
voiced = [i for i, r in enumerate(rows) if r['script_line'] in LIX]
cue = {i: (LIX[rows[i]['script_line']], cue_rel(rows[i])) for i in voiced}
holds = []
for k in range(len(voiced) - 1):
    i, j = voiced[k], voiced[k + 1]
    need = min_hold(rows[i]) - (film_time(*cue[j]) - film_time(*cue[i]))
    if need <= 0.05: continue
    lj, cj = cue[j]; li, ci = cue[i]
    # where to add the silence: the first pause after shot i starts and at or before shot j's cue (same line as j),
    # else the gap before line j
    # 1) a sentence break after shot i starts and at or before shot j's cue; 2) the gap before line j;
    # 3) otherwise hold the picture BEFORE shot i's words: silence at shot i's own cue (image first, then narration)
    cands = [p for p in LINES[lj]['pauses'] if p <= cj + 1e-6 and (lj != li or p > ci + 1e-6)]
    if cands: lk, pos = lj, min(cands)
    elif lj != li: lk, pos = lj, 0.0
    else: lk, pos = li, ci
    LINES[lk]['ins'][pos] = LINES[lk]['ins'].get(pos, 0) + need
    holds.append((rows[i]['shot_id'], round(need, 2)))
starts = {i: film_time(*cue[i]) for i in voiced}
if voiced: starts[voiced[0]] = float(lead)  # the first narrated shot starts when the picture does, not when its words do
VO_END = film_time(len(LINES) - 1, LINES[-1]['dur']) + GAP
SECS = {}
for k, i in enumerate(voiced):
    nxt = starts[voiced[k + 1]] if k + 1 < len(voiced) else VO_END
    SECS[rows[i]['shot_id']] = max(1.0, nxt - starts[i])
for L, LL in zip(vo['lines'], LINES):
    L['start'] = round(film_time(LIX[L['line']], 0), 3); L['dur'] = round(LL['dur'], 3); L['holds'] = {f'{p:.2f}': round(e, 2) for p, e in sorted(LL['ins'].items())}
if vo['lines']:  # one continuous draft track: each line cut at its breaths, each piece placed at its film time
    parts, filt, n = [], [], 0
    for k, LL in enumerate(LINES):
        cuts = sorted(p for p in LL['ins'] if p > 0); edges = [0.0] + cuts + [LL['dur'] + 0.5]
        for a2, b2 in zip(edges, edges[1:]):
            parts += ['-i', str(LL['file'])]; ms = int(film_time(k, a2) * 1000)
            filt.append(f"[{n}:a]atrim={a2:.3f}:{b2:.3f},asetpts=PTS-STARTPTS,adelay={ms}|{ms}[a{n}]"); n += 1
    mix = ''.join(f'[a{k}]' for k in range(n)) + f'amix=inputs={n}:normalize=0'
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', *parts, '-filter_complex', ';'.join(filt) + ';' + mix, '-ar', '48000', '-ac', '2', str(ROOT / 'vo/P1/P1_vo_draft.flac')], check=True)
    print('holds added:', holds)
    json.dump(vo, open(ROOT / 'vo/P1/lines.json', 'w'), indent=1)
# latest video render per shot (renders/P1/<id>_vNN.mp4 or renders/<id>/<id>_*_vNN.mp4), placed on V1 instead of its slate
RENDERS = {}
for f in sorted(R.glob('P*/*.mp4')):
    m = re.match(r'(P\d-\d{3}[a-z]?)_(?:.*_)?v(\d+)\.mp4$', f.name)
    if m and (m.group(1) not in RENDERS or int(m.group(2)) >= RENDERS[m.group(1)][1]): RENDERS[m.group(1)] = (f, int(m.group(2)))
nframes = lambda f: int(subprocess.check_output(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', str(f)]).decode().strip().strip(','))
kinds = {}
for r in rows:
    kinds[r['shot_id']] = slate(r, SL / f"{r['shot_id']}.jpg")

# ---------- the project, from the template ----------
t = (E / 'template.kdenlive').read_text(encoding='utf-8')
tc = lambda frames: f"{frames // (3600 * FPS):02d}:{frames // (60 * FPS) % 60:02d}:{frames // FPS % 60:02d}.{round((frames % FPS) * 1000 / FPS):03d}"
pstart = re.search(r' <producer id="producer1".*?</producer>\n', t, re.S); ptpl = pstart.group(0)
prods, entries, bin_entries, guides, acc, part = [], [], [], [], 0, None
for i, r in enumerate(rows):
    n = round(SECS.get(r['shot_id'], int(r['est_sec'] or 5)) * FPS)
    if r['part'] != part:
        part = r['part']; guides.append({'comment': PARTS[part], 'pos': acc, 'type': 0})
    rel = f"slates/{r['shot_id']}.jpg"; f = E / rel; data = f.read_bytes()
    pid, kid = f'producer{100 + i}', str(100 + i)
    if r['shot_id'] in RENDERS:
        vf = RENDERS[r['shot_id']][0]; rn = nframes(vf); vrel = '../' + str(vf.relative_to(ROOT)); kinds[r['shot_id']] = 'video'
        prods.append(f''' <chain id="{pid}" out="{tc(n - 1)}">
  <property name="length">{max(n, rn)}</property>
  <property name="eof">pause</property>
  <property name="resource">{vrel}</property>
  <property name="mlt_service">avformat-novalidate</property>
  <property name="seekable">1</property>
  <property name="meta.media.width">1920</property>
  <property name="meta.media.height">1080</property>
  <property name="audio_index">-1</property>
  <property name="video_index">0</property>
  <property name="kdenlive:clipname">{r['shot_id']}</property>
  <property name="kdenlive:clip_type">2</property>
  <property name="kdenlive:id">{kid}</property>
  <property name="kdenlive:folderid">-1</property>
  <property name="kdenlive:control_uuid">{{{uuid.uuid4()}}}</property>
 </chain>
''')
        entries.append(f'  <entry in="00:00:00.000" out="{tc(n - 1)}" producer="{pid}">\n   <property name="kdenlive:id">{kid}</property>\n  </entry>\n')
        bin_entries.append(f'  <entry in="00:00:00.000" out="{tc(n - 1)}" producer="{pid}"/>\n')
        acc += n; continue
    p = ptpl.replace('id="producer1"', f'id="{pid}"')
    p = re.sub(r'out="[^"]*"', f'out="{tc(n - 1)}"', p, count=1)
    p = re.sub(r'(<property name="length">)[^<]*', rf'\g<1>{tc(n)}', p)
    p = re.sub(r'(<property name="resource">)[^<]*', rf'\g<1>{rel}', p)
    p = re.sub(r'(<property name="kdenlive:duration">)[^<]*', rf'\g<1>{tc(n)}', p)
    p = re.sub(r'(<property name="meta.media.width">)[^<]*', r'\g<1>1920', p)
    p = re.sub(r'(<property name="meta.media.height">)[^<]*', r'\g<1>1080', p)
    p = re.sub(r'(<property name="kdenlive:id">)[^<]*', rf'\g<1>{kid}', p)
    p = re.sub(r'(<property name="kdenlive:control_uuid">)[^<]*', rf'\g<1>{{{uuid.uuid4()}}}', p)
    p = re.sub(r'(<property name="kdenlive:file_size">)[^<]*', rf'\g<1>{len(data)}', p)
    p = re.sub(r'(<property name="kdenlive:file_hash">)[^<]*', rf'\g<1>{hashlib.md5(data).hexdigest()}', p)
    p = p.replace('</producer>', f'  <property name="kdenlive:clipname">{r["shot_id"]}</property>\n </producer>')
    prods.append(p)
    entries.append(f'  <entry in="00:00:00.000" out="{tc(n - 1)}" producer="{pid}">\n   <property name="kdenlive:id">{kid}</property>\n  </entry>\n')
    bin_entries.append(f'  <entry in="00:00:00.000" out="{tc(n - 1)}" producer="{pid}"/>\n')
    acc += n
END = tc(acc - 1)
t = t.replace(ptpl, ''.join(prods))
t = re.sub(r' <playlist id="playlist4">.*?</playlist>\n', ' <playlist id="playlist4">\n' + ''.join(entries) + ' </playlist>\n', t, flags=re.S)
t = re.sub(r'(<tractor id="tractor2" in="00:00:00.000" out=")[^"]*', rf'\g<1>{END}', t)
t = re.sub(r'(<tractor id="\{[^"]+\}" in="00:00:00.000" out=")[^"]*', rf'\g<1>{END}', t)
t = re.sub(r'(<tractor id="tractor4" in="00:00:00.000" out=")[^"]*', rf'\g<1>{END}', t)
t = re.sub(r'(<track in="00:00:00.000" out=")[^"]*(" producer="\{)', rf'\g<1>{END}\g<2>', t)
t = re.sub(r'(<producer id="producer0" in="00:00:00.000" out=")[^"]*', rf'\g<1>{END}', t)
t = re.sub(r'(<property name="kdenlive:duration">)00:00:05\.000', rf'\g<1>{tc(acc)}', t)
t = re.sub(r'  <entry in="00:00:00.000" out="[^"]*" producer="producer1"/>\n', ''.join(bin_entries), t)
t = re.sub(r'(<property name="kdenlive:sequenceproperties.guides">)\[\s*\]', lambda m: m.group(1) + json.dumps(guides, indent=4), t)
t = re.sub(r'(<property name="kdenlive:sequenceproperties.zoneout">)[^<]*', rf'\g<1>{acc}', t)
t = re.sub(r'(<property name="kdenlive:docproperties.documentid">)[^<]*', r'\g<1>1796770700001', t)
t = re.sub(r'(<property name="kdenlive:docproperties.enableproxy">)[^<]*', r'\g<1>1', t)
t = re.sub(r'(<property name="kdenlive:docproperties.generateimageproxy">)[^<]*', r'\g<1>0', t)
if vo['lines']:
    fl = ROOT / 'vo/P1/P1_vo_draft.flac'; fd = fl.read_bytes(); an = round(dur(fl) * FPS)
    ap = f''' <chain id="chain9000" out="{tc(an - 1)}">
  <property name="length">{an}</property>
  <property name="eof">pause</property>
  <property name="resource">../vo/P1/P1_vo_draft.flac</property>
  <property name="mlt_service">avformat-novalidate</property>
  <property name="seekable">1</property>
  <property name="audio_index">0</property>
  <property name="video_index">-1</property>
  <property name="kdenlive:clipname">VO Part One (draft, Nikita v4)</property>
  <property name="kdenlive:clip_type">1</property>
  <property name="kdenlive:id">9000</property>
  <property name="kdenlive:folderid">-1</property>
  <property name="kdenlive:control_uuid">{{{uuid.uuid4()}}}</property>
  <property name="kdenlive:file_size">{len(fd)}</property>
  <property name="kdenlive:file_hash">{hashlib.md5(fd).hexdigest()}</property>
 </chain>
'''
    t = t.replace(' <playlist id="playlist0">', ap + ' <playlist id="playlist0">', 1)
    t = re.sub(r'( <playlist id="playlist0">\n  <property name="kdenlive:audio_track">1</property>\n)', lambda m: m.group(1) + f'  <entry in="00:00:00.000" out="{tc(an - 1)}" producer="chain9000">\n   <property name="kdenlive:id">9000</property>\n  </entry>\n', t, count=1)
    t = t.replace(' <playlist id="main_bin">', ' <playlist id="main_bin">', 1)
    t = re.sub(r'(<playlist id="main_bin">.*?)(\n </playlist>)', lambda m: m.group(1) + f'\n  <entry in="00:00:00.000" out="{tc(an - 1)}" producer="chain9000"/>' + m.group(2), t, count=1, flags=re.S)
(E / OUT).write_text(t, encoding='utf-8')
print(OUT, len(rows), 'shots', f'{acc / FPS / 60:.1f} min', sum(1 for k in kinds.values() if k == 'video'), 'video renders', sum(1 for k in kinds.values() if k == 'render'), 'render stills', len(guides), 'guides')
