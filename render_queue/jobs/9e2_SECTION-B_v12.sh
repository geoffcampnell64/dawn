#!/bin/bash
# SECTION-B v12 (Geoff, Review 6 batch 3, 11 Dec; L25 re-take). Length = L29 - L19 from vo/P1/lines.json (141.546 s -> 3397 frames).
# Premise (B1-B5, sectionB/Premise.tsx v12): a year-by-year calendar and a three-rung ladder (automated AI researcher · AGI ·
#   superintelligence), each with an on-screen definition (DEFS table: text + cue words); the premise as white marks; forecasts by source:
#   AI Futures Project team distributions (aifutures.org, with its logo), the AI Impacts survey (HLMI 10% by 2027, 50% by 2042),
#   Anthropic economists (better than even by end of 2028); the slip as ghost marks. L21: the 10,000 runs coloured by outcome
#   (went well / fell short / went badly), the grid in the same colours; SIMULATED / EXPERT FORECASTS as two same-size cards with icons.
# B6-B7 hall: SIMULATION tag; captions top-right. B8 cubes: L25 re-take (hours): "about 200 trillion hours", 2040 "nearly 1,000×";
#   SIMULATION tag; rule and sources out of the subtitle band. B10-B11 Crowd v12: the carpet's network eases into a 24-network cohort
#   (no snap); 24 people at desks with a flurry of pages and their own board; networks relay to theirs; copies double 25 -> 400, each
#   born with the new path; "millions" pulls back onto hundreds of small live networks. Old shots kept as PremiseV11.tsx / CrowdV11.tsx.
# Fix vs 9b2: the mix ended with L27 (0.46 s before L29) and -shortest cut the video to it; the mix is now padded (apad), so the
# video keeps its full length.
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=/home/user/Dawn/renders/P1; mkdir -p "$OUT"
SIL="$OUT/_SECTION-B_v12_silent.mp4"
bash /home/user/Dawn/render_queue/cpu_gate.sh
npx remotion render src/p1/entry.tsx SECTION-B "$SIL" --concurrency 3 --gl=swangle --browser-executable=$BR --muted --timeout=120000 --log=info
cd /home/user/Dawn
ARGS=$(python3 - <<'PY'
import json
L = {l['line']: l for l in json.load(open('vo/P1/lines.json'))['lines']}
b0 = L['L19']['start']; ins = []; fl = []
for i, k in enumerate(['L19', 'L21', 'L23', 'L25', 'L27']):
    ms = round((L[k]['start'] - b0) * 1000)
    f = 'vo/P1v2/L23.mp3' if k == 'L23' else f"vo/P1/{L[k]['file']}"   # L23 re-recorded (Amodei)
    ins.append(f"-i {f}")
    fl.append(f"[{i+1}:a]aresample=48000,adelay={ms}|{ms}[a{i}]")
mix = ''.join(f'[a{i}]' for i in range(5)) + 'amix=inputs=5:normalize=0:dropout_transition=0,apad[aout]'
print(' '.join(ins) + ' -filter_complex ' + ';'.join(fl + [mix]))
PY
)
echo "B start from lines.json L19; mux: $ARGS"
set -f   # no globbing of the filter graph
bash /home/user/Dawn/render_queue/cpu_gate.sh
ffmpeg -y -v error -i "$SIL" $ARGS -map 0:v:0 -map "[aout]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart renders/P1/SECTION-B_v12.mp4
rm -f "$SIL"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 renders/P1/SECTION-B_v12.mp4
echo "renders/P1/SECTION-B_v12.mp4"
# frame-count check: the render must be (L29 - L19) long, on whole frames (ffprobe csv lines can end in a comma: strip it)
python3 - <<'PY'
import json, subprocess, sys
L = {l['line']: l for l in json.load(open('/home/user/Dawn/vo/P1/lines.json'))['lines']}
b0 = L['L19']['start']; exp = round((L['L29']['start'] - b0) * 24) / 24
o = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0',
                    '/home/user/Dawn/renders/P1/SECTION-B_v12.mp4'], capture_output=True, text=True).stdout
d = float(o.strip().splitlines()[0].strip().rstrip(','))
print('video', d, 'expected', round(exp, 4)); sys.exit(abs(d - exp) > 0.05)
PY
