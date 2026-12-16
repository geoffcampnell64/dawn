"""V11 scene sheet (Geoff, 16 Dec): every shot of the current film with a speakable ID (Part-number, 0 = cold open), its times, one frame
from its middle and the narration over it, for Geoff's watch-through notes. Shots from picture-change detection on V10 (scene > 0.28),
flashes under 1.5 s merged into the shot before.  Usage: python3 -I tools/qa/scene_sheet.py FILM.mp4 CUTS.txt SRT OUT_DIR"""
import sys, re, json, subprocess, pathlib
film, cutsf, srtf, OUT = sys.argv[1], sys.argv[2], sys.argv[3], pathlib.Path(sys.argv[4]); OUT.mkdir(parents=True, exist_ok=True)
END = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', film], capture_output=True, text=True).stdout)
cuts = sorted(float(l.split(':')[1]) for l in open(cutsf) if ':' in l)
b = [0.0]
for c in cuts:
    if c - b[-1] >= 1.5 and END - c >= 1.5: b.append(c)
b.append(END)
PARTS = [(0, 0), (44, 1), (454, 2), (993, 3), (1493, 4), (1772, 5), (2090, 6), (2351, 7)]   # chapter starts (s): cold open, Parts 1-7
ts = lambda s: sum(float(a) * k for a, k in zip(s.replace(',', '.').split(':'), [3600, 60, 1]))
cues = [(ts(a), ts(c), re.sub(r'\s+', ' ', t).strip()) for a, c, t in re.findall(r'(\d\d:\d\d:\d\d,\d+) --> (\d\d:\d\d:\d\d,\d+)\n(.*?)(?:\n\n|\Z)', open(srtf).read(), re.S)]
shots = []; count = {}
for i in range(len(b) - 1):
    t0, t1 = b[i], b[i + 1]; part = max(p for s, p in PARTS if (t0 + t1) / 2 >= s)   # by mid-time, so each Part card opens its own Part; count[part] = count.get(part, 0) + 1
    text = ' '.join(t for a, c, t in cues if t0 <= (a + c) / 2 < t1)
    shots.append(dict(id=f'{part}-{count[part]:02d}', t0=round(t0, 2), t1=round(t1, 2), mid=round((t0 + t1) / 2, 2), text=text))
fps = 24; sel = '+'.join(f'eq(n\\,{int(s["mid"] * fps)})' for s in shots)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', film, '-an', '-vf', f"select='{sel}',scale=384:-2", '-vsync', '0', '-q:v', '5', str(OUT / 'f_%03d.jpg')], check=True)
for k, s in enumerate(shots): (OUT / f'f_{k + 1:03d}.jpg').rename(OUT / f'{s["id"]}.jpg')
json.dump(shots, open(OUT / 'shots.json', 'w'), indent=0); print(len(shots), 'shots')
