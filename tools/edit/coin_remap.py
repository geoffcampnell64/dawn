"""One continuous coin shot from the P1-004 render, by editing alone (no re-render).
Time remap: the flick enters fast (~2.9x) and decelerates smoothly to a stop on heads, square to the lens (render frame
137), using a 96 fps motion-interpolated copy of the render for the slow end. Over the last second a gentle push centres the
face at 720 px, ending at the burst's growth rate, so the burst's first circle is this exact frame.
Usage: python3 -I tools/edit/coin_remap.py P1-004.mp4 TAIL96.mp4 OUT.mp4 END.png
(TAIL96 = render frames 112-138 motion-interpolated to 96 fps: ffmpeg trim=start_frame=112:end_frame=139,minterpolate=fps=96:mi_mode=mci)"""
import subprocess, sys, math
import numpy as np
from PIL import Image
src, tail, out, endpng = sys.argv[1:5]
T0 = 112
FPS, N = 24, 104                          # output frames (CUT.coin -> BURST_AT)
LAST = 134                                # heads, lit and readable (slightly oval), render frame
P = 1.2                                   # deceleration shape
G = 0.05                                  # the burst's growth (per second)
C0, D0 = (961.5, 606.0), 679.0            # the coin face in render frame 134 (measured; width)
C1, D1 = (960.0, 540.0), 720.0            # the burst's shared circle
T = (N - 1) / FPS
def read(path):
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', path, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    fr = []
    while True:
        b = dec.stdout.read(1920 * 1080 * 3)
        if len(b) < 1920 * 1080 * 3: return fr
        fr.append(b)
frames, tails = read(src)[:T0 + 1], read(tail)
print('src frames', len(frames), 'tail', len(tails))
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1920x1080', '-r', str(FPS), '-i', '-',
                       '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
TE = 1.25                                 # push duration
L1 = math.log(D1 / D0)
for i in range(N):
    u = i / FPS
    s = LAST * (1 - (1 - min(u, T) / T) ** (P + 1))
    if s < T0: buf = frames[int(round(s))]
    else: buf = tails[min(len(tails) - 1, int(round((s - T0) * 4)))]
    im = Image.frombytes('RGB', (1920, 1080), buf)
    x = min(1.0, max(0.0, (u - (T - TE)) / TE))
    # log-scale Hermite: 0 -> L1, start slope 0, end slope G (continues into the burst's growth)
    L = (-2 * x**3 + 3 * x**2) * L1 + (x**3 - x**2) * TE * G
    e = 3 * x**2 - 2 * x**3
    k = math.exp(L)
    cx, cy = C0[0] + (C1[0] - C0[0]) * e, C0[1] + (C1[1] - C0[1]) * e
    # map: out = (in - C0)*k + (cx,cy)  ->  in = (out - (cx,cy))/k + C0
    a = 1 / k
    im = im.transform((1920, 1080), Image.AFFINE, (a, 0, C0[0] - cx * a, 0, a, C0[1] - cy * a), resample=Image.BICUBIC)
    if i == N - 1: im.save(endpng)
    enc.stdin.write(im.tobytes())
enc.stdin.close(); enc.wait()
print('done', out)
