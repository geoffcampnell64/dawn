#!/bin/bash
# OPENING v10 (Geoff, review 3 r3-OPENING; motion/src/type/WellsEarth.tsx): the Wells shot rebuilt so both asks are plain to see.
# The Earth: one camera move from frame 0, its speed easing up from stillness over 4 s to a constant slow rate still running at
# the cut (no hold under the quote, no settle). The quote: the key line sits on its own line and bolds on Inter Tight Variable
# (300 -> 620, 2.4-5.4 s); one light sweep crosses it (5.3-6.9 s); the rest dissolves word by word in reading order (5.8-8.8 s);
# the key line holds alone, then fades at the cut. Everything after the Wells shot is unchanged from v09. Then the score mix as v09.
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p /home/user/Dawn/renders/P1
bash /home/user/Dawn/render_queue/cpu_gate.sh
npx remotion render src/index.ts OPENING ../renders/P1/OPENING_v10.mp4 --concurrency 4 --gl=swangle --browser-executable=$BR --timeout=120000 --log=error
cd /home/user/Dawn
bash render_queue/cpu_gate.sh
python3 -I tools/edit/mix_opening.py renders/P1/OPENING_v10.mp4 music/OPEN_score_v3.mp3 sfx/burst_tick_v1.mp3 renders/P1/OPENING_v10_score.mp4 0.275
ffprobe -v error -show_entries format=duration -of csv=p=0 renders/P1/OPENING_v10_score.mp4
echo "renders/P1/OPENING_v10_score.mp4"
