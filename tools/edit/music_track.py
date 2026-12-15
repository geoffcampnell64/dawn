"""Build the film-length music track from the score cues (mixing only: every sound is an ElevenLabs file; this script only
places, levels, carves and fades them, as an editor would). r3 mix design with Geoff's 18 dB:
  - per cue: a slow rider narrows the cue's own loudness range (loudnorm LRA 7, then a 1 s / 2.5 s compressor), then (v8b, Geoff
    15 Dec "blended, no dramatic changes in volume, especially at the end of a sentence") the slow leveller pulls the cue's own
    swells and pull-backs towards its median level (2 s window, LEVEL_K of the difference, at most -6/+3 dB, 1.5 s smoothing);
  - a safety rider pulls the music down only where it would come within 12 dB of the voice (v8b: holds through line gaps of up to
    RIDE_HOLD s, 1 s attack with 1.5 s look-ahead, RIDE_RELEASE s release; max 10 dB);
  - one fixed gain per cue, chosen so the median under-speech contrast (tools/edit/contrast_check.py) is TARGET dB;
  - the carve: while he speaks, the 1-4 kHz band of the music ducks harder (sidechain from the section's own audio; 4:1 since 15 Dec, Geoff: music too quiet at 20:1;
    v8b: CARVE_RATIO:1 with a CARVE_RELEASE ms release, so it holds through line gaps and nothing pumps up when he stops);
  - Foley features: inside each Foley window the music is held at least FOLEY_GAP dB under the Foley's level;
  - no music in the Section A crescendo (123.0 s to the section end), in COIN-END, or in OPENING (it has its own score).
  - v8b gap ride (Geoff 15 Dec): at every sentence end (word timings from tools/music/spot/timing.py) the music bus is ridden so
    its level in the 1 s after the last word stays within GAP_TOL dB of the 1 s before (ramp in under the last word, hold through
    the gap, hand back to the music over GAP_OUT s under the next words); not at cue entries/exits, stingers, Foley windows or mutes.
  - --stingers (v8 payoffs plan 4.3): after the cues, before the Foley hold and the mutes: bed ducks, the stingers ("gap", "under",
    "swell"), then the named gap lifts and rides on the music bus. Every stinger is an ElevenLabs file, cut, levelled and faded here.
  - --shift FILE ({"P7": [[78.673, 2.291667]]}, a re-recorded line): every cue start, stinger, duck, lift, ride, Foley window and
    mute placed at or after a shift point in that section moves by its length; a cue that spans the point plays on, longer, unsplit.
    The manifest must already carry the section's new length (and audio on the new clock, for the carve and the rider).
  - --gains REPORT.txt: reuse each cue's final gain from an earlier build's report (skips the gain search; same result, faster).
Usage: python3 -I tools/edit/music_track.py MANIFEST CUES.json OUT.wav [--target 18] [--stingers music/stingers_v8.json] [--shift FILE] [--gains REPORT.txt]
CUES.json: [{"cue": "P2-1", "section": "P2A", "start_s": 0.0, "file": "music/score/P2-1_v2.mp3", "offset_s": 0.0,
             "dur_s": 61.3, "fade_in": 0.3, "fade_out": 1.5}, ...]  (section-local start; offset_s = where in the file to begin)
"""
import json, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np

ROOT = Path('/home/user/Dawn'); SR = 48000
a = sys.argv[1:]; man, cues_f, out = a[0], a[1], a[2]
TARGET = float(a[a.index('--target') + 1]) if '--target' in a else 18.0
STINGERS = a[a.index('--stingers') + 1] if '--stingers' in a else None
PREV = {m.group(1): float(m.group(2)) for m in re.finditer(r'^(\S+)\s+\S+\s+at film .*?gain\s+([-+0-9.]+) dB', open(a[a.index('--gains') + 1]).read(), re.M)} if '--gains' in a else {}
SHIFT = json.load(open(a[a.index('--shift') + 1])) if '--shift' in a else {}
def sh(sec, t):
    """Section-local time t on the new clock (after the --shift points of that section)."""
    return t + sum(d for p0, d in SHIFT.get(sec, []) if t is not None and t >= p0) if t is not None else None
