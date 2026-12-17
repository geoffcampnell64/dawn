"""V11 audio (Geoff, 16-17 Dec): a fresh mix from the clean layers, nothing scooped out of an old mix.
Layers (film clock = the V10/V11 picture, 2616.0 s):
  SEC    the section renders' audio: the narration (true digital silence between lines), plus the Opening score and the Coin End as they are.
         The stray "uh" after "...a real look at it." (13:43.45-13:43.65) is gated out.
  MUSIC  the placed score (renders/FILM/_music_<stamp>.flac), NO ducking, +MUSIC_DB. Three edits from the existing score only:
         cubes (P1-1, too emotional) -> a 40.2 s stretch of the calmer "curious pulse" cue P2-5; encryption (P2-3, too menacing) -> an 82 s
         stretch of the gentler "risk" cue P6-2; the globe swell (P2-6 at 2-48) held level. Replacements are loudness-matched, faded.
  ASTRA  the 8 returned Parts (renders/FILM/v11_stems/P<p>_astra_full.flac) at the Part's film start - 2.0 s (the 2-pop leader), +3 dB.
  KEEP   from the V10 layers: the coin Foley (seg1-seg5) and the crescendo (Foley stem; the mechanical actuator and panel pieces dropped),
         the crescendo's top held steady (it wobbled +-3 dB); the chapter-card sounds R14-01..06 and R16-01 (old graphics stem, +3 dB);
         the two bursts as the ElevenLabs ticks placed in code (sfx/burst_tick_v2.mp3 at the cue times and gains of the burst brief).
  PAPER  the V11 ElevenLabs paper and highlighter library at every spotted stroke, page, stamp and pen (tools/sfx/paper_track_v11.py).
  SCENE  the seven scene sounds Geoff kept or had regenerated, at their shots.
Writes renders/FILM/v11_stems/V11_<layer>.flac and V11_mix_prenorm.flac.  Usage: python3 -I tools/edit/v11_mix.py"""
import csv, json, re, subprocess, pathlib, numpy as np
ROOT = pathlib.Path('/home/user/Dawn'); F = ROOT / 'renders' / 'FILM'; OUT = F / 'v11_stems'; SR = 48000; STAMP = '20261216_0430'
MUSIC_DB, ASTRA_DB = 2.0, 3.0
def load(p, ss=None, t=None):
    cmd = ['ffmpeg', '-v', 'error'] + (['-ss', f'{ss:.4f}'] if ss is not None else []) + (['-t', f'{t:.4f}'] if t is not None else []) + \
          ['-i', str(p), '-map', '0:a:0', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
def save(x, name):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'flac', '-sample_fmt', 's32', str(OUT / name)],
                   input=np.ascontiguousarray(x, np.float32).tobytes(), check=True)
def put(buf, x, t, g=1.0):
    i = int(round(t * SR))
    if i < 0: x, i = x[-i:], 0                                   # a leader before film time 0 (the cold open's 2-pop) is trimmed
    k = max(0, min(len(x), len(buf) - i)); buf[i:i + k] += x[:k] * g
def fade(x, a=0.03, b=0.03):
    x = x.copy(); na, nb = min(len(x), int(a * SR)), min(len(x), int(b * SR))
    if na: x[:na] *= np.linspace(0, 1, na)[:, None]
    if nb: x[-nb:] *= np.linspace(1, 0, nb)[:, None]
    return x
rms = lambda x: float(np.sqrt(np.mean(x.astype(np.float64) ** 2)) + 1e-12)
man = [l.split() for l in open(F / f'manifest_{STAMP}.txt') if len(l.split()) == 3 and l.split()[1].endswith('.mp4') and l.split()[0] != 'done']
start, t = {}, 0.0
for sec, f, d in man: start[sec] = t; t += float(d)
FILM = t; N = int(round(FILM * SR)); print(f'film {FILM:.3f} s')

# ---------- SEC: the section audio, as the assembly concatenated it ----------
sec = np.zeros((N, 2), np.float32)
for s, f, d in man:
    x = load(ROOT / f); n = int(round(float(d) * SR)); x = x[:n]; x = fade(x, 0.010, 0.010); put(sec, x, start[s])
i0, i1 = int(823.45 * SR), int(823.65 * SR); g = np.ones(i1 - i0, np.float32); r = int(0.02 * SR); g[:r] = np.linspace(1, 0, r); g[r:] = 0
g[-r:] = np.linspace(0, 1, r); sec[i0:i1] *= g[:, None]          # the "uh"
save(sec, 'V11_sec.flac')

# ---------- MUSIC ----------
mus = load(F / f'_music_{STAMP}.flac')[:N]; mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))
cue = {r['cue_id']: (start[r['section']] + float(r['start_s']), start[r['section']] + float(r['end_s'])) for r in csv.DictReader(open(ROOT / 'music' / 'spotting_v3.csv'))}
def replace(dst, src_t0):
    a, b = dst; L = b - a; seg = mus[int(src_t0 * SR):int((src_t0 + L) * SR)].copy(); old = mus[int(a * SR):int(b * SR)]
    seg *= rms(old) / rms(seg); seg = fade(seg, 1.5, 3.0); mus[int(a * SR):int(a * SR) + len(seg)] = seg[:len(mus) - int(a * SR)]
    print(f'music: {a:.2f}-{b:.2f} replaced from {src_t0:.2f} (loudness matched)')
