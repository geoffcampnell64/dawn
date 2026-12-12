"""P2-049 coin (QA 12 Dec): fit the Part Two ending coin to its shot. The 11 Dec (2) L61 re-take made the shot 186 frames,
but p2b/coin.mp4 (COIN-TURN_v01 render frames 163-284, warm sunrise grade) is 122 frames at 1x: it ran out ~2.6 s early and
froze face-on on the skulls before the dip ("Never lands; dips to black" broken, and on "the luck holds").
This re-times the already graded clip to the shot length: the same 122 frames (no reuse of C12's render frames 6-130), played
slower (60 -> ~40 deg/s, C12 turns at 36), in-betweens a plain linear blend of the two neighbouring frames (as coin_c12.py v07;
no motion search, which tears the rim). The hand-and-sun face now comes round on "where they do", the coin is edge-on after
"as well." and the skulls only start to turn up under the dip. Shot length from vo/P2 (same rounding as P2B.tsx / shots.tsx).
Usage: python3 -I tools/edit/p2b_coin_fit.py ROOT   (reads motion/public/p2b/coin.mp4, writes motion/public/p2b/coin_fit.mp4)"""
import json, re, subprocess, sys
from pathlib import Path
from PIL import Image
ROOT = Path(sys.argv[1]); SRC = ROOT / 'motion/public/p2b/coin.mp4'; OUT = ROOT / 'motion/public/p2b/coin_fit.mp4'
FPS, W, H = 24, 1920, 1080; SZ = W * H * 3
L = {l['line']: l for l in json.load(open(ROOT / 'vo/P2/lines.json'))['lines']}
words = json.load(open(ROOT / 'vo/P2/words.json'))
AT = L['L47']['start']
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
cue = lambda ln, w: next(L[ln]['start'] - AT + a for t, a, b in words[ln] if norm(t).startswith(norm(w)))
a = cue('L61', 'rest') - 0.53; b = L['L61']['start'] + L['L61']['dur'] - AT + 2.0
n = round(b * FPS) - round(a * FPS)                                       # Sequence length in P2B.tsx
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(SRC), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
fr = [raw[i:i + SZ] for i in range(0, len(raw) - SZ + 1, SZ)]
m = len(fr)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', str(OUT)], stdin=subprocess.PIPE)
for i in range(n):
    q = i * (m - 1) / (n - 1); j = min(int(q), m - 2); w = q - j
    enc.stdin.write(Image.blend(Image.frombytes('RGB', (W, H), fr[j]), Image.frombytes('RGB', (W, H), fr[j + 1]), w).tobytes())
enc.stdin.close(); enc.wait()
print(OUT, n, 'frames from', m, '| speed', round((m - 1) / (n - 1), 3))
