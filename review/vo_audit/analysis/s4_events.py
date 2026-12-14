"""Build the suspect-event table (CSV) with film times."""
import json, csv, re
import numpy as np
from common import *
A = json.load(open(S / 'analysis.json')); FM = json.load(open(S / 'film_map.json'))
files = {(P, l['line']): l['file'] for P in PARTS for l in json.load(open(ROOT / 'vo' / P / 'lines.json'))['lines']}
def off(P, lid, t):
    r = [(tt, f, c) for tt, f, c in FM[f'{P}/{lid}'] if c > 0.6]
    if not r: return None
    # piecewise: use the chunk nearest in line time (handles the Section A L5 hold)
    tt, f, c = min(r, key=lambda z: abs(z[0] + 1 - t)); return f - tt + t
EV = []
def add(P, lid, t, typ, ev, conf, sev):
    ft = off(P, lid, t)
    EV.append(dict(part=P, line=lid, line_t=round(t, 3), film_s=None if ft is None else round(ft, 2), film_mmss='' if ft is None else mmss(ft)[:-2],
                   type=typ, evidence=ev, confidence=conf, severity=sev))
for c in A['cuts']:
    P, lid = c['P'], c['line']; x = load(ROOT / 'vo' / P / 'prepace' / files[(P, lid)]); i = int(round(c['cut'] * SR))
    step = 20 * np.log10(max(abs(float(x[i - 1])), abs(float(x[i]))) + 1e-9)
    t = c['paced_t']; ins = int(c['add'] * 1000)
    base = f"'{c['word']}' -> '{c['next']}': pace.py cut at {c['cut']:.3f}s (orig), +{ins} ms digital silence, no fade; level at cut {c['lev_cut']} dB, sample step {step:.0f} dBFS"
    if c['word'] in ('I.', 'J.'):
        add(P, lid, t, 'mid-name pause (initials read as sentence end)', base + f"; 'I. J. Good' split", 'high', 3)
    if c['kind'] == 'clipped next-word onset':
        add(P, lid, t, 'stutter: next word onset clipped', base + f"; first {int(c['frag']*1000)} ms of '{c['next']}' plays BEFORE the pause", 'high' if c['frag'] >= 0.015 else 'medium', 3 if c['frag'] >= 0.015 else 2)
    elif c['kind'] == 'cut in low-level sound' and c['cut'] > c['snd_on']:
        add(P, lid, t, 'stutter: onset ramp clipped', base + f"; cut {int((c['cut']-c['snd_on'])*1000)} ms after the sound of '{c['next']}' starts", 'medium', 2)
    elif c['kind'] == 'clipped word tail':
        add(P, lid, t, "stutter: word tail split from word", base + f"; '{c['word']}' still sounding at {c['ac_off']:.3f}s (after the cut)", 'high' if c['lev_cut'] > -50 else 'medium', 3)
    elif c['kind'] == 'cut through breath':
        add(P, lid, t, 'breath split by inserted silence', base, 'high', 2)
    elif step > -40:
        add(P, lid, t, 'click at cut (no fade)', base, 'medium', 1)
    if ('trailing' in c['breath'] or 'split' in c['breath']) and c['cut'] - c['ac_off2'] > 0.19:
        add(P, lid, t - 0.05, 'trailing breath (pause inserted after the breath)', f"breath between '{c['word']}' and '{c['next']}' lies before the cut, so it ends the sentence and the {ins} ms gap follows it", 'high', 2)
    if c['paced_pause'] > 1.15:
        add(P, lid, t, 'over-long sentence pause', f"original already had {int(c['orig_pause']*1000)} ms (hidden inside the '.' of the alignment, aligned gap {int(c['gap_align']*1000)} ms) + {ins} ms inserted = {int(c['paced_pause']*1000)} ms", 'high', 2)
FF = {}
def quiet_run(P, lid, a, b):
    if (P, lid) not in FF: FF[(P, lid)] = feats2(load(ROOT / 'vo' / P / files[(P, lid)]), win=0.02, hop=0.01)
    F = FF[(P, lid)]; m = (F['t'] >= a) & (F['t'] <= b); q = F['lev'][m] < -50
    return max([j - i for i, j in runs(q, 1, 1)], default=0) * 0.01
for p in A['pauses']:
    if p['boundary'] == 'none' and p['dur'] >= 0.30 and not p['pace_cut'] and not re.match(r'^[A-Z]\.$', p['after']):
        qr = quiet_run(p['P'], p['line'], p['t0'], p['t0'] + p['dur'])
        if qr < 0.25 and not (p['breath'] and qr >= 0.10): continue
        add(p['P'], p['line'], p['t0'], 'TTS mid-phrase pause', f"{int(p['dur']*1000)} ms {'(with breath) ' if p['breath'] else ''}between '{p['after']}' and '{p['before']}' (no punctuation; in the ElevenLabs take)", 'medium', 1)
for b in A['breaths']:
    if b['boundary'] == 'line end' and b['cls'] == 'trailing':
        add(b['P'], b['line'], b['t0'], 'trailing breath at line end', f"{int(b['dur']*1000)} ms breath after the last word '{b['prev']}', then the line gap", 'medium', 1)
EV.sort(key=lambda e: (e['film_s'] if e['film_s'] is not None else 1e9))
with open(S / 'events.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(EV[0].keys())); w.writeheader(); w.writerows(EV)
from collections import Counter
print(len(EV)); print(Counter(e['type'] for e in EV))
pp = Counter((e['part'], e['type']) for e in EV)
for P in PARTS: print(P, {k[1][:22]: v for k, v in pp.items() if k[0] == P})
print([e for e in EV if e['film_s'] is None][:3])