FOLEY_GAP = 10.0
CARVE_RATIO, CARVE_ATTACK, CARVE_RELEASE = 2, 300, 2500          # v8b gentle carve (was 4:1, 150 / 900 ms)
RIDE_ATTACK, RIDE_RELEASE, RIDE_HOLD, RIDE_LOOK = 1.0, 3.5, 2.0, 1.5   # v8b slow rider (was 0.3 s / 2.5 s, no hold, 0.8 s look-ahead)
GAP_TOL, GAP_MAX, GAP_BOOST, GAP_IN, GAP_OUT = 1.0, 10.0, 6.0, 0.4, 1.5   # v8b gap ride: cuts up to 10 dB, lifts up to 6 dB
DRY_UNDER = 3.0                                                   # v8b: a gap stinger in a dry span sits at voice - TARGET - DRY_UNDER
LEVEL_K, LEVEL_CUT, LEVEL_BOOST, LEVEL_WIN, LEVEL_SMOOTH = 0.8, 6.0, 3.0, 2.0, 1.5   # v8b slow leveller on each cue
MUTE = [('SECTION-A', 123.0, None), ('COIN-END', 0.0, None), ('OPENING', 0.0, None)]
sys.path.insert(0, str(ROOT / 'tools/edit'))
FOLEY = [('SECTION-C', 156 / 24, 'mech_actuator.wav'), ('P4', 1836 / 24, 'mech_panel.wav'), ('SECTION-C', 102.3, 'seg2_c12.wav'),
         ('P2B', 7312 / 24, 'seg3_p2b.wav'), ('P3B', 6629 / 24, 'seg4_p3b.wav'), ('P7', 5727 / 24, 'seg5_p7.wav')]
FOLEY = [(sc, sh(sc, o), w) for sc, o, w in FOLEY]; MUTE = [(sc, sh(sc, a_), sh(sc, b_)) for sc, a_, b_ in MUTE]

starts, files, durs, t = {}, {}, {}, 0.0
for line in open(man):
    p = line.split()
    if len(p) == 3 and re.fullmatch(r'[A-Z0-9-]+', p[0]):
        try: d = float(p[2])
        except ValueError: continue
        starts[p[0]], files[p[0]], durs[p[0]] = t, p[1], d; t += d
FILM = t
tmp = Path(tempfile.mkdtemp()); import atexit, shutil; atexit.register(shutil.rmtree, tmp, True)   # v8b: the prep cache is ~1 GB; never leave it behind

def pcm(path, ss=None, dur=None):
    cmd = ['ffmpeg', '-v', 'error'] + (['-ss', str(ss)] if ss is not None else []) + (['-t', str(dur)] if dur else []) + \
          ['-i', str(path), '-vn', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2).copy()

def leveller(x):
    """Slow leveller (a fader that follows the cue's own 2 s loudness): pulls swells and pull-backs towards the cue's median level.
    Near-silent passages (written stops, more than 30 dB under the cue's loudest moment) are left alone."""
    h, w = int(0.05 * SR), int(0.4 * SR)
    c = np.concatenate([[0.0], np.cumsum((x.astype(np.float64) ** 2).mean(1))])     # 400 ms mean power every 50 ms (moving sum)
    ctr = np.arange(0, len(x), h); lo_, hi_ = np.clip(ctr - w // 2, 0, len(x)), np.clip(ctr + w // 2, 0, len(x))
    L = 10 * np.log10((c[hi_] - c[lo_]) / np.maximum(hi_ - lo_, 1) + 1e-12)
    valid = (L > L.max() - 30) & (L > -70)
    if valid.sum() < 20: return x
    R = float(np.median(L[valid])); k = int(LEVEL_WIN / 0.05)
    num, den = np.convolve(np.where(valid, L, 0.0), np.ones(k), 'same'), np.convolve(valid.astype(float), np.ones(k), 'same')
    ok = den > 0.3 * k
    g = np.where(ok, np.clip(LEVEL_K * (R - num / np.maximum(den, 1)), -LEVEL_CUT, LEVEL_BOOST), 0.0)
    k2 = int(LEVEL_SMOOTH / 0.05); g = np.convolve(g, np.ones(k2) / k2, 'same')
    return x * (10 ** (np.interp(np.arange(len(x)) / SR, np.arange(len(g)) * 0.05, g) / 20)).astype(np.float32)[:, None]

PREP = {}
def prep(music, off, dur, level):
    """The cue's own processing, independent of gain and voice (cached): trim, loudnorm + compressor + leveller (level=True), or
    the bare trim (level=False: a stinger's own shape is kept)."""
    key = (str(music), round(off, 4), round(dur, 4), level)
    if key not in PREP:
        lv = ",loudnorm=I=-24:LRA=7:TP=-3,acompressor=threshold=0.1:ratio=3:attack=1000:release=2500:knee=6" if level else ""
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(music), '-filter_complex',
                              f"[0:a]atrim={off}:{off + dur},asetpts=N/SR/TB,aresample={SR},aformat=channel_layouts=stereo{lv}[o]",
                              '-map', '[o]', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
        x = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
        if level: x = leveller(x)
        f = tmp / f'prep_{len(PREP)}.wav'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', str(f)], input=x.tobytes(), check=True)
        PREP[key] = f
    return PREP[key]

def bed(voice_wav, music, off, dur, gain, fi, fo, path, level=True):
    m = prep(music, off, dur, level)
    g = (f"[1:a]volume={gain}dB,asplit=3[m1][m2][m3];"
         f"[m1]lowpass=f=1000:p=2,lowpass=f=1000:p=2[lo];[m2]highpass=f=1000:p=2,highpass=f=1000:p=2,lowpass=f=4000:p=2,lowpass=f=4000:p=2[mid];"
         f"[m3]highpass=f=4000:p=2,highpass=f=4000:p=2[hi];"
         f"[mid][0:a]sidechaincompress=threshold=0.02:ratio={CARVE_RATIO}:attack={CARVE_ATTACK}:release={CARVE_RELEASE}:makeup=1:knee=6[midd];"
         f"[lo][hi]amix=inputs=2:normalize=0[lh];[lh][midd]amix=inputs=2:normalize=0,afade=t=in:d={fi},afade=t=out:st={max(0, dur - fo)}:d={fo}[o]")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(voice_wav), '-i', str(m), '-filter_complex', g, '-map', '[o]',
                    '-t', str(dur), str(path)], check=True)

