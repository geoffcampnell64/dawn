"""Preview a cue under the real picture and narration with the r3 mix design (mixing only; nothing is synthesised).
A slow rider first narrows the cue's own loudness range (loudnorm LRA 7, then a 1 s / 2.5 s compressor), so one loud passage cannot sit on the voice:
one fixed music gain per cue, chosen so the median under-speech contrast hits a target (default 20 dB), plus a carve:
while he speaks, the 1-4 kHz band of the music is turned down 9 dB more than the rest (speech-gated from the voice).
Usage: python3 -I tools/music/preview_mix.py MUSIC PICTURE OUT.mp4 [--target 20] [--start 0] [--dur 63]
Writes OUT.mp4 (720p) and prints the contrast report (tools/edit/contrast_check.py).
"""
import pathlib, subprocess, sys, tempfile, re

ROOT = pathlib.Path(__file__).resolve().parents[2]
a = sys.argv[1:]
mus, pic, out = a[0], a[1], pathlib.Path(a[2])
get = lambda k, d: float(a[a.index(k) + 1]) if k in a else d
target, start, dur = get('--target', 20.0), get('--start', 0.0), get('--dur', 63.0)
tmp = pathlib.Path(tempfile.mkdtemp())
voice = tmp / 'voice.wav'
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-ss', str(start), '-t', str(dur), '-i', pic, '-vn', '-ac', '2', '-ar', '48000', str(voice)], check=True)

def bed(gain, path):
    # split the music at 1 and 4 kHz; the middle band ducks 9 dB harder under the voice (sidechain from the voice)
    g = (f"[1:a]aresample=48000,aformat=channel_layouts=stereo,loudnorm=I=-24:LRA=7:TP=-3,acompressor=threshold=0.1:ratio=3:attack=1000:release=2500:knee=6,volume={gain}dB,asplit=3[m1][m2][m3];"
         f"[m1]lowpass=f=1000:p=2,lowpass=f=1000:p=2[lo];[m2]highpass=f=1000:p=2,highpass=f=1000:p=2,lowpass=f=4000:p=2,lowpass=f=4000:p=2[mid];"
         f"[m3]highpass=f=4000:p=2,highpass=f=4000:p=2[hi];"
         f"[mid][0:a]sidechaincompress=threshold=0.02:ratio=20:attack=150:release=900:makeup=1:knee=6[midd];"
         f"[lo][hi]amix=inputs=2:normalize=0[lh];[lh][midd]amix=inputs=2:normalize=0,afade=t=out:st={dur - 2.5}:d=2.5[o]")
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', str(voice), '-t', str(dur), '-i', mus,
                    '-filter_complex', g, '-map', '[o]', '-t', str(dur), str(path)], check=True)

def median(path):
    r = subprocess.run(['python3', '-I', str(ROOT / 'tools/edit/contrast_check.py'), str(voice), str(path)], capture_output=True, text=True).stdout
    return float(re.search(r'median ([-0-9.]+) dB', r).group(1)), r

lo, hi, g = -30.0, 10.0, 0.0
for _ in range(8):  # bisection on the fixed gain
    g = (lo + hi) / 2; bed(g, tmp / 'bed.wav'); m, rep = median(tmp / 'bed.wav')
    if abs(m - target) < 0.4: break
    if m > target: lo = g
    else: hi = g
print(f'music gain {g:+.1f} dB -> median contrast {m:.1f} dB (target {target:.0f})')
print(rep.strip())
out.parent.mkdir(parents=True, exist_ok=True)
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-ss', str(start), '-t', str(dur), '-i', pic, '-i', str(tmp / 'bed.wav'),
                '-filter_complex', '[0:a]aresample=48000[v];[v][1:a]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1[a];[0:v]scale=1280:720[vv]',
                '-map', '[vv]', '-map', '[a]', '-c:v', 'libx264', '-crf', '20', '-preset', 'veryfast', '-c:a', 'aac', '-b:a', '192k', str(out)], check=True)
print('wrote', out)
