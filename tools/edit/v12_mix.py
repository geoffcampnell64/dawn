"""V12 audio (Geoff's 50 notes on V11, 17 Dec; plan review/v11/fix_plan_v12.md). Starts from the V11 layers and changes only what a
note asks for. Every window and gain is in the lists below, so the check page can test each one.
  SEC    V11 narration; note 34: the low flutter in the pause after "...a year." gated; note 57: the climate line re-recorded (L127a_v12).
  MUSIC  V11 score + the 24 new V12 cues (music/v12, placed at their plan times with 2 s crossfades), then one level for the whole layer
         (slow leveler: each passage to the same short-term loudness), tentacle -4 dB easing out, the Engine's "dirty" cue faded in.
  ASTRA  V11 Astra with the muted windows below + the frame-exact V12 events (tools/edit/v12_events.py) + the restored V10 graphics
         sound on the "keep" shots; then held under the voice (8 dB) and muted under footage.
  KEEP   as V11 (coin Foley, crescendo -2 dB now, chapter cards, burst ticks) with the end burst moved +2.29 s onto its picture.
  PAPER  V11 paper/highlighter, muted under footage; muted where a note asks for silence.
  SCENE  V11 scene sounds minus the HQ and city murmurs; + the V12 ElevenLabs sounds; + V10's heavy-industry sound (hiss-removed).
Writes renders/FILM/v12_stems/V12_<layer>.flac and V12_mix_prenorm.flac.  Usage: python3 -I tools/edit/v12_mix.py"""
import csv, json, re, subprocess, pathlib, numpy as np
ROOT = pathlib.Path('/home/user/Dawn'); F = ROOT / 'renders' / 'FILM'; V11 = F / 'v11_stems'; OUT = F / 'v12_stems'; OUT.mkdir(exist_ok=True)
SR = 48000; STAMP = '20261216_0430'; FILM = 62783 / 24; N = int(round(FILM * SR)); ASTRA_DB = 3.0
T = lambda t: int(round(t * SR))
def load(p, ss=None, t=None):
    cmd = ['ffmpeg', '-v', 'error'] + (['-ss', f'{ss:.4f}'] if ss is not None else []) + (['-t', f'{t:.4f}'] if t is not None else []) + \
          ['-i', str(p), '-map', '0:a:0', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    x = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
    return x
def full(p):
    x = load(p)[:N]; return np.pad(x, ((0, N - len(x)), (0, 0))) if len(x) < N else x
def save(x, name):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'flac', '-sample_fmt', 's32', str(OUT / name)],
                   input=np.ascontiguousarray(x, np.float32).tobytes(), check=True); print('wrote', name)
def put(buf, x, t, g=1.0, pan=0.0):
    i = T(t); k = max(0, min(len(x), len(buf) - i)); lr = np.array([np.sqrt(1 - pan), np.sqrt(1 + pan)], np.float32)
    buf[i:i + k] += x[:k] * g * lr
def fade(x, a=0.03, b=0.03):
    x = x.copy(); na, nb = min(len(x), int(a * SR)), min(len(x), int(b * SR))
    if na: x[:na] *= np.linspace(0, 1, na)[:, None]
    if nb: x[-nb:] *= np.linspace(1, 0, nb)[:, None]
    return x
def gainwin(buf, a, b, g, ramp=0.25):              # multiply [a,b] by g, with ramps outside the window
    i0, i1, r = T(a), T(b), int(ramp * SR); env = np.ones(i1 - i0 + 2 * r, np.float32) * g
    env[:r] = np.linspace(1, g, r); env[-r:] = np.linspace(g, 1, r); j0 = max(0, i0 - r); env = env[j0 - (i0 - r):]
    buf[j0:j0 + len(env)] *= env[:len(buf) - j0, None]
