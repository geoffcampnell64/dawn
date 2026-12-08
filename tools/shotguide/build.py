"""Build the shot guide: shots/film_shots.csv, docs/10_shot_guide.md, docs/shot_guide_site/ (index.html + img/).
Run from anywhere:  python3 -I tools/shotguide/build.py /path/to/Dawn"""
import csv
import html
import json
import re
import shutil
import sys
from collections import Counter, defaultdict
from pathlib import Path

from PIL import Image

ROOT = Path(sys.argv[1]).resolve()
sys.path.insert(0, str(Path(__file__).parent))
import data as D  # noqa: E402

TRACKS = ['CODE-CHART', 'CODE-ABSTRACT', 'CODE-TYPE', 'CODE-3D', 'MONTAGE', 'BLENDER', 'STOCK', 'GEN-STILL', 'GEN-VIDEO', 'ARCHIVE']
LOOK_COL = {'A': '#576779', 'B': '#88886F', 'C': '#545B86', 'D': '#D03A1F', 'E': '#C17B42', 'F': '#697D7C', 'spine': '#F5E6DE', 'TYPE': '#AF2D1D', 'X': '#F5E6DE'}
LOOK_NAME = {'A': 'A Orbit (photo)', 'B': 'B Glass machine', 'C': 'C Network (Void)', 'D': 'D Terra chart', 'E': 'E Working world (photo)', 'F': 'F Micro world', 'spine': 'Cube studio', 'TYPE': 'Type on Terra', 'X': 'Circle burst'}
PART_INK = {k: (c if c.startswith('#') else '#111110') for k, c, _, _ in D.INKS}
def look_col(s):
    c = LOOK_COL[s['look']]
    return PART_INK[s['part']] if c == 'ink' else c

shots = [dict(zip(['id', 'line', 'cue', 'sec', 'track', 'look', 'desc', 'cam', 'refs', 'data'], s)) for s in D.S]
ids = [s['id'] for s in shots]
assert len(ids) == len(set(ids)), [i for i, c in Counter(ids).items() if c > 1]
for s in shots:
    assert s['track'] in TRACKS, s
    assert s['look'] in LOOK_COL, s
    s['part'] = s['id'][:2]
crops = ROOT / 'refs' / 'crops'
known = {p.stem for p in crops.glob('*.jpg')}

# ---------------------------------------------------------------- CSV
with open(ROOT / 'shots' / 'film_shots.csv', 'w', newline='') as f:
    w = csv.writer(f)
    w.writerow(['shot_id', 'part', 'script_line', 'vo_cue', 'est_sec', 'track', 'look', 'description', 'camera', 'refs', 'data', 'status', 'take_ledger', 'notes'])
    for s in shots:
        w.writerow([s['id'], s['part'], s['line'], s['cue'], s['sec'], s['track'], s['look'], s['desc'], s['cam'], s['refs'], s['data'], 'todo', '', ''])

# ---------------------------------------------------------------- stats
by_part = defaultdict(list)
for s in shots:
    by_part[s['part']].append(s)
total = sum(s['sec'] for s in shots)
tc = Counter(s['track'] for s in shots)
code = sum(v for k, v in tc.items() if k.startswith('CODE'))
persons = [s['id'] for s in shots if s['desc'].startswith('PERSON MOMENT')]
heroes = [s['id'] for s in shots if s['desc'].startswith('HERO')]

# ---------------------------------------------------------------- Markdown
md = ['# Shot guide (whole film)', '',
      f'Generated from `tools/shotguide/data.py` by `build.py`. **{len(shots)} shots · {total/60:.0f} min · {code/len(shots):.0%} made in code.** '
      'The shot list for every Part is `shots/film_shots.csv`; it supersedes `shots/part1_shots.csv` (Part One IDs kept).', '',
      '## The idea: one long sunrise, told in heat', '',
      'Photographs show the real hour, from night to the next dawn. Graphics show it as heat on the Terra surface (ref DOG11): a dusty brown-black ground, '
      'cool indigo bodies and burning edges. On every Part card the Earth rises higher and its limb burns wider. Heat means change; no colour means human or machine.', '',
      '## Surfaces', '', '| Surface | Source | Use |', '|---|---|---|'] + [f'| {a} | {c} | {d} |' for a, _, c, d in D.SURFACES] + [
      '', '## Terra palette (sampled from the heat refs)', '', 'See `theme/palette_heat.json` (50 colours). Terra ramp: ' + ', '.join(['#33261F', '#49231B', '#67261C', '#8C2A1D', '#AF2D1D', '#D03A1F', '#D15C29', '#C17B42', '#A8895C', '#88886F', '#697D7C', '#576779', '#545B86', '#4D4F7B', '#454964']) + '.',
      '', '## Influences', '', '| Source | Who / where | What we take |', '|---|---|---|'] + [f'| {a} | {b} | {c} |' for a, b, c in D.INFLUENCES] + ['',
      '## Rules', '']