def ebur(path):
    err = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(path), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    f = lambda x: -120.0 if 'inf' in x else float(x)
    return np.array([(f(m.group(1)), f(m.group(2))) for m in re.finditer(r'M:\s*(-?[\d.]+|-inf)\s+S:\s*(-?[\d.]+|-inf)', err)])

RIDE_FLOOR, RIDE_MAX = 12.0, 10.0
def ride(voice_wav, bed_wav):
    """The safety rider (r3 strategy): where the music would come within RIDE_FLOOR dB of the voice while he speaks, pull it down
    smoothly (v8b: the cut is held through gaps of up to RIDE_HOLD s, RIDE_ATTACK s attack with RIDE_LOOK s look-ahead, RIDE_RELEASE s
    release, at most RIDE_MAX dB), so the music does not come up in a line gap; elsewhere it is untouched. Returns the deepest cut in dB."""
    V, B = ebur(voice_wav), ebur(bed_wav)
    n = min(len(V), len(B))
    if n == 0: return 0.0
    V, B = V[:n], B[:n]
    loud = np.sort(V[V[:, 0] > -70, 0]); ref = loud[int(len(loud) * 0.9)] if len(loud) else -20
    speak = (V[:, 0] > ref - 10) & (V[:, 1] > -70)
    deficit = np.where(speak, np.clip(RIDE_FLOOR - (V[:, 1] - B[:, 0]), 0, RIDE_MAX), 0.0)
    g = np.zeros(n); a, r = 1 - np.exp(-0.1 / RIDE_ATTACK), 1 - np.exp(-0.1 / RIDE_RELEASE)   # 100 ms frames
    hb, la = int(RIDE_HOLD / 0.1), int(RIDE_LOOK / 0.1)
    for i in range(n):
        tgt = max(deficit[max(0, i - hb):i + la].max(), 0)   # hold the cut through a line gap; look ahead so the dip is in place
        g[i] = (g[i - 1] if i else 0) + ((a if tgt > (g[i - 1] if i else 0) else r) * (tgt - (g[i - 1] if i else 0)))
    if g.max() < 0.3: return 0.0
    x = pcm(bed_wav); t = np.arange(len(x)) / SR
    env = 10 ** (-np.interp(t, np.arange(n) * 0.1, g) / 20)
    x *= env[:, None].astype(np.float32)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', str(bed_wav)], input=x.tobytes(), check=True)
    return float(g.max())

def contrast(voice_wav, bed_wav):
    r = subprocess.run(['python3', '-I', str(ROOT / 'tools/edit/contrast_check.py'), str(voice_wav), str(bed_wav)], capture_output=True, text=True).stdout
    m = re.search(r'median ([-0-9.]+) dB', r)
    return (float(m.group(1)) if m else None), r

