#!/bin/bash
# Dawn V11 (17 Dec): the V11 picture (paper glide fixed, trail and steel shots replaced; spliced AV1, no full re-encode) + the fresh V11
# mix (tools/edit/v11_mix.py: narration, music with three edits and no ducking, Astra graphics held under the voice and muted under footage,
# keepers, the ElevenLabs paper/highlighter library, Geoff's seven scene sounds). AAC 128 kb/s. Checked: frames, size, decode, loudness.
set -euo pipefail
cd /home/user/Dawn/renders/FILM
ffmpeg -v error -y -i Dawn_v11_picture.mp4 -i v11_stems/V11_mix_final.flac -map 0:v -map 1:a -c:v copy -c:a aac -b:a 128k -movflags +faststart _Dawn_v11.mp4
N=$(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 _Dawn_v11.mp4 | tr -dc 0-9); [ "$N" = 62783 ] || { echo "frames $N"; exit 1; }
S=$(stat -c%s _Dawn_v11.mp4); [ $S -lt $((400*1048576)) ] || { echo "too big $S"; exit 1; }
ffmpeg -v error -xerror -i _Dawn_v11.mp4 -map 0 -f null - && echo "decode clean"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 _Dawn_v11.mp4
ffmpeg -nostats -i _Dawn_v11.mp4 -map 0:a -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary | grep -E "I:|LRA:|Peak:"
mv _Dawn_v11.mp4 Dawn_v11.mp4; echo "size $S"
