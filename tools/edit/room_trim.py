"""Make the room tone quieter in the finished v8 master WITHOUT re-encoding the picture (16 Dec, Geoff: "super subtle").
The master's audio = G * (voice + background), G = the mix's one linear loudnorm gain (manifest: loudness pass, linear=true),
and the background stem includes the room tone (renders/FILM/_astra_room_*.flac, 0 dB, no trims). So
   new = master - G * (1 - 10^(-DB/20)) * room
G is measured, not assumed: least squares of the master audio on the background stem over the whole film (the narration is
uncorrelated with it). The result is re-encoded as AAC 256 kb/s and muxed with the master's video stream copied untouched.
Usage: python3 -I tools/edit/room_trim.py DB_DOWN  ->  renders/FILM/Dawn_master_20261216_0430_room-<DB>.mp4"""
import sys, subprocess, numpy as np, pathlib
DB = float(sys.argv[1]);   # 'inf' removes the room tone completely (v9, 16 Dec)
F = pathlib.Path('/home/user/Dawn/renders/FILM'); ST = '20261216_0430'
M, BG, RM = F / f'Dawn_master_{ST}.mp4', F / f'Dawn_{ST}_background.flac', F / f'_astra_room_{ST}.flac'
OUT = F / (f'Dawn_master_{ST}_noroom.mp4' if DB == float('inf') else f'Dawn_master_{ST}_room-{DB:g}dB.mp4'); SR = 48000; CH = SR * 2 * 30   # 30 s blocks, stereo interleaved
def reader(p): return subprocess.Popen(['ffmpeg', '-v', 'error', '-i', str(p), '-map', '0:a', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], stdout=subprocess.PIPE)
num = den = 0.0; rm_, bg_ = reader(M), reader(BG)
while True:
    a = np.frombuffer(rm_.stdout.read(CH * 4), np.float32); b = np.frombuffer(bg_.stdout.read(CH * 4), np.float32)
    n = min(len(a), len(b))
    if n == 0: break
    num += float(np.dot(a[:n].astype(np.float64), b[:n])); den += float(np.dot(b[:n].astype(np.float64), b[:n]))
G = num / den; k = G if DB == float('inf') else G * (1 - 10 ** (-DB / 20))
print(f'G = {G:.4f} ({20 * np.log10(G):+.2f} dB); subtracting {k:.4f} x room ({-DB:+g} dB)')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(M), '-i', str(RM),
                '-filter_complex', f'[1:a]aresample={SR},aformat=sample_fmts=fltp:channel_layouts=stereo,volume={-k:.6f}[r];'
                                   f'[0:a]aresample={SR},aformat=sample_fmts=fltp:channel_layouts=stereo[m];[m][r]amix=inputs=2:normalize=0:duration=first[a]',
                '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-tag:v', 'hvc1', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', str(OUT)], check=True)
print(OUT)
