"""C12 (L35 "Those odds are not fixed yet ... and what it took"): the coin master COIN-TURN_v01 (P1-004 camera, a constant
end-over-end turn at 60 deg/s that never settles; render frames 73/145 face-on, 109 edge-on). Edit only, no new render.
Part Two's ending uses render frames 163-284 (warm), so C12 cuts a different stretch: render frames ~9-125, played forward at
a constant SPEED x (from a 96 fps motion-interpolated copy), heads turning through face-on (73) on "follows" and edge-on
(109) on "took", turning on for 1.5 s to the cut. Cool Part One grade. Timing matches motion/src/sectionC/SectionC.tsx.
Usage: python3 -I tools/edit/coin_c12.py ROOT   (writes motion/public/sectionC/c12_coin.mp4)"""
import json, re, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image
ROOT = Path(sys.argv[1]); SRC = ROOT / 'assets' / 'coin' / 'shots' / 'COIN-TURN_v01.mp4'; OUT = ROOT / 'motion' / 'public' / 'sectionC' / 'c12_coin.mp4'
FPS, EDGE, AFTER, SPEED = 24, 109, 1.5, 0.45           # render frame edge-on on "took"; render frames per output frame (27 deg/s)
starts = {l['line']: l['start'] for l in json.load(open(ROOT / 'vo' / 'P1' / 'lines.json'))['lines']}
words = json.load(open(ROOT / 'vo' / 'P1' / 'words.json'))
norm = lambda s: re.sub(r'[^a-z0-9,]', '', s.lower())
cue = lambda L, w: next(starts[L] + a for t, a, b in words[L] if norm(t).startswith(norm(w)))
c0 = starts['L29']; t_those, t_took = cue('L35', 'Those'), cue('L35', 'took')
fr = lambda t: round((t - c0) * FPS)                      # same rounding as SectionC.tsx
f_shot = fr(t_those); n = fr(t_took + AFTER) - f_shot      # Sequence start and length (frames)
took = (t_took - c0) * FPS - f_shot                         # "took" in shot frames (fractional)
start = EDGE - SPEED * took                                 # render frame at shot frame 0
F0 = int(start) - 2; F1 = int(start + SPEED * (n - 1)) + 3  # render frames to interpolate (1-based; mp4 index = frame - 1)
GRADE = ('colorbalance=rs=-0.04:gs=-0.01:bs=0.05:rm=-0.03:bm=0.03:rh=-0.02:bh=0.02,'   # cool steel, as Part One (machine work)
         'colorlevels=rimin=0.04:gimin=0.04:bimin=0.04,eq=contrast=1.04')            # true blacks, never lifted
W, H = 1920, 1080; SZ = W * H * 3
with tempfile.TemporaryDirectory() as tmp:
    mi = Path(tmp) / 'coin96.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(SRC), '-vf', f'trim=start_frame={F0 - 1}:end_frame={F1},setpts=PTS-STARTPTS,'
                    'minterpolate=fps=96:mi_mode=mci', '-c:v', 'libx264', '-crf', '10', str(mi)], check=True)
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', str(mi), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                            '-vf', GRADE, '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', str(OUT)], stdin=subprocess.PIPE)
    buf, k = {}, -1                                         # 96 fps frame k = render frame F0 + k / 4
    def get(j):
        global k
        while k < j:
            b = dec.stdout.read(SZ)
            if len(b) < SZ: return buf[k]
            k += 1; buf[k] = b
            for o in [x for x in buf if x < k - 2]: del buf[o]
        return buf[j]
    for i in range(n):
        q = (start + SPEED * i - F0) * 4; j = int(q); w = q - j
        a, b = Image.frombytes('RGB', (W, H), get(j)), Image.frombytes('RGB', (W, H), get(j + 1))
        enc.stdin.write(Image.blend(a, b, w).tobytes())
    enc.stdin.close(); enc.wait(); dec.kill()
print(OUT, n, 'frames, render', round(start, 1), '->', round(start + SPEED * (n - 1), 1), '| edge-on (109) at shot frame', round(took, 2))