buf = np.zeros((int(round(FILM * SR)) + SR, 2), np.float32)
report = []; GAINS = {}; SHARED = set(); EDGES = []; STINGS = []   # EDGES: cue entries and exits (film s)   # gain_group -> gain (pieces of one cue share one level)
for c in json.load(open(cues_f)):
    sec = c['section']
    if SHIFT.get(sec):                                   # --shift: move the cue, or let a cue that spans the point play on, longer
        c = dict(c); s_old = c['start_s']; c['start_s'] = sh(sec, s_old)
        c['dur_s'] = sh(sec, s_old + c['dur_s'] - 1e-6) + 1e-6 - c['start_s']
    if sec not in starts: print('skip (section not in manifest)', c['cue']); continue
    music = ROOT / c['file']
    if not music.exists(): print('skip (no file)', c['cue'], music); continue
    s0, dur = c['start_s'], min(c['dur_s'], durs[sec] - c['start_s'])
    voice = tmp / f"v_{c['cue']}.wav"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(s0), '-t', str(dur), '-i', str(ROOT / files[sec]), '-vn', '-ac', '2', '-ar', str(SR), str(voice)], check=True)
    lo, hi, gain, med, rep = -36.0, 24.0, -10.0, None, ''
    grp = c.get('gain_group')
    if c['cue'] in PREV and grp not in GAINS: GAINS[grp] = PREV[c['cue']]; SHARED.add(grp)   # --gains: the earlier build's final gain
    if grp in GAINS:
        gain = GAINS[grp]; bed(voice, music, c.get('offset_s', 0.0), dur, gain, c.get('fade_in', 0.3), c.get('fade_out', 1.5), tmp / 'b.wav'); med, rep = contrast(voice, tmp / 'b.wav')
    for _ in range(0 if grp in GAINS else 9):
        gain = (lo + hi) / 2; bed(voice, music, c.get('offset_s', 0.0), dur, gain, c.get('fade_in', 0.3), c.get('fade_out', 1.5), tmp / 'b.wav')
        med, rep = contrast(voice, tmp / 'b.wav')
        if med is None: gain = -14.0; bed(voice, music, c.get('offset_s', 0.0), dur, gain, c.get('fade_in', 0.3), c.get('fade_out', 1.5), tmp / 'b.wav'); break
        if abs(med - TARGET) < 0.4: break
        lo, hi = (gain, hi) if med > TARGET else (lo, gain)
    if grp and grp not in GAINS: GAINS[grp] = gain
    cut = ride(voice, tmp / 'b.wav')
    tries = 0
    while cut > 6.0 and grp not in SHARED and tries < 4:   # a written peak needs more than 6 dB of riding: bring the whole cue down
        gain -= cut - 5.0; GAINS[grp] = gain; tries += 1
        bed(voice, music, c.get('offset_s', 0.0), dur, gain, c.get('fade_in', 0.3), c.get('fade_out', 1.5), tmp / 'b.wav')
        cut = ride(voice, tmp / 'b.wav')
    SHARED.add(grp)
    if cut: med, rep = contrast(voice, tmp / 'b.wav')
    x = pcm(tmp / 'b.wav'); i = int(round((starts[sec] + s0) * SR))
    buf[i:i + len(x)] += x[:len(buf) - i]; EDGES += [starts[sec] + s0, starts[sec] + s0 + len(x) / SR]
    if len(x) / SR < 8.0: STINGS.append((starts[sec] + s0, starts[sec] + s0 + len(x) / SR + 1.0))   # a card sting: its own shape is the point
    fails = re.search(r'FAIL \(over 2 s under [0-9.]+ dB\): (\d+)', rep or '')
    report.append(f"{c['cue']:10s} {sec:10s} at film {starts[sec] + s0:8.2f} s  gain {gain:+6.1f} dB  median {med if med is not None else float('nan'):5.1f} dB  fails {fails.group(1) if fails else '-'}  rider {cut:4.1f} dB")
    print(report[-1], flush=True)

# ---- v8 stingers stage (docs/v8/payoffs_plan.md 4.3) -------------------------------------------------------------------
def film_t(sec, t): return starts[sec] + t

def bus_gain(sec, t0, t1, db, ramp, label):
    """A fader move on the music bus (everything placed so far): db held across t0..t1, cosine ramps of `ramp` s inside the span."""
    i0, i1 = int(round(film_t(sec, t0) * SR)), int(round(film_t(sec, t1) * SR))
    n = i1 - i0
    if n <= 0: return
    r = max(1, min(int(ramp * SR), n // 2))
    shape = np.ones(n); w = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, r)); shape[:r] = w; shape[-r:] = w[::-1]
    buf[i0:i1] *= (10 ** (db * shape / 20)).astype(np.float32)[:, None]
    print(f'{label}: {sec} {t0:.2f}-{t1:.2f} {db:+.1f} dB (ramps {r / SR:.2f} s)', flush=True)

