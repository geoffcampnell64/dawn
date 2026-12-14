"""Finish a generated clip locally (free): one fixed LAB colour transfer toward Geoff's reference crops (stats from the
first frame, so every frame gets the same correction, no flicker), upscale to 1920x1080 (lanczos + light sharpen), a light film grain
(alls=2 since 14 Dec: the film-wide grain pass at assembly, tools/edit/assemble_film_v3.sh, adds the rest; no double grain).
Usage: python3 -I tools/gen/finish_clip.py IN.mp4 OUT.mp4 STRENGTH REF1 [REF2 ...]"""
import subprocess, sys
import numpy as np
from PIL import Image
from skimage import color
src, out, k, refs = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4:]
w, h = [int(x) for x in subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', src]).decode().strip().split(',')[:2]]
fps = subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', src]).decode().strip()
dec = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', fps, '-i', '-',
                        '-vf', 'scale=1920:1080:flags=lanczos,unsharp=5:5:0.4,noise=alls=2:allf=t', '-c:v', 'libx264', '-crf', '16', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
r = np.concatenate([color.rgb2lab(np.asarray(Image.open(f).convert('RGB')) / 255.0).reshape(-1, 3) for f in refs]); m2, s2 = r.mean(0), r.std(0)
m1 = s1 = None; n = 0
while True:
    buf = dec.stdout.read(w * h * 3)
    if len(buf) < w * h * 3: break
    lab = color.rgb2lab(np.frombuffer(buf, np.uint8).reshape(h, w, 3) / 255.0)
    if m1 is None: m1, s1 = lab.reshape(-1, 3).mean(0), lab.reshape(-1, 3).std(0)
    lab = lab + (((lab - m1) / (s1 + 1e-6)) * s2 + m2 - lab) * k
    enc.stdin.write((np.clip(color.lab2rgb(lab), 0, 1) * 255).astype(np.uint8).tobytes()); n += 1
enc.stdin.close(); enc.wait(); print(out, n, 'frames')
