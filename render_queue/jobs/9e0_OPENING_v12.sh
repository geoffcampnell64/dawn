#!/bin/bash
# OPENING v12 (Geoff, 11 Dec, batch 3: "Cold open: find a new shot for the first NASA thinking work shot"): motion/src/open/OpeningFull.tsx
# swaps open/thinking_mcc_v2.mp4 -> open/thinking_office.mp4 (coordinator). Everything else as v11 (Wells line fixed-layout bold, timings, score mix).
# Part One card exit unchanged here (it still cuts to SECTION-A; see the SECTION-A v10 job notes). Must run before 9e1/9e2.
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p /home/user/Dawn/renders/P1
bash /home/user/Dawn/render_queue/cpu_gate.sh
npx remotion render src/index.ts OPENING ../renders/P1/OPENING_v12.mp4 --concurrency 4 --gl=swangle --browser-executable=$BR --timeout=120000 --log=error
cd /home/user/Dawn
bash render_queue/cpu_gate.sh
python3 -I tools/edit/mix_opening.py renders/P1/OPENING_v12.mp4 music/OPEN_score_v3.mp3 sfx/burst_tick_v1.mp3 renders/P1/OPENING_v12_score.mp4 0.275
dur() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1" | head -n1 | tr -d ', \r'; }
DP=$(dur renders/P1/OPENING_v12.mp4); DS=$(dur renders/P1/OPENING_v12_score.mp4)
echo "picture ${DP} s, score mix ${DS} s"
python3 -c "import sys; a,b=float('$DP'),float('$DS'); sys.exit(0 if abs(a-b)<0.1 else 1)" || { echo "duration mismatch"; exit 1; }
echo "renders/P1/OPENING_v12_score.mp4"
