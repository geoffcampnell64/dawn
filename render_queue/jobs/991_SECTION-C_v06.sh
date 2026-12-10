#!/bin/bash
# Part One Section C (L29-L35) v06 (Geoff review 3: opening re-ordered, cut list docs/sectionC_v06_cuts.md: steel hall on "Physical work runs on a slower clock." -> yellow robot arms (Pixabay 141581) on "Every robot has to be built ... behind it," -> actuator on "the motors ... the factories that make them" -> power plant on "and the power those factories run on" -> C4 robot models (approved, unchanged) onward as v05; Actuator is three.js, needs --gl=swangle): full 1920x1080 render (muted, 4 cores), then the VO laid in at (line start - C start).
# 10 Dec (RSI VO re-takes L07/L09/L19): L29-L35 all moved +11.835 s together; C0 and the mux offsets come from lines.json, so C still lines up (no change).
# 10 Dec (VO v5): L31/L33 re-takes: Fleet.tsx cues + numbers v5 (about 30 million 2035, nearly 1.5 billion 2040; physical crossover
# 2039.8 "around 2040"; thinking 2028); opening cut list unchanged (cues relative to L29, verified at frames 64/68/264/268).
# Bundles the Part One preview entry src/p1/entry.tsx (same SECTION-C) so other Parts' work cannot break it.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
SILENT=renders/P1/_SECTION-C_silent.mp4; OUT=renders/P1/SECTION-C_v06.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
# C starts at the Part One time of L29 (motion/src/sectionC/SectionC.tsx)
C0=$(python3 -I -c "import json;print({l['line']:l['start'] for l in json.load(open('$ROOT/vo/P1/lines.json'))['lines']}['L29'])")
echo "C start $C0 s"
T=$(mktemp -d); cd $ROOT/motion
npx remotion bundle src/p1/entry.tsx --out-dir $T/bundle --log=error
npx remotion render $T/bundle SECTION-C $ROOT/$SILENT --concurrency 4 --muted --timeout=120000 --browser-executable=$BROWSER --log=error --gl=swangle
cd $ROOT; rm -rf $T
python3 -I tools/edit/section_vo_mux.py $ROOT $SILENT $OUT $C0 L29 L31 L33 L35
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT
