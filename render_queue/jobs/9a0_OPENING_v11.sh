#!/bin/bash
# OPENING v11 (Geoff, 11 Dec, on v10: "the text does not stay a consistent size"; motion/src/type/WellsEarth.tsx only).
# v10 bolded the Wells key line by animating the whole line's weight 300 -> 620, which widened it ~41 px and slid the comma.
# Now the key line's layout is fixed by an invisible Light copy; each visible letter sits on the centre of its Light box and
# bolds in place (Inter Tight Variable 300 -> 650), so no letter, word or line moves or resizes; the sweep and halo are masked
# copies of the same letter layer. Text is screen-locked (outside the Earth camera), 40 px throughout. Earth, timings and
# everything after the Wells shot unchanged from v10. Then the score mix as v10.
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p /home/user/Dawn/renders/P1
bash /home/user/Dawn/render_queue/cpu_gate.sh
npx remotion render src/index.ts OPENING ../renders/P1/OPENING_v11.mp4 --concurrency 4 --gl=swangle --browser-executable=$BR --timeout=120000 --log=error
cd /home/user/Dawn
bash render_queue/cpu_gate.sh
python3 -I tools/edit/mix_opening.py renders/P1/OPENING_v11.mp4 music/OPEN_score_v3.mp3 sfx/burst_tick_v1.mp3 renders/P1/OPENING_v11_score.mp4 0.275
# durations: ffprobe csv can end in a trailing comma; strip it before comparing
dur() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1" | head -n1 | tr -d ', \r'; }
DP=$(dur renders/P1/OPENING_v11.mp4); DS=$(dur renders/P1/OPENING_v11_score.mp4)
echo "picture ${DP} s, score mix ${DS} s"
python3 -c "import sys; a,b=float('$DP'),float('$DS'); sys.exit(0 if abs(a-b)<0.1 else 1)" || { echo "duration mismatch"; exit 1; }
echo "renders/P1/OPENING_v11_score.mp4"
