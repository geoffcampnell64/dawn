"""Turn the score plans (music/plans/score/*.json) into the edit list music_track.py places (music/cues_v1.json).
Per plan: the newest generated take (music/score/<plan>_vN.mp3; PICK overrides), its section placement, written tails,
hard cuts (tail discarded), merged plans split by their 'segments', the two drop-outs cut out of P4-1 and P5-2, and the
ending's splice into the opener's own score (P7-3 'reuse'). Pieces of one cue share one gain (gain_group).
Usage: python3 -I tools/music/build_cues.py [OUT.json]"""
import glob, json, re, sys
from pathlib import Path
ROOT = Path('/home/user/Dawn'); OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'music/cues_v1.json'
PICK = {'P1-4': 'v1', 'P2-6': 'v1'}   # 15 Dec: P1-4 v1 brighter than v2; P2-6 v2 and v3 both have a silent hole (12 s), v1 is whole
DROP = {'P4-1': (27.10, 36.43), 'P5-2': (48.66, 56.89)}   # take seconds cut to silence (spliced back in at the sync)

def take(plan):
    if plan in PICK: return f'music/score/{plan}_{PICK[plan]}.mp3'
    vs = sorted(glob.glob(str(ROOT / f'music/score/{plan}_v*.mp3')), key=lambda f: int(re.search(r'_v(\d+)\.mp3$', f).group(1)))
    return str(Path(vs[-1]).relative_to(ROOT)) if vs else None

cues = []
def add(cue, sec, start, f, off, dur, fi, fo, grp):
    cues.append({'cue': cue, 'section': sec, 'start_s': round(start, 3), 'file': f, 'offset_s': round(off, 3), 'dur_s': round(dur, 3),
                 'fade_in': fi, 'fade_out': fo, 'gain_group': grp})

for p in sorted(glob.glob(str(ROOT / 'music/plans/score/*.json'))):
    d = json.load(open(p)); plan = Path(p).stem; f = take(plan)
    if not f: print('no take yet:', plan); continue
    ch = [c['duration_ms'] / 1000 for c in d['composition_plan']['chunks']]
    note = d.get('note', '').lower()
    hard = any(k in note for k in ('hard cut', 'cut dead', 'discarded by the cut', 'is discarded'))
    segs = d.get('segments') or [{'cue': d['cue'], 'section': d['section'], 'start_s': d['start_s'], 'end_s': d['end_s'],
                                  'tail_s': d.get('tail_s', 0), 'chunks': list(range(len(ch)))}]
    for s in segs:
        sec = s.get('section', d['section']); off0 = sum(ch[:s['chunks'][0]]); span = sum(ch[i] for i in s['chunks'])
        dur = min(span, s['end_s'] - s['start_s'] + (0 if hard else s.get('tail_s', 0)))
        fo = 0.05 if hard else max(0.3, min(1.5, s.get('tail_s', 0) or 0.3))
        cue = s['cue']
        if d.get('reuse'):   # P7-3: cue -> the opener's own passage -> cue (coin hold and resolution)
            r = d['reuse']; x = 1.0
            add(cue + 'a', sec, s['start_s'], f, 0, r['p7_in_s'] + x - s['start_s'], 0.3, x, cue)
            add(cue + '-OPEN', sec, r['p7_in_s'] - x, r['file'], r['score_in_s'] - x, r['p7_out_s'] - r['p7_in_s'] + x, x, 0.03, cue + '-OPEN')
            add(cue + 'b', sec, r['p7_out_s'], f, r['p7_out_s'] - s['start_s'], s['end_s'] - r['p7_out_s'] - 0.05, 0.03, 2.0, cue)
            continue
        if cue in DROP:
            a, b = DROP[cue]
            add(cue + 'a', sec, s['start_s'], f, off0, a - off0, 0.3, 0.3, cue)
            add(cue + 'b', sec, s['start_s'] + (b - off0), f, b, dur - (b - off0), 0.02, fo, cue)
            continue
        add(cue, sec, s['start_s'], f, off0, dur, 0.3, fo, cue)
OUT.write_text(json.dumps(cues, indent=1))
print(len(cues), 'entries ->', OUT, f"{sum(c['dur_s'] for c in cues) / 60:.1f} min placed")
