#!/bin/bash
# P7-015 second half (14 Dec notes, director): Geoff's supplied sperm-whale clip (footage/supplied_1214/sperm_whale_calf.mp4;
# YouTube 5QM4fksn2Kc, "Sperm Whale Calf Introduces A New Family Member", Dominica; 2560x1350, 59.94 fps). Source 21.7-28.7 s:
# the adult swimming level with the calf below. Its burned-in subtitle sits at y ~1210-1250 (on 20.5-25.3 s and from 28.75 s),
# so the 16:9 crop takes the top 1190 rows (2116x1190 from x 60): no caption in frame at any point of the take, no logo.
# Real speed, conformed to 24 fps; P7 footage grade (colorlevels 0.04, contrast 1.04, light grain); audio dropped (the eye clip
# before it carries the real clicks). Usage: tools/edit/p7_whale_media.sh ROOT SRC -> ROOT/motion/public/p7/whale_calf_s24.mp4
ROOT=$1; SRC=${2:-/home/user/Dawn/footage/supplied_1214/sperm_whale_calf.mp4}
ffmpeg -v error -y -ss 21.7 -t 7.0 -i "$SRC" -an \
  -vf "crop=2116:1190:60:0,scale=1920:1080:flags=lanczos,fps=24,colorlevels=rimin=0.04:gimin=0.04:bimin=0.04,eq=contrast=1.04,noise=alls=3:allf=t,format=yuv420p" \
  -c:v libx264 -preset slow -crf 18 -movflags +faststart "$ROOT/motion/public/p7/whale_calf_s24.mp4"
