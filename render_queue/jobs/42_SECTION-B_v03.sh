#!/bin/bash
# SECTION-B v03 (B8 camera keeps the whole block in frame; 2030 readout "≈ 123"): Section B with the B8-B9 cubes (B8-cubes, the cube world continued from A03-cubezone) in place of the
# placeholder. Renders silent, then muxes the vo/P1 lines L19-L27 at (lines.json start - L19 start).
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=/home/user/Dawn/renders/P1; mkdir -p "$OUT"
SIL="$OUT/_SECTION-B_v03_silent.mp4"
npx remotion render src/index.ts SECTION-B "$SIL" --concurrency 3 --gl=swangle --browser-executable=$BR --muted --timeout=120000 --log=info
cd /home/user/Dawn
ARGS=$(python3 - <<'PY'
import json
L = {l['line']: l for l in json.load(open('vo/P1/lines.json'))['lines']}
b0 = L['L19']['start']; ins = []; fl = []
for i, k in enumerate(['L19', 'L21', 'L23', 'L25', 'L27']):
    ms = round((L[k]['start'] - b0) * 1000)
    ins.append(f"-i vo/P1/{L[k]['file']}")
    fl.append(f"[{i+1}:a]aresample=48000,adelay={ms}|{ms}[a{i}]")
mix = ''.join(f'[a{i}]' for i in range(5)) + 'amix=inputs=5:normalize=0:dropout_transition=0[aout]'
print(' '.join(ins) + ' -filter_complex ' + ';'.join(fl + [mix]))
PY
)
echo "B start from lines.json L19; mux: $ARGS"
set -f   # no globbing of the filter graph
ffmpeg -y -v error -i "$SIL" $ARGS -map 0:v:0 -map "[aout]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart renders/P1/SECTION-B_v03.mp4
rm -f "$SIL"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 renders/P1/SECTION-B_v03.mp4
echo "renders/P1/SECTION-B_v03.mp4"
