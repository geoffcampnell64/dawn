#!/bin/bash
# OPENING v19 (16 Dec, film v8): all v8 changes (see docs/v8/CHANGES_v8.md); job copied from a00_OPENING_v18 with the version bumped
# OPENING v18 (15 Dec, Geoff option A): L1 opens "By late twenty twenty-eight" (spliced take a); L1 starts 0.5 s earlier, later cuts unchanged.
# OPENING v17: 15 Dec film v5: VO re-paced (pace2.py, swap 15 Dec), D1/D2/D4 script changes, notes-round builds (P1-P7), labels audit. Take A L2, F35 office clip (upscaled).
# OPENING v16 (14 Dec) = v15 + Geoff "yup": the title holds 0.5 s longer (L17_AT = L15_AT + 5.1) and L2 starts 0.75 s after "flip." (was 0.55). About 49 s.
# OPENING v15 (14 Dec) = v14, re-rendered after the M2 VO change (vo/P1: L3 re-recorded, L19 merged with L21, L21 removed). OPENING plays
# only L1 and the score, so nothing in it should move: this render checks that (same length as v14; the join with SECTION-A is unchanged).
# UPDATED 14 Dec (new cold open, Geoff): L1 now ends on "coin flip." and the new L2 (vo/P1/coldopen/L02.mp3, copied to
# motion/public/open/L02.mp3) follows; the coin hangs through L2's question (new open/coin_cont.mp4, 256 frames; v14's kept as
# coin_cont_v14.mp4) and the burst starts on L2's "in time". OPENING is now 1160 frames (48.33 s; v14 43.54 s). Remotion mixes L01/L02/
# L15/L17 into the picture; mix_opening.py now reads the cut times from the source and fits the score to them (same arguments).
# Needs review/coldopen/coldopen.diff applied to motion/src + tools first (the new coin clip does not fit the old OpeningFull).
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p /home/user/Dawn/renders/P1
bash /home/user/Dawn/render_queue/cpu_gate.sh
npx remotion render src/index.ts OPENING ../renders/P1/OPENING_v19.mp4 --concurrency 4 --gl=swangle --browser-executable=$BR --timeout=120000 --log=error
cd /home/user/Dawn
bash render_queue/cpu_gate.sh
python3 -I tools/edit/mix_opening.py renders/P1/OPENING_v19.mp4 music/OPEN_score_v3.mp3 sfx/burst_tick_v1.mp3 renders/P1/OPENING_v19_score.mp4 0.275
dur() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1" | head -n1 | tr -d ', \r'; }
DP=$(dur renders/P1/OPENING_v19.mp4); DS=$(dur renders/P1/OPENING_v19_score.mp4)
echo "picture ${DP} s, score mix ${DS} s"
python3 -c "import sys; a,b=float('$DP'),float('$DS'); sys.exit(0 if abs(a-b)<0.1 else 1)" || { echo "duration mismatch"; exit 1; }
echo "renders/P1/OPENING_v19_score.mp4"
