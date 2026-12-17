#!/bin/bash
# V12 fix (Geoff note 57, corrected): the stalled word in "Superintelligent climate models" (L129, 37:19) replaced; 36:13 back to its original take.
# Dawn V12 audio (Geoff's 50 notes on V11): frame-exact events, the V12 layers, voice margins, B-roll mute, the tamed master, the limiter.
set -euo pipefail
cd /home/user/Dawn
S=renders/FILM/v12_stems
# (events unchanged)
python3 -I tools/edit/v12_mix.py
python3 -I tools/edit/v11_voice_margin.py $S/V12_sec.flac $S/V12_astra.flac $S/V12_astra_m.flac 8
python3 -I tools/edit/v11_broll_mute.py $S/V12_astra_m.flac $S/V12_astra_mb.flac
python3 -I tools/edit/v11_voice_margin.py $S/V12_sec.flac $S/V12_scene.flac $S/V12_scene_m.flac 10
python3 -I tools/edit/v12_master.py
ffmpeg -v error -y -i $S/V12_mix_prenorm.flac -af "volume=9.0dB,alimiter=limit=0.75:level=false:attack=5:release=80:asc=1:latency=1" -c:a flac -sample_fmt s32 $S/V12_mix_final.flac
ffmpeg -nostats -i $S/V12_mix_final.flac -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary | grep -E "I:|LRA:|Peak:"
rm -f $S/V12_astra_m.flac
cd /home/user/Dawn/renders/FILM
ffmpeg -v error -y -i Dawn_v12_picture.mp4 -i v12_stems/V12_mix_final.flac -map 0:v -map 1:a -c:v copy -c:a aac -b:a 128k -movflags +faststart _Dawn_v12.mp4
N=$(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 _Dawn_v12.mp4 | tr -dc 0-9); [ "$N" = 62783 ] || { echo "frames $N"; exit 1; }
S=$(stat -c%s _Dawn_v12.mp4); [ $S -lt $((400*1048576)) ] || { echo "too big $S"; exit 1; }
ffmpeg -v error -xerror -i _Dawn_v12.mp4 -map 0 -f null - && echo "decode clean"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 _Dawn_v12.mp4
ffmpeg -nostats -i _Dawn_v12.mp4 -map 0:a -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary | grep -E "I:|LRA:|Peak:"
mv _Dawn_v12.mp4 Dawn_v12.mp4; echo "size $S"
