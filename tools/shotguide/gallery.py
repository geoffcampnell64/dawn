"""Page of every shot rendered so far (existing renders only, nothing re-rendered). docs/shots_so_far/index.html"""
import csv, html, sys
from pathlib import Path
from PIL import Image
ROOT = Path(sys.argv[1]); R = ROOT / 'renders'; S = Path('/tmp/claude-0/s/986688174226/scratchpad'); OUT = ROOT / 'docs/shots_so_far'
shots = {r['shot_id']: r for r in csv.DictReader(open(ROOT / 'shots/film_shots.csv'))}
G = [  # (section, shot ids, image, title, note)
 ('Part One', 'P1-001', R/'type/P1-001_v02.png', 'Wells card', 'v02. Rendered before the fade-to-black ground; the limb is the only heat.'),
 ('Part One', 'P1-003', R/'P1-003/P1-003_CODE-ABSTRACT_v04_frame.png', 'The network, searching', 'v04, 12 s video exists. Void: black, seven stark inks, snapping motion.'),
 ('Part One', 'P1-005a', R/'charts/KIT_week.png', 'An ordinary week (NEW)', 'Chart kit style frame. Sets the cube unit: 8 trillion hours = 8 cubes.'),
 ('Part One', 'P1-009', R/'cubes/P1-009_cubes_v01.png', 'Eight cubes: thinking and physical', 'Cubes v01 (three.js). Terra floor; 2 thinking cubes in darker bone.'),
 ('Part One', 'P1-015a / P1-030 / P3-027', S/'minds.png', 'Many minds (test)', 'MINDS test v01, 8 s video exists. Every mind its own seed; relay path hops between them. Basis for the deep 3D pull-out.'),
 ('Part One', 'P1-019', R/'type/P1-019_v03.png', 'Title over the real Earth', 'v03 on NASA iss061e123823. Also reused for the coin pan-away ending (P7-028).'),
 ('Part One', 'P1-020', S/'rad_p1.png', 'Part One card', 'Latest: with the fade-to-black ground (half-size check render).'),
 ('Part One', 'P1-027', S/'rad_c.png', 'Thinking work crossover', 'v05 chart with the fade-to-black ground (half-size check). 10 s video exists (pre-fade).'),
 ('Part One', 'P1-028', R/'cubes/P1-028_cubes_v01.png', '120 machine cubes beside 9 human', 'Cubes v01. Machine = dark oiled metal, restrained thin film; human = matte bone.'),
 ('Part One', 'P1-029', R/'cubes/P1-029_cubes_v01.png', '108,000 cubes', 'Cubes v01, end of the pull-out. The 9 human cubes are the speck at its foot; the floor warms under the block.'),
 ('Part One', 'P1-029a', R/'type/TYPE-number_v03.png', 'Number card 108,000 / 9.2', 'v03 (pre-fade). Known fix: caption runs into the planet.'),
 ('Part One', 'P1-032a', R/'charts/KIT_robots.png', 'Robots today (NEW)', 'Chart kit style frame. One square = 10,000 robots; the humanoids burn.'),
 ('Part One', 'P1-036', R/'charts/KIT_bars.png', 'Robot fleet', 'Chart kit style frame on simulation data (medoid run).'),
 ('Part Two', 'P2-001', R/'type/TYPE-part2_v03.png', 'Part Two card', 'v03 (pre-fade). Deepest night: the limb barely shows.'),
 ('Part Three', 'P3-001', R/'type/TYPE-part3_spectral.png', 'Part Three card, Spectral', 'v03. The one light surface: discovery.'),
 ('Part Three', 'P3-008', R/'charts/KIT_units.png', 'Open problems solved', 'Chart kit style frame; counts approximate.'),
 ('Part Four', 'P4-001', R/'type/TYPE-part4_v03.png', 'Part Four card', 'v03 (pre-fade).'),
 ('Part Four', 'P4-004', R/'charts/KIT_area.png', 'World electricity, AI on top', 'Chart kit style frame on simulation data.'),
 ('Part Five', 'P5-001', S/'rad_p5.png', 'Part Five card', 'Latest: with the fade-to-black ground (half-size check). 5 s video exists (pre-fade).'),
 ('Part Five', 'P5-017', R/'charts/KIT_share.png', 'Heavy industry on new processes', 'Chart kit style frame on simulation data.'),
 ('Part Six', 'P6-001', R/'type/TYPE-part6_v03.png', 'Part Six card', 'v03 (pre-fade). Heat at its widest.'),
 ('Part Six', 'P6-003', R/'charts/KIT_band.png', 'Net CO2 emissions, spread of runs', 'Chart kit style frame on simulation data (10th-90th percentile band).'),
 ('Part Six', 'P6-006', R/'charts/KIT_map.png', 'Wet-bulb heat map: the look', 'Chart kit map style. The hot region here is a placeholder; real data below.'),
 ('Part Six', 'P6-006', R/'charts/DATA_wetbulb_2p3_preview.png', 'Wet-bulb heat map: the real data', 'Data check, not a shot. Kong et al. 2026: yearly hours of humid heat beyond what the body can cope with, adults, at 2.3C (interpolated). Hotter = more hours.'),
 ('Coin (parked)', 'P1-004', R/'P1-004/P1-004_coin_v03_faces.png', 'The coin v03', 'Faces from your photos. Parked for now.'),
]
cards, sec = [], None
for i, (s, sid, img, title, note) in enumerate(G):
    if s != sec:
        cards.append(f'<h2>{html.escape(s)}</h2>'); sec = s
    im = Image.open(img).convert('RGB'); im.thumbnail((1600, 900)); name = f'{i:02d}.jpg'; im.save(OUT / 'img' / name, quality=85)
    first = sid.split(' ')[0]; r = shots.get(first, {})
    vo = f'<p class=vo>“{html.escape(r["vo_cue"])}”</p>' if r else ''
    cards.append(f'<figure><img src="img/{name}" alt="{html.escape(title)}" loading="lazy"><figcaption><b>{html.escape(sid)}</b> · {html.escape(title)}{vo}<span>{html.escape(note)}</span></figcaption></figure>')
page = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dawn shots so far</title>
<style>@import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@125,200..400&family=IBM+Plex+Mono&family=Newsreader:ital@1&display=swap');
:root{{color-scheme:dark}}*{{box-sizing:border-box;margin:0}}body{{background:#1C1512;color:#F5E6DE;font:15px/1.5 Archivo,system-ui,sans-serif}}
.wrap{{max-width:1240px;margin:0 auto;padding:56px 24px 100px}}h1{{font-weight:200;font-stretch:125%;font-size:clamp(34px,6vw,60px)}}
.lede{{color:#E6D6CC;max-width:760px;margin:14px 0 10px;font-size:17px}}h2{{font-weight:200;font-stretch:125%;font-size:30px;margin:48px 0 16px;border-top:1px solid #3B2E25;padding-top:14px}}
section{{display:grid;grid-template-columns:repeat(auto-fill,minmax(520px,1fr));gap:22px}}figure img{{width:100%;display:block;background:#000}}
figcaption{{padding:10px 2px}}figcaption b{{font-weight:400;font-stretch:125%;font-size:18px}}.vo{{font-family:Newsreader,serif;font-style:italic;color:#E6D6CC;margin:4px 0}}
figcaption span{{display:block;font:12px/1.5 "IBM Plex Mono",monospace;color:#A8895C;margin-top:4px}}@media(max-width:600px){{section{{grid-template-columns:1fr}}}}</style></head>
<body><div class="wrap"><h1>Shots so far</h1><p class="lede">Every shot rendered to date, by Part, with its line from the script. Nothing here was re-rendered for this page. “Pre-fade” means it was made before the ground started falling to black away from the heat; those will be redone in the final pass.</p>
{"".join(c if c.startswith("<h2") else c for c in cards).replace("<h2>","</section><h2>").replace("</h2>","</h2><section>",).replace("</section><h2>","<h2>",1)}</section></div></body></html>'''
(OUT / 'index.html').write_text(page); print(len(G), 'cards')
