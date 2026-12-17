"""V12 frame-exact graphics sounds (Geoff's V11 notes 6, 8, 10-12, 15, 24, 30, 31, 39, 45, 46, 49). Every time below was read from the
V11 picture (tools/qa/frame_events.py, tools/qa/lit_steps.py); each sound is rendered with Astra's approved motif bank (motifs.py, run
here with Geoff's OK) and its onset is put on that frame. Where a placement replaces Astra's own sound, Astra is muted in that window.
Writes renders/FILM/v12_stems/V12_events.flac and review/v12/events.json (every event, every mute; used by the mix and the check page).
Usage: python3 -I tools/edit/v12_events.py"""
import json, subprocess, pathlib, importlib.util, numpy as np
ROOT = pathlib.Path('/home/user/Dawn'); OUT = ROOT / 'renders' / 'FILM' / 'v12_stems'; OUT.mkdir(exist_ok=True); (ROOT / 'review' / 'v12').mkdir(exist_ok=True)
SR = 48000; FILM = 62783 / 24; N = int(round(FILM * SR)); GAIN_DB = 3.0          # the same +3 dB the Astra layer gets
spec = importlib.util.spec_from_file_location('motifs', ROOT / 'review' / 'astra' / 'v11' / 'motif_bank' / 'motifs.py')
M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
buf = np.zeros((N, 2), np.float32); log, mutes = [], []
_cache = {}
def onset_trim(x):                                   # cut the leading silence so sample 0 is the attack
    a = np.abs(x).max(1); i = int(np.argmax(a > a.max() * 0.02)); return x[max(0, i - 24):]
def snd(name, dur=None, pitch=None, seed=11, density=1.0):
    k = (name, dur, None if pitch is None else tuple(pitch), seed, density)
    if k not in _cache:
        _cache[k] = onset_trim(np.asarray(M.render(name, duration=dur, density=density, pitch_curve=pitch, seed=seed), np.float32))
    return _cache[k]
