#!/bin/bash
# SECTION-B v09 (Geoff's note on the premise: no singularity, not cohesive, web lags and doesn't move).
# B1-B5 "The bend" (motion/src/sectionB/Premise.tsx + charts/curves.ts): one story in The climb's grammar. On "2027" a lime band
# opens ("the climb", 2027 -> 2029.5, the typical run's superintelligence) and a lens pops out of it: The climb in miniature (own
# axes, illustrative; lime dashed on a keyline, white square head, ring + comet, generations as live minds) running flat -> wall ->
# slam into "limit of today's chips" as "2028-29" lands, then its minds bloom. Before "slip" the lens folds into the band and a lime
# relay hands the baton to the white chip curve ("after the climb: chips and power set the pace"), which runs to 2040.
# The chip curve's fill is now The climb's: live minds on the line + a bloom of minds under it, computed from the head every frame.
# B6-B7 Hall: final relay target/square moved to B8's rebuilt (Voxel) speck at ~(1540,591), its label right-aligned below it. Everything else as before.
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=/home/user/Dawn/renders/P1; mkdir -p "$OUT"
SIL="$OUT/_SECTION-B_v09_silent.mp4"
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
ffmpeg -y -v error -i "$SIL" $ARGS -map 0:v:0 -map "[aout]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart renders/P1/SECTION-B_v09.mp4
rm -f "$SIL"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 renders/P1/SECTION-B_v09.mp4
echo "renders/P1/SECTION-B_v09.mp4"