def voice_ref(sec, t):
    """The voice's median short-term loudness over the 10 s around t (speech frames only, as contrast_check counts them)."""
    v = tmp / 'vref.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(max(0, t - 5)), '-t', '10', '-i', str(ROOT / files[sec]), '-vn', '-ac', '2', '-ar', str(SR), str(v)], check=True)
    V = ebur(v); loud = np.sort(V[V[:, 0] > -70, 0]); ref = loud[int(len(loud) * 0.9)]
    return float(np.median(V[(V[:, 0] > ref - 10) & (V[:, 1] > -70), 1]))

def edit_take(s):
    """An editor's splice of one take (no new sound): s["edit"] = [[in, out], ...] joined with s["xfade"] crossfades; each next
    in-point is moved by up to 0.2 s to the best phase match with the outgoing audio, then an equal-gain crossfade where the two
    are well correlated (r > 0.5), equal-power where not, so a held drone neither dips nor bumps at the joins."""
    x = pcm(ROOT / s['asset']); E = s['edit']
    y = x[int(E[0][0] * SR):int(E[0][1] * SR)].copy()
    for (a0, b0), xf in zip(E[1:], s['xfade']):
        n = int(xf * SR); tail = y[-n:].mean(1); best, ba = -2.0, a0
        for a2 in np.arange(a0 - 0.2, a0 + 0.2, 0.0005):
            cand = x[int(a2 * SR):int(a2 * SR) + n].mean(1)
            r = float(np.dot(tail, cand) / (np.linalg.norm(tail) * np.linalg.norm(cand) + 1e-12))
            if r > best: best, ba = r, a2
        seg = x[int(ba * SR):int((b0 + ba - a0) * SR)]; t = np.linspace(0, 1, n, dtype=np.float32)[:, None]
        fo, fi = (1 - t, t) if best > 0.5 else (np.cos(t * np.pi / 2), np.sin(t * np.pi / 2))
        y = np.concatenate([y[:-n], y[-n:] * fo + seg[:n] * fi, seg[n:]])
    f = tmp / f"edit_{s['id'].replace('@', '_')}.wav"
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', str(f)], input=y.astype(np.float32).tobytes(), check=True)
    return f

def bed_level(sec, t):
    """The bed's typical level around t: median momentary loudness of the music bus over t-8..t+8 where it plays (above -60 LUFS),
    so a written pause in the cue right at the stinger does not count as the bed; None where under 2 s of it plays (a dry span)."""
    i0, i1 = max(0, int(round(film_t(sec, t - 8) * SR))), int(round(film_t(sec, t + 8) * SR)); f = tmp / 'bedl.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', str(f)], input=buf[i0:i1].tobytes(), check=True)
    M = ebur(f)[4:, 0]; M = M[M > -60]
    return float(np.median(M)) if len(M) >= 20 else None

def apply_env(path, times, dbs):
    """Multiply a rendered stinger by a gain curve in dB (piecewise linear through (time, dB) points): a fader, nothing more."""
    x = pcm(path); t = np.arange(len(x)) / SR
    x *= (10 ** (np.interp(t, times, dbs) / 20)).astype(np.float32)[:, None]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', str(path)], input=x.tobytes(), check=True)

