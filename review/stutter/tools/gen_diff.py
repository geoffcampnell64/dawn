#!/usr/bin/env python3
"""Write review/stutter/use_s24.diff: every usage switched to its _s24 file at rate 1 (same in-point, same shot length).
Edits are applied to scratch copies; the real sources are never touched. Only clips whose _s24 file exists are switched."""
import json, os, shutil, subprocess, sys
ROOT = '/home/user/Dawn'; SRC = f'{ROOT}/motion/src'; PUB = f'{ROOT}/motion/public'; D = f'{ROOT}/review/stutter'
TMP = sys.argv[1]
R = {}
for l in open(f'{D}/data/s24_results.jsonl'):
    r = json.loads(l)
    if 'error' not in r: R[r['job']['out']] = r
def ok(p): return p in R and os.path.exists(f'{PUB}/' + p.rsplit('.', 1)[0] + ('_s24.webm' if p.endswith('.webm') else '_s24.mp4'))
def s24(p): return p.rsplit('.', 1)[0] + ('_s24.webm' if p.endswith('.webm') else '_s24.mp4')
E = {}   # file -> list of (old, new)
def ed(f, clip, old, new):
    if ok(clip): E.setdefault(f, []).append((old, new))
for c in ['open/physical_flamecut.mp4', 'open/thinking_office.mp4']:
    ed('open/OpeningFull.tsx', c, f"'{c}'", f"'{s24(c)}'")
ed('sectionA/timeline.json', 'sectionA/a02_welder.mp4', '"src": "sectionA/a02_welder.mp4",\n   "from": 2.6', '"src": "sectionA/a02_welder_s24.mp4"')
ed('sectionA/timeline.json', 'sectionA/a20_towers.mp4', '"sectionA/a20_towers.mp4"', '"sectionA/a20_towers_s24.mp4"')
ed('sectionC/SectionC.tsx', 'sectionC/c05_unitree.mp4', "'sectionC/c05_unitree.mp4'", "'sectionC/c05_unitree_s24.mp4'")
ed('p3b/Review6.tsx', 'p3b/bp.mp4', '"p3b/bp.mp4"', '"p3b/bp_s24.mp4"')
ed('p3b/P3B.tsx', 'p3b/clinic.mp4', 'src="p3b/clinic.mp4" from={0} rate={0.93}', 'src="p3b/clinic_s24.mp4" from={0}')
ed('p3b/P3B.tsx', 'p3b/women.mp4', '"p3b/women.mp4"', '"p3b/women_s24.mp4"')
ed('p3b/P3B.tsx', 'p3b/elderly.mp4', '"p3b/elderly.mp4"', '"p3b/elderly_s24.mp4"')
for c in ['p3b/f09a.mp4', 'p3b/f09b.mp4']:
    if ok(c): E.setdefault('p3b/Sorting.tsx', []).append(('ALL:' + f'"{c}"', f'"{s24(c)}"'))
ed('p3b/Sorting.tsx', 'p3b/f09c.mp4', 'src="p3b/f09c.mp4" from={0} rate={0.96}', 'src="p3b/f09c_s24.mp4" from={0}')
if ok('p3b/f_blood.mp4'):
    L = R['p3b/f_blood.mp4']['out_frames'] / 24
    ed('p3b/Firsts.tsx', 'p3b/f_blood.mp4', "src: 'p3b/f_blood.mp4', vid: true, from: 0, rate: 0.6,", "src: 'p3b/f_blood_s24.mp4', vid: true, from: 0, rate: 1,")
    ed('p3b/Firsts.tsx', 'p3b/f_blood.mp4', "off: 181.36, len: 10.0,", f"off: 181.36, len: {L:.4f},")
if ok('p3b/f_heart.mp4'):
    L = R['p3b/f_heart.mp4']['out_frames'] / 24
    ed('p3b/Firsts.tsx', 'p3b/f_heart.mp4', "src: 'p3b/f_heart.mp4', vid: true, from: 0, rate: 0.7, on: 175.93, off: 187.16, len: 9.2,",
       f"src: 'p3b/f_heart_s24.mp4', vid: true, from: 0, rate: 1, on: 175.93, off: 187.16, len: {L:.4f},")
ed('p2a/shots.tsx', 'p2a/park.mp4', 'src="p2a/park.mp4" push={0.04} origin="50% 55%" rate={0.985}', 'src="p2a/park_s24.mp4" push={0.04} origin="50% 55%"')
c = 'p3a/clips/implant_walk_lorach2023.mp4'
if ok(c):
    L = R[c]['out_frames'] / 24
    ed('p3a/Science.tsx', c, f"clip('{c}', CUT_WALK, total / FPS, '52% 45%', 6.917)", f"clip('{s24(c)}', CUT_WALK, total / FPS, '52% 45%', {L:.4f})")
