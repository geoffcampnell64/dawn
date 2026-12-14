"""Mix the opening: VO (from the picture render) + score (ducked under the VO) + burst ticks on every burst cut.
Usage: python3 -I tools/edit/mix_opening.py PICTURE.mp4 SCORE.mp3 TICK.mp3 OUT.mp4 [MUSIC_LEAD_S]
MUSIC_LEAD_S trims the score's start so its title hit lands on the cut into the Earth (v3: hit at 33.40 s, cut at 33.125 s -> 0.275).
v15 (14 Dec, new cold open): the burst and the title cut come later (L2 + the coin hang), so the score is fitted to the picture: it plays
as before up to the coin hang, then crossfades back by the extra time (the same pad, chroma-matched) so its hit still lands on the title
cut; the burst's own run-up and everything after the hit play unchanged. With v14's timing the extra is 0 and nothing changes."""
import math, re, subprocess, sys
from pathlib import Path
import numpy as np
pic, score, tick, out = sys.argv[1:5]
LEAD = float(sys.argv[5]) if len(sys.argv) > 5 else 0.0
HIT = 33.40                                              # OPEN_score_v3's title hit (score clock)
# timings straight from the picture's source, so the ticks can never drift from the cuts
SRC = Path(__file__).resolve().parents[2] / 'motion' / 'src' / 'open'
burst, full = (SRC / 'OpenBurst.tsx').read_text(), (SRC / 'OpeningFull.tsx').read_text()
HOLDS = [int(x) for x in re.search(r'HOLDS = \[([^\]]*)\]', burst).group(1).split(',')]
obj = lambda name: {k: float(v) for k, v in re.findall(r'(\w+): ([\d.]+)', re.search(name + r' = \{([^}]*)\}', full).group(1))}
L1, CUT, L2V = float(re.search(r'export const L1 = ([\d.]+)', full).group(1)), obj('const CUT'), obj('export const L2V')
BURST_AT = L1 + CUT['flip'] + L2V['lead'] + L2V['gap'] + L2V['inTime']    # as OpeningFull (same order, so the same float)
FPS = 24
B0 = math.floor(BURST_AT * FPS + 0.5)                    # Remotion's Sequence start frame (Math.round)
cuts, f = [], B0
for h in HOLDS: f += h; cuts.append(f / FPS)              # a tick on every change of picture inside the burst
TITLE = cuts[-1]                                         # the last change is into the Earth: the music's hit, no tick
cuts = cuts[:-1]
n = len(cuts)
# fit the score: EXTRA s more of the pre-burst pad, so the hit lands on the title cut
EXTRA = TITLE - (HIT - LEAD)
XF = 2.5                                                 # crossfade (s)
SB = B0 / FPS + LEAD - EXTRA                             # the burst's start, score clock (the run-up from here is untouched)
if EXTRA > 0.02:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', score, '-ac', '1', '-ar', '22050', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x, SR = np.frombuffer(raw, np.float32), 22050
    def feat(t, w=2.0):                                  # chroma (pitch-class energy) and level around t
        s, nf, acc = x[int((t - w / 2) * SR):int((t + w / 2) * SR)], 4096, np.zeros(12)
        fr = np.fft.rfftfreq(nf, 1 / SR); m = (fr > 60) & (fr < 4000)
        pc = (np.round(12 * np.log2(fr[m] / 440)) % 12).astype(int)
        for i in range(0, len(s) - nf, nf // 2):
            acc += np.bincount(pc, (np.abs(np.fft.rfft(s[i:i + nf] * np.hanning(nf))) ** 2)[m], 12)
        return acc / np.linalg.norm(acc), 20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-9)
    def match(p):
        (a, la), (b, lb) = feat(p), feat(p - EXTRA)
        return a @ b - 0.01 * abs(la - lb)
    # the jump (score clock P -> P - EXTRA) sits in the coin hang: after the coin enters, its crossfade over before the burst's run-up
    lo, hi = max(CUT['coin'] + L1 + LEAD + XF / 2, EXTRA + XF / 2 + 1), SB - 0.3 - XF / 2
    P = max(np.arange(lo, hi, 0.05), key=match)
    print(f'score: +{EXTRA:.3f} s, jump at {P:.2f} -> {P - EXTRA:.2f} (score clock; opening {P - LEAD:.2f} s), match {match(P):.3f}')
    music = (f'[1:a]atrim=start={LEAD},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[m1][m2]',
             f'[m1]atrim=end={P - LEAD + XF / 2},asetpts=PTS-STARTPTS[p1]',
             f'[m2]atrim=start={P - EXTRA - LEAD - XF / 2},asetpts=PTS-STARTPTS[p2]',
             f'[p1][p2]acrossfade=d={XF}:c1=qsin:c2=qsin,volume=1.6[mus]')
else:
    music = (f'[1:a]atrim=start={LEAD},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume=1.6[mus]',)
ins = ['-i', pic, '-i', score] + sum([['-i', tick] for _ in cuts], [])
fl = ['[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[vo][sc]', *music,
      '[mus][sc]sidechaincompress=threshold=0.04:ratio=4:attack=20:release=400[duck]']
for i, t in enumerate(cuts):
    g = 0.22 + 0.5 * (i / (n - 1)) ** 1.5                  # subtle at first, more present as the cuts quicken
    fl.append(f'[{i + 2}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={g:.3f},adelay={int(t * 1000)}:all=1[t{i}]')
fl.append(''.join(f'[t{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0[ticks]')
fl.append('[vo][duck][ticks]amix=inputs=3:normalize=0,alimiter=limit=0.95[a]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(fl), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-t', subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', pic]).decode().strip(), out], check=True)
print('burst', round(B0 / FPS, 3), 'title cut', round(TITLE, 3), 'cuts', [round(c, 2) for c in cuts])
