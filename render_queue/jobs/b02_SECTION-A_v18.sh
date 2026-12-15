#!/bin/bash
# SECTION-A v18 (16 Dec, film v8): all v8 changes (see docs/v8/CHANGES_v8.md); job copied from 9w1_SECTION-A_v17 with the version bumped
# SECTION-A v17: 15 Dec film v5: VO re-paced (pace2.py, swap 15 Dec), D1/D2/D4 script changes, notes-round builds (P1-P7), labels audit.
# SECTION-A v16 (14 Dec): as v15, re-rendered after the M2 VO change (vo/P1: L3 re-recorded, L19 = the merged L19+L21, L21 removed). L3-L13
# and the pre-pace layout of L5-L13 are unchanged, and Section A still plays its own L3 take (public/vo/L03v2.mp3, timeline.json), so the cut should
# match v15 frame for frame. (To use the new vo/P1/L03.mp3 instead, change timeline.json audio[0].src; Geoff's call.)
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=/home/user/Dawn/renders/P1; mkdir -p "$OUT"
RAW="$OUT/_SECTION-A_v18_raw.mp4"
# the voice: Section A plays the paced takes from public/vo (refreshed from vo/P1 so they always match lines.json / words.json)
for L in 05 07 09 11 13; do cp -f /home/user/Dawn/vo/P1/L$L.mp3 public/vo/L${L}_paced.mp3; done
bash /home/user/Dawn/render_queue/cpu_gate.sh
npx remotion render src/p1/entry.tsx SECTION-A "$RAW" --concurrency 4 --gl=swangle --browser-executable=$BR --timeout=120000 --log=error
bash /home/user/Dawn/render_queue/cpu_gate.sh
ffmpeg -y -v error -i "$RAW" -map 0:v:0 -map 0:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT/SECTION-A_v18.mp4"
rm -f "$RAW"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 "$OUT/SECTION-A_v18.mp4"
echo "renders/P1/SECTION-A_v18.mp4"
# frame-count check: the video must be round(total * 24) frames, total = timeline.json's old total carried through the Section A
# warp (sectionA/warpA.ts, rebuilt here from vo/P1/lines.json, prepace/lines.json, words.json and warp.json); and L13 must end inside it
python3 - <<'PY'
import json, subprocess, sys, bisect
R = '/home/user/Dawn/'; FPS = 24
W1 = json.load(open(R + 'vo/P1/warp.json')); X = [p[0] for p in W1]; Y = [p[1] for p in W1]
def w1(t):
    if t <= X[0]: return Y[0] + t - X[0]
    if t >= X[-1]: return Y[-1] + t - X[-1]
    i = min(bisect.bisect_right(X, t) - 1, len(X) - 2); return Y[i] + (t - X[i]) / ((X[i + 1] - X[i]) or 1) * (Y[i + 1] - Y[i])
O = {l['line']: l for l in json.load(open(R + 'vo/P1/prepace/lines.json'))['lines']}
N = {l['line']: l for l in json.load(open(R + 'vo/P1/lines.json'))['lines']}
tl = json.load(open(R + 'motion/src/sectionA/timeline.json')); nw = json.load(open(R + 'vo/P1/words.json'))
au = {a['src']: a for a in tl['audio'] if not a.get('to')}
split = round((w1(O['L5']['start'] + 573 / FPS) - N['L5']['start']) * FPS) / FPS
a03 = next(s['at'] for s in tl['shots'] if s['src'] == 'A03-cubezone')
seg = {'L5b': (au['vo/L05v4.mp3']['at'], O['L5']['dur'] - 573 / FPS, None, N['L5']['dur'] - split)}
seg['L7'] = (au['vo/L07.mp3']['at'], O['L7']['dur'], a03 - 0.91 + nw['L5'][-1][2] + 63 / FPS, N['L7']['dur'])
prev = 'L7'
for k, f in [('L9', 'vo/L09v3.mp3'), ('L11', 'vo/L11.mp3'), ('L13', 'vo/L13v3.mp3')]:
    ps0, plen, pn0, pnlen = seg[prev]
    gap = max(au[f]['at'] - (ps0 + plen), N[k]['start'] - N[prev]['start'] - N[prev]['dur'])
    seg[k] = (au[f]['at'], O[k]['dur'], pn0 + pnlen + gap, N[k]['dur']); prev = k
s0, ln, n0, nln = seg['L13']
total = tl['total'] + (n0 + nln) - (s0 + ln); exp = round(total * FPS) / FPS
o = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0',
                    R + 'renders/P1/SECTION-A_v18.mp4'], capture_output=True, text=True).stdout
d = float(o.strip().splitlines()[0].strip().rstrip(','))
print('video', d, 'expected', round(exp, 4), '| L13 ends', round(n0 + nln, 3)); sys.exit(abs(d - exp) > 0.05 or n0 + nln > d)
PY
