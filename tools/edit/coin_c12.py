"""C12 (L35 "Those odds are not fixed yet ... and what it took"): the P1-004 coin, edit only (no new render), never settling.
Constant forward play at SPEED x of the render, from the 96 fps motion-interpolated copy of render frames 78-174
(ffmpeg trim=start_frame=78:end_frame=175,minterpolate=fps=96:mi_mode=mci). The coin is edge-on (render frame 158) on "took",
keeps turning 1.5 s, then the shot cuts. Usage: python3 -I tools/edit/coin_c12.py TAIL96.mp4 OUT.mp4 T_THOSE T_TOOK"""
import subprocess, sys
from PIL import Image
src, out, t_those, t_took = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
FPS, F0, EDGE, AFTER = 24, 78, 158, 1.5
n = round((t_took + AFTER - t_those) * FPS)
speed = 0.35                                      # render frames per output frame (constant: a fair, even turn)
start = EDGE - speed * (t_took - t_those) * FPS
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
fr = []
while True:
    b = dec.stdout.read(1920 * 1080 * 3)
    if len(b) < 1920 * 1080 * 3: break
    fr.append(b)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1920x1080', '-r', str(FPS), '-i', '-',
                        '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
for i in range(n):
    q = (start + speed * i - F0) * 4; j = int(q); w = q - j
    a, b = Image.frombytes('RGB', (1920, 1080), fr[min(j, len(fr) - 1)]), Image.frombytes('RGB', (1920, 1080), fr[min(j + 1, len(fr) - 1)])
    enc.stdin.write(Image.blend(a, b, w).tobytes())
enc.stdin.close(); enc.wait(); print(out, n, 'frames, render', round(start, 1), '->', round(start + speed * (n - 1), 1))
