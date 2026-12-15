"""Build the film-length Foley track (15 Dec: Geoff's Astra coin Foley, review/astra/coin_foley_in -> sfx/foley_v5) from an
assembly manifest: each segment WAV starts at its section's film start + the segment's offset in that section (the same offsets
tools/edit/astra_reels.py cut the coin reel at). python3 -I tools/edit/foley_track.py MANIFEST OUT.wav
Sections not in the manifest, or WAVs not on disk, are skipped (and said so).
v8 (16 Dec): [--shift JSON] places each segment at its offset + the section's shift ({"SECTION": s} or {"SECTION": [[from_s, s], ...]},
review/v8/p7_vo_shift.json: P7 +2.291667 s after 78.673, so seg5_p7 moves to P7 240.917 = the v8 COIN_AT). Without it, as before."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
ROOT = Path('/home/user/Dawn'); SR = 48000; F = ROOT / 'sfx/foley_v5'
SEGS = [('OPENING', 23.6, 'seg1_open.wav'), ('SECTION-A', 124.5, 'crescendo.wav'), ('SECTION-C', 156 / 24, 'mech_actuator.wav'), ('P4', 1836 / 24, 'mech_panel.wav'), ('SECTION-C', 102.3, 'seg2_c12.wav'), ('P2B', 7312 / 24, 'seg3_p2b.wav'),
        ('P3B', 6629 / 24, 'seg4_p3b.wav'), ('P7', 5727 / 24, 'seg5_p7.wav')]
man, out = sys.argv[1], sys.argv[2]
SHIFT = json.load(open(sys.argv[sys.argv.index('--shift') + 1])) if '--shift' in sys.argv else {}
def shift(sec, s):
    v = SHIFT.get(sec, 0.0)
    return float(v) if isinstance(v, (int, float)) else sum(float(b) for a, b in v if s >= float(a))
starts, t = {}, 0.0
for line in open(man):
    p = line.split()
    if len(p) == 3 and p[0].isupper() or (len(p) == 3 and p[0] in ('P2A', 'P2B', 'P3A', 'P3B', 'P4', 'P5', 'P6', 'P7', 'COIN-END')):
        try: d = float(p[2])
        except ValueError: continue
        starts[p[0]] = t; t += d
buf = np.zeros((int(round(t * SR)) + SR, 2), np.float32)
for sec, off, wav in SEGS:
    f = F / wav
    if sec not in starts or not f.exists(): print('skip', sec, wav); continue
    off += shift(sec, off)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
    x = np.frombuffer(raw, np.float32).reshape(-1, 2); i = int(round((starts[sec] + off) * SR))
    buf[i:i + len(x)] += x[:len(buf) - i]; print(f'{wav} at film {starts[sec] + off:.3f} s ({sec} + {off:.3f})')
buf = buf[:int(round(t * SR))]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', out], input=buf.tobytes(), check=True)
print(out, round(t, 3), 's')