def stingers(spec_f):
    S = json.load(open(ROOT / spec_f if not Path(spec_f).is_absolute() else spec_f)); out = []
    for s in S.get('stingers', []):                      # --shift: section-local times onto the new clock
        if SHIFT.get(s['section']):
            for k in ('at_s', 'next_s', 'rise_s', 'hold_s'):
                if k in s: s[k] = sh(s['section'], s[k])
            if s.get('duck'): s['duck'] = [sh(s['section'], x) for x in s['duck']]
    for L in S.get('lifts', []) + S.get('rides', []):
        if SHIFT.get(L['section']): L['from_s'], L['to_s'] = sh(L['section'], L['from_s']), sh(L['section'], L['to_s'])
    live = [s for s in S.get('stingers', []) if s.get('mode', 'off') != 'off' and s['section'] in starts]
    for s in S.get('stingers', []):
        if s not in live: print(f"stinger {s['id']}: not placed ({s.get('why_off', 'off')})")
    BEDL = {s['id']: bed_level(s['section'], s['at_s']) for s in live if s['mode'] == 'gap'}   # the bed's own level, before any duck
    for s in live:                                       # 1. bed ducks first, so the stinger itself is not ducked (v8b: slow ramps)
        if s.get('duck'): bus_gain(s['section'], s['duck'][0], s['duck'][1], s['duck_bed_db'], s.get('duck_ramp', 1.0), f"bed duck for {s['id']}")
    for s in live:                                       # 2. the stingers
        sec, at, dur, off = s['section'], s['at_s'], s['dur_s'], s['in_s']
        asset = edit_take(s) if s.get('edit') else ROOT / s['asset']; fi, fo = s.get('fade_in', 0.05), s.get('fade_out', 1.0)
        lift = s.get('lift_db', S.get('lift_db', 0.0))      # v8b (Geoff: "a little quiet ... just a touch"): every stinger up by lift_db
        voice, path = tmp / f"sv_{s['id']}.wav", tmp / f"st_{s['id']}.wav"
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(at), '-t', str(dur), '-i', str(ROOT / files[sec]), '-vn', '-ac', '2', '-ar', str(SR), str(voice)], check=True)
        mode, note, gain, cut = s['mode'], '', 0.0, 0.0
        if mode == 'under':                               # one fixed gain at the approved contrast, carve on, rider on (as a cue)
            lo, hi = -40.0, 24.0
            for _ in range(9):
                gain = (lo + hi) / 2; bed(voice, asset, off, dur, gain, fi, fo, path)
                med, rep = contrast(voice, path)
                if med is None or abs(med - TARGET) < 0.4: break
                lo, hi = (gain, hi) if med > TARGET else (lo, gain)
            if lift: gain += lift; bed(voice, asset, off, dur, gain, fi, fo, path)
            cut = ride(voice, path); med, rep = contrast(voice, path); note = f'median {med if med is not None else float("nan"):.1f} dB (lift {lift:+.1f})'
        else:                                             # gap / swell: the gesture's own shape kept (no levelling), carve on
            vref = voice_ref(sec, at)
            bed(voice, asset, off, dur, 0.0, fi, fo, path, level=False)
            M = ebur(path)[:, 0]
            if mode == 'gap':                             # v8b blended: starts under the last words, sits in the bed, peaks at most over_bed_db above it
                bl = BEDL[s['id']]; dry = bl is None
                if dry: bl = vref - TARGET - DRY_UNDER        # no bed (a dry span): where the cues sit under speech (target, less the rider's usual cut)
                cap = bl + s.get('over_bed_db', 3.0) + lift
                tt = (np.arange(len(M)) + 1) * 0.1 - 0.2      # momentary frame centres
                valid = (M > M.max() - 30) & (tt >= fi) & (tt <= dur - fo)
                gain = bl + lift - float(np.median(M[valid]))   # the stinger's median at the bed level (+ lift)
                Lg = M + gain                                 # slow fader: peaks down to the cap, quiet passages up to bed - 3 (at most +6)
                f = np.clip(cap - Lg, -12, 0) + np.where(valid, np.clip((bl - 3 + lift) - Lg, 0, 6), 0.0)
                f = np.array([f[max(0, i - 4):i + 5].min() for i in range(len(f))])
                f = np.convolve(f, np.ones(8) / 8, 'same')
                bed(voice, asset, off, dur, gain, fi, fo, path, level=False)
                apply_env(path, np.concatenate([[0], tt, [dur + 1]]), np.concatenate([[f[0]], f, [f[-1]]]))
                tn = s['next_s'] - at; tail = 0.0             # under the next words: at most the approved bed level, reached over 1 s
                for _ in range(4):
                    M2 = ebur(path)[:, 0]; t2 = (np.arange(len(M2)) + 1) * 0.1
                    over = M2[t2 - 0.4 >= tn + 1.0].max(initial=-120) - (vref - TARGET + lift)
                    if over <= 0: break
                    tail += over + 0.3; apply_env(path, [0, tn, tn + 1.0, dur + 1], [0, 0, -(over + 0.3), -(over + 0.3)])
                cut = ride(voice, path)
                note = (f"vref {vref:.1f} LUFS, bed {bl:.1f}{' (dry: voice - target)' if dry else ''}, cap {cap:.1f}, fader {f.min():+.1f}..{f.max():+.1f} dB, "
                        f"tail -{tail:.1f} dB from {s['next_s']:.2f}")
            elif mode == 'arc':                           # v8b: the swell under the burst, then the colour held under the narration that follows
                tr, th, ts = s['rise_s'] - at, s['hold_s'] - at, s['sustain_s'] - at
                vp, vs = voice_ref(sec, s['hold_s']), voice_ref(sec, (s['sustain_s'] + at + dur - fo) / 2)
                tt = (np.arange(len(M)) + 1) * 0.1 - 0.2
                sus = M[(tt >= ts + 0.5) & (tt <= dur - fo)]
                gain = vs + s['sustain_db'] + lift - float(np.median(sus))
                bed(voice, asset, off, dur, gain, fi, fo, path, level=False)
                M2 = ebur(path)[:, 0]; t2 = (np.arange(len(M2)) + 1) * 0.1 - 0.2
                pk = M2[(t2 >= th) & (t2 <= ts - 0.15)]
                gp = (vp + s['peak_db'] + lift) - float(np.median(pk))      # the swell's own offset from the sustain gain
                apply_env(path, [0, tr - 0.02, tr, th, ts - 0.15, ts + 0.35, dur + 1], [gp, gp, gp + s['rise_from_db'], gp, gp, 0, 0])
                if s.get('flatten'):                      # 16 Dec: a slow fader holds the sustain at its median (the take breathes about 10 dB every 6 s)
                    M3 = ebur(path)[:, 0]; t3 = (np.arange(len(M3)) + 1) * 0.1 - 0.2
                    f3 = np.clip((vs + s['sustain_db'] + lift) - M3, -s.get('flatten_cut', 10.0), s.get('flatten_boost', 3.0))
                    f3 = np.where((t3 >= ts + 0.35) & (t3 <= dur - fo - 0.3), f3, 0.0); f3 = np.convolve(f3, np.ones(15) / 15, 'same')
                    apply_env(path, np.concatenate([[0], t3, [dur + 1]]), np.concatenate([[0], f3, [0]]))
                note = (f"vref {vp:.1f}/{vs:.1f} LUFS, swell to {abs(s['peak_db'] + lift):.1f} dB under the voice ({s['rise_s']:.2f}-{s['hold_s']:.2f}), "
                        f"sustain {abs(s['sustain_db'] + lift):.1f} dB under from {s['sustain_s']:.2f}, fade out from {at + dur - fo:.2f}, swell offset {gp:+.1f} dB")
            else:                                         # swell: held part at to_db under the voice, fader from from_db at the rise; gain frozen, hard stop
                tr, th = s['rise_s'] - at, s['hold_s'] - at
                tt = (np.arange(len(M)) + 1) * 0.1; held = M[(tt - 0.4 >= th) & (tt <= dur)]
                gain = vref + s['to_db'] - float(np.median(held))
                bed(voice, asset, off, dur, gain, fi, fo, path, level=False)
                d = s['from_db'] - s['to_db']
                apply_env(path, [0, tr - 0.02, tr, th, dur + 1], [0, 0, d, 0, 0])
                note = f"vref {vref:.1f} LUFS, {abs(s['from_db']):.0f} -> {abs(s['to_db']):.0f} dB under from {s['rise_s']:.2f} to {s['hold_s']:.2f}, stop {at + dur:.3f}"
        x = pcm(path); i = int(round(film_t(sec, at) * SR))
        buf[i:i + len(x)] += x[:len(buf) - i]
        out.append(f"{s['id']:10s} {sec:10s} at film {film_t(sec, at):8.2f} s ({at:.2f}-{at + dur:.2f})  {mode:5s} gain {gain:+6.1f} dB  {note}  rider {cut:4.1f} dB")
        print(out[-1], flush=True)
    for L in S.get('lifts', []):                         # 3. named gap lifts and rides on the music bus
        if L['section'] in starts: bus_gain(L['section'], L['from_s'], L['to_s'], L['db'], L.get('ramp_s', 0.3), 'lift')
    for R_ in S.get('rides', []):
        if R_['section'] in starts: bus_gain(R_['section'], R_['from_s'], R_['to_s'], R_['db'], R_.get('ramp_s', 0.6), 'ride')
    return out

