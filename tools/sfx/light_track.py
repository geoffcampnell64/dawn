"""Build the film-length light-Foley track from the spotting lists (mixing only: every sound is an ElevenLabs file from
sfx/light/lib; this script only places and levels them, as an editor would).
Reads sfx/light/spotting_*.csv (section, time_s, duration_s, event, sound_id, gain_db, under_speech, note) and places each
sound at its section's film start + time_s, at BASE + gain_db dB (each library sound first normalised to -20 LUFS);
sounds under speech get UNDER extra dB of attenuation unless they are under 1 s. Skips (and says so) any sound inside the
Astra Foley windows, OPENING from 22 s (the coin, burst and title; the paper beat's highlighter before it is allowed, Geoff 15 Dec) or COIN-END. Usage: python3 -I tools/sfx/light_track.py MANIFEST OUT.wav [--base -12] [--under -4]
"""
import csv, glob, re, subprocess, sys
from pathlib import Path
import numpy as np

ROOT = Path('/home/user/Dawn'); SR = 48000
a = sys.argv[1:]; man, out = a[0], a[1]
BASE = float(a[a.index('--base') + 1]) if '--base' in a else -12.0
UNDER = float(a[a.index('--under') + 1]) if '--under' in a else -4.0
KEEP_OUT = [('OPENING', 22.0, 1e9), ('COIN-END', 0, 1e9), ('SECTION-A', 123.0, 1e9), ('SECTION-C', 5.0, 12.25), ('SECTION-C', 100.8, 1e9),
            ('P2B', 303.2, 1e9), ('P3B', 274.7, 1e9), ('P4', 75.0, 87.6), ('P7', 239.39, 1e9)]
# P7 keep-out on the v8 clock (15 Dec): the spotting moved to v8 (L137 re-record, +2.291667 s after 78.673), so the v7 237.1 is now 239.39
starts, durs, t = {}, {}, 0.0
for line in open(man):
    p = line.split()
    if len(p) == 3 and re.fullmatch(r'[A-Z0-9-]+', p[0]):
        try: d = float(p[2])
        except ValueError: continue
        starts[p[0]], durs[p[0]] = t, d; t += d
FILM = t
buf = np.zeros((int(round(FILM * SR)) + 10 * SR, 2), np.float32)
cache = {}
def load(sid):
    if sid not in cache:
        f = ROOT / 'sfx/light/lib' / f'{sid}.mp3'
        if not f.exists(): cache[sid] = None
        else:
            raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-af', 'loudnorm=I=-20:TP=-2', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                                 capture_output=True).stdout
            cache[sid] = np.frombuffer(raw, np.float32).reshape(-1, 2)
    return cache[sid]
n = skipped = 0
HL = ROOT / 'sfx/light/highlighter_strokes.csv'   # v8 (Geoff): one highlighter sound per stroke, synced to the code's own stroke timing
HL_IDS = {'hl_stroke', 'highlighter'}            # the old generic highlighter rows give way to the synced strokes
# v8: --mute CSV (section, event, light_pass_sound, ...; e.g. the Astra events table filtered to the rows Astra now voices) skips
# those spotting rows, so Astra's motion-graphics Foley and the ElevenLabs light pass never double up
MUTE = set()
if '--mute' in a:
    for r in csv.DictReader(open(a[a.index('--mute') + 1])): MUTE.add((r['section'].strip(), r['event'].strip(), r['light_pass_sound'].strip()))
muted = 0
for f in sorted(glob.glob(str(ROOT / 'sfx/light/spotting_*.csv'))):
    for r in csv.DictReader(open(f)):
        if HL.exists() and r['sound_id'].strip() in HL_IDS: continue
        if (r['section'].strip(), r['event'].strip(), r['sound_id'].strip()) in MUTE: muted += 1; continue
        sec, ts = r['section'].strip(), float(r['time_s'])
        if sec not in starts: skipped += 1; continue
        if 'force' not in r.get('note', '') and any(sec == s and lo <= ts <= hi for s, lo, hi in KEEP_OUT): print('skip (Foley/keep-out)', sec, ts, r['sound_id']); skipped += 1; continue
        x = load(r['sound_id'].strip())
        if x is None: print('skip (no sound)', r['sound_id']); skipped += 1; continue
        dur = float(r.get('duration_s') or 0) or len(x) / SR
        g = BASE + float(r.get('gain_db') or 0) + (UNDER if r.get('under_speech', 'n').strip().lower().startswith('y') and dur > 1.0 else 0)
        y = x[:int(min(len(x), dur * SR + 0.3 * SR))] * (10 ** (g / 20))
        fade = min(len(y), int(0.03 * SR)); y = y.copy(); y[-fade:] *= np.linspace(1, 0, fade)[:, None]
        i = int(round((starts[sec] + ts) * SR)); buf[i:i + len(y)] += y[:len(buf) - i]; n += 1
if HL.exists():
    VAR = [(0.5, 'hl_sweep_05'), (0.8, 'hl_sweep_08'), (1.2, 'hl_sweep_12'), (1.8, 'hl_sweep_18'), (2.6, 'hl_sweep_26')]
    for r in csv.DictReader(open(HL)):
        sec, ts, d = r['section'].strip(), float(r['start_s']), float(r['dur_s'])
        if sec not in starts or any(sec == s and lo <= ts <= hi for s, lo, hi in KEEP_OUT): skipped += 1; continue
        sid = min(VAR, key=lambda v: abs(v[0] - d) if v[0] >= d * 0.9 else 99)[1]   # the nearest take that is not much shorter
        x = load(sid)
        if x is None: skipped += 1; continue
        y = x[:int((d + 0.12) * SR)].copy() * (10 ** ((BASE - 2) / 20))
        fl = min(len(y), int(0.08 * SR)); y[-fl:] *= np.linspace(1, 0, fl)[:, None]
        i = int(round((starts[sec] + ts) * SR)); buf[i:i + len(y)] += y[:len(buf) - i]; n += 1
buf = buf[:int(round(FILM * SR))]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', out], input=buf.tobytes(), check=True)
print(f'{n} sounds placed, {skipped} skipped, {muted} muted (Astra) ->', out)
