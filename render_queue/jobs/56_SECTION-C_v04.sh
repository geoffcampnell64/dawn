#!/bin/bash
# Part One Section C (L29-L35) v04 (docs/plan_sectionC_v2.md option A: robots-being-built placeholder -> actuator -> power -> steel hall -> chart with spinning three.js arm + humanoid -> humanoid placeholder -> container terminal; needs --gl=swangle): full 1920x1080 render (muted, 4 cores), then the VO laid in at (line start - C start).
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
SILENT=renders/P1/_SECTION-C_silent.mp4; OUT=renders/P1/SECTION-C_v04.mp4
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
