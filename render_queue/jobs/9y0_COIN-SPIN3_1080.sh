#!/bin/bash
# J3 coin into Part Three (Geoff 14 Dec D12, build_p3 item 2): the 1080p plate for the new spin hand-off (124 frames, ~50 s/frame).
# HELD until the VO re-pace is swapped in: the P2B coin shot must still be 185 frames (re-run tools/coin/coin_spin3.py SHOT if L61 moves).
set -euo pipefail
cd /home/user/Dawn
bash render_queue/cpu_gate.sh
/opt/blender-5.3.1-linux-x64/blender -b -P tools/coin/blender_coin.py -P tools/coin/coin_spin3.py -- --mode none --env 0.4 --pct 100 --samples 16
n=$(ls renders/coin/COIN-SPIN3/*.png | wc -l); [ "$n" -ge 124 ] || { echo "COIN-SPIN3 has $n frames"; exit 1; }
cp renders/coin/COIN-SPIN3/*.png motion/public/p2b/coin_spin3/