rms = lambda x: float(np.sqrt(np.mean(x.astype(np.float64) ** 2)) + 1e-12)
db = lambda x: 20 * np.log10(rms(x))
EV = json.load(open(ROOT / 'review' / 'v12' / 'events.json'))
shots = {s['id']: s for s in json.load(open(ROOT / 'review' / 'v11' / 'scenes' / 'shots.json'))}
S = lambda i: shots[i]['t0']; E = lambda i: shots[i]['t1']

# Windows from Geoff's notes where a layer goes silent (film seconds).
SILENCE = [  # (a, b, layers, note)
    (S('1-14'), E('1-16'), ('astra',), '7: no node sound in the THX/crescendo section'),
    (437.5, 446.6, ('astra',), '13: the "wub wub" under the odds (bridge, airliner)'),
    (S('2-04'), E('2-04'), ('astra', 'paper', 'scene', 'keep'), '18: "staff read very little": no sound effects'),
    (S('2-08'), E('2-08'), ('astra', 'paper', 'scene', 'keep'), '20: labs and governments that raced: no sound effects'),
    (S('2-27'), E('2-27'), ('astra',), '25: GPU shot beeps removed'),
    (780.67, 784.6, ('astra',), '26: data leaving the data centre: the ElevenLabs data stream instead'),
    (S('3-14'), 1233.0, ('astra',), '35: mosquito graph silent (the map after it keeps its sound)'),
    (S('4-09'), E('4-09'), ('astra',), '55: weather forecasting: the new ElevenLabs sound instead'),
    (1709.5, 1713.6, ('astra',), '45: photonics: the laser instead'),
    (2185.04, E('6-04'), ('astra', 'paper', 'scene'), '56: alkaline minerals: no sound effects'),
    (S('6-13'), E('6-13'), ('astra', 'paper', 'scene'), '58: the second carbon dioxide per year chart: no sound effects'),
] + [(m['a'], m['b'], tuple(m['layers']), 'events: ' + m['why']) for m in EV['mutes']]
# V10 graphics sound restored on the shots Geoff approved as "keep" (V11 left them silent by mistake).
RESTORE_GFX = [(S('1-25'), 404.6, '10/11: robot joints, factories building factories, the bar graph'), (411.6, 417.9, '11: factories bar graph (after the crossover)'),
               (S('2-02'), E('2-02'), '16: the tentacle'), (S('2-47'), E('2-47'), 'keep: signatures on the Pact'),
               (S('3-01'), E('3-01'), 'keep: the second half of the maths'), (S('3-05'), E('3-05'), 'keep: catalyst atoms'),
               (S('3-07'), E('3-09'), '32: drug candidates, trials, brain implants'), (S('3-19'), E('3-19'), 'keep: tuberculosis, flu, antibiotics'),
               (S('3-34'), E('3-34'), '43: eye disease, whole-body rejuvenation')]
RESTORE_BROLL = [(S('5-15'), E('5-20'), "52: the world's heavy industry (V10 sound, hiss removed)")]
json.dump(dict(silence=[dict(a=a, b=b, layers=list(l), note=n) for a, b, l, n in SILENCE],
               restore_gfx=[dict(a=a, b=b, note=n) for a, b, n in RESTORE_GFX], restore_broll=[dict(a=a, b=b, note=n) for a, b, n in RESTORE_BROLL]),
          open(ROOT / 'review' / 'v12' / 'mix_windows.json', 'w'), indent=1)
def silence(buf, layer):
    for a, b, l, n in SILENCE:
        if layer in l: gainwin(buf, a, b, 0.0, 0.08)

