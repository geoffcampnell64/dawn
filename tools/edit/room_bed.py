"""Replace the room tone in the finished v8 master with one steady, barely-there bed (16 Dec, Geoff: "static volume throughout
the scenes it belongs to ... the lowest perceptible level"). The picture is not re-encoded.

Why: the placed room-tone stem (renders/FILM/_astra_room_*.flac) covers 24 scene spans (its .csv), but inside them the returns
drop out again and again (65 on-runs, gaps of 2 to 50 s), so the hiss comes and goes. Here:
1. the old room tone is removed: new = master - G * room, G = the mix's linear loudnorm gain, measured by least squares of the
   master on the background stem (as tools/edit/room_trim.py);
2. a new bed is laid: the steadiest 98 s of the stem (film 55-153 s, level within 0.6 dB) looped with 2 s equal-power crossfades,
   over exactly the scene spans in the csv (silent spans in the csv skipped, adjacent spans merged), 1.5 s fades at each end,
   at one constant level TARGET dBFS RMS in the final mix.
Usage: python3 -I tools/edit/room_bed.py TARGET_DBFS   (e.g. -60)  ->  renders/FILM/Dawn_master_20261216_0430_roombed<T>.mp4"""
import sys, csv, subprocess, pathlib, numpy as np
T = float(sys.argv[1]); F = pathlib.Path('/home/user/Dawn/renders/FILM'); ST = '20261216_0430'; SR = 48000
M, BG, RM = F / f'Dawn_master_{ST}.mp4', F / f'Dawn_{ST}_background.flac', F / f'_astra_room_{ST}.flac'
OUT = F / f'Dawn_master_{ST}_roombed{T:g}.mp4'; BED = F / f'_roombed_{ST}.flac'
def dec(p, mono=False):
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(p), '-map', '0:a', '-ac', '1' if mono else '2', '-ar', str(SR),
                                         '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
# G, as in room_trim.py (whole film, stereo)
m, b = dec(M), dec(BG); n = min(len(m), len(b))
G = float(np.dot(m[:n].astype(np.float64), b[:n]) / np.dot(b[:n].astype(np.float64), b[:n])); del m, b
room = dec(RM).reshape(-1, 2); L = room.shape[0]
# scene spans from the csv
spans = []
for r in csv.DictReader(open(F / f'_astra_room_{ST}.csv')):
    if float(r['peak_dbfs']) <= -170: continue
    a = float(r['film_at_s']); spans.append([a, a + float(r['section_out_s']) - float(r['section_in_s'])])
spans.sort(); merged = []
for a, z in spans:
    if merged and a - merged[-1][1] < 0.6: merged[-1][1] = max(merged[-1][1], z)
    else: merged.append([a, z])
# loop source: film 55-153 s of the old stem
src = room[int(55 * SR):int(153 * SR)].astype(np.float64); X = int(2 * SR)
fade_in = np.sqrt(np.linspace(0, 1, X))[:, None]; fade_out = np.sqrt(np.linspace(1, 0, X))[:, None]
def loop(nsamp):
    out = np.zeros((nsamp, 2)); pos = 0; first = True
    while pos < nsamp:
        seg = src.copy()
        if not first: seg[:X] *= fade_in
        seg[-X:] *= fade_out
        k = min(len(seg), nsamp - pos); out[pos:pos + k] += seg[:k]; pos += len(seg) - X; first = False
    return out
bed = np.zeros((L, 2))
for a, z in merged:
    i, j = int(a * SR), min(L, int(z * SR)); seg = loop(j - i)
    f = int(1.5 * SR); ramp = np.linspace(0, 1, min(f, (j - i) // 2))[:, None]
    seg[:len(ramp)] *= ramp; seg[-len(ramp):] *= ramp[::-1]
    bed[i:j] = seg
# level: TARGET dBFS RMS inside the spans, in the final mix
on = np.concatenate([bed[int(a * SR):int(z * SR)] for a, z in merged])
rms = np.sqrt(np.mean(on[len(on) // 10: -len(on) // 10] ** 2)); bed *= 10 ** (T / 20) / rms
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'flac', str(BED)],
               input=bed.astype(np.float32).tobytes(), check=True)
print(f'G = {G:.4f}; {len(merged)} spans, {sum(z - a for a, z in merged):.0f} s of bed at {T:g} dBFS RMS (old room tone ~ '
      f'{20 * np.log10(np.sqrt(np.mean(room[int(55*SR):int(153*SR)].astype(np.float64)**2)) * G):.1f} dBFS RMS)')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(M), '-i', str(RM), '-i', str(BED), '-filter_complex',
                f'[1:a]aresample={SR},aformat=sample_fmts=fltp:channel_layouts=stereo,volume={-G:.6f}[r];'
                f'[0:a]aresample={SR},aformat=sample_fmts=fltp:channel_layouts=stereo[m];[2:a]aformat=sample_fmts=fltp:channel_layouts=stereo[b];'
                f'[m][r][b]amix=inputs=3:normalize=0:duration=first[a]',
                '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-tag:v', 'hvc1', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', str(OUT)], check=True)
print(OUT)