p25 = cue['P2-5']; replace(cue['P1-1'], p25[0] + 20.0)                  # cubes -> calm curious pulse
p62 = cue['P6-2']; replace(cue['P2-3'], p62[0] + 5.0)                   # encryption -> the gentler risk cue
a, b = 960.0, 980.0                                                     # the globe swell (2-48 at 967.6): hold the level of 955-966
ref = rms(mus[int(955 * SR):int(966 * SR)]); w = int(0.25 * SR)
for i in range(int(a * SR), int(b * SR), w):
    blk = mus[i:i + w]; e = rms(blk)
    if e > ref * 1.12: mus[i:i + w] *= (ref * 1.12) / e
mus *= 10 ** (MUSIC_DB / 20); save(mus, 'V11_music.flac')

# ---------- ASTRA ----------
shots = json.load(open(ROOT / 'review' / 'v11' / 'scenes' / 'shots.json'))
ast = np.zeros((N, 2), np.float32)
for p in range(8):
    f = OUT / f'P{p}_astra_full.flac'
    if not f.exists(): continue
    t0 = min(s['t0'] for s in shots if s['id'].startswith(f'{p}-')); put(ast, load(f), t0 - 2.0, 10 ** (ASTRA_DB / 20))
save(ast, 'V11_astra.flac')

# ---------- KEEP ----------
keep = np.zeros((N, 2), np.float32)
fol = load(F / f'_foley_{STAMP}.flac')[:N]
for name, t0 in [('mech_actuator', 350.458), ('mech_panel', 1570.208)]:      # Astra / B-roll now: dropped
    L = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(ROOT / 'sfx' / 'foley_v5' / f'{name}.wav')], capture_output=True, text=True).stdout)
    fol[int(t0 * SR):int((t0 + L + 0.5) * SR)] = 0
c0 = 173.458 + 33.0; c1 = 173.458 + 37.5; w = int(0.1 * SR)                     # crescendo top (peak at 208.96): hold steady
seg = fol[int(c0 * SR):int(c1 * SR)]; env = np.array([rms(seg[i:i + w]) for i in range(0, len(seg), w)])
tgt = np.maximum.accumulate(np.convolve(env, np.ones(9) / 9, 'same'))[:len(env)]
gain = np.clip(tgt / np.maximum(env, 1e-9), 1.0, 1.45); gain = np.convolve(np.repeat(gain, w)[:len(seg)], np.ones(int(0.05 * SR)) / int(0.05 * SR), 'same')
fol[int(c0 * SR):int(c0 * SR) + len(seg)] *= gain[:, None]
keep += fol
oldg = load(F / f'_astra_gfx_{STAMP}.flac')
for sg in csv.DictReader(open(ROOT / 'review' / 'astra' / 'v8_graphics' / 'segments.csv')):
    if sg['segment'].startswith(('R14-', 'R16-')):
        a, b = float(sg['film_in_s']), float(sg['film_out_s']) + 0.5
        keep[int(a * SR):int(b * SR)] += oldg[int(a * SR):int(b * SR)] * 10 ** (3 / 20)
tick = load(ROOT / 'sfx' / 'burst_tick_v2.mp3'); tick = tick / (np.abs(tick).max() + 1e-9) * 10 ** (-14 / 20)
nt = 0
for r in csv.DictReader(open(ROOT / 'review' / 'astra' / 'v8_graphics' / 'cues.csv')):
    if r['segment'].startswith('R12') and r['event'].strip().startswith('tick'):
        m = re.search(r'gain ([\d.]+)', r['event']); put(keep, tick, start[r['section']] + float(r['section_s']), float(m.group(1)) if m else 0.3); nt += 1
print(f'keep: coin Foley + crescendo (steadied), 7 chapter-card sounds, {nt} burst ticks')
save(keep, 'V11_keep.flac')

# ---------- SCENE: the sounds Geoff kept or had regenerated ----------
scene = np.zeros((N, 2), np.float32); lib = ROOT / 'sfx' / 'v11' / 'lib'
def at_phrase(p):
    srt = open(ROOT / 'review' / 'v8' / 'delivery' / 'Dawn_v8_en.srt').read()
    for a, t in re.findall(r'(\d\d:\d\d:\d\d,\d+) --> \S+\n(.*?)(?:\n\n|\Z)', srt, re.S):
        if p.lower() in t.lower().replace('\n', ' '): return sum(float(x) * k for x, k in zip(a.replace(',', '.').split(':'), [3600, 60, 1]))
    raise SystemExit('phrase not found: ' + p)
S = {s['id']: s for s in shots}
for sid, t0, db in [('2-14_drones_v2', S['2-14']['t0'], -34), ('2-16_hq', S['2-16']['t0'], -38), ('2-36_diplomats_phone', at_phrase('open a channel'), -38),
                    ('3-30_heartbeat', S['3-30']['t0'], -36), ('5-10_worried_crowd', S['5-10']['t0'], -40), ('7-12_letter', at_phrase('You might also write'), -36),
                    ('4-25_fusion_v2', S['4-25']['t0'], -34)]:
    x = load(lib / f'{sid}.mp3'); x = x / rms(x) * 10 ** (db / 20);   # RMS at db dBFS before the +8.8 dB loudness gain: about 15 dB under the narration
    put(scene, fade(x, 0.3, 1.0), t0); print('scene', sid, f'at {t0:.2f}')
save(scene, 'V11_scene.flac')
print('layers written')