# ---------- SEC ----------
sec = full(V11 / 'V11_sec.flac')
gainwin(sec, 1212.12, 1212.86, 0.0, 0.02)                                     # note 34: the flutter in the pause after "...a year."
# note 57: "Superintelligent climate models ..." (37:19, L129). The take in the film (vo/P6/L129.mp3) stalls inside the word: "Su-",
# half a second of nothing, "-perintelligent" (the take's own alignment gives the word 1.35 s). The earlier take of the same line
# (vo/P6/prepace/L129.mp3) is the same recording from "climate" on (correlation 0.999) and says the word cleanly, so that word is
# put in, ending exactly where the film's "climate" starts; everything else stays where it was. (V12's first pass re-recorded the
# 36:13 line by mistake; that line was never stuck and is back to its original take.)
OFF_FILM, OFF_GOOD = 2209.724, 2209.459                                        # film time = take time + offset (measured)
good = load(ROOT / 'vo' / 'P6' / 'prepace' / 'L129.mp3')
cl_film = 31.495 + OFF_FILM                                                     # "climate" in the film: 2241.219
ref = sec[T(cl_film):T(cl_film + 1.5)]; gref = good[T(31.76):T(31.76 + 1.5)]; good *= rms(ref) / rms(gref)
word = good[T(30.85):T(31.76)].copy(); word = fade(word, 0.01, 0.0)
z0 = 2239.27                                                                    # the dip after "...come down." (measured, 20 ms envelope)
r_ = T(0.01); sec[T(z0) - r_:T(z0)] *= np.linspace(1, 0, r_)[:, None]; sec[T(z0):T(cl_film)] = 0   # the stalled word out
sec[T(cl_film) - len(word):T(cl_film)] = word                                   # the clean word, ending on "climate"
save(sec, 'V12_sec.flac'); del sec

# ---------- MUSIC ----------
mus = full(V11 / 'V11_music.flac')
plans = sorted((ROOT / 'music' / 'plans' / 'v12').glob('S*.json')); MUSLOG = []
def act_db(x):                                                                  # loudness of the playing parts (1 s blocks above -50 dB)
    k_ = len(x) // SR; e = 10 * np.log10((x[:k_ * SR].astype(np.float64) ** 2).reshape(k_, SR, 2).mean((1, 2)) + 1e-12)
    return 10 * np.log10(np.mean(10 ** (e[e > -50] / 10)))
PRE = act_db(mus); print(f'V11 music level {PRE:.1f} dB')
for p in plans:
    j = json.load(open(p)); a, b = float(j['start_s']), float(j['end_s']); x = load(ROOT / 'music' / 'v12' / (p.stem + '.mp3'))
    xin = 5.0 if p.stem.startswith('S14') else 2.0                         # note 41: the Engine's "dirty" cue comes in over 5 s, not a cut
    L = min(len(x), T(b) - T(a)); x = x[:L]; x *= 10 ** ((PRE - act_db(x)) / 20)   # each new cue at the score's level
    i0 = T(a); env_old = np.zeros(L, np.float32); r = T(2.0); env_old[:r] = np.linspace(1, 0, r); r2 = T(xin); env_old[-r2:] = np.linspace(0, 1, r2)
    env_new = 1 - env_old; mus[i0:i0 + L] = mus[i0:i0 + L] * env_old[:, None] + x * env_new[:, None]
    MUSLOG.append(dict(cue=p.stem, a=a, b=round(a + L / SR, 3)))
