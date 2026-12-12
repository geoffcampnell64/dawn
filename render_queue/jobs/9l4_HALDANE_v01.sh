#!/bin/bash
# HALDANE v01 (12 Dec): the closing quote card (docs/02_decisions.md: "Wells opens, Haldane closes"), never put in the film until now.
# Composition P7-HALDANE (type/TypeFrames 'haldane', 10 s): J. B. S. Haldane, Possible Worlds (1927). Silent stereo track so it joins
# the assembly like any section. Output: renders/P7/HALDANE_v01.mp4 (assembly v3 appends it after P7).
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
bash /home/user/Dawn/render_queue/cpu_gate.sh
npx remotion render src/index.ts P7-HALDANE ../renders/P7/_HALDANE_v01_picture.mp4 --concurrency 4 --gl=swangle --browser-executable=$BR --timeout=120000 --log=error --muted
cd /home/user/Dawn
ffmpeg -v error -y -i renders/P7/_HALDANE_v01_picture.mp4 -f lavfi -i anullsrc=r=48000:cl=stereo -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest renders/P7/HALDANE_v01.mp4
rm -f renders/P7/_HALDANE_v01_picture.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 renders/P7/HALDANE_v01.mp4
