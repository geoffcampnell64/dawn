#!/bin/bash
# Part One Section C (L29-L35) v05 (Geoff v04 review: steel hall -> actuator -> yellow robot arms (Pixabay 141581, label gone) on "the factories that make them" -> power plant on "the power" -> chart with Blender turntable loops (KUKA KR 10 arm swaying, Apptronik Apollo shifting weight; PNG sequences, no WebGL) -> humanoid placeholder -> container terminal; Actuator still three.js, needs --gl=swangle): full 1920x1080 render (muted, 4 cores), then the VO laid in at (line start - C start).
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
SILENT=renders/P1/_SECTION-C_silent.mp4; OUT=renders/P1/SECTION-C_v05.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
# C starts at the Part One time of L29 (motion/src/sectionC/SectionC.tsx)
C0=$(python3 -I -c "import json;print({l['line']:l['start'] for l in json.load(open('$ROOT/vo/P1/lines.json'))['lines']}['L29'])")
echo "C start $C0 s"
T=$(mktemp -d); cd $ROOT/motion
npx remotion bundle src/index.ts --out-dir $T/bundle --log=error
npx remotion render $T/bundle SECTION-C $ROOT/$SILENT --concurrency 4 --muted --timeout=120000 --browser-executable=$BROWSER --log=error --gl=swangle
cd $ROOT; rm -rf $T
python3 -I tools/edit/section_vo_mux.py $ROOT $SILENT $OUT $C0 L29 L31 L33 L35
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT
