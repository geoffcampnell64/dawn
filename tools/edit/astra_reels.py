"""Reels for Geoff's Astra 6.3 Foley runs (15 Dec): each segment of the locked v5 picture with a 2-pop before it, the narration as a
reference track, and a cue sheet of the coin's edge-on moments (measured from the picture: local minima of the coin's bright area).
python3 -I tools/edit/astra_reels.py coin|crescendo|mech  -> review/astra/<reel>_reel.mp4, <reel>_cues.csv, <reel>_segments.csv
Segment layout in the reel: 2.0 s black with a 1-frame white flash + 1-frame 1 kHz beep at 0.0 s (the 2-pop: exactly 2.0 s before
the segment's first frame), the segment, then 1.0 s black. All times in the cue sheet are REEL seconds and SEGMENT seconds."""
import csv, json, subprocess, sys
from pathlib import Path
import numpy as np
ROOT = Path('/home/user/Dawn'); OUT = ROOT / 'review/astra'; OUT.mkdir(parents=True, exist_ok=True)
SCR = Path('/tmp/claude-0/s/986688174226/scratchpad/reel'); SCR.mkdir(parents=True, exist_ok=True)
FPS, LEAD, TAIL = 24, 2.0, 1.0
def L(P): return {l['line']: l for l in json.load(open(ROOT / f'vo/{P}/lines.json'))['lines']}

def seg_vo(name):
    """(video file, in s, out s, list of (audio file, offset s into the segment, seek s into the audio file))"""
    if name == 'open':      # cold open v17 (picture + L1/L2, no score): the coin enters at L1+15.10 = 24.10 s, burst at 34.33
        return ROOT / 'renders/P1/OPENING_v17.mp4', 23.6, 35.0, 'self'
    if name == 'loop':      # Section A: "Each generation then improves the next one..." through "intelligence explosion ... singularity."
        f = ROOT / 'renders/P1/SECTION-A_v17.mp4'; return f, 124.5, dur(f), 'self'      # 15 Dec: to the END of the scene (Section A's last frame)
    if name == 'panel':     # Part Four P4-007: the exploded solar panel (shot frames 1836-2077 of P4, rendered separately)
        l = L('P4'); s0 = 1836 / FPS
        return SCR / 'seg_panel.mp4', 0, None, [(ROOT / 'vo/P4' / l['L95']['file'], l['L95']['start'] - s0)]
    if name == 'act':       # Section C, C2: the actuator comes apart (tC2 = L29 'the' .. tC3b = third 'and')
        return ROOT / 'renders/P1/SECTION-C_v12.mp4', 156 / FPS, 270 / FPS, 'self'
    if name == 'c12':       # Section C's coin (L35 "They...") through the J2-B dawn into Part Two
        f = ROOT / 'renders/P1/SECTION-C_v12.mp4'; d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)], capture_output=True, text=True).stdout.strip().strip(','))
        return f, 102.3, d, 'self'
    if name == 'p2b':       # Part Two's last shot: the coin spins face-on into the Part Three planet (J3 v4; plate at preview res)
        l = L('P2'); s0 = 7312 / FPS
        return SCR / 'seg_p2b.mp4', 0, None, [(ROOT / 'vo/P2' / l['L61']['file'], l['L61']['start'] - l['L47']['start'] - s0)]
    if name == 'p3b':       # Part Three's L88 coin callback
        l = L('P3'); s0 = 6629 / FPS
        return SCR / 'seg_p3b.mp4', 0, None, [(ROOT / 'vo/P3' / l['L88']['file'], l['L88']['start'] - l['L75']['start'] - s0)]
    if name == 'p7':        # Part Seven: "the coin is still in the air" to the title
        l = L('P7'); s0 = 5727 / FPS
        return SCR / 'seg_p7.mp4', 0, None, [(ROOT / 'vo/P7' / l['L147']['file'], l['L147']['start'] - s0)]
    raise SystemExit(name)

def run(cmd): subprocess.run(cmd, check=True)
def dur(f): return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)], capture_output=True, text=True).stdout.strip().strip(','))

