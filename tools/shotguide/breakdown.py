"""Build the shot-by-shot breakdown page: docs/shot_breakdown_site/index.html.
Reads shots/film_shots.csv (what the shot is) and tools/shotguide/detail/p1..p7.py (frame, move, light, on screen, cut).
Usage: python3 -I tools/shotguide/breakdown.py /home/user/Dawn"""
import csv, html, importlib.util, sys
from pathlib import Path

ROOT = Path(sys.argv[1])
DET = {}
for p in range(1, 8):
    spec = importlib.util.spec_from_file_location(f'p{p}', ROOT / 'tools/shotguide/detail' / f'p{p}.py')
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); DET.update(m.D)
rows = list(csv.DictReader(open(ROOT / 'shots/film_shots.csv')))
missing = [r['shot_id'] for r in rows if r['shot_id'] not in DET]
assert not missing, missing

SURF = {
    'Terra': 'Terra: dusty brown-black ground lit only near the heat and falling to true black away from it; cool indigo bodies with crimson-to-orange burning edges (ref DOG11). Marks crisp and thin on top.',
    'Print': 'Print: bone paper, black ink, one crimson spot ink. Reserved for the record.',
    'Void': 'Void: true black, flat stark inks, no glow, no blur.',
    'Spectral': 'Spectral: light paper ground, lilac → violet → pink → orange → lime, black type.',
}
LOOK = {'A': 'Orbit (photo)', 'B': 'Glass machine', 'C': 'Network (Void)', 'D': 'Terra chart', 'E': 'Working world (photo)',
        'F': 'Micro world', 'spine': 'Cube studio', 'TYPE': 'Type', 'X': 'Circle burst'}
PARTS = {'P1': 'Part One · The Two Crossovers', 'P2': 'Part Two · The Takeoff and the Pact', 'P3': 'Part Three · The Mind',
         'P4': 'Part Four · The Engine', 'P5': 'Part Five · The Hands', 'P6': 'Part Six · The Home', 'P7': 'Ending'}

def expand_light(t):
    if len(t) < 60:
        for k, v in SURF.items():
            if t.startswith(k):
                return v + (' ' + t[len(k):].strip(' .:') + '.' if t[len(k):].strip(' .:') else '')
    return t

e = html.escape
out, acc, part = [], 0, None
nav = []
for r in rows:
    if r['part'] != part:
        if part: out.append('</section>')
        part = r['part']; nav.append(f'<a href="#{part.lower()}">{e(PARTS[part].split(" · ")[0])}</a>')
        out.append(f'<section id="{part.lower()}"><h2>{e(PARTS[part])}</h2>')
    fr, mv, li, on, cu = DET[r['shot_id']]
    sec = int(r['est_sec'] or 0)
    tc = f'{acc // 60:02d}:{acc % 60:02d}'; acc += sec
    tags = [r['track'], LOOK.get(r['look'], r['look'])]
    flag = ' hero' if 'HERO' in r['description'] else ' person' if 'PERSON MOMENT' in r['description'] else ''
    cam = r['camera'] if r['camera'] not in ('', '—') else ''
    out.append(f'''<article class="shot{flag}" id="{e(r['shot_id'])}">
<header><b>{e(r['shot_id'])}</b><span class=tc>{tc} · {sec}s</span>{''.join(f'<i>{e(t)}</i>' for t in tags)}{f'<i>{e(cam)}</i>' if cam else ''}</header>
<p class=vo>“{e(r['vo_cue'])}”<span>{e(r['script_line'])}</span></p>
<p class=desc>{e(r['description'])}</p>
<dl><dt>Frame</dt><dd>{e(fr)}</dd><dt>Move</dt><dd>{e(mv)}</dd><dt>Light &amp; colour</dt><dd>{e(expand_light(li))}</dd>
<dt>On screen</dt><dd>{e(on)}</dd><dt>Cut &amp; sound</dt><dd>{e(cu)}</dd>
<dt>Refs</dt><dd class=mono>{e(r['refs'] or '—')}{(' · data: ' + e(r['data'])) if r['data'] not in ('', '—') else ''}</dd></dl>
</article>''')
out.append('</section>')

page = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Dawn shot breakdown</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@125,200..400&family=IBM+Plex+Mono:wght@400&family=Newsreader:ital,wght@1,400&display=swap');
:root{{color-scheme:dark;--bg:#1C1512;--bg2:#241B17;--ink:#F5E6DE;--mute:#A8895C;--line:#3B2E25;--hot:#D15C29;--cool:#8F96C4}}
*{{box-sizing:border-box;margin:0}}
body{{background:var(--bg);color:var(--ink);font:15px/1.55 Archivo,system-ui,sans-serif}}
.wrap{{max-width:1100px;margin:0 auto;padding:56px 24px 120px}}
h1{{font-weight:200;font-stretch:125%;font-size:clamp(34px,6vw,64px);line-height:1.05;letter-spacing:-.01em}}
.lede{{max-width:720px;margin:18px 0 26px;color:#E6D6CC;font-size:17px}}
nav{{position:sticky;top:0;z-index:2;background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(6px);padding:12px 0;border-bottom:1px solid var(--line);display:flex;flex-wrap:wrap;gap:6px 18px}}
nav a{{color:var(--mute);text-decoration:none;font:13px "IBM Plex Mono",monospace}} nav a:hover{{color:var(--ink)}}
h2{{font-weight:200;font-stretch:125%;font-size:34px;margin:64px 0 20px;padding-top:12px;border-top:1px solid var(--line)}}
.shot{{background:var(--bg2);border:1px solid var(--line);padding:18px 20px;margin:12px 0;scroll-margin-top:60px}}
.shot.hero{{border-left:3px solid var(--hot)}} .shot.person{{border-left:3px solid var(--ink)}}
header{{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 12px}}
header b{{font-weight:400;font-stretch:125%;font-size:20px}}
.tc{{font:12px "IBM Plex Mono",monospace;color:var(--mute)}}
header i{{font:11px "IBM Plex Mono",monospace;font-style:normal;color:var(--cool);border:1px solid var(--line);padding:1px 6px}}
.vo{{font-family:Newsreader,serif;font-style:italic;font-size:17px;margin:10px 0 6px;color:#E6D6CC}}
.vo span{{font:11px "IBM Plex Mono",monospace;color:var(--mute);margin-left:10px;font-style:normal}}
.desc{{color:var(--mute);font-size:14px;margin-bottom:12px}}
dl{{display:grid;grid-template-columns:130px 1fr;gap:6px 16px}}
dt{{font:12px "IBM Plex Mono",monospace;color:var(--mute);padding-top:2px}}
dd{{font-size:15px}} dd.mono{{font:12px "IBM Plex Mono",monospace;color:var(--mute)}}
@media (max-width:640px){{dl{{grid-template-columns:1fr}} dt{{margin-top:6px}}}}
</style></head><body><div class="wrap">
<h1>Shot by shot</h1>
<p class="lede">All {len(rows)} shots, {acc // 60} minutes, in order. For each: what it is, then the frame, the move, the light, what is on screen, and how it cuts and sounds. Orange edge = hero shot; white edge = person moment. Comment on any shot to change it.</p>
<nav>{''.join(nav)}</nav>
{''.join(out)}
</div></body></html>'''
dst = ROOT / 'docs/shot_breakdown_site'; dst.mkdir(parents=True, exist_ok=True)
(dst / 'index.html').write_text(page)
# markdown copy for the repo
md = ['# Shot breakdown', '', f'{len(rows)} shots. Generated by `tools/shotguide/breakdown.py` from `shots/film_shots.csv` and `tools/shotguide/detail/`.', '']
for r in rows:
    fr, mv, li, on, cu = DET[r['shot_id']]
    md += [f"### {r['shot_id']} · {r['est_sec']}s · {r['track']} · “{r['vo_cue']}”", '', r['description'], '',
           f'- **Frame:** {fr}', f'- **Move:** {mv}', f'- **Light:** {expand_light(li)}', f'- **On screen:** {on}', f'- **Cut & sound:** {cu}', '']
(ROOT / 'docs/11_shot_breakdown.md').write_text('\n'.join(md))
print(len(rows), 'shots', acc // 60, 'min')