for t, d in D.RULES:
    md.append(f'- **{t}.** {d}')
md += ['', '## Never', ''] + [f'- {d}' for d in D.DONTS]
md += ['', '## Type: three voices', '', '| Voice | Face | Use |', '|---|---|---|'] + [f'| {a} | {b} | {c} |' for a, b, c in D.TYPE_VOICES]
md += ['', '## Rhymes', '', '| | Shots | What changes |', '|---|---|---|'] + [f'| {a} | {b} | {c} |' for a, b, c in D.RHYMES]
md += ['', '## Track budget', '', '| Part | Shots | Min | ' + ' | '.join(TRACKS) + ' |', '|---|---|---|' + '---|' * len(TRACKS)]
for p in D.PARTS:
    ss = by_part[p['key']]
    c = Counter(s['track'] for s in ss)
    md.append(f"| {p['name']} | {len(ss)} | {sum(s['sec'] for s in ss)/60:.1f} | " + ' | '.join(str(c.get(t, 0)) for t in TRACKS) + ' |')
md.append(f"| **Film** | **{len(shots)}** | **{total/60:.1f}** | " + ' | '.join(f'**{tc.get(t, 0)}**' for t in TRACKS) + ' |')
for p in D.PARTS:
    ss = by_part[p['key']]
    md += ['', f"## {p['name']}{': ' + p['title'] if p['title'] else ''} ({p['lines']})", '',
           f"- **Hour:** {p['hour']}", f"- **Grade:** {p['grade']}", f"- **Looks:** {p['lead']}", f"- **Idea:** {p['idea']}",
           f"- **Person moment:** {p['person']}", f"- **Inspiration refs:** {', '.join(p['refs'])}", '',
           '| Shot | Line | Cue | s | Track | Look | Description | Camera | Refs | Data |', '|---|---|---|---|---|---|---|---|---|---|']
    for s in ss:
        md.append('| ' + ' | '.join(str(s[k]).replace('|', '/') for k in ['id', 'line', 'cue', 'sec', 'track', 'look', 'desc', 'cam', 'refs', 'data']) + ' |')
md += ['', '## Decisions needed', ''] + [f'- {d}' for d in D.DECISIONS]
(ROOT / 'docs' / '10_shot_guide.md').write_text('\n'.join(md) + '\n')

# ---------------------------------------------------------------- site images
site = ROOT / 'docs' / 'shot_guide_site'
if site.exists():
    shutil.rmtree(site)
(site / 'img').mkdir(parents=True)
used_refs = []
for p in D.PARTS:
    for r in p['refs']:
        assert r in known, r
        if r not in used_refs:
            used_refs.append(r)
for r in used_refs:
    im = Image.open(crops / f'{r}.jpg').convert('RGB')
    im.thumbnail((480, 360))
    im.save(site / 'img' / f'ref_{r}.jpg', quality=84)
FRAMES = [
    ('P1-027_CODE-CHART_v05_f236.png', 'P1-027', 'P1-027 v05 · the machine curve as a DOG11 body: cool indigo, burning edge'),
    ('TYPE-part5_v03.png', 'type', 'Part Five card · the Earth risen high, the limb burning wide'),
    ('P1-019_v03.png', 'type', 'P1-019 · title over NASA iss061e123823 (real plate, public domain)'),
    ('P1-004_coin_v01_f0.png', 'P1-004', 'P1-004 · THE COIN in code, heads: the version that goes well'),
    ('P1-027_CODE-CHART_v05_f140.png', 'P1-027', 'P1-027 v05 · late 2028, the crossing'),
    ('TYPE-number_v03.png', 'type', 'Number card · 108,000 and 9.2 as bodies at true area ratio'),
    ('TYPE-part1_v03.png', 'type', 'Part One card · the Earth barely clearing the edge'),
    ('TYPE-part3_spectral.png', 'type', 'Part Three card · the Spectral surface, for discovery'),
    ('P1-003_CODE-ABSTRACT_v04_frame.png', 'P1-003', 'P1-003 v04 · the network on Void, searching'),
    ('P1-001_v02.png', 'type', 'P1-001 · Wells, a thin burning limb at the bottom edge'),
    ('TYPE-part6_v03.png', 'type', 'Part Six card · heat at its most dangerous'),
]
frames = []
for fn, folder, cap in FRAMES:
    src = ROOT / 'renders' / folder / fn
    out = f'frame_{Path(fn).stem}.jpg'
    im = Image.open(src).convert('RGB')
    im.thumbnail((1280, 720))
    im.save(site / 'img' / out, quality=84)
    frames.append((out, cap))

# ---------------------------------------------------------------- HTML
e = html.escape
part_meta = {p['key']: p for p in D.PARTS}
band = []
t = 0
for s in shots:
    band.append({'id': s['id'], 't': t, 'd': s['sec'], 'c': look_col(s), 'sun': part_meta[s['part']]['sun'],
                 'p': s['part'], 'person': s['id'] in persons, 'hero': s['id'] in heroes,
                 'k': s['track'], 'l': LOOK_NAME[s['look']], 'x': s['desc'], 'q': s['cue']})
    t += s['sec']
rhyme_pairs = []
for key, chain, _ in D.RHYMES:
    ids_in = re.findall(r'P\d-\d{3}[a-z]?', chain)
    for a, b in zip(ids_in, ids_in[1:]):
        rhyme_pairs.append([key, a, b])
part_starts = []
acc = 0
for p in D.PARTS:
    part_starts.append({'k': p['key'], 'name': p['title'] or 'Ending', 't': acc, 'sun': p['sun'], 'hour': p['hour'].split('→')[-1].strip()})
    acc += sum(s['sec'] for s in by_part[p['key']])

def shot_rows(ss):
    return ''.join(
        f"<tr><td class=id>{e(s['id'])}</td><td>{e(s['line'])}</td><td class=cue>{e(s['cue'])}</td><td class=n>{s['sec']}</td>"
        f"<td><span class=trk data-t=\"{e(s['track'])}\">{e(s['track'])}</span></td><td><i class=sw style=\"background:{look_col(s)}\"></i>{e(s['look'])}</td>"
        f"<td class=desc>{e(s['desc'])}</td><td>{e(s['cam'])}</td><td>{e(s['refs'])}</td><td>{e(s['data'])}</td></tr>" for s in ss)

parts_html = []
for i, p in enumerate(D.PARTS):
    ss = by_part[p['key']]
    c = Counter(s['track'] for s in ss)
    mins = sum(s['sec'] for s in ss) / 60
    codeshare = sum(v for k, v in c.items() if k.startswith('CODE')) / len(ss)
    sig = [s for s in ss if s['desc'].startswith(('HERO', 'PERSON MOMENT', 'RHYME', 'THE COIN', 'THE MIRROR', 'TITLE', 'DARK MIRROR'))]
    refs = ''.join(f'<figure><img src="img/ref_{r}.jpg" alt="Reference {e(r)}" loading="lazy"><figcaption>{e(r)}</figcaption></figure>' for r in p['refs'])
    sigs = ''.join(f"<li><b>{e(s['id'])}</b> {e(s['desc'])}</li>" for s in sig)
    parts_html.append(f'''
<section class="band part" id="{p['key'].lower()}" style="--sun:{p['sun']}">
  <div class="ph">
    <div>
      <p class="lines">{e(p['lines'])} · {e(p['hour'])}</p>
      <h2>{e(p['name'])}{('<span>' + e(p['title']) + '</span>') if p['title'] else ''}</h2>
      <p class="idea">{e(p['idea'])}</p>
    </div>
    <dl class="facts">
      <div><dt>Shots</dt><dd>{len(ss)}</dd></div><div><dt>Minutes</dt><dd>{mins:.1f}</dd></div><div><dt>In code</dt><dd>{codeshare:.0%}</dd></div>
    </dl>
  </div>
  <div class="cols">
    <div>
      <h3>Grade</h3><p>{e(p['grade'])}</p>
      <h3>Looks</h3><p>{e(p['lead'])}</p>
      <h3>Person moment</h3><p>{e(p['person'])}</p>
    </div>
    <div>
      <h3>Signature shots</h3><ul class="sig">{sigs}</ul>
    </div>
  </div>
  <h3>Inspiration</h3>
  <div class="refs">{refs}</div>
  <details{' open' if i == 0 else ''}><summary>All {len(ss)} shots</summary>
    <div class="scroll"><table class="stack shots"><thead><tr><th>Shot</th><th>Line</th><th>Cue</th><th>s</th><th>Track</th><th>Look</th><th>Description</th><th>Camera</th><th>Refs</th><th>Data</th></tr></thead>
    <tbody>{shot_rows(ss)}</tbody></table></div>
  </details>
</section>''')

