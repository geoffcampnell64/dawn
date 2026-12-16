#!/bin/bash
# Thumbnail coin toss (16 Dec): one half turn of THE coin, tails square (frame 12 of 24) to heads square (24), every 15 deg,
# 600 px RGBA, 16 samples, lighter mesh (--grid 600). Resumable: frames already in renders/coin/TOSS_thumb are skipped.
set -euo pipefail
cd /home/user/Dawn; O=renders/coin/TOSS_thumb; mkdir -p $O
todo=$(for i in $(seq 12 24); do [ -s $O/$i.png ] || printf "%s," $i; done); todo=${todo%,}
[ -z "$todo" ] && { echo "all frames present"; exit 0; }
/opt/blender-5.3.1-linux-x64/blender -b -P tools/coin/blender_coin.py -P tools/coin/coin_sprites.py -- --mode none --env 1.0 --grid 600 \
  --px 600 --n 24 --samples 16 --elev 14 --only $todo --out $O 2>&1 | grep -E "Saved|Error" || true
n=$(ls $O/*.png | wc -l); echo "$n frames"; [ "$n" -ge 13 ]
