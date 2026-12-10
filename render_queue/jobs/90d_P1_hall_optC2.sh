#!/bin/bash
# Part One hall (B6-B7, L23) OPTION C2 (Geoff picked C, 10 Dec, with changes: Earth to the side in true colour, the tiled field extends outward on the pull-back, tiled halls complete) (docs/design_premise_hall_v2.md; motion/src/sectionB/Hall.tsx
# variant C, now the default): just the hall shot, L23 start -> L25 start (17.64 s), with L23 take A (vo/P1v2/L23.mp3 = L23_takeA, "Ah-moh-DAY").
# Bundles the Part One preview entry (src/p1/entry.tsx, comp HALL-C) so other Parts' work cannot break it.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=$ROOT/renders/P1; mkdir -p "$OUT"; SIL="$OUT/_hall_optC2_silent.mp4"
T=$(mktemp -d)
bash $ROOT/render_queue/cpu_gate.sh
npx remotion bundle src/p1/entry.tsx --out-dir $T/bundle --log=error
npx remotion render $T/bundle HALL-C "$SIL" --concurrency 4 --gl=swangle --muted --timeout=120000 --browser-executable=$BR --log=error
rm -rf $T
cd $ROOT
bash render_queue/cpu_gate.sh
ffmpeg -y -v error -i "$SIL" -i vo/P1v2/L23.mp3 -filter_complex "[1:a]aresample=48000,apad[a]" -map 0:v:0 -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart renders/P1/hall_optC2.mp4
rm -f "$SIL"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 renders/P1/hall_optC2.mp4
echo "renders/P1/hall_optC2.mp4"