# Note 3: music under the whole film. Where a cue's tail leaves a hole before the next cue (or a cue rests), the last full bars before
# the hole are carried across it (1 s crossfades), so the score never drops out. Not filled: the Opening (own score), the crescendo
# (Geoff's), the space cue's own rests (Geoff: "perfect"), the Coin End.
NOFILL = [(0, 49.0), (173.0, 216.0), (2034.3, 2090.6), (2591.0, FILM)]
w = SR // 2; k = N // w; on = 10 * np.log10((mus[:k * w].astype(np.float64) ** 2).reshape(k, w, 2).mean((1, 2)) + 1e-12) > -60
lev = 10 * np.log10((mus[:k * w].astype(np.float64) ** 2).reshape(k, w, 2).mean((1, 2)) + 1e-12)
FILLS = []; i = 0
while i < k:
    if on[i]: i += 1; continue
    j = i
    while j < k and not on[j]: j += 1
    a, b = i * 0.5, j * 0.5; i = j
    for x, y in NOFILL:                                                          # clip the hole to the parts that may be filled
        if a < y and b > x: a, b = (a, x) if a < x else (y, b) if b > y else (b, b)
    if b - a < 1.0: continue
    # the tail: walk back from the hole while the level is falling (the cue's ending decay); the fill replaces that decay too
    d = int(a * 2); ref = np.median(lev[max(0, d - 20):d]) if d > 4 else -40
    while d > 0 and lev[d - 1] < ref - 4 and (a - d * 0.5) < 6: d -= 1
    d = d * 0.5; Lf = b - d + 2.5; src = d - Lf                                  # the full bars before the decay
    seg = mus[T(src):T(src) + T(Lf)].copy()
    if src < 0 or len(seg) < T(Lf) or db(seg) < -55: continue
    xi, xo = T(1.5), T(1.0); e_new = np.ones(len(seg), np.float32); e_new[:xi] = np.linspace(0, 1, xi); e_new[-xo:] = np.linspace(1, 0, xo)
    i0 = T(d - 1.5); cur = mus[i0:i0 + len(seg)]
    mus[i0:i0 + len(seg)] = cur * (1 - e_new)[:, None] + seg * e_new[:, None]
    FILLS.append(dict(a=round(a, 2), b=round(b, 2), from_s=round(src, 2), decay_from=round(d, 2)))
print(f'music holes filled: {len(FILLS)}', ' '.join(f"{f['a']:.1f}-{f['b']:.1f}" for f in FILLS))
# One level for the music layer (note 33; also 28 China, 44 solar swell, 47 the Hands tone): a slow leveler, 3 s windows.
target = None
for _pass in range(3):                                                           # three passes: each brings passages closer to one level
    w = SR // 2; k = N // w; blk = (mus[:k * w].astype(np.float64) ** 2).reshape(k, w, 2).mean((1, 2))
    st = 10 * np.log10(np.convolve(blk, np.ones(6) / 6, 'same') + 1e-12)
    if target is None: target = float(np.median(st[st > -50])); print(f'music target {target:.1f} dB (3 s RMS)')
    g = np.where(st > target - 12, np.clip(target - st, -22, 4), 0.0)
    g = np.convolve(g, np.ones(3) / 3, 'same')                                  # 1.5 s smoothing
    genv = np.repeat(10 ** (g / 20), w).astype(np.float32); genv = np.pad(genv, (0, N - len(genv)), constant_values=1)
    genv[T(2034.3):T(2086.0)] = 1.0                                             # note 53: the space cue is perfect: untouched
    mus *= genv[:, None]; del genv
gainwin(mus, S('2-02'), E('2-02') + 2.0, 10 ** (-4 / 20), 1.5)                   # note 16: under the tentacle, easing into the next cue
save(mus, 'V12_music.flac')
json.dump(dict(cues=MUSLOG, fills=FILLS, target_db=target), open(ROOT / 'review' / 'v12' / 'music_log.json', 'w'), indent=1); del mus

# ---------- ASTRA ----------
ast = full(V11 / 'V11_astra.flac'); silence(ast, 'astra')
gfx = full(F / f'_astra_gfx_{STAMP}.flac') * 10 ** (ASTRA_DB / 20); rg = np.zeros((N, 2), np.float32)
for a, b, n in RESTORE_GFX: rg[T(a):T(b)] += fade(gfx[T(a):T(b)], 0.2, 0.4)
del gfx; silence(rg, 'gfx'); ast += rg; del rg
ast += full(OUT / 'V12_events.flac')
save(ast, 'V12_astra.flac'); del ast

