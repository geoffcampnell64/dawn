#!/bin/bash
# SECTION-A v07 (Geoff, 10 Dec): the cube sequence (A03-cubezone) rebuilt in the VOXEL direction (art card 4): on black, 1 voxel = 1 billion hours, closed-form Powers-of-Ten camera, big dates + timeline, no hidden cubes. Dead air fixed: L05v2 now starts 0.62 s after L03v2 ends; everything after moved 77 frames earlier (timeline.json v03).
# The VO (L03v2, L05v2 split, L07..L13) is laid in by the composition from motion/src/sectionA/timeline.json; ffmpeg remuxes it to AAC 48 kHz.
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=/home/user/Dawn/renders/P1; mkdir -p "$OUT"
RAW="$OUT/_SECTION-A_v07_raw.mp4"
npx remotion render src/index.ts SECTION-A "$RAW" --concurrency 4 --gl=swangle --browser-executable=$BR --log=error
ffmpeg -y -v error -i "$RAW" -map 0:v:0 -map 0:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT/SECTION-A_v07.mp4"
rm -f "$RAW"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 "$OUT/SECTION-A_v07.mp4"
echo "renders/P1/SECTION-A_v07.mp4"