ed('p4/supplied.ts', 'p4/sup_nif.mp4', "src: 'p4/sup_nif.mp4', from: 0, rate: 0.84,", "src: 'p4/sup_nif_s24.mp4', from: 0, rate: 1,")
ed('p4/shots.tsx', 'p4/r6_solar.mp4', '"p4/r6_solar.mp4"', '"p4/r6_solar_s24.mp4"')
for c in ['p2b/oil_refinery.mp4', 'p2b/oil_field.mp4', 'p2b/civic_care.mp4']:
    ed('p2b/Footage.tsx', c, f'"{c}"', f'"{s24(c)}"')
ed('p2b/Footage.tsx', 'p2b/work3_machines.mp4', "'work3_machines.mp4'", "'work3_machines_s24.mp4'")
ed('p5/Review5.tsx', 'p5/factory_r6.mp4', '"p5/factory_r6.mp4"', '"p5/factory_r6_s24.mp4"')
ed('p5/Footage.tsx', 'p5/water.mp4', '"p5/water.mp4"', '"p5/water_s24.mp4"')
ed('p6/Footage.tsx', 'p6/ocean.mp4', 'src="p6/ocean.mp4" push={0.02} rate={0.97}', 'src="p6/ocean_s24.mp4" push={0.02}')
for c, old in [('p6/erw_crusher.mp4', 'push={0.03} rate={0.8}'), ('p6/erw_flour.mp4', 'push={0.04} rate={0.8} from={0.3}'),
               ('p6/erw_spread.mp4', 'push={0.04} rate={0.85}'), ('p6/erw_soil.mp4', 'push={0.05} rate={0.9}'), ('p6/erw_haul.mp4', 'push={0.04} rate={0.9}')]:
    ed('p6/Weathering.tsx', c, f'src="{c}" {old}', f'src="{s24(c)}" ' + old.split(' rate=')[0])
ed('p7/Watch.tsx', 'p7/control_room.webm', "staticFile('p7/control_room.webm')} transparent muted playbackRate={0.93}", "staticFile('p7/control_room_s24.webm')} transparent muted")
for c, old in [('p7/whale_eye.mp4', 'rate={0.9} push={0.03} origin="35% 40%"'), ('p7/lcrt_take.mp4', 'push={0.04} origin="50% 56%" rate={0.95}'),
               ('p7/wasp.mp4', 'push={0.03} origin="70% 40%" rate={0.97}'), ('p7/baby.mp4', 'push={0.03} origin="40% 45%" rate={0.83}'),
               ('p7/meal.mp4', 'push={0.06} origin="50% 55%" rate={0.95}')]:
    new = ' '.join(x for x in old.split(' ') if not x.startswith('rate='))
    ed('p7/Footage.tsx', c, f'src="{c}" {old}', f'src="{s24(c)}" {new}')
ed('p7/Footage.tsx', 'p7/market.mp4', 'src="p7/market.mp4"', 'src="p7/market_s24.mp4"')
ed('p5/Review5.tsx', 'p5/install_r6.mp4', '"p5/install_r6.mp4"', '"p5/install_r6_s24.mp4"')
ed('p5/Footage.tsx', 'p5/launch.mp4', '"p5/launch.mp4"', '"p5/launch_s24.mp4"')
shutil.rmtree(TMP, ignore_errors=True); out = []; missing = []
for f, edits in sorted(E.items()):
    a = f'{TMP}/a/motion/src/{f}'; b = f'{TMP}/b/motion/src/{f}'
    os.makedirs(os.path.dirname(a), exist_ok=True); os.makedirs(os.path.dirname(b), exist_ok=True)
    shutil.copy(f'{SRC}/{f}', a); t = open(a).read()
    for old, new in edits:
        if old.startswith('ALL:'):
            o = old[4:]; n = t.count(o)
            if n == 0: missing.append((f, o))
            t = t.replace(o, new)
        elif t.count(old) != 1: missing.append((f, old, t.count(old)))
        else: t = t.replace(old, new)
    open(b, 'w').write(t)
    out.append(subprocess.run(['diff', '-u', f'a/motion/src/{f}', f'b/motion/src/{f}'], cwd=TMP, capture_output=True, text=True).stdout)
open(f'{D}/use_s24.diff', 'w').write(''.join(out))
print('files', len(E), 'edits', sum(len(v) for v in E.values()), 'NOT APPLIED', missing)