# ---------- KEEP (rebuilt as V11, two changes) ----------
man = [l.split() for l in open(F / f'manifest_{STAMP}.txt') if len(l.split()) == 3 and l.split()[1].endswith('.mp4') and l.split()[0] != 'done']
start, t = {}, 0.0
for s_, f_, d_ in man: start[s_] = t; t += float(d_)
keep = full(V11 / 'V11_keep.flac')
tick = load(ROOT / 'sfx' / 'burst_tick_v2.mp3'); tick = tick / (np.abs(tick).max() + 1e-9) * 10 ** (-14 / 20); moved = 0
for r in csv.DictReader(open(ROOT / 'review' / 'astra' / 'v8_graphics' / 'cues.csv')):
    if r['segment'].startswith('R12-02') and r['event'].strip().startswith('tick'):
        m = re.search(r'gain ([\d.]+)', r['event']); gg = float(m.group(1)) if m else 0.3; t0 = start[r['section']] + float(r['section_s'])
        put(keep, tick, t0, -gg); put(keep, tick, t0 + 2.29, gg); moved += 1   # note 59: off the old Part Seven clock (+2.29 s)
print(f'keep: {moved} end-burst ticks moved +2.29 s')
gainwin(keep, 173.0, 216.5, 10 ** (-2 / 20), 0.5)                                # note 7: crescendo 2 dB quieter
silence(keep, 'keep'); save(keep, 'V12_keep.flac'); del keep

# ---------- PAPER ----------
pap = full(V11 / 'V11_paper_b.flac'); silence(pap, 'paper'); save(pap, 'V12_paper.flac'); del pap

# ---------- SCENE ----------
scene = np.zeros((N, 2), np.float32); lib = ROOT / 'sfx' / 'v11' / 'lib'
def at_phrase(p):
    srt = open(ROOT / 'review' / 'v8' / 'delivery' / 'Dawn_v8_en.srt').read()
    for a, t_ in re.findall(r'(\d\d:\d\d:\d\d,\d+) --> \S+\n(.*?)(?:\n\n|\Z)', srt, re.S):
        if p.lower() in t_.lower().replace('\n', ' '): return sum(float(x) * k for x, k in zip(a.replace(',', '.').split(':'), [3600, 60, 1]))
    raise SystemExit('phrase not found: ' + p)
SCENE = [('2-14_drones_v2', S('2-14'), -34, 0, 'kept'), ('2-36_diplomats_phone', at_phrase('open a channel'), -38, 0, 'kept'),
         ('3-30_heartbeat', S('3-30'), -36, 0, 'kept'), ('7-12_letter', at_phrase('You might also write'), -36, 0, 'kept'),
         ('4-25_fusion_v2', S('4-25'), -34, 0, 'kept'),
         ('V12_papers_passed', 318.0, -36, -0.75, '9: professionals passing papers and writing (left side)'),
         ('V12_papers_passed', 327.0, -38, -0.75, '9: (continued)'),
         ('V12_humanoid_line', 373.4, -36, 0, '50: humanoid production line'),
         ('V12_coins_flipping', 438.3, -34, 0, '13: coins flipping through the air (no landing)'),
         ('V12_papers_pouring', 477.9, -34, 0, '14: papers pouring out ("a small sample of what it produces")'),
         ('V12_data_stream', 780.9, -36, 0, '26: data leaving the data centre'),
         ('V12_weather_forecast', 1606.0, -36, 0, '55: weather forecasting'),
         ('V12_approval_paper', 1652.5, -36, 0, '17: approval work (slow paperwork, pages, stamps)'),
         ('V12_laser_photonics', 1709.8, -34, 0, '45: laser for optical computing')]
SCLOG = []
for sid, t0, lvl, pan, n in SCENE:
    x = load(lib / f'{sid}.mp3'); x = x / rms(x) * 10 ** (lvl / 20); put(scene, fade(x, 0.3, 1.0), t0, 1.0, pan)
    SCLOG.append(dict(sound=sid, t=round(t0, 3), len=round(len(x) / SR, 2), level_db=lvl, pan=pan, note=n))
brl = full(F / f'_astra_broll_{STAMP}.flac')
for a, b, n in RESTORE_BROLL: scene[T(a):T(b)] += fade(brl[T(a):T(b)], 0.3, 0.6)
del brl; silence(scene, 'scene'); save(scene, 'V12_scene.flac')
json.dump(SCLOG, open(ROOT / 'review' / 'v12' / 'scene_log.json', 'w'), indent=1)
print('layers written')
