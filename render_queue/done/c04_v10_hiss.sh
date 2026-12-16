#!/bin/bash
# Dawn V10 (16 Dec): V9 with the Astra B-roll hiss removed (tools/edit/hiss_trim.py -> Dawn_master_20261216_0430_v10audio.flac; evidence
# review/v10/evidence, Geoff OK'd it). Video copied from V9 as is; audio through the same true-peak limiter as V9, AAC 128 kb/s.
# Checked on the finished file: frames, size, full decode, residual room tone, loudness, and tools/qa/v10_check.py (nothing outside the
# beds changed, the hiss dropped in every bed, the difference is high-band hiss only).
set -euo pipefail
cd /home/user/Dawn/renders/FILM
ffmpeg -v error -y -i Dawn_v9.mp4 -i Dawn_master_20261216_0430_v10audio.flac -map 0:v -map 1:a -c:v copy -af "alimiter=limit=0.84:level=false:attack=1:release=50" -c:a aac -b:a 128k -movflags +faststart _Dawn_v10.mp4
N=$(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 _Dawn_v10.mp4 | tr -dc 0-9); [ "$N" = 62783 ] || { echo "frames $N"; exit 1; }
S=$(stat -c%s _Dawn_v10.mp4); [ $S -lt $((400*1048576)) ] || { echo "too big $S"; exit 1; }
ffmpeg -v error -xerror -i _Dawn_v10.mp4 -map 0 -f null - && echo "decode clean"
python3 - <<'P'
import subprocess, numpy as np
SR=48000; CH=SR*2*30
def reader(p): return subprocess.Popen(['ffmpeg','-v','error','-i',p,'-map','0:a','-f','f32le','-ac','2','-ar',str(SR),'-'],stdout=subprocess.PIPE)
a,r=reader('_Dawn_v10.mp4'),reader('_astra_room_20261216_0430.flac'); num=den=0
while True:
    x=np.frombuffer(a.stdout.read(CH*4),np.float32); y=np.frombuffer(r.stdout.read(CH*4),np.float32); n=min(len(x),len(y))
    if n==0: break
    num+=float(np.dot(x[:n].astype(np.float64),y[:n])); den+=float(np.dot(y[:n].astype(np.float64),y[:n]))
c=num/den; print('room coefficient (was 2.89 before V9):', round(c,3)); assert abs(c) < 0.1
P
ffmpeg -nostats -i _Dawn_v10.mp4 -map 0:a -af ebur128=peak=true -f null - 2>&1 | grep -A14 Summary | grep -E "I:|LRA:|Peak:"
cd /home/user/Dawn && python3 -I tools/qa/v10_check.py renders/FILM/Dawn_v9.mp4 renders/FILM/_Dawn_v10.mp4 renders/FILM/_astra_broll_20261216_0430.csv renders/FILM/Dawn_master_20261216_0430_noroom.mp4 renders/FILM/Dawn_master_20261216_0430_v10audio.flac
cd renders/FILM && mv _Dawn_v10.mp4 Dawn_v10.mp4; echo "size $S"
