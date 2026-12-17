#!/bin/bash
# V12 picture fix (Geoff note 22): the lattice toy drawn UNDER the papers (Papers.tsx). P2A frames 3094-3415 = film 583.583-597.000 s,
# exactly two AV1 chunks of the V11 picture (keyframes at 583.583 and 597.000), re-encoded with the V11 settings and spliced by OBU copy.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT/motion
COMP=P2A; ENTRY=src/p2a/entry.tsx; W=$ROOT/renders/v12fix; B=$W/bundle; P=$W/public
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p $W; rm -rf $B $P; mkdir -p $P/sectionA
for d in p2a earth; do cp -al public/$d $P/; done
ln public/sectionA/a14_campus.mp4 $P/sectionA/a14_campus.mp4
npx remotion bundle $ENTRY --public-dir $P --out-dir $B --log=error
npx remotion render $B $COMP $W/lat_3094_3415.mp4 --frames=3094-3415 --crf=10 --concurrency 4 --muted --gl=swangle --timeout=120000 --browser-executable=$BROWSER --log=error
cd $W; V=$ROOT/renders/FILM/Dawn_v11_picture.mp4
ffmpeg -v error -y -i lat_3094_3415.mp4 -an -c:v libsvtav1 -pix_fmt yuv420p10le -preset 6 -b:v 1000k -svtav1-params rc=1:tune=0 -r 24 mid_lat.mkv
ffmpeg -v error -y -i $V -map 0:v -c copy -frames:v 14006 -f obu A.obu
ffmpeg -v error -y -i mid_lat.mkv -c copy -f obu B.obu
ffmpeg -v error -y -ss 597.0005 -i $V -map 0:v -c copy -f obu C.obu
for f in A B C; do printf "%s " $f; ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 -f obu $f.obu; done
cat A.obu B.obu C.obu > all.obu && ffmpeg -v error -y -r 24 -f obu -i all.obu -c copy -video_track_timescale 24000 picture_v12.mp4
N=$(ffprobe -v error -count_packets -select_streams v:0 -show_entries stream=nb_read_packets -of csv=p=0 picture_v12.mp4 | tr -dc 0-9); [ "$N" = 62783 ] || { echo "frames $N"; exit 1; }
ffmpeg -v error -xerror -i picture_v12.mp4 -f null - && echo "decode clean"
rm -f A.obu B.obu C.obu all.obu; rm -rf $B $P
mv picture_v12.mp4 $ROOT/renders/FILM/Dawn_v12_picture.mp4; echo "V12 picture done"
