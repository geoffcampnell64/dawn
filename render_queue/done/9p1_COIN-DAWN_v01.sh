#!/bin/bash
# COIN-DAWN v01 (J2-B v3, SECTION-C -> Part Two; docs/match_cuts_20261212.md). HELD for Geoff's OK on the preview
# (review/match_cuts/J2B_v3_rim_into_P2.mp4). The same Blender coin (tools/coin/blender_coin.py untouched) with a new light and camera
# move (tools/coin/coin_dawn.py), 1080p, Cycles 32 samples + denoise, 66 frames; frames 1-60 are used. One Blender at a time.
# Then SECTION-C re-renders with the default j2 = 'dawn' (cardout/variant.ts), and P2A with its COIN_ENTER bloom.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
bash render_queue/cpu_gate.sh
nice -n 10 /opt/blender-5.3.1-linux-x64/blender -b -P tools/coin/blender_coin.py -P tools/coin/coin_dawn.py -- --mode none --env 0.4 --pct 100 --samples 32
mkdir -p motion/public/sectionC/c12_dawn
for i in $(seq 1 60); do f=$(printf %04d $i); cp renders/coin/COIN-DAWN/$f.png motion/public/sectionC/c12_dawn/$f.png; done
echo "COIN-DAWN frames in motion/public/sectionC/c12_dawn; queue SECTION-C and P2A"
