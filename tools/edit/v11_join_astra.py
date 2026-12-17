"""Joins each Part's Astra return (split WAVs, at the split times in its REPORT) into one track the length of its reel, adds the OPTIONAL
inserts at their reel times (all are animated graphics, which get sound under Geoff's 17 Dec rule), and writes FLAC.
Usage: python3 -I tools/edit/v11_join_astra.py RETURNS_DIR OUT_DIR"""
import sys, re, glob, pathlib, subprocess, numpy as np
R, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); SR = 48000
def load(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(f), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2)
reel = {int(m.group(1)): float(m.group(2)) for f in glob.glob(str(pathlib.Path('review/astra/v11/part*/RUN_THIS_PART.txt')))
        for m in [re.search(r'part(\d)/.*', f)] if m for m2 in [re.search(r'reel_P\d\.mp4, ([\d.]+) s', open(f).read())] if m2 for m in [re.match(r'.*part(\d)', str(pathlib.Path(f).parent)) and re.match(r'(\d)', pathlib.Path(f).parent.name[-1]) and type('x', (), {'group': lambda s, i, v=(pathlib.Path(f).parent.name[-1], m2.group(1)): v[i - 1]})()]}
for p in range(8):
    dirs = sorted(d for d in R.iterdir() if d.is_dir() and re.match(rf'V11_R3_P{p}[AB]?$', d.name))
    if not dirs: continue
    n = int(round(reel[p] * SR)); out = np.zeros((n, 2), np.float32); placed = []
    seen = set()
    for d in dirs:
        rep = open(d / 'REPORT.txt', errors='ignore').read()
        starts = {m.group(1): float(m.group(2)) for m in re.finditer(rf'(P{p}_astra(?:_part\d)?\.wav)\s+([\d.]+)\s*[–-]', rep)}
        for f in sorted(d.glob(f'P{p}_astra*.wav')):
            if f.name in seen: continue
            t0 = starts.get(f.name, 0.0 if f.name == f'P{p}_astra.wav' else None)
            if t0 is None: raise SystemExit(f'no start time for {f}')
            x = load(f); i = int(round(t0 * SR)); k = min(len(x), n - i); out[i:i + k] += x[:k]; seen.add(f.name); placed.append(f'{f.name}@{t0}')
        for f in sorted(d.glob('OPTIONAL_*.wav')):
            if f.name in seen: continue
            t0 = float(re.search(r'_at_([\d.]+)s', f.name).group(1)); x = load(f); i = int(round(t0 * SR)); k = min(len(x), n - i)
            out[i:i + k] += x[:k]; seen.add(f.name); placed.append(f'{f.name}@{t0}')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'flac', '-sample_fmt', 's32', str(OUT / f'P{p}_astra_full.flac')],
                   input=out.tobytes(), check=True)
    print(f'P{p}: reel {reel[p]:.3f} s; ' + ', '.join(placed), '; peak', round(20 * np.log10(np.abs(out).max() + 1e-12), 1), 'dBFS')
