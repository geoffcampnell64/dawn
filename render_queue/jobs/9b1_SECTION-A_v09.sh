#!/bin/bash
# SECTION-A v09 (Geoff, Review 5, 11 Dec): N1 + N4. Timeline, VO and length unchanged from v08 (145.7267 s, 3497 frames).
# N1 (L9): A12 now opens on METR's own report (metr.org, "Independent Assessment of AI R&D Acceleration at Anthropic in October 2026",
#     published 5 Nov 2026): title lit on "speed up its own development", date "November 5, 2026" lit on "November"; on "Anthropic's"
#     (6.40 s into L9) it cuts to the measurement: the AECI two-slope chart redrawn from Kaplan's 4 Dec 2026 per-model scores
#     ("Anthropic capability index · data to 4 Dec 2026"; 15.3 -> 32.3 points a year, break Oct 2025; METR 1.9x, 1.5-2.8x).
#     The 10 Dec working-paper page is gone from L9 (its date contradicted "November"). Code: sectionA/PaperPages.tsx, Charts.tsx ChartAeci.
# N4 (A03 cubes): physical cubes LEFT, thinking cubes RIGHT, beside where the machines' thinking work appears (voxelWorld.ts thinkX0).
# Film audit (docs/audit_reuse_network.md; no clip reused, network motif only where it is the signature):
#   A13: the ink web under Claude's share line -> a task log (lanes of task strips in the minds' inks) (Charts.tsx drawLog).
#   A14: a14_wafer.mp4 (= Part Four's wafer) -> A14-chips, a real photo: NASA's Discover supercomputer aisle (NASA/Pat Izzo, public
#        domain; public/sectionA/a14_discover_nasa.jpg), slow push. a14_campus.mp4 kept.
#   A15: the AI's mind face -> a machine-cool face with a pace sweep; its output web -> the task log (speeds up with the pace).
#   A16: a16_hall.mp4 (= the B6-B7 hall) -> A16-copies, a code field of chips that fill with copies (Chips.tsx). A11, A17 keep the web.
# Bundle-free render of the Part One preview entry src/p1/entry.tsx (same SECTION-A). Expected: 3497 frames (24 fps).
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=/home/user/Dawn/renders/P1; mkdir -p "$OUT"
RAW="$OUT/_SECTION-A_v09_raw.mp4"
bash /home/user/Dawn/render_queue/cpu_gate.sh
npx remotion render src/p1/entry.tsx SECTION-A "$RAW" --concurrency 4 --gl=swangle --browser-executable=$BR --log=error
bash /home/user/Dawn/render_queue/cpu_gate.sh
ffmpeg -y -v error -i "$RAW" -map 0:v:0 -map 0:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT/SECTION-A_v09.mp4"
rm -f "$RAW"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 "$OUT/SECTION-A_v09.mp4"
echo "renders/P1/SECTION-A_v09.mp4"
# frame-count check: the render must be 145.727 s long (ffprobe csv lines can end in a comma: strip it)
python3 -c "import subprocess,sys;o=subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=duration','-of','csv=p=0','/home/user/Dawn/renders/P1/SECTION-A_v09.mp4'],capture_output=True,text=True).stdout;d=float(o.strip().splitlines()[0].strip().rstrip(','));print('video',d);sys.exit(abs(d-145.7267)>0.05)"
