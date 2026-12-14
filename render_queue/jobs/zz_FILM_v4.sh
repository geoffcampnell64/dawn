#!/bin/bash
# Whole film v4 (14 Dec): OPENING v16 (title +0.5 s, L2 lead 0.75), SECTION-A v16, B v17 (ruler is set), C v11, P2A v12, P2B v11 (J2-B/J3 dawn),
# P3A v13, P3B v10 (L88, medical), P4 v14 (solar panel), P5 v13 (supplied clips), P6 v11 (ambient clips), P7 v12 (CTA B + M1), COIN-END v02 (widelit quote).
# Refuses to assemble if any of these exact versions is missing (a failed section would otherwise slip in an older render).
set -euo pipefail
cd /home/user/Dawn
for f in renders/P1/OPENING_v16_score.mp4 renders/P1/SECTION-A_v16.mp4 renders/P1/SECTION-B_v17.mp4 renders/P1/SECTION-C_v11.mp4 \
  renders/P2/P2A_v12.mp4 renders/P2/P2B_v11.mp4 renders/P3/P3A_v13.mp4 renders/P3/P3B_v10.mp4 renders/P4/P4_v14.mp4 renders/P5/P5_v13.mp4 \
  renders/P6/P6_v11.mp4 renders/P7/P7_v12.mp4 renders/P7/COIN-END_v02.mp4; do [ -s "$f" ] || { echo "MISSING $f"; exit 1; }; done
FILM_GRAIN=0 bash tools/edit/assemble_film_v3.sh   # Geoff 14 Dec: skip the film grain pass this time
