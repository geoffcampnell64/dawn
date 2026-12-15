"""Mood meter: rough, repeatable proxies for how "down" or "bright" a piece of music sounds (analysis only).

For each file (or each chunk of an audition plan) it reports:
- mode: major vs minor key fit (Krumhansl-Schmuckler profiles on the mean chroma); "maj+0.12" means major fits better.
- bright: spectral centroid in Hz (darker, lower music has a lower centroid).
- tempo: estimated BPM.
- energy: RMS loudness in dB relative to full scale.
- valence: a combined 0-100 score (mode, brightness, tempo, energy), only for comparing our own cues with each other.
Usage: python tools/music/mood_meter.py FILE [FILE ...]   or   --plan music/plans/aud/aud_01.json music/aud/AUD-01.mp3
"""
import json, sys
import numpy as np, librosa

MAJ = np.array([6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88])
MIN = np.array([6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17])
NOTES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']

def measure(y, sr):
    chroma = librosa.feature.chroma_cqt(y=y, sr=sr).mean(axis=1)
    best = {}
    for name, prof in (('maj', MAJ), ('min', MIN)):
        rs = [np.corrcoef(np.roll(prof, k), chroma)[0, 1] for k in range(12)]
        k = int(np.argmax(rs)); best[name] = (rs[k], NOTES[k])
    mode = best['maj'][0] - best['min'][0]
    key = best['maj'][1] + ' major' if mode >= 0 else best['min'][1] + ' minor'
    cent = float(librosa.feature.spectral_centroid(y=y, sr=sr).mean())
    tempo = float(np.atleast_1d(librosa.beat.beat_track(y=y, sr=sr)[0])[0])
    rms = 20 * np.log10(float(np.sqrt(np.mean(y ** 2))) + 1e-9)
    # combined score: each term clipped to 0..1, weights favour mode and brightness
    v = (0.40 * np.clip(0.5 + mode * 2.5, 0, 1) + 0.30 * np.clip((cent - 600) / 1800, 0, 1)
         + 0.15 * np.clip((tempo - 60) / 80, 0, 1) + 0.15 * np.clip((rms + 40) / 25, 0, 1))
    return dict(key=key, mode=f"{'maj' if mode >= 0 else 'min'}{mode:+.2f}", bright=int(cent), tempo=int(tempo), energy=round(rms, 1), valence=int(100 * v))

def row(label, m):
    print(f"{label:34s} {m['key']:10s} {m['mode']:10s} bright {m['bright']:5d} Hz  tempo {m['tempo']:3d}  energy {m['energy']:6.1f}  valence {m['valence']:3d}")

a = sys.argv[1:]
if a and a[0] == '--plan':
    spec = json.load(open(a[1])); y, sr = librosa.load(a[2], sr=22050, mono=True); t = 0.0
    for i, c in enumerate(spec['composition_plan']['chunks']):
        d = c['duration_ms'] / 1000; seg = y[int(t * sr):int((t + d) * sr)]; t += d
        row(f"{spec['cue']} {spec.get('role', '')[:18]} {('ABC'[i] if len(spec['composition_plan']['chunks']) <= 3 else str(i + 1))}", measure(seg, sr))
else:
    for f in a:
        y, sr = librosa.load(f, sr=22050, mono=True); row(f.split('/')[-1], measure(y, sr))