def build_segment(name, i):
    v, a, b, au = seg_vo(name)
    b = b if b is not None else dur(v)
    D = b - a; out = SCR / f'{i:02d}_{name}.mp4'
    # picture: lead black + 2-pop flash, the segment, tail black; audio: 2-pop beep, the narration reference
    filt_v = (f"color=black:s=1920x1080:r={FPS}:d={LEAD}[lead];[lead]drawbox=x=0:y=0:w=1920:h=1080:color=white:t=fill:enable='lt(t,{1/FPS:.5f})'[pop];"
              f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS,scale=1920:1080,fps={FPS}[seg];color=black:s=1920x1080:r={FPS}:d={TAIL}[tail];[pop][seg][tail]concat=n=3:v=1:a=0[v]")
    ins = ['-i', str(v)]
    beep = f"sine=f=1000:d={1/FPS:.5f}:sample_rate=48000,aformat=channel_layouts=stereo,apad=whole_dur={LEAD}[beep]"
    if au == 'self':
        ref = f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur={D}[ref]"
    else:
        parts = []; k = 1
        for f, off in au:
            ins += ['-i', str(f)]
            if off >= 0: parts.append(f"[{k}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={int(off*1000)}|{int(off*1000)}[r{k}]")
            else: parts.append(f"[{k}:a]atrim=start={-off},asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo[r{k}]")
            k += 1
        ref = ';'.join(parts) + ';' + ''.join(f'[r{j}]' for j in range(1, k)) + f"amix=inputs={k-1}:normalize=0,apad,atrim=0:{D}[ref]"
    tail = f"anullsrc=r=48000:cl=stereo,atrim=0:{TAIL}[at]"
    filt = filt_v + ';' + beep + ';' + ref + ';' + tail + ';[beep][ref][at]concat=n=3:v=0:a=1[a]'
    run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', filt, '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-c:a', 'pcm_s16le', str(out).replace('.mp4', '.mov')])
    return Path(str(out).replace('.mp4', '.mov')), D

def edge_on(f, a, D):
    """Frames where the coin is edge-on: local minima of the bright-area count (luma > 70) in the frame, black background shots only."""
    w, h = 320, 180
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(LEAD), '-t', str(D), '-i', str(f), '-vf', f'scale={w}:{h},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
    F = np.frombuffer(raw, np.uint8).reshape(-1, h, w); area = (F > 70).sum(axis=(1, 2)).astype(float)
    if area.max() < 50: return []
    sm = np.convolve(area, np.ones(3) / 3, 'same'); out = []
    for i in range(2, len(sm) - 2):
        if sm[i] < sm[i - 1] and sm[i] <= sm[i + 1] and sm[i] < 0.45 * sm[max(0, i - 12):i + 13].max(): out.append(i)
    return out

def reel(kind):
    names = {'coin': ['open', 'c12', 'p2b', 'p3b', 'p7'], 'crescendo': ['loop'], 'mech': ['panel', 'act']}[kind]
    files, rows, cues, t = [], [], [], 0.0
    for i, n in enumerate(names, 1):
        f, D = build_segment(n, i); files.append(f)
        rows.append([i, n, round(t, 3), round(t + LEAD, 3), round(t + LEAD + D, 3), round(D, 3)])
        if kind == 'coin':
          for fr in edge_on(f, 0, D): cues.append([i, n, 'coin edge-on', round(t + LEAD + fr / FPS, 3), round(fr / FPS, 3), fr])
        t += LEAD + D + TAIL
    lst = SCR / f'{kind}_list.txt'; lst.write_text(''.join(f"file '{f}'\n" for f in files))
    run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', str(lst), '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', str(OUT / f'{kind}_reel.mp4')])
    with open(OUT / f'{kind}_segments.csv', 'w', newline='') as fh:
        w = csv.writer(fh); w.writerow(['segment', 'name', 'pop_at_reel_s', 'start_reel_s', 'end_reel_s', 'length_s']); w.writerows(rows)
    with open(OUT / f'{kind}_cues.csv', 'w', newline='') as fh:
        w = csv.writer(fh); w.writerow(['segment', 'name', 'event', 'reel_s', 'segment_s', 'segment_frame']); w.writerows(cues)
    print(OUT / f'{kind}_reel.mp4', round(t, 2), 's;', len(cues), 'edge-on cues')

if __name__ == '__main__': reel(sys.argv[1])
