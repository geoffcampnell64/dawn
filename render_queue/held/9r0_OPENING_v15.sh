#!/bin/bash
# OPENING v15 (14 Dec) = v14, re-rendered after the M2 VO change (vo/P1: L3 re-recorded, L19 merged with L21, L21 removed). OPENING plays
# only L1 and the score, so nothing in it should move: this render checks that (same length as v14; the join with SECTION-A is unchanged).
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p /home/user/Dawn/renders/P1
bash /home/user/Dawn/render_queue/cpu_gate.sh
npx remotion render src/index.ts OPENING ../renders/P1/OPENING_v15.mp4 --concurrency 4 --gl=swangle --browser-executable=$BR --timeout=120000 --log=error
cd /home/user/Dawn
bash render_queue/cpu_gate.sh
python3 -I tools/edit/mix_opening.py renders/P1/OPENING_v15.mp4 music/OPEN_score_v3.mp3 sfx/burst_tick_v1.mp3 renders/P1/OPENING_v15_score.mp4 0.275
dur() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1" | head -n1 | tr -d ', \r'; }
DP=$(dur renders/P1/OPENING_v15.mp4); DS=$(dur renders/P1/OPENING_v15_score.mp4)
echo "picture ${DP} s, score mix ${DS} s"
python3 -c "import sys; a,b=float('$DP'),float('$DS'); sys.exit(0 if abs(a-b)<0.1 else 1)" || { echo "duration mismatch"; exit 1; }
echo "renders/P1/OPENING_v15_score.mp4"
