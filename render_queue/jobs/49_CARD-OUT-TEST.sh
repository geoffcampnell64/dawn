#!/bin/bash
# CARD-OUT-TEST v01 (motion/src/cardout/CardOut.tsx; docs/card_out_options.md): four ways out of the Part Two card into
# P2-002 (the campus), each replaying Part Two time 2.0 -> 8.5 s (6.5 s), 26 s total. Full 1920x1080 render (muted), then the
# voice under each option at its Part-time offset: L37 (from its "The", file 1.0 s) at 0, L39 at 6.426 - 2.0 = 4.426 s,
# trimmed to 6.5 s with a 0.3 s fade so the cut-off word is soft, repeated four times. Output: renders/review/CARD-OUT-TEST_v01.mp4
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
SILENT=renders/review/_CARD-OUT-TEST_silent.mp4; OUT=renders/review/CARD-OUT-TEST_v01.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p renders/review
T=$(mktemp -d); cd $ROOT/motion
bash $ROOT/render_queue/cpu_gate.sh
npx remotion bundle src/index.ts --out-dir $T/bundle --log=error
bash $ROOT/render_queue/cpu_gate.sh
npx remotion render $T/bundle CARD-OUT-TEST $ROOT/$SILENT --concurrency 4 --muted --gl=swangle --timeout=120000 --browser-executable=$BROWSER --log=error
cd $ROOT; rm -rf $T
T0=2.0; SEG=6.5
D39=$(python3 -c "import json;L={l['line']:l for l in json.load(open('vo/P2/lines.json'))['lines']};print(round((L['L39']['start']-$T0)*1000))")
S37=$(python3 -c "print($T0-1.0)")                       # L37 starts at Part 1.0 s
bash $ROOT/render_queue/cpu_gate.sh
ffmpeg -v error -y -i $SILENT -i vo/P2/L37.mp3 -i vo/P2/L39.mp3 -filter_complex \
"[1:a]aresample=48000,aformat=channel_layouts=stereo,atrim=start=$S37,asetpts=PTS-STARTPTS[a37];\
[2:a]aresample=48000,aformat=channel_layouts=stereo,adelay=$D39|$D39[a39];\
[a37][a39]amix=inputs=2:normalize=0:dropout_transition=0,apad,atrim=0:$SEG,afade=t=out:st=$(python3 -c "print($SEG-0.3)"):d=0.3,asplit=4[s1][s2][s3][s4];\
[s1][s2][s3][s4]concat=n=4:v=0:a=1[vo]" \
  -map 0:v -map '[vo]' -c:v copy -c:a aac -b:a 256k -shortest $OUT
rm -f $SILENT
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT
