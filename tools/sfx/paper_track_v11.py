"""V11 paper and highlighter track: the V11 ElevenLabs library (sfx/v11/lib, Geoff's triage: HL_05 replaced by HL_05b) placed at every
paper event the old light pass spotted (sfx/light/spotting_*.csv: paper_slide, paper_riffle, stamp, stamp_run, pen_*, marker_write) and
every highlighter stroke the code times (sfx/light/highlighter_strokes.csv). Takes rotate so neighbours never repeat; highlighters 6 dB
under the rest (Geoff: too loud). Everything else in the old spotting is skipped (Astra makes the graphic sounds now); so is B-roll.
Usage: python3 -I tools/sfx/paper_track_v11.py MANIFEST OUT.flac"""
import csv, glob, re, subprocess, sys, itertools
from pathlib import Path
import numpy as np
ROOT = Path('/home/user/Dawn'); SR = 48000; LIB = ROOT / 'sfx' / 'v11' / 'lib'
man, out = sys.argv[1], sys.argv[2]; BASE = -12.0
KEEP_OUT = [('OPENING', 22.0, 1e9), ('COIN-END', 0, 1e9)]
starts, t = {}, 0.0
for line in open(man):
    p = line.split()
    if len(p) == 3 and p[1].endswith('.mp4') and p[0] != 'done': starts[p[0]] = t; t += float(p[2])
buf = np.zeros((int(round(t * SR)), 2), np.float32); cache = {}
def load(sid):
    if sid not in cache:
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(LIB / f'{sid}.mp3'), '-af', 'loudnorm=I=-20:TP=-2', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
        cache[sid] = np.frombuffer(raw, np.float32).reshape(-1, 2)
    return cache[sid]
rot = {k: itertools.cycle(v) for k, v in {
    'slide': ['PG_slide_1', 'PG_slide_2', 'PG_slide_3'], 'riffle': ['PG_shuffle_1', 'PG_shuffle_2', 'PG_shuffle_3'],
    'stamp': ['STAMP_1', 'STAMP_2', 'STAMP_3'], 'pen': ['PEN_1', 'PEN_2', 'PEN_3'],
    'hl06': ['HL_05b_1', 'HL_05b_2', 'HL_05b_3'], 'hl09': ['HL_09_1', 'HL_09_2', 'HL_09_3'], 'hl15': ['HL_15_1', 'HL_15_2', 'HL_15_3'], 'hl25': ['HL_25_1', 'HL_25_2', 'HL_25_3']}.items()}
MAP = {'paper_slide': 'slide', 'paper_riffle': 'riffle', 'stamp': 'stamp', 'stamp_run': 'stamp', 'pen_sign': 'pen', 'pen_write': 'pen', 'pen_tick': 'pen', 'marker_write': 'hl15'}
def place(sec, ts, dur, kind, g_db):
    if sec not in starts or any(sec == s and lo <= ts <= hi for s, lo, hi in KEEP_OUT): return 0
    x = load(next(rot[kind])); y = x[:int((dur + 0.15) * SR)].copy() * 10 ** (g_db / 20)
    fl = min(len(y), int(0.06 * SR)); y[-fl:] *= np.linspace(1, 0, fl)[:, None]
    i = int(round((starts[sec] + ts) * SR)); k = max(0, min(len(y), len(buf) - i)); buf[i:i + k] += y[:k]; return 1
n = 0
for f in sorted(glob.glob(str(ROOT / 'sfx/light/spotting_*.csv'))):
    for r in csv.DictReader(open(f)):
        sid = r['sound_id'].strip()
        if sid not in MAP or 'broll' in r.get('note', ''): continue
        d = float(r.get('duration_s') or 0) or 1.0; d = min(d, 0.45) if sid == 'pen_tick' else d
        n += place(r['section'].strip(), float(r['time_s']), d, MAP[sid], BASE + float(r.get('gain_db') or 0))
for r in csv.DictReader(open(ROOT / 'sfx/light/highlighter_strokes.csv')):
    d = float(r['dur_s']); kind = 'hl06' if d <= 0.65 else 'hl09' if d <= 1.1 else 'hl15' if d <= 1.9 else 'hl25'
    n += place(r['section'].strip(), float(r['start_s']), d, kind, BASE - 6)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'flac', '-sample_fmt', 's32', out], input=buf.tobytes(), check=True)
print(n, 'paper and highlighter sounds placed ->', out)
