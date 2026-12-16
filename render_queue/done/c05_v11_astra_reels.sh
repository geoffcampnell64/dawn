#!/bin/bash
# V11 Astra reels (16 Dec): 8 muted reels (one per Part) from Dawn_v11_picture.mp4, built by tools/astra/v11_package.py. Resumable: skips
# reels already made. Then zips each Part (reel, cues.csv, RUN_THIS_PART.txt, MASTER_PROMPT.txt) into review/astra/v11/.
set -euo pipefail
cd /home/user/Dawn/review/astra/v11
for p in 0 1 2 3 4 5 6 7; do
  [ -s part$p/reel_P$p.mp4 ] || bash part$p/encode.sh
  n=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 part$p/reel_P$p.mp4 | tr -dc 0-9); echo "P$p reel frames $n"
done
echo done
