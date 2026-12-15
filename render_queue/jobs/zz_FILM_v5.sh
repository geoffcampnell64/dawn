#!/bin/bash
# Whole film v5 (15 Dec): narration re-paced (pace2.py), notes-round builds in every Part, cold-open take A + F35 office, COIN-END v04
# (Geoff's Astra coin audio). Refuses to assemble if any of these exact versions is missing. Grain pass off (as v4, for time).
set -euo pipefail
cd /home/user/Dawn
for f in renders/P1/OPENING_v17_score.mp4 renders/P1/SECTION-A_v17.mp4 renders/P1/SECTION-B_v18.mp4 renders/P1/SECTION-C_v12.mp4 \
  renders/P2/P2A_v13.mp4 renders/P2/P2B_v12.mp4 renders/P3/P3A_v14.mp4 renders/P3/P3B_v11.mp4 renders/P4/P4_v15.mp4 renders/P5/P5_v14.mp4 \
  renders/P6/P6_v12.mp4 renders/P7/P7_v13.mp4 renders/P7/COIN-END_v04.mp4; do [ -s "$f" ] || { echo "MISSING $f"; exit 1; }; done
FILM_GRAIN=0 bash tools/edit/assemble_film_v3.sh
