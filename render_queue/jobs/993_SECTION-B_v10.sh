#!/bin/bash
# SECTION-B v10 (Geoff, review 3 r3-cubes): only B8-B9 changed (motion/src/sectionA/CubesB8.tsx). Machine voxels/cubes and the
# people's 2040 growth land on a fixed 0.45 s clock (no more items frozen mid-drop on a held beat). Whole cubes on every beat, as
# spoken in L25: the pass = 2 cubes (= people's 2 thinking cubes), 2030 = 120 ('about 120'), 2040 = 108,000; readout hidden until
# '120'; labels say 'nearly 12,000 x', '48 trillion', 'more than 5,000'; exact simulation values only in the source line.
# Numbers: motion/src/sectionA/cubeNumbers.ts (CN = WARGAME_V4). Everything else as v09.
# 10 Dec (VO v5 + Geoff's picks): B1-B5 premise = option A (Premise.tsx v10: year line -> axis, all 10,000 real v5 runs);
# B6-B7 hall = variant v3 (variant D) (Hall.tsx default since 10 Dec: Earth to the side, outward tiled field, square on B8's cube; L23 take A muxed below); B8-B9 cubes = v5 (about 200 / nearly 190,000 / roughly 20,000 x /
# more than 80 trillion / about 9,000). Renders the Part One preview entry src/p1/entry.tsx (same SECTION-B).
# 10 Dec (RSI-paper VO re-take L19, +12.3 s): Premise keeps one continuous shot; two small source tags (AI Futures under 2027;
# Anthropic economists under end of 2028, the 2028 half of the bracket brightens). Everything after L19 is cue-timed (shifted +11.835 s).
# Expected: 3348 frames (24 fps) = L29 - L19 from vo/P1/lines.json.
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=/home/user/Dawn/renders/P1; mkdir -p "$OUT"
SIL="$OUT/_SECTION-B_v10_silent.mp4"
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
mix = ''.join(f'[a{i}]' for i in range(5)) + 'amix=inputs=5:normalize=0:dropout_transition=0[aout]'
print(' '.join(ins) + ' -filter_complex ' + ';'.join(fl + [mix]))
PY
)
echo "B start from lines.json L19; mux: $ARGS"
set -f   # no globbing of the filter graph
bash /home/user/Dawn/render_queue/cpu_gate.sh
ffmpeg -y -v error -i "$SIL" $ARGS -map 0:v:0 -map "[aout]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart renders/P1/SECTION-B_v10.mp4
rm -f "$SIL"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 renders/P1/SECTION-B_v10.mp4
echo "renders/P1/SECTION-B_v10.mp4"
# frame-count check: the render must be 139.500 s long
python3 -c "import subprocess,sys;d=float(subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=duration','-of','csv=p=0','/home/user/Dawn/renders/P1/SECTION-B_v10.mp4'],capture_output=True,text=True).stdout);print('video',d);sys.exit(abs(d-139.5000)>0.05)"
