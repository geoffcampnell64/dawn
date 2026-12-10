#!/bin/bash
# SECTION-A v06 (Geoff, 10 Dec): A11 METR adds a live top-left readout of the task length at the line head (ticks up as the head climbs, lands on "about a week"); A17-A19 "The climb": at the limit a population of live minds blooms out from the newest generation to fill the whole area under the curve, held. Otherwise as v05 (A11 living reach, A15 pace clocks, A17-A19 climb). Timeline unchanged.
# The VO (L03v2, L05v2 split, L07..L13) is laid in by the composition from motion/src/sectionA/timeline.json; ffmpeg remuxes it to AAC 48 kHz.
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=/home/user/Dawn/renders/P1; mkdir -p "$OUT"
RAW="$OUT/_SECTION-A_v06_raw.mp4"
npx remotion render src/index.ts SECTION-A "$RAW" --concurrency 4 --gl=swangle --browser-executable=$BR --log=error
ffmpeg -y -v error -i "$RAW" -map 0:v:0 -map 0:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT/SECTION-A_v06.mp4"
rm -f "$RAW"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 "$OUT/SECTION-A_v06.mp4"
echo "renders/P1/SECTION-A_v06.mp4"
