"""One continuous coin shot from the P1-004 render, by editing alone (no re-render).
Time remap: the flick enters fast (2.5x) and decelerates smoothly to a coast on heads, square to the lens (render frame
137), using a 96 fps motion-interpolated copy of the render for the slow end.
v15 (14 Dec, new cold open): the shot now runs from "around" (L1) to L2's "in time", 243 frames instead of 104. The entry speed is
kept (V0, the v14 flick) and the deceleration shape P is solved from it, so the coin slows within the first ~3 s (by "coin flip.")
and then hangs through L2's question, still turning gently at ~1/4 speed, to the same end frame as v14 (LAST, VE, TAU and the push
are unchanged, so the burst's first circle, open/coin_face_still.png, is unchanged). Over the last second a gentle push centres the
face at 720 px, ending at the burst's growth rate, so the burst's first circle is this exact frame.
Usage: python3 -I tools/edit/coin_remap.py P1-004.mp4 TAIL96.mp4 OUT.mp4 END.png
(TAIL96 = render frames 56-138 motion-interpolated to 96 fps: ffmpeg trim=start_frame=56:end_frame=139,minterpolate=fps=96:mi_mode=mci;
 v14 used 112-138: the longer hang reaches the slow end earlier)"""
import subprocess, sys, math
import numpy as np
from PIL import Image
src, tail, out, endpng = sys.argv[1:5]
T0 = 56                                   # the 96 fps tail starts here (below ~1x speed every output frame comes from it)
FPS, NB, HOLD0 = 24, 243, 13              # frames CUT.coin -> BURST_AT (OpeningFull: at(BURST_AT) - at(L1 + CUT.coin) = 821 - 578; v14: 104);
                                          # the burst's first beat (the coin), which this clip now plays over
                                          # (13 since v09: Geoff, hang on the coin a few frames longer, still moving)
N = NB + HOLD0
LAST = 133                                # where the coast is at BURST_AT: heads, lit and readable (slightly oval)
VE = 0.25 * 24                            # it never stops: still turning at 1/4 speed (render frames per second) at BURST_AT,
TAU = 1.0                                 # then easing off a little more (time constant, s) until the cut to the network
V0 = 2.5 * 24                             # entry speed (render frames per second): the v14 flick
G = 0.05                                  # the burst's growth (per second)
C0, D0 = (961.5, 606.0), 679.0            # the coin face in render frame 134 (measured; width)
C1, D1 = (960.0, 540.0), 720.0            # the burst's shared circle
T, TP = (NB - 1) / FPS, NB / FPS          # remap end (frame NB - 1); the push reaches 720 px on the burst's frame 0
P = (V0 - VE) * T / (LAST - VE * T) - 1   # deceleration shape, so the integral lands on LAST (v14: P = 1.2, V0 = 61, over 104 frames)
assert P > 0 and LAST - VE * T > 0
def read(path):
    dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', path, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    fr = []
    while True:
        b = dec.stdout.read(1920 * 1080 * 3)
        if len(b) < 1920 * 1080 * 3: return fr
        fr.append(b)
frames, tails = read(src)[:T0 + 1], read(tail)
print('src frames', len(frames), 'tail', len(tails), 'P', round(P, 3))

enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1920x1080', '-r', str(FPS), '-i', '-',
                       '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
TE = 1.25                                 # push duration
L1 = math.log(D1 / D0)
for i in range(N):
    u = i / FPS
    if u <= T: s = VE * u + (V0 - VE) * T / (P + 1) * (1 - (1 - u / T) ** (P + 1))   # v = VE + (V0-VE)(1-u/T)^P
    else: s = LAST + VE * TAU * (1 - math.exp(-(u - T) / TAU))                         # coasting, never quite stopping
    if s < T0: im = Image.frombytes('RGB', (1920, 1080), frames[int(round(s))])
    else:                                 # slow end: blend the two nearest 96 fps frames (no repeated frames at low speed)
        q = (s - T0) * 4; j = int(q); w = q - j
        assert j + 1 < len(tails), 'TAIL96 too short: it must start at render frame T0'
        a, b = (Image.frombytes('RGB', (1920, 1080), tails[k]) for k in (j, j + 1))
        im = Image.blend(a, b, w)
    x = min(1.0, max(0.0, (u - (TP - TE)) / TE))
    # log-scale Hermite: 0 -> L1, start slope 0, end slope G; then the burst's own growth (720 px * e^(G t))
    L = (-2 * x**3 + 3 * x**2) * L1 + (x**3 - x**2) * TE * G if u <= TP else L1 + G * (u - TP)
    e = 3 * x**2 - 2 * x**3
    k = math.exp(L)
    cx, cy = C0[0] + (C1[0] - C0[0]) * e, C0[1] + (C1[1] - C0[1]) * e
    # map: out = (in - C0)*k + (cx,cy)  ->  in = (out - (cx,cy))/k + C0
    a = 1 / k
    im = im.transform((1920, 1080), Image.AFFINE, (a, 0, C0[0] - cx * a, 0, a, C0[1] - cy * a), resample=Image.BICUBIC)
    if i == NB: im.save(endpng)           # = the burst's frame 0 (underlay)
    enc.stdin.write(im.tobytes())
enc.stdin.close(); enc.wait()
print('done', out)
