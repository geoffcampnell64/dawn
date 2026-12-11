#!/bin/bash
# SECTION-B v13 (11 Dec, batch 3 r7; re-takes of L21, L23, L25). Length = L29 - L19 from vo/P1/lines.json (151.864 s -> 3645 frames).
# L21 (sectionB/SimRuns.tsx gridCues, Premise.tsx): the grid sorts on "This film follows", the ring lands after "go well", the rest dims on
#   "go badly" (label "the rest"); on "carries this mark" the ringed typical run flies from the grid to the top-right corner, flattens into
#   the dash glyph and becomes the SIMULATION tag (lib/SimTag), which is born there (no tag on the shot before it).
# L23 (HallV3.tsx, now the r7 take vo/P1/L23.mp3, word cues from vo/P1/L23.words.json): the ladder's AGI definition (Premise.tsx DEFS) lands
#   top-left on "AGI", "artificial general intelligence" on "artificial", then "matches a skilled professional at most thinking work".
# L25 (voxelCam.ts KB, cubeNumbers.ts, CubesB8.tsx): "grown more than eight hundred times": the leap lands on "eight hundred", the running
#   multiple counts the data's ×1 -> ×836 and the 2040 readout says "~840×" (was "nearly 1,000×").
# The mix pads (apad) so the video keeps its full length; L23 is now vo/P1/L23.mp3 like every other line.
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=/home/user/Dawn/renders/P1; mkdir -p "$OUT"
SIL="$OUT/_SECTION-B_v13_silent.mp4"
bash /home/user/Dawn/render_queue/cpu_gate.sh
npx remotion render src/p1/entry.tsx SECTION-B "$SIL" --concurrency 3 --gl=swangle --browser-executable=$BR --muted --timeout=120000 --log=info
cd /home/user/Dawn
ARGS=$(python3 - <<'PY'
import json
L = {l['line']: l for l in json.load(open('vo/P1/lines.json'))['lines']}
b0 = L['L19']['start']; ins = []; fl = []
for i, k in enumerate(['L19', 'L21', 'L23', 'L25', 'L27']):
    ms = round((L[k]['start'] - b0) * 1000)
    f = f"vo/P1/{L[k]['file']}"
    ins.append(f"-i {f}")
    fl.append(f"[{i+1}:a]aresample=48000,adelay={ms}|{ms}[a{i}]")
mix = ''.join(f'[a{i}]' for i in range(5)) + 'amix=inputs=5:normalize=0:dropout_transition=0,apad[aout]'
print(' '.join(ins) + ' -filter_complex ' + ';'.join(fl + [mix]))
PY
)
echo "B start from lines.json L19; mux: $ARGS"
set -f   # no globbing of the filter graph
bash /home/user/Dawn/render_queue/cpu_gate.sh
ffmpeg -y -v error -i "$SIL" $ARGS -map 0:v:0 -map "[aout]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart renders/P1/SECTION-B_v13.mp4
rm -f "$SIL"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 renders/P1/SECTION-B_v13.mp4
echo "renders/P1/SECTION-B_v13.mp4"
# frame-count check: the render must be (L29 - L19) long, on whole frames (ffprobe csv lines can end in a comma: strip it)
python3 - <<'PY'
import json, subprocess, sys
L = {l['line']: l for l in json.load(open('/home/user/Dawn/vo/P1/lines.json'))['lines']}
b0 = L['L19']['start']; exp = round((L['L29']['start'] - b0) * 24) / 24
o = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0',
                    '/home/user/Dawn/renders/P1/SECTION-B_v13.mp4'], capture_output=True, text=True).stdout
d = float(o.strip().splitlines()[0].strip().rstrip(','))
print('video', d, 'expected', round(exp, 4)); sys.exit(abs(d - exp) > 0.05)
PY
