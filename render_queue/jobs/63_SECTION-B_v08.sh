#!/bin/bash
# SECTION-B v08 (Geoff's 10 Dec notes). B6-B7 "The hall fills" (motion/src/sectionB/Hall.tsx): the minds now live INSIDE each pod's
# wireframe (6x6x2 lattice per pod, filling as the count grows; 1 mark = 20,000 engineer-equivalents, 15,950 -> 48,700 marks), the
# camera rises over a campus of 13 halls receding (grand scale); relays pod to pod in every hall; on "That changes" a fibre bundle runs
# out of the opened wall with pulses that start few and slow and accelerate; the lime relay to B8's speck square as before.
# B10-B11 "Papers and relays" (motion/src/sectionB/Crowd.tsx): two groups side by side (people left at their desk, minds right),
# newcomers at each end (trainee / copy); the zoom-out pivots on the people's desk so they stay a small group while the minds' cohort
# fills the frame; "1 h" ticks/labels, "=" marks and the redundant legend lines removed. Everything else as v07.
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=/home/user/Dawn/renders/P1; mkdir -p "$OUT"
SIL="$OUT/_SECTION-B_v08_silent.mp4"
bash /home/user/Dawn/render_queue/cpu_gate.sh
npx remotion render src/index.ts SECTION-B "$SIL" --concurrency 3 --gl=swangle --browser-executable=$BR --muted --timeout=120000 --log=info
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
mix = ''.join(f'[a{i}]' for i in range(5)) + 'amix=inputs=5:normalize=0:dropout_transition=0[aout]'
print(' '.join(ins) + ' -filter_complex ' + ';'.join(fl + [mix]))
PY
)
echo "B start from lines.json L19; mux: $ARGS"
set -f   # no globbing of the filter graph
bash /home/user/Dawn/render_queue/cpu_gate.sh
ffmpeg -y -v error -i "$SIL" $ARGS -map 0:v:0 -map "[aout]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart renders/P1/SECTION-B_v08.mp4
rm -f "$SIL"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 renders/P1/SECTION-B_v08.mp4
echo "renders/P1/SECTION-B_v08.mp4"
