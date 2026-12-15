#!/bin/bash
# SECTION-B v20 (16 Dec, film v8): all v8 changes (see docs/v8/CHANGES_v8.md); job copied from a10_SECTION-B_v19 with the version bumped
# SECTION-B v19 (15 Dec): the go-well split anchored to "expert forecasts." (it caught the earlier "whose forecasts" after the L19 re-record).
# SECTION-B v18: 15 Dec film v5: VO re-paced (pace2.py, swap 15 Dec), D1/D2/D4 script changes, notes-round builds (P1-P7), labels audit.
# SECTION-B v17 (14 Dec): B1 rebuilt, "the ruler is set" (sectionB/RulerSet.tsx), on the M2 narration: L19 is now the merged L19+L21
# line (vo/P1/L19.mp3, 14 Dec take) and L21 is gone, so the VO is L19 L23 L25 L27 (B2-B5 re-cued to the M2 words; the length is still
# L29 - L19 from lines.json, now 47.6 s shorter). Supersedes 9m1_SECTION-B_v16.
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=/home/user/Dawn/renders/P1; mkdir -p "$OUT"
SIL="$OUT/_SECTION-B_v20_silent.mp4"
bash /home/user/Dawn/render_queue/cpu_gate.sh
npx remotion render src/p1/entry.tsx SECTION-B "$SIL" --concurrency 3 --gl=swangle --browser-executable=$BR --muted --timeout=120000 --log=info
cd /home/user/Dawn
ARGS=$(python3 - <<'PY'
import json
L = {l['line']: l for l in json.load(open('vo/P1/lines.json'))['lines']}
b0 = L['L19']['start']; ins = []; fl = []
VO = [k for k in ['L19', 'L21', 'L23', 'L25', 'L27'] if k in L]   # L21 left the layout on 14 Dec (M2)
for i, k in enumerate(VO):
    ms = round((L[k]['start'] - b0) * 1000)
    f = f"vo/P1/{L[k]['file']}"
    ins.append(f"-i {f}")
    fl.append(f"[{i+1}:a]aresample=48000,adelay={ms}|{ms}[a{i}]")
mix = ''.join(f'[a{i}]' for i in range(len(VO))) + f'amix=inputs={len(VO)}:normalize=0:dropout_transition=0,apad[aout]'
print(' '.join(ins) + ' -filter_complex ' + ';'.join(fl + [mix]))
PY
)
echo "B start from lines.json L19; mux: $ARGS"
set -f   # no globbing of the filter graph
bash /home/user/Dawn/render_queue/cpu_gate.sh
ffmpeg -y -v error -i "$SIL" $ARGS -map 0:v:0 -map "[aout]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart renders/P1/SECTION-B_v20.mp4
rm -f "$SIL"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 renders/P1/SECTION-B_v20.mp4
echo "renders/P1/SECTION-B_v20.mp4"
# frame-count check: the render must be (L29 - L19) long, on whole frames (ffprobe csv lines can end in a comma: strip it)
python3 - <<'PY'
import json, subprocess, sys
L = {l['line']: l for l in json.load(open('/home/user/Dawn/vo/P1/lines.json'))['lines']}
b0 = L['L19']['start']; exp = round((L['L29']['start'] - b0) * 24) / 24
o = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0',
                    '/home/user/Dawn/renders/P1/SECTION-B_v20.mp4'], capture_output=True, text=True).stdout
d = float(o.strip().splitlines()[0].strip().rstrip(','))
print('video', d, 'expected', round(exp, 4)); sys.exit(abs(d - exp) > 0.05)
PY
