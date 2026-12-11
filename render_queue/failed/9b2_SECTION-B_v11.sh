#!/bin/bash
# SECTION-B v11 (Geoff, Review 5, 11 Dec): N3, N4, N5 + the L19 re-take.
# L19 re-take (11 Dec: "In December 2026, economists at Anthropic…", 36.833 s): Section B is word-cued from vo/P1/lines.json +
#     words.json, so everything after L19 moves with it; the Anthropic tag ("Anthropic economists, Dec 2026") now pins on "December".
#     Length = L29 - L19 = 141.807 s -> 3403 frames.
# N3 (L21): "science / medicine / space / expert forecasts, / not simulated" in the same type and size as the five simulated areas,
#     told apart by colour only (mist vs white), each landing on its word (sectionB/SimRuns.tsx GridAreas).
# N4 (B8 cubes): physical left, people's thinking right beside the machines' thinking cubes (the pass compares them side by side);
#     the thinking group steps right before the 7th physical cube lands (sectionA/CubesB8.tsx).
# N5 (B9 -> B10): one continuous push: it starts 1.3 s before L27 inside B8 (carpet + labels fade, network to full strength, glass
#     outline in) and carries on at the same position, scale and speed into the Crowd (sectionB/b9push.ts; Crowd reads B8's real
#     last-frame carpet geometry, B9_END); its "illustrative" caption fades in before the cut. Hall.tsx unchanged.
# Renders the Part One preview entry src/p1/entry.tsx (same SECTION-B). L23 = take A (vo/P1v2/L23.mp3), muxed below.
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=/home/user/Dawn/renders/P1; mkdir -p "$OUT"
SIL="$OUT/_SECTION-B_v11_silent.mp4"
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
ffmpeg -y -v error -i "$SIL" $ARGS -map 0:v:0 -map "[aout]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart renders/P1/SECTION-B_v11.mp4
rm -f "$SIL"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 renders/P1/SECTION-B_v11.mp4
echo "renders/P1/SECTION-B_v11.mp4"
# frame-count check: the render must be (L29 - L19) long, on whole frames (ffprobe csv lines can end in a comma: strip it)
python3 - <<'PY'
import json, subprocess, sys
L = {l['line']: l for l in json.load(open('/home/user/Dawn/vo/P1/lines.json'))['lines']}
b0 = L['L19']['start']; exp = (round((L['L29']['start'] - b0) * 24) - round((L['L19']['start'] - b0) * 24)) / 24
o = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0',
                    '/home/user/Dawn/renders/P1/SECTION-B_v11.mp4'], capture_output=True, text=True).stdout
d = float(o.strip().splitlines()[0].strip().rstrip(','))
print('video', d, 'expected', round(exp, 4)); sys.exit(abs(d - exp) > 0.05)
PY