budget_rows = ''.join(
    f"<tr><td>{e(p['name'])}</td><td class=n>{len(by_part[p['key']])}</td><td class=n>{sum(s['sec'] for s in by_part[p['key']])/60:.1f}</td>"
    + ''.join(f"<td class=n>{Counter(s['track'] for s in by_part[p['key']]).get(t, 0)}</td>" for t in TRACKS) + '</tr>' for p in D.PARTS)
budget_rows += f"<tr class=tot><td>Film</td><td class=n>{len(shots)}</td><td class=n>{total/60:.1f}</td>" + ''.join(f'<td class=n>{tc.get(t, 0)}</td>' for t in TRACKS) + '</tr>'

tpl = (Path(__file__).parent / 'page.html').read_text()
page = (tpl
        .replace('%%BAND%%', json.dumps(band))
        .replace('%%PARTS%%', json.dumps(part_starts))
        .replace('%%RHYMES%%', json.dumps(rhyme_pairs))
        .replace('%%TOTAL%%', str(total))
        .replace('%%NSHOTS%%', str(len(shots)))
        .replace('%%MIN%%', f'{total/60:.0f}')
        .replace('%%CODE%%', f'{code/len(shots):.0%}')
        .replace('%%HFV%%', str(tc.get('GEN-VIDEO', 0)))
        .replace('%%HFS%%', str(tc.get('GEN-STILL', 0)))
        .replace('%%BLENDER%%', str(tc.get('BLENDER', 0)))
        .replace('%%FRAMES%%', ''.join(f'<figure><img src="img/{f}" alt="{e(c)}" loading="lazy"><figcaption>{e(c)}</figcaption></figure>' for f, c in frames))
        .replace('%%RULES%%', ''.join(f'<li><b>{e(a)}.</b> {e(b)}</li>' for a, b in D.RULES))
        .replace('%%DONTS%%', ''.join(f'<li>{e(d)}</li>' for d in D.DONTS))
        .replace('%%VOICES%%', ''.join(f'<div class="voice v{i}"><p class="vn">{e(a)}</p><p class="vf">{e(b)}</p><p>{e(c)}</p></div>' for i, (a, b, c) in enumerate(D.TYPE_VOICES)))
        .replace('%%RHYMELIST%%', ''.join(f'<tr><td class=id>{e(a)}</td><td class=nw>{e(b)}</td><td>{e(c)}</td></tr>' for a, b, c in D.RHYMES))
        .replace('%%BUDGET%%', budget_rows)
        .replace('%%TRACKHEAD%%', ''.join(f'<th class=n>{e(t)}</th>' for t in TRACKS))
        .replace('%%PARTNAV%%', ''.join(f'<a href="#{p["key"].lower()}">{e(p["title"] or "Ending")}</a>' for p in D.PARTS))
        .replace('%%PARTSHTML%%', ''.join(parts_html))
        .replace('%%INKS%%', ''.join(f'<div class=inkc><i style="background:{c}"></i><b>{e(a)}</b><span>{e(src)}</span><p>{e(use)}</p></div>' for a, c, src, use in D.SURFACES))
        .replace('%%INFL%%', ''.join(f'<tr><td><b>{e(a)}</b></td><td>{e(b_)}</td><td>{e(c)}</td></tr>' for a, b_, c in D.INFLUENCES))
        .replace('%%DECISIONS%%', ''.join(f'<li>{e(d)}</li>' for d in D.DECISIONS)))
assert '%%' not in page, re.findall('%%[A-Z]+%%', page)
(site / 'index.html').write_text(page)
print(f'{len(shots)} shots, {total/60:.1f} min, code {code/len(shots):.0%}, tracks {dict(tc)}, persons {persons}, heroes {heroes}, images {len(list((site / "img").iterdir()))}')
