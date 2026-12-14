#!/bin/bash
# COIN-DAWN3 v01 (J3 v3, P2B -> Part Three; docs/match_cuts_20261212.md "Round 3"). HELD for Geoff's OK on
# review/match_cuts/J3_v3_dawn_into_P3.mp4. The same Blender coin (tools/coin/blender_coin.py untouched), a new light and camera
# move (tools/coin/coin_dawn3.py), 1080p, Cycles 32 samples + denoise, 66 frames (1-60 used). One Blender at a time; after COIN-DAWN.
# Then P2B re-renders with j3 = 'dawn' (the default, cardout/variant.ts) and P3A with its COIN_ENTER bloom.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
bash render_queue/cpu_gate.sh
nice -n 10 /opt/blender-5.3.1-linux-x64/blender -b -P tools/coin/blender_coin.py -P tools/coin/coin_dawn3.py -- --mode none --env 0.4 --pct 100 --samples 32
mkdir -p motion/public/p2b/coin_dawn3
for i in $(seq 1 60); do f=$(printf %04d $i); cp renders/coin/COIN-DAWN3/$f.png motion/public/p2b/coin_dawn3/$f.png; done
echo "COIN-DAWN3 frames in motion/public/p2b/coin_dawn3; queue P2B and P3A"
