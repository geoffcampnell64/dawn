#!/bin/bash
# OPENING v13 (11 Dec, batch 3 r7): motion/src/open/OpeningFull.tsx. The Part One card gets the agreed exit (cardout/CardExit exitCurves:
# type fades, heat recedes into the limb, 4% micro-descent toward the limb, dissolve) into Section A's first shot: the teacher clip's
# first 24 frames play under the dissolve at the end of OPENING; SECTION-A v11 starts that clip 1.0 s in, so the two renders join on
# one continuous shot. The card holds 0.7 s longer (OPENING +17 frames). Part card subtitle under the title ("today, and the simulated
# run that goes well · 2026–2040", type/HeatFrames CardSub) and the Gap Ruler lifted to y 810 (year labels above the subtitle band),
# "physical · around 2040" (was 2041; PHYS_X 2039.8).
# Everything else as v12. Run with 9h1 (SECTION-A v11): the join needs both.
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p /home/user/Dawn/renders/P1
bash /home/user/Dawn/render_queue/cpu_gate.sh
npx remotion render src/index.ts OPENING ../renders/P1/OPENING_v13.mp4 --concurrency 4 --gl=swangle --browser-executable=$BR --timeout=120000 --log=error
cd /home/user/Dawn
bash render_queue/cpu_gate.sh
python3 -I tools/edit/mix_opening.py renders/P1/OPENING_v13.mp4 music/OPEN_score_v3.mp3 sfx/burst_tick_v1.mp3 renders/P1/OPENING_v13_score.mp4 0.275
dur() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1" | head -n1 | tr -d ', \r'; }
DP=$(dur renders/P1/OPENING_v13.mp4); DS=$(dur renders/P1/OPENING_v13_score.mp4)
echo "picture ${DP} s, score mix ${DS} s"
python3 -c "import sys; a,b=float('$DP'),float('$DS'); sys.exit(0 if abs(a-b)<0.1 else 1)" || { echo "duration mismatch"; exit 1; }
echo "renders/P1/OPENING_v13_score.mp4"
