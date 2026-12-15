"""Validate score plans in music/plans/score/*.json against CONVENTIONS.md (format, durations, bans, spotting times)."""
import csv, glob, json, sys
SP = {r['cue_id']: r for r in csv.DictReader(open('music/spotting_v3.csv'))}
BAN = {"piano", "drum kit", "vocals", "guitar", "synthwave", "EDM"}
bad = 0; total = 0.0
for f in sorted(glob.glob('music/plans/score/*.json')):
    p = json.load(open(f)); ch = p['composition_plan']['chunks']; err = []
    s = SP.get(p['cue'])
    if not s: err.append('cue not in spotting_v3')
    else:
        if abs(float(s['start_s']) - p['start_s']) > 0.05 or abs(float(s['end_s']) - p['end_s']) > 0.05: err.append('times differ from spotting_v3')
    want = (p['end_s'] - p['start_s'] + p.get('tail_s', 0)) * 1000
    got = sum(c['duration_ms'] for c in ch)
    if abs(want - got) > 50: err.append(f'duration {got} vs {want:.0f} ms')
    if len(ch) > 30: err.append('too many chunks')
    for i, c in enumerate(ch):
        if not 3000 <= c['duration_ms'] <= 120000: err.append(f'chunk {i} length {c["duration_ms"]}')
        if not BAN <= set(c.get('negative_styles', [])): err.append(f'chunk {i} ban list incomplete')
        if 'instrumental' not in c['positive_styles']: err.append(f'chunk {i} no instrumental')
    if p.get('model_id') != 'music_v2_5': err.append('model')
    total += got / 1000
    print(f"{p['cue']:6s} {p.get('tone',''):12s} {got/1000:6.1f} s {len(ch):2d} chunks  " + ('OK' if not err else 'FAIL: ' + '; '.join(err)))
    bad += bool(err)
print(f'{total/60:.1f} min in plans; {bad} failing'); sys.exit(1 if bad else 0)
