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
kinds = {}
for r in rows:
    kinds[r['shot_id']] = slate(r, SL / f"{r['shot_id']}.jpg")

# ---------- the project, from the template ----------
t = (E / 'template.kdenlive').read_text(encoding='utf-8')
tc = lambda frames: f"{frames // (3600 * FPS):02d}:{frames // (60 * FPS) % 60:02d}:{frames // FPS % 60:02d}.{round((frames % FPS) * 1000 / FPS):03d}"
pstart = re.search(r' <producer id="producer1".*?</producer>\n', t, re.S); ptpl = pstart.group(0)
prods, entries, bin_entries, guides, acc, part = [], [], [], [], 0, None
for i, r in enumerate(rows):
    n = int(r['est_sec'] or 5) * FPS
    if r['part'] != part:
        part = r['part']; guides.append({'comment': PARTS[part], 'pos': acc, 'type': 0})
    rel = f"slates/{r['shot_id']}.jpg"; f = E / rel; data = f.read_bytes()
    pid, kid = f'producer{100 + i}', str(100 + i)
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
(E / 'dawn_v01.kdenlive').write_text(t, encoding='utf-8')
print(len(rows), 'shots', f'{acc / FPS / 60:.1f} min', sum(1 for k in kinds.values() if k == 'render'), 'with renders', len(guides), 'guides')
