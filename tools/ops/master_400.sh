#!/bin/bash
# Small copy of the v8 master that fits a 400 MiB upload: SVT-AV1 preset 6, VBR ~1000 kb/s video (10-bit), AAC 128 kb/s.
# 60 s test vs the x265 master: SSIM 0.9917 at 1085 kb/s (x265 2-pass at the same rate: 0.9913, 60% slower).
set -euo pipefail
# run detached (setsid nohup) so a tool time limit cannot kill it: 16 Dec the first run died at 97% after 2 h
cd /home/user/Dawn
IN=renders/FILM/Dawn_master_20261216_0430.mp4; OUT=renders/FILM/Dawn_v8_small_av1.mp4; MKV=renders/FILM/_Dawn_v8_small_av1.mkv
nice -n 5 ffmpeg -v error -y -i $IN -map 0:v -map 0:a -c:v libsvtav1 -pix_fmt yuv420p10le -preset 6 -b:v 1000k -svtav1-params rc=1:tune=0 \
  -c:a aac -b:a 128k $MKV   # Matroska while encoding: readable even if the job is cut off
ffmpeg -v error -y -i $MKV -c copy -movflags +faststart $OUT && rm -f $MKV
ls -la $OUT; ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets,duration -of csv=p=0 $OUT