def shift(x, semis):                                 # pitch by resampling (short one-shots only)
    r = 2 ** (semis / 12); idx = np.arange(0, len(x) - 1, r)
    return np.stack([np.interp(idx, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1).astype(np.float32)
def place(t, x, g_db=0.0, pan=0.0, note=''):
    g = 10 ** ((g_db + GAIN_DB) / 20); i = int(round(t * SR)); k = min(len(x), N - i)
    lr = np.array([np.sqrt(1 - pan), np.sqrt(1 + pan)], np.float32) if pan else np.ones(2, np.float32)
    buf[i:i + k] += x[:k] * g * lr; log.append(dict(t=round(t, 3), frame=int(round(t * 24)), sound=note, len=round(len(x) / SR, 2)))
def mute(a, b, why, layers=('astra',)): mutes.append(dict(a=a, b=b, why=why, layers=list(layers)))
def thin(ts, gap):
    out = []
    for t in ts:
        if not out or t - out[-1] >= gap: out.append(t)
    return out
small = lambda: snd('BLOCK_small', 0.5); big = lambda: snd('BLOCK_big', 0.6); biggest = lambda: snd('BLOCK_biggest', 1.0)
pluck = lambda: snd('PLUCK', 0.45)

# ---- note 8: the trillion cubes (1-03) ----
mute(54.3, 87.0, 'note 8: cube blocks re-placed on the picture')
c1 = [54.583, 54.667, 54.917, 55.167, 55.458, 55.583, 55.833, 56.042, 56.208, 56.667, 56.833, 56.917, 57.250, 57.375, 57.542]
c2 = [62.833, 63.083, 63.167, 63.250, 63.417, 63.583, 63.833, 63.958, 64.083, 64.250, 64.375, 64.542, 64.792, 64.917, 65.042, 65.167,
      65.292, 65.667, 65.792, 65.917, 66.083, 66.167]
yr = [68.583, 68.667, 68.875, 69.083, 69.250, 69.458, 69.542, 69.708, 69.875, 69.958, 70.167, 70.375, 70.458, 70.583, 70.708, 70.875,
      71.083, 71.292, 71.417, 71.875, 71.958, 72.125, 72.208, 72.292, 72.625, 72.792, 72.875, 72.958, 73.042, 73.125, 73.208, 73.292,
      73.375, 73.458, 73.542, 73.667, 73.750, 73.833, 73.958, 74.083, 74.208, 74.333, 74.458, 74.625, 74.750, 74.958, 75.125, 75.333,
      75.708, 76.208]
for t in c1 + c2 + yr: place(t, small(), -2, np.sin(t * 7) * 0.25, 'BLOCK small')
for t in (57.875, 66.292, 68.417, 70.250, 70.958, 71.625, 72.417, 76.292): place(t, big(), 0, 0, 'BLOCK big (a cube completes)')
for t in list(np.arange(83.0, 85.30, 0.125)) + [85.500, 85.708, 85.875, 86.292]: place(float(t), small(), -4, 0.2, 'BLOCK small (yellow dot)')
place(86.458, big(), 0, 0, 'BLOCK big (yellow block)')

# ---- note 8: the teal cubes (1-18) ----
mute(280.0, 293.4, 'note 8: teal cubes re-placed on the picture')
for t in [280.417, 280.958, 281.042, 281.167, 281.333, 281.667, 281.917, 282.125, 282.333, 282.500, 282.708, 282.875, 283.083, 283.167,
          283.417, 283.833, 284.292]: place(t, small(), -3, np.sin(t * 5) * 0.25, 'BLOCK small')
for t in np.arange(285.958, 287.40, 1 / 24): place(float(t), small(), -6, np.sin(t * 9) * 0.3, 'BLOCK small (rush)')
place(287.417, big(), 0, 0, 'BLOCK big')
for t in [289.917, 290.292, 290.917, 291.125, 291.333, 291.500, 291.667, 291.792, 291.958, 292.083, 292.250, 292.458, 292.750]:
    place(t, big(), -3, np.sin(t * 3) * 0.3, 'BLOCK big (patter)')
place(292.958, biggest(), 0, 0, 'BLOCK biggest (the full stack)')

# ---- note 6: the held chord on the completed square ----
mute(338.60, 343.95, "note 6: Astra's chord started 1.3 s late (340.0)")
ch = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(ROOT / 'review/astra/v11/motif_bank/CHORD_original_4s.wav'), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                    capture_output=True, check=True).stdout
ch = onset_trim(np.frombuffer(ch, np.float32).reshape(-1, 2).copy()); ch *= 10 ** (-26 / 20) / (np.sqrt(np.mean(ch[:2 * SR] ** 2)) + 1e-9)
place(338.708, ch, 0, 0, 'CHORD (4 s original) on the completion frame')

# ---- notes 10/11: the factories bar graph -> restored V10 sound (in the mix); 12: the second crossover, short, on the yellow line ----
mute(409.40, 412.0, 'note 12: second crossover shortened to the yellow line')
place(409.792, snd('LINE_exponential_whoop', 0.45), 0, 0, 'LINE exponential whoop 0.45 s (yellow line 409.792-409.958)')

# ---- note 15: misalignment passed down the generations, then brought back ----
mute(486.5, 500.5, 'note 15: generations re-placed (Astra stopped at 493.5; landings ran to 497)')
gens = thin([488.667, 488.792, 489.042, 489.250, 489.417, 489.542, 489.667, 489.750, 490.000, 490.125, 490.292, 490.500, 490.625, 490.875,
             491.083, 491.208, 491.375, 491.583, 491.708, 491.958, 492.083, 492.208, 492.333, 492.542, 492.750, 493.000, 493.292, 493.417,
             493.750, 494.042, 494.292, 494.583, 494.792, 495.083, 495.375, 495.792, 496.167, 496.375, 496.625, 496.958], 0.12)
for j, t in enumerate(gens): place(t, shift(snd('PLUCK_bad', 0.5), -5 * j / max(1, len(gens) - 1)), -2, np.sin(j) * 0.3, 'PLUCK bad (a generation lands, deepening)')
place(497.708, snd('GOOD_small'), 0, 0, 'GOOD small (brought back into alignment)')

# ---- note 24: calendars, one pluck per cell, a brighter one when a page completes ----
cal = {'6 weeks (Anthropic delay)': [717.750, 717.833, 717.917, 717.958, 718.042, 718.083, 718.167, 718.208, 718.250, 718.292, 718.333, 718.375,
                                     718.417, 718.458, 718.500, 718.542, 718.583, 718.625, 718.667, 718.708, 718.750, 718.833],
       '14 days': [721.542, 721.833, 722.417, 722.458, 722.542, 722.583, 722.708, 722.792, 722.833, 722.917],
       'freeze compute (about 3 months)': [731.208 + 0.0833 * i for i in range(28)],
       '8 months delay': [736.583 + (739.333 - 736.583) * i / 65 for i in range(66)],
       '60 days': [815.833, 815.875, 815.917, 816.042, 816.167, 816.417, 816.542, 816.750, 817.000, 817.250, 817.375, 817.500, 817.625, 817.833,
                   817.958, 818.208, 818.458, 818.583, 818.792, 818.917, 819.167, 819.417, 819.625, 819.750, 819.875, 820.000, 820.125, 820.375,
                   820.458, 820.833, 820.958, 821.083, 821.208, 821.417, 821.542, 821.667, 821.792, 822.042, 822.167, 822.375, 822.500, 822.750],
       'TB 1-2 months (early 2030s)': [1259.875, 1259.917, 1259.958, 1260.167, 1260.208, 1260.625],
       'TB 4-6 months (today)': [1260.042, 1260.083, 1261.792, 1261.833, 1261.875, 1261.917, 1261.958, 1262.000, 1262.042, 1262.083, 1262.125,
                                 1262.167, 1262.208, 1262.250, 1262.292, 1262.333, 1262.375, 1262.417, 1262.458, 1262.500]}
for name, ts in cal.items():
    ts = thin(sorted(ts), 0.075); mute(ts[0] - 0.4, ts[-1] + 0.9, f'note 24: calendar "{name}"', ('astra', 'gfx'))
    up = 3 if 'TB 1-2' in name else 0
    for j, t in enumerate(ts[:-1]): place(t, shift(pluck(), up + (j % 3) * 0.0), -7, ((j % 5) - 2) * 0.12, f'PLUCK (calendar cell, {name})')
    place(ts[-1], shift(pluck(), up + 7), -2, 0, f'PLUCK bright (page complete, {name})')

# ---- note 30: 12,000 then 35,000 years of researcher work ----
mute(1074.5, 1078.3, 'note 30: the two red bars', ('astra', 'gfx'))
place(1075.000, snd('LINE_linear_rise', 0.9, [170, 260]), -2, 0, 'LINE rise (12,000 bar grows 1075.000-1075.875)')
place(1075.875, big(), 0, 0, 'BLOCK big (12,000)')
place(1076.708, snd('LINE_linear_rise', 0.7, [260, 420]), -2, 0, 'LINE rise (bar to 35,000, 1076.708-1077.375)')
place(1077.375, biggest(), 0, 0, 'BLOCK biggest (35,000)')

# ---- note 31: the predictive virtual cell, varied (no loop) ----
mute(1135.6, 1147.6, 'note 31: virtual cell made varied')
cells = thin([1136.083, 1136.333, 1136.542, 1136.792, 1137.042, 1137.250, 1137.542, 1137.833, 1138.083, 1138.333, 1138.917, 1139.500,
              1139.792, 1140.083, 1140.333, 1140.542, 1140.833, 1141.083, 1141.375, 1141.667, 1142.042, 1142.417, 1142.875, 1143.208,
              1143.667, 1144.625, 1144.958, 1145.417, 1145.792, 1146.167, 1146.500, 1146.917, 1147.375], 0.24)
scale = [0, 2, 4, 7, 9, 12, 14, 9, 7, 4]; rng = np.random.default_rng(31)
for j, t in enumerate(cells):
    p = scale[int(rng.integers(len(scale)))] - 5
    place(t, shift(snd('PLUCK_medical', 0.5), p), -6 + float(rng.uniform(-2, 1)), float(rng.uniform(-0.4, 0.4)), f'PLUCK medical ({p:+d} st, varied)')

# ---- note 39: mice vs humans, the longer bar longer and higher ----
mute(1459.0, 1464.3, 'note 39: the two bars', ('astra', 'gfx'))
place(1459.333, snd('LINE_linear_rise', 3.29 + 0.23, [180, 300]), -2, -0.15, 'LINE rise 3.3 s, 180-300 Hz (top bar 1459.333-1462.625)')
place(1459.333, snd('LINE_linear_rise', 4.04 + 0.23, [180, 360], seed=12), -2, 0.15, 'LINE rise 4.0 s, 180-360 Hz (longer bar 1459.333-1463.375)')

# ---- note 46: reversible computer (designed: the beam switches on, then pulses as it glows) ----
mute(1719.4, 1730.6, 'note 46: reversible computer, designed sound')
place(1720.542, snd('ZIP'), -2, 0, 'ZIP (the beam switches on)')
place(1723.792, snd('ELEC_pulses', 2.95), -2, 0, 'ELEC pulses (the beam glows, 1723.792-1726.667)')

# ---- note 49: machine capacity for physical work, four block landings ----
mute(1823.5, 1833.5, 'note 49: capacity blocks')
bursts = [[1824.250, 1824.333, 1824.417, 1824.458, 1824.500, 1824.542, 1824.583, 1824.625, 1824.708, 1824.750, 1824.833, 1824.875, 1824.917,
           1824.958, 1825.000, 1825.042, 1825.083, 1825.167],
          [1826.542, 1826.583, 1826.625, 1826.667, 1826.708, 1826.792, 1826.833, 1826.875, 1826.917, 1827.000, 1827.083, 1827.167, 1827.208,
           1827.292, 1827.375],
          [1829.167 + i / 24 for i in range(22)], [1830.833 + i / 24 for i in range(21)]]
for b in bursts:
    for t in thin(b[:-1], 0.08): place(t, small(), -4, np.sin(t * 7) * 0.3, 'BLOCK small (a block lands)')
    place(b[-1], big(), 0, 0, 'BLOCK big (the stack lands)')

save = lambda x, p: subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'flac', '-sample_fmt', 's32', str(p)],
                                   input=np.ascontiguousarray(x, np.float32).tobytes(), check=True)
save(buf, OUT / 'V12_events.flac')
json.dump(dict(events=log, mutes=mutes), open(ROOT / 'review' / 'v12' / 'events.json', 'w'), indent=1)
print(f'{len(log)} events, {len(mutes)} mute windows; peak {20 * np.log10(np.abs(buf).max() + 1e-9):.1f} dBFS')
