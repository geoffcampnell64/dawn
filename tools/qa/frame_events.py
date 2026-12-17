"""Frame-exact visual events in a window of the V11 picture: per-frame change (mean abs difference, 320x180 grey, optional region),
peaks above a threshold = events (a cube landing, a block appearing). Prints film times (s) and frame numbers.
Usage: python3 -I tools/qa/frame_events.py T0 T1 [THRESH] [x0 y0 x1 y1 in 0-1 units]"""
import sys, subprocess, numpy as np
t0, t1 = float(sys.argv[1]), float(sys.argv[2]); th = float(sys.argv[3]) if len(sys.argv) > 3 else 0; roi = [float(v) for v in sys.argv[4:8]] if len(sys.argv) > 7 else [0, 0, 1, 1]
W, H = 320, 180; raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t0:.4f}', '-t', f'{t1 - t0:.4f}', '-i', '/home/user/Dawn/renders/FILM/Dawn_v11_picture.mp4',
    '-vf', f'scale={W}:{H}', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
f = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)[:, int(roi[1] * H):int(roi[3] * H), int(roi[0] * W):int(roi[2] * W)]
d = np.r_[0, np.abs(np.diff(f, axis=0)).mean((1, 2))]
th = th or max(0.3, np.median(d) * 4)
ev = [i for i in range(1, len(d) - 1) if d[i] > th and d[i] >= d[i - 1] and d[i] > d[i + 1]]
start_frame = int(round(t0 * 24))
print(f'{len(ev)} events above {th:.2f}:', ' '.join(f'{(start_frame + i) / 24:.3f}' for i in ev))
