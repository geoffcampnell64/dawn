#!/usr/bin/env python3
"""Pre-render a clip as a 24 fps file that Remotion can play at playbackRate 1 (no sampled repeats or drops).
  make_s24.py <src> <out> --mode conform|sparse|mci|blend [--speed r] [--start N] [--alpha]
  --start N  : first SOURCE frame kept (the usage's in-point), so the new file starts at the in-point
  conform    : every source frame, retimed to 24 fps (25 fps -> 0.96x, 29.97 -> 0.8x, 23.976 -> 1.001x); --speed ignored
  sparse     : every source frame kept; the few extra frames needed for speed r are motion-compensated midpoints (mci)
               inserted between the two least-moving neighbours in each equal stretch (drift from the even schedule < 1 stretch)
  mci        : full motion-compensated retime to speed r (minterpolate mci/aobmc/bidir/vsbmc)
  blend      : frame-blend retime to speed r (framerate filter)
Output H.264 crf 16 yuv420p (or VP9 + alpha with --alpha), no audio, comment=stutter_s24. ffmpeg at nice 15, 2 threads."""
import argparse, subprocess, json, sys, numpy as np, os
from fractions import Fraction
ap = argparse.ArgumentParser(); ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--mode', required=True); ap.add_argument('--speed', type=float, default=1.0)
ap.add_argument('--start', type=int, default=0); ap.add_argument('--alpha', action='store_true')
ap.add_argument('--ss', type=float); ap.add_argument('--t', type=float)
ap.add_argument('--pre', default='', help='filters after the trim, before the retime (e.g. the prep script FIT + grade)')
a = ap.parse_args()
pr = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries',
                                         'stream=r_frame_rate', '-of', 'json', a.src]))['streams'][0]
F = Fraction(pr['r_frame_rate'])
dec = ['-c:v', 'libvpx-vp9'] if a.alpha and a.src.endswith('.webm') else []
seek = (['-ss', str(a.ss)] if a.ss is not None else []) + (['-t', str(a.t)] if a.t is not None else [])
head = ['nice', '-n', '15', 'ffmpeg', '-nostdin', '-v', 'error', '-y', '-threads', '2'] + seek + dec + ['-i', a.src]
enc = (['-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-crf', '16', '-b:v', '0', '-row-mt', '1', '-auto-alt-ref', '0']
       if a.alpha else ['-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'])
tail = lambda: nframes + ['-an', '-r', '24', '-threads', '2'] + enc + ['-metadata', 'comment=stutter_s24', a.out]
trim = f'trim=start_frame={a.start},setpts=PTS-STARTPTS' + (',' + a.pre if a.pre else '')
# source frames actually used (after seek/trim), counted by decoding at 320 px; dm = motion between consecutive frames
raw = subprocess.run(['nice', '-n', '15', 'ffmpeg', '-nostdin', '-v', 'error'] + seek + dec + ['-i', a.src, '-vf', f'trim=start_frame={a.start},scale=320:180:flags=area,format=gray',
                      '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, 180 * 320).astype(np.int16); nsrc = len(fr)
dm = np.abs(np.diff(fr, axis=0)).mean(axis=1)
pad = 'tpad=stop_mode=clone:stop=2'                     # minterpolate never emits the last source frame: pad, then cut to length
nframes = []
MCI = 'minterpolate=fps={}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none'   # scd=none: no duplicated frame on fast motion
info = {'src': a.src, 'src_fps': str(F), 'start': a.start, 'n_src': nsrc, 'mode': a.mode}
if a.mode == 'conform':
    g = f'{trim},setpts=N/(24*TB)'; nframes = ['-frames:v', str(nsrc)]; info['speed'] = float(Fraction(24) / F)
elif a.mode in ('mci', 'blend'):
    rf = MCI.format(24) if a.mode == 'mci' else 'framerate=fps=24'
    g = f'{trim},{pad},setpts=PTS/{a.speed},{rf}'; info['speed'] = a.speed
    nframes = ['-frames:v', str(round(nsrc * 24 / (float(F) * a.speed)))]
elif a.mode == 'sparse':
    nout = round(nsrc * 24 / (float(F) * a.speed)); k = nout - nsrc
    if k < 0: sys.exit('sparse needs speed below the source rate; use conform or mci')
    gaps = []
    if k > 0:
        edges = np.linspace(1, len(dm) - 1, k + 1)              # keep away from the first and last frame
        for s in range(k):
            lo, hi = int(edges[s]), max(int(edges[s]) + 1, int(edges[s + 1]))
            gaps.append(lo + int(np.argmin(dm[lo:hi])))
    odd = sorted(2 * g + 1 for g in gaps)
    sel = 'not(mod(n\\,2))' + ''.join(f'+eq(n\\,{o})' for o in odd)
    F2 = 2 * F; nframes = ['-frames:v', str(nout)]
    if a.alpha:
        g = (f'{trim},{pad},format=yuva420p,split[c][al];[c]format=yuv420p,{MCI.format(F2)}[c2];'
             f'[al]alphaextract,framerate=fps={F2}[a2];[c2][a2]alphamerge,select=\'{sel}\',setpts=N/(24*TB),format=yuva420p')
    else:   # streaming (constant memory): source frames piped through; after frame g, the mci midpoint of g|g+1 (from a 4-frame window)
        g = None
    info.update(speed=a.speed, n_out=nout, inserts=k, insert_after_src_frames=gaps,
                insert_motion=[round(float(dm[x]), 2) for x in gaps], median_motion=round(float(np.median(dm)), 2))
else: sys.exit('bad mode')
if g is None:
    W, H = [int(x) for x in subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', a.src]).decode().strip().strip(',').split(',')[:2]]
    if a.pre and 'scale=1920:1080' in a.pre: W, H = 1920, 1080
    fs = W * H * 3 // 2; mids = {}
    for gp in sorted(gaps):
        w0 = max(0, gp - 1); mid = 2 * (gp - w0) + 1
        mids[gp] = subprocess.run(head + ['-vf', f"{trim},{pad},trim=start_frame={w0}:end_frame={gp + 3},setpts=PTS-STARTPTS,{MCI.format(F2)},select='eq(n\\,{mid})',format=yuv420p",
                                  '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-metadata', 'comment=stutter_s24', '-'], capture_output=True, check=True).stdout[:fs]
    dsrc = subprocess.Popen(head + ['-vf', f'{trim},format=yuv420p', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'], stdout=subprocess.PIPE)
    encp = subprocess.Popen(['nice', '-n', '15', 'ffmpeg', '-nostdin', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', f'{W}x{H}', '-r', '24', '-i', '-'] + tail(), stdin=subprocess.PIPE)
    i = 0
    while True:
        b = dsrc.stdout.read(fs)
        if len(b) < fs: break
        encp.stdin.write(b)
        if i in mids and len(mids[i]) == fs: encp.stdin.write(mids[i])
        i += 1
    encp.stdin.close(); encp.wait(); dsrc.wait()
    if encp.returncode: sys.exit('encode failed')
else:
    cmd = head + (['-filter_complex', f'[0:v]{g}[v]', '-map', '[v]'] if a.alpha else ['-vf', g]) + tail()
    subprocess.run(cmd, check=True)
n = subprocess.check_output(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames',
                             '-of', 'csv=p=0'] + (['-c:v', 'libvpx-vp9'] if False else []) + [a.out]).decode().strip().strip(',')
info['out'] = a.out; info['out_frames'] = int(n); info['out_s'] = round(int(n) / 24, 3)
print(json.dumps(info))
