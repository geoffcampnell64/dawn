"""Frame-exact "a block lit up" events: counts the lit pixels of a colour (default the film's orange blocks) inside a region, frame by
frame at 640x360; every step up of at least MINPX pixels (one cell) is an event. Usage: python3 -I tools/qa/lit_steps.py T0 T1 x0 y0 x1 y1 [MINPX] [orange|yellow|teal|white]"""
import sys, subprocess, numpy as np
t0, t1 = float(sys.argv[1]), float(sys.argv[2]); x0, y0, x1, y1 = (float(v) for v in sys.argv[3:7]); MINPX = int(sys.argv[7]) if len(sys.argv) > 7 else 20
col = sys.argv[8] if len(sys.argv) > 8 else 'orange'; W, H = 640, 360
raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t0:.4f}', '-t', f'{t1 - t0:.4f}', '-i', '/home/user/Dawn/renders/FILM/Dawn_v11_picture.mp4',
    '-vf', f'scale={W}:{H}', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
f = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)[:, int(y0 * H):int(y1 * H), int(x0 * W):int(x1 * W)].astype(np.int16)
R, G, B = f[..., 0], f[..., 1], f[..., 2]
m = {'orange': (R > 150) & (G > 50) & (G < 150) & (B < 100), 'yellow': (R > 180) & (G > 150) & (B < 120),
     'teal': (G > 120) & (B > 100) & (R < 120), 'white': (R > 200) & (G > 200) & (B > 200), 'bright': (R.astype(int) + G + B > 330), 'red': (R > 150) & (G < 70) & (B < 70)}[col]
c = m.reshape(len(m), -1).sum(1).astype(float); s = int(round(t0 * 24))
ev = []; base = c[0]
for i in range(1, len(c)):
    if c[i] - base >= MINPX: ev.append((s + i) / 24); base = c[i]
    elif c[i] < base: base = c[i]
print(f'{len(ev)} steps ({col}, >= {MINPX} px; count {int(c[0])} -> {int(c[-1])}):', ' '.join(f'{t:.3f}' for t in ev))
