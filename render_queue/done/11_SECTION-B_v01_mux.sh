#!/bin/bash
# Part One Section B (L19-L27): wait for the silent render started by the Section B builder, then lay the VO under it.
# If the silent render is missing or truncated once no SECTION-B render is running, re-render it here (muted, 4 cores).
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
SILENT=renders/P1/_SECTION-B_silent.mp4; OUT=renders/P1/SECTION-B_v01.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
# B starts at the Part One time of L19 and ends at L29 (motion/src/sectionB/SectionB.tsx)
read B0 NFR < <(python3 -I -c "import json;L={l['line']:l['start'] for l in json.load(open('$ROOT/vo/P1/lines.json'))['lines']};print(L['L19'],round((L['L29']-L['L19'])*24))")
echo "B start $B0 s, $NFR frames"
while [ ! -f $SILENT ] || pgrep -f "node_modules/.bin/remotion render.*SECTION-B" >/dev/null; do sleep 30; done
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $SILENT 2>/dev/null || echo 0)
if ! python3 -I -c "import sys; sys.exit(0 if float('${dur:-0}' or 0) >= ($NFR - 1) / 24 else 1)"; then
  echo "silent render missing or truncated (duration ${dur:-none}); rendering it now"
  T=$(mktemp -d); cd $ROOT/motion
  npx remotion bundle src/index.ts --out-dir $T/bundle --log=error
  npx remotion render $T/bundle SECTION-B $ROOT/$SILENT --concurrency 4 --muted --timeout=120000 --browser-executable=$BROWSER --log=error
  cd $ROOT; rm -rf $T
fi
python3 -I tools/edit/section_vo_mux.py $ROOT $SILENT $OUT $B0 L19 L21 L23 L25 L27
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT
