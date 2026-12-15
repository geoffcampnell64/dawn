#!/bin/bash
# FILM v6 (15 Dec): film v5 + the score (music/cues_v1.json; tools/edit/music_track.py at 18 dB under the voice, Geoff) +
# OPENING v18 ("By late 2028"); delivery loudness -14 LUFS / -1 dBTP (YouTube).
set -euo pipefail
cd /home/user/Dawn
MUSIC_CUES=music/cues_v1.json MUSIC_TARGET=18 LOUD_I=-14 LOUD_TP=-1 FILM_GRAIN=0 bash tools/edit/assemble_film_v3.sh
