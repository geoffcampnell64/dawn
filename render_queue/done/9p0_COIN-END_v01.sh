#!/bin/bash
# COIN-END v01 (the film's ending; docs/match_cuts_20261212.md "The ending"). HELD: run once renders/coin/COIN-LAND/ has all 312 frames
# (tools/coin/coin_physics.py v3, the simulated landing, 1080p). 1) the PNG frames -> motion/public/p7/coin_land.mp4 (frames 1..298 = 0 -> CUT 12.4 s; the
# handle after CUT is not used); 2) the COIN-END composition (motion/src/ending: coin in the right third, Haldane read over the spin,
# hard cut to black at 12.4 s, 2 s black); 3) sound: sfx/coin_ping_v1.mp3 on the simulated strikes: edge strike 0.888 s, the hop's landing 1.312 s (-8 dB), the next small
# hop 1.528 s (-14 dB) (sim times 0.122 / 0.228 / 0.282 s at 0.25x after the 0.4 s hold; tools/coin/sim/README.md).
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
n=$(ls renders/coin/COIN-LAND/*.png | wc -l); [ "$n" -ge 298 ] || { echo "COIN-LAND has $n frames, need 298"; exit 1; }
bash render_queue/cpu_gate.sh
ffmpeg -v error -y -framerate 24 -start_number 1 -i renders/coin/COIN-LAND/%04d.png -frames:v 298 -c:v libx264 -crf 14 -pix_fmt yuv420p motion/public/p7/coin_land.mp4
cd motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
bash $ROOT/render_queue/cpu_gate.sh
npx remotion render src/ending/entry.tsx COIN-END ../renders/P7/_COIN-END_v01_picture.mp4 --concurrency 4 --gl=swangle --browser-executable=$BR --timeout=120000 --log=error --muted
cd $ROOT
ffmpeg -v error -y -i renders/P7/_COIN-END_v01_picture.mp4 -i sfx/coin_ping_v1.mp3 -i sfx/coin_ping_v1.mp3 -i sfx/coin_ping_v1.mp3 -filter_complex \
  "[1:a]adelay=888|888,volume=1.0[p1];[2:a]adelay=1312|1312,volume=0.4[p2];[3:a]adelay=1528|1528,volume=0.2[p3];anullsrc=r=48000:cl=stereo,atrim=0:14.4[s];[s][p1][p2][p3]amix=inputs=4:normalize=0,atrim=0:14.4[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 256k -shortest renders/P7/COIN-END_v01.mp4
rm -f renders/P7/_COIN-END_v01_picture.mp4
