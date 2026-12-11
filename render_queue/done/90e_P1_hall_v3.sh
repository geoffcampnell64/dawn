#!/bin/bash
# Part One hall (B6-B7, L23) v3 = variant D "rings + metro internet" (Geoff's notes on C2, 10 Dec; docs/hall_v3.md;
# motion/src/sectionB/HallV3.tsx, now Hall.tsx's default): the field tiles AWAY from us (hall 0 nearest, wide left/right), minds in
# every hall, the next model grows in 4 generations (rings), "That changes" -> one cable to a simplified internet, queries in (warm),
# work out (inks), one person's job ends as B8's first cube. Just the hall shot, L23 start -> L25 start, with L23 take A
# (vo/P1v2/L23.mp3). Bundles the hall v3 scratch entry (motion/scratch/hall_v3, comp HD = <Hall variant="D">).
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=$ROOT/renders/P1; mkdir -p "$OUT"; SIL="$OUT/_hall_v3_silent.mp4"
T=$(mktemp -d)
bash $ROOT/render_queue/cpu_gate.sh
npx remotion bundle scratch/hall_v3/index.ts --out-dir $T/bundle --log=error
npx remotion render $T/bundle HD "$SIL" --concurrency 4 --muted --timeout=120000 --browser-executable=$BR --log=error
rm -rf $T
cd $ROOT
bash render_queue/cpu_gate.sh
ffmpeg -y -v error -i "$SIL" -i vo/P1v2/L23.mp3 -filter_complex "[1:a]aresample=48000,apad[a]" -map 0:v:0 -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart renders/P1/hall_v3.mp4
rm -f "$SIL"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 renders/P1/hall_v3.mp4
# frame-count check: L25 - L23 from vo/P1/lines.json
python3 - <<'PY'
import json, subprocess, sys
L = {l['line']: l['start'] for l in json.load(open('vo/P1/lines.json'))['lines']}
want = round((L['L25'] - L['L23']) * 24) / 24
d = float(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0', 'renders/P1/hall_v3.mp4'], capture_output=True, text=True).stdout)
print('video', d, 'want', want); sys.exit(abs(d - want) > 0.05)
PY
echo "renders/P1/hall_v3.mp4"
