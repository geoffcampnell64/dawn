#!/bin/bash
# SECTION-B v07: B1-B5 "The bend" (motion/src/sectionB/Premise.tsx, docs/design_curves.md): the live web is now bound to the typical run
# (curve web: nodes in year x depth-below-the-line, mapped through each frame's scales, filled to the pen on every frame, clipped under
# the line, crest relays riding into the pen, its clock speeding up as the curve climbs); y axis reads "AI chips, in H100-equivalents".
# Otherwise as v06. v06 notes: B6-B7 (L23) rebuilt as one continuous shot, "The hall fills" (motion/src/sectionB/Hall.tsx, docs/design_dc.md):
# the hall still with a solved camera, steel wire model, 319 -> 974 marks (1 = 1 M engineer-equivalents), walls bow and open, relay to
# the job square that match-cuts into B8 (whose year counter now starts at 2028.0). Everything else as v05: B10-B11 (L27) rebuilt, "Papers and relays" (motion/src/sectionB/Crowd.tsx + the film-wide figures motion/src/abstract/People.tsx,
# docs/design_people.md): people as ember figures handing papers on, one under each mind (1-for-1); the problem; learning and copies;
# the zoom-out to 4,200 specks with relays landing together. B1-B5 and B8-B9 as v04 (B8 counter from 2028.0). L23 uses vo/P1v2/L23.mp3 (Amodei). Renders
# silent, then muxes the VO lines L19-L27 at (lines.json start - L19 start).
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=/home/user/Dawn/renders/P1; mkdir -p "$OUT"
SIL="$OUT/_SECTION-B_v07_silent.mp4"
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
ffmpeg -y -v error -i "$SIL" $ARGS -map 0:v:0 -map "[aout]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart renders/P1/SECTION-B_v07.mp4
rm -f "$SIL"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 renders/P1/SECTION-B_v07.mp4
echo "renders/P1/SECTION-B_v07.mp4"
