#!/bin/bash
# Put a vibe-test cue under the real picture and narration: P2A v13, 0-60 s, 720p.
# Usage: bash tools/music/preview_vibe.sh music/VIBE-C_v1.mp3 review/music/vibe_C_preview.mp4
# Mixing only: the music sits under the voice and ducks while he speaks (sidechain), rises in the gaps.
set -euo pipefail
cd "$(dirname "$0")/../.."
MUS="$1"; OUT="$2"; PIC=${PIC:-renders/P2/P2A_v13.mp4}; BED=${BED:--34}   # music level before ducking (LUFS); the voice here is about -24
mkdir -p "$(dirname "$OUT")"
ffmpeg -hide_banner -loglevel error -y -t 60 -i "$PIC" -i "$MUS" -filter_complex "
[0:a]aresample=48000,asplit=2[vo][key];
[1:a]aresample=48000,loudnorm=I=${BED}:TP=-6:LRA=11,afade=t=out:st=57:d=3[m];
[m][key]sidechaincompress=threshold=0.03:ratio=6:attack=80:release=600[md];
[vo][md]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-16:TP=-1.5[a];
[0:v]scale=1280:720[v]" -map "[v]" -map "[a]" -c:v libx264 -crf 20 -preset veryfast -c:a aac -b:a 192k "$OUT"
echo "wrote $OUT"
