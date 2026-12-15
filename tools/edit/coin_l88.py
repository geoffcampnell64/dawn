"""P3B L88 coin (QA phase 0, 16 Dec): the C12 cut below, extended to the P3B L88 shot length (NL88 frames). Same render, same
start frame, same speed and grade, so its first frames equal sectionC/c12_coin.mp4; it only runs on (c12_coin.mp4 is now 197 frames
after the 14 Dec P1 pacing, the L88 shot needs 207: the shot froze on the last frame for 10 frames).
Usage: python3 -I tools/edit/coin_l88.py ROOT   (writes motion/public/p3b/coin_l88.mp4)

Original notes (coin_c12.py): C12 (L35 "Those odds are not fixed yet ... and what it took"): the coin master COIN-TURN_v01 (P1-004 camera, a constant
end-over-end turn at 60 deg/s that never settles; render frames 73/145 face-on, 109 edge-on). Edit only, no new render.
Part Two's ending uses render frames 163-284 (warm), so C12 cuts a different stretch: render frames ~6-130, played forward at
a constant SPEED x, heads turning through face-on (73) on "version" and edge-on (109) on "took", turning on for 1.5 s to the cut.
Cool Part One grade. Timing matches motion/src/sectionC/SectionC.tsx (shot from "They move ...").
v07 (Geoff review 5, N11: "a little faster; it flickers when nearly edge-on"): SPEED 0.45 -> 0.6 (27 -> 36 deg/s), so the shot
now starts on "They" (the odds strip holds "Those odds are not fixed yet"). The flicker was ffmpeg minterpolate (mci): its block
motion search tears the thin rim apart near edge-on (pieces of the coin vanish for a frame). The render itself is clean (real
edge band, no depth errors), so in-betweens are now a plain linear blend of the two neighbouring render frames.
Usage: python3 -I tools/edit/coin_c12.py ROOT   (writes motion/public/sectionC/c12_coin.mp4)"""
import json, re, subprocess, sys
from pathlib import Path
from PIL import Image
ROOT = Path(sys.argv[1]); SRC = ROOT / 'assets' / 'coin' / 'shots' / 'COIN-TURN_v01.mp4'; OUT = ROOT / 'motion' / 'public' / 'p3b' / 'coin_l88.mp4'
FPS, EDGE, AFTER, SPEED = 24, 109, 1.5, 0.6            # render frame edge-on on "took"; render frames per output frame (36 deg/s)
starts = {l['line']: l['start'] for l in json.load(open(ROOT / 'vo' / 'P1' / 'lines.json'))['lines']}
words = json.load(open(ROOT / 'vo' / 'P1' / 'words.json'))
norm = lambda s: re.sub(r'[^a-z0-9,]', '', s.lower())
cue = lambda L, w: next(starts[L] + a for t, a, b in words[L] if norm(t).startswith(norm(w)))
c0 = starts['L29']; t_they, t_took = cue('L35', 'They'), cue('L35', 'took')
fr = lambda t: round((t - c0) * FPS)                      # same rounding as SectionC.tsx
f_shot = fr(t_they); n = fr(t_took + AFTER) - f_shot      # Sequence start and length (frames)
NL88 = 207                                                  # P3B L88 shot frames (P3B.tsx: L88_AT -> END, 6629-6836)
n_c12 = n; n = max(n, NL88)
took = (t_took - c0) * FPS - f_shot                         # "took" in shot frames (fractional)
start = EDGE - SPEED * took                                 # render frame at shot frame 0 (as C12)
F0 = int(start) - 2; F1 = int(start + SPEED * (n - 1)) + 3  # render frames to interpolate (1-based; mp4 index = frame - 1)
GRADE = ('colorbalance=rs=-0.04:gs=-0.01:bs=0.05:rm=-0.03:bm=0.03:rh=-0.02:bh=0.02,'   # cool steel, as Part One (machine work)
         'colorlevels=rimin=0.04:gimin=0.04:bimin=0.04,eq=contrast=1.04')            # true blacks, never lifted
W, H = 1920, 1080; SZ = W * H * 3
assert F0 >= 1 and F1 <= 162, (F0, F1)                    # render frames 163-284 belong to Part Two's ending: never reuse
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', str(SRC), '-vf', f'trim=start_frame={F0 - 1}:end_frame={F1},setpts=PTS-STARTPTS',
                        '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-vf', GRADE, '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', str(OUT)], stdin=subprocess.PIPE)
buf, k = {}, -1                                             # decoded frame k = render frame F0 + k
def get(j):
    global k
    while k < j:
        b = dec.stdout.read(SZ)
        if len(b) < SZ: return buf[k]
        k += 1; buf[k] = b
        for o in [x for x in buf if x < k - 2]: del buf[o]
    return buf[j]
for i in range(n):
    q = start + SPEED * i - F0; j = int(q); w = q - j        # linear blend of the two neighbouring render frames (no motion search)
    a, b = Image.frombytes('RGB', (W, H), get(j)), Image.frombytes('RGB', (W, H), get(j + 1))
    enc.stdin.write(Image.blend(a, b, w).tobytes())
enc.stdin.close(); enc.wait(); dec.kill()
print(OUT, n, 'frames, render', round(start, 1), '->', round(start + SPEED * (n - 1), 1), '| edge-on (109) at shot frame', round(took, 2))