if STINGERS: report += ['--- stingers ' + STINGERS] + stingers(STINGERS)

def gap_ride():
    """v8b: ride the music bus through every sentence end so it neither lifts nor drops when he stops (a fader, nothing more)."""
    sys.path.insert(0, str(ROOT / 'tools/music/spot')); import timing
    keep_out = [(e - 1.5, e + 1.5) for e in EDGES] + STINGS + [(starts[sc] + a0 - 1, starts[sc] + (b0 if b0 is not None else durs[sc]) + 1) for sc, a0, b0 in MUTE if sc in starts]
    for sc, off, wav in FOLEY:
        f = ROOT / 'sfx/foley_v5' / wav
        if sc in starts and f.exists(): keep_out.append((starts[sc] + off - 1, starts[sc] + off + len(pcm(f)) / SR + 1))
    if STINGERS:
        for st in json.load(open(ROOT / STINGERS if not Path(STINGERS).is_absolute() else STINGERS)).get('stingers', []):
            if st.get('mode', 'off') != 'off' and st['section'] in starts:
                a0 = sh(st['section'], st['at_s']); keep_out.append((starts[st['section']] + a0 - 1, starts[st['section']] + a0 + st['dur_s'] + 1))
    ends = sorted(starts[sc] + b for sc, (lines, _) in timing.SECTIONS.items() if sc in starts for _, ws in lines for w, a_, b in ws
                  if re.search(r'[.?!]["\u201d\')]*$', w))
    ends = [te for te in ends if not any(k0 <= te <= k1 for k0, k1 in keep_out)]
    h, w = int(0.05 * SR), int(0.4 * SR); n_rode = 0
    for it in range(3):
        c = np.concatenate([[0.0], np.cumsum((buf.astype(np.float64) ** 2).mean(1))])
        ctr = np.arange(0, len(buf), h); lo_, hi_ = np.clip(ctr - w // 2, 0, len(buf)), np.clip(ctr + w // 2, 0, len(buf))
        L = 10 * np.log10((c[hi_] - c[lo_]) / np.maximum(hi_ - lo_, 1) + 1e-12); del c
        G = np.zeros(len(L)); W = np.zeros(len(L)); tf = np.arange(len(L)) * 0.05; moved = 0
        for te in ends:
            i0, i1, i2 = int(round((te - 1) / 0.05)), int(round(te / 0.05)), int(round((te + 1) / 0.05))
            b_, a_ = L[i0:i1].mean(), L[i1:i2].mean()
            if min(b_, a_) < -60 or abs(a_ - b_) <= GAP_TOL: continue
            corr = float(np.clip(-(a_ - b_ - np.sign(a_ - b_) * GAP_TOL * 0.5), -GAP_MAX, GAP_BOOST)); moved += 1
            bump = np.interp(tf, [te - GAP_IN, te, te + 1.0, te + 1.0 + GAP_OUT], [0, 1, 1, 0], left=0, right=0)
            wgt = 0.5 - 0.5 * np.cos(np.pi * bump); G += corr * wgt; W += wgt
        G = np.clip(G / np.maximum(W, 1.0), -GAP_MAX, GAP_BOOST)   # overlapping rides are blended, never stacked
        if not moved: break
        n_rode = max(n_rode, moved)
        for j0 in range(0, len(buf), 60 * SR):                   # apply in 60 s blocks (memory)
            t = (np.arange(j0, min(len(buf), j0 + 60 * SR))) / SR
            buf[j0:j0 + len(t)] *= (10 ** (np.interp(t, tf, G) / 20)).astype(np.float32)[:, None]
        print(f'gap ride pass {it + 1}: {moved} sentence ends ridden (of {len(ends)}), deepest {G.min():+.1f} dB, highest {G.max():+.1f} dB', flush=True)
    return f'gap ride: {len(ends)} sentence ends checked, up to {n_rode} ridden per pass'
report.append(gap_ride())

def window_rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
# Foley features: hold the music at least FOLEY_GAP dB under the Foley (one fixed gain per window, so nothing moves on a hit)
for sec, off, wav in FOLEY:
    f = ROOT / 'sfx/foley_v5' / wav
    if sec not in starts or not f.exists(): continue
    fx = pcm(f); i0 = int(round((starts[sec] + off) * SR)); i1 = min(len(buf), i0 + len(fx))
    seg = buf[i0:i1]
    if not len(seg) or not np.any(seg): continue
    over = window_rms_db(seg) - (window_rms_db(fx[:i1 - i0]) - FOLEY_GAP)
    if over > 0:
        k = 10 ** (-over / 20); r = int(0.5 * SR); env = np.ones(i1 - i0, np.float32) * k
        env[:r] = np.linspace(1, k, r); env[-r:] = np.linspace(k, 1, r)
        a0, a1 = max(0, i0 - 0), i1
        buf[a0:a1] *= env[:, None]
        print(f'Foley {wav}: music down {over:.1f} dB in its window')
for sec, s, e in MUTE:
    if sec not in starts: continue
    i0 = int(round((starts[sec] + s) * SR)); i1 = int(round((starts[sec] + (e if e is not None else durs[sec])) * SR))
    buf[i0:i1] = 0
buf = buf[:int(round(FILM * SR))]
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s24le', out], input=buf.tobytes(), check=True)
Path(out).with_suffix('.txt').write_text('\n'.join(report) + '\n')
print(out, round(FILM, 3), 's')
