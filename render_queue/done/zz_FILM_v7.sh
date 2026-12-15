#!/bin/bash
# FILM v7 (15 Dec): v6 + the corrected score (review/music/stems/music_v7.wav, built ahead by tools/edit/music_track.py at 15 dB (Geoff: louder), gentler carve
# with the safety rider: Engine v3, P2-6 v1, P4 respliced) + the light Foley (sfx/light, 720 sounds over our renders) + SECTION-B v19.
set -euo pipefail
cd /home/user/Dawn
MUSIC_CUES=music/cues_v1.json MUSIC_PRE=review/music/stems/music_v7b.wav MUSIC_TARGET=15 LIGHT_SFX=1 LOUD_I=-14 LOUD_TP=-1 FILM_GRAIN=0 bash tools/edit/assemble_film_v3.sh
