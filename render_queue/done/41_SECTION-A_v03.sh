#!/bin/bash
# SECTION-A v03 (A13 share-of-R&D-time bars + headcount readout): L3 people shots -> A03-cubezone (one cube shot) -> A10 on. The VO (L03v2, L05v2 split for the sum hold,
# L07..L13) is laid in by the composition from motion/src/sectionA/timeline.json; ffmpeg remuxes it to AAC 48 kHz.
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=/home/user/Dawn/renders/P1; mkdir -p "$OUT"
RAW="$OUT/_SECTION-A_v03_raw.mp4"
npx remotion render src/index.ts SECTION-A "$RAW" --concurrency 4 --gl=swangle --browser-executable=$BR --log=error
ffmpeg -y -v error -i "$RAW" -map 0:v:0 -map 0:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT/SECTION-A_v03.mp4"
rm -f "$RAW"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 "$OUT/SECTION-A_v03.mp4"
echo "renders/P1/SECTION-A_v03.mp4"
