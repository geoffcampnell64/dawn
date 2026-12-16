#!/bin/bash
# Under-400 MiB AV1 copy of the v8 master (16 Dec). Resumable: the video is encoded in 12 chunks of 5232 frames (about 3.6 min
# of film, ~8 min of encoding each) into renders/_chunks/AV1_small/; a chunk that already exists is skipped, so a machine restart
# or a killed run loses at most one chunk. The runner re-queues a running job after a restart (tools/ops/ensure_runner.sh).
# Video: SVT-AV1 preset 6, ~1000 kb/s VBR, 10-bit. Audio: AAC 128 kb/s, encoded once for the whole film (no seams).
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
IN=renders/FILM/Dawn_master_20261216_0430.mp4; OUT=renders/FILM/Dawn_v8_small_av1.mp4
W=renders/_chunks/AV1_small; mkdir -p $W
NF=62783; CH=5232
: > $W/list.txt
for ((k=0; k*CH<NF; k++)); do
  s=$((k*CH)); n=$CH; [ $((s+n)) -gt $NF ] && n=$((NF-s))
  f=$(printf "%s/v_%02d.mkv" $W $k)
  if [ ! -s $f ]; then
    T=$(python3 -c "print(f'{$s/24 - 0.01:.6f}')")
    nice -n 5 ffmpeg -v error -y -ss $T -i $IN -frames:v $n -an -c:v libsvtav1 -pix_fmt yuv420p10le -preset 6 -b:v 1000k \
      -svtav1-params rc=1:tune=0 $f.part.mkv
    got=$(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 $f.part.mkv | tr -dc 0-9)
    [ "$got" = "$n" ] || { echo "chunk $k has $got frames, expected $n"; exit 1; }
    mv $f.part.mkv $f; echo "$(date +%T) chunk $k done"
  fi
  echo "file '$ROOT/$f'" >> $W/list.txt
done
[ -s $W/audio.m4a ] || ffmpeg -v error -y -i $IN -vn -c:a aac -b:a 128k $W/audio.m4a
ffmpeg -v error -y -f concat -safe 0 -i $W/list.txt -i $W/audio.m4a -map 0:v -map 1:a -c copy -movflags +faststart $OUT
N=$(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 $OUT | tr -dc 0-9)
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $OUT | tr -dc 0-9.)
S=$(stat -c%s $OUT); echo "out: $N frames, ${D}s, $S bytes"
[ "$N" = "$NF" ] || { echo "frame count $N != $NF"; exit 1; }
[ $S -lt $((400*1048576)) ] || { echo "over 400 MiB"; exit 1; }
rm -rf $W
