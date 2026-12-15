"""Part-motion cues for the mechanical Foley reel, from the Blender renders' own tracking data (15 Dec).
Each part's separation = its distance from the assembly's reference part (actuator: the housing; panel: the frame) changing; the
cue is where that distance starts to move (> 0.4 px/frame) and where it settles. Shot frame = render frame - 1 (both clips play
from the shot's first frame at rate 1: Actuator.tsx rate = min(1, 121/114) = 1; the panel webm starts with the Price shot).
python3 -I tools/edit/mech_cues.py -> review/astra/mech_cues.csv (segment, part, event, segment_s, segment_frame, reel_s)"""
import csv, json
from pathlib import Path
import numpy as np
ROOT = Path('/home/user/Dawn'); FPS = 24
seg = {r['name']: r for r in csv.DictReader(open(ROOT / 'review/astra/mech_segments.csv'))}
rows = []
def events(name, series, ref):
    st = float(seg[name]['start_reel_s'])
    for part, xy in series.items():
        if part == ref: continue
        d = np.linalg.norm(xy - series[ref], axis=1); v = np.abs(np.diff(d))
        moving = v > 0.4
        if not moving.any(): continue
        i0 = int(np.argmax(moving)); i1 = len(moving) - int(np.argmax(moving[::-1]))
        for ev, i in (('starts to separate', i0), ('settles', i1)):
            rows.append([seg[name]['segment'], name, part, ev, round(i / FPS, 3), i, round(st + i / FPS, 3)])
        pk = int(np.argmax(v)); rows.append([seg[name]['segment'], name, part, 'fastest', round(pk / FPS, 3), pk, round(st + pk / FPS, 3)])
a = json.load(open(ROOT / 'motion/src/sectionC/actuator_layers.json')); fr = sorted(a['track'], key=int)
parts = list(a['track'][fr[0]])
events('act', {p: np.array([a['track'][f][p][3] for f in fr], float) for p in parts}, 'hous')
pj = json.load(open(ROOT / 'motion/src/p4/solar_panel_layers.json')); tf = sorted(pj['track'], key=int); step = pj['track_step']
layers = pj['layers_top_to_bottom']
# the panel track is every 4th render frame: interpolate to every frame before measuring
F = np.arange(int(tf[0]), int(tf[-1]) + 1); K = np.array([int(f) for f in tf])
def lin(l): xy = np.array([pj['track'][f][l][0] for f in tf], float); return np.c_[np.interp(F, K, xy[:, 0]), np.interp(F, K, xy[:, 1])]
events('panel', {l: lin(l) for l in layers}, 'frame')
rows.sort(key=lambda r: (r[0], r[4]))
with open(ROOT / 'review/astra/mech_cues.csv', 'w', newline='') as fh:
    w = csv.writer(fh); w.writerow(['segment', 'name', 'part', 'event', 'segment_s', 'segment_frame', 'reel_s']); w.writerows(rows)
print(len(rows), 'cues')
