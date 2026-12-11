#!/bin/bash
# Assemble the whole film from the newest render of each section, in film order.
# Output: renders/FILM/Dawn_full_<UTC timestamp>.mp4 (1080p24) + a 960 px review proxy, and a manifest of versions used.
set -euo pipefail
cd /home/user/Dawn
OUT=renders/FILM; mkdir -p $OUT/_parts
stamp=$(date -u +%Y%m%d_%H%M)
newest(){ ls renders/$1/$2_v*.mp4 2>/dev/null | grep -v '_silent\|_picture' | sort -V | tail -1; }
order=("P1 OPENING" "P1 SECTION-A" "P1 SECTION-B" "P1 SECTION-C" "P2 P2A" "P2 P2B" "P3 P3A" "P3 P3B" "P4 P4" "P5 P5" "P6 P6" "P7 P7")
: > $OUT/_parts/list.txt; : > $OUT/manifest_$stamp.txt
for e in "${order[@]}"; do set -- $e; f=$(newest $1 $2)
  [ "$2" = OPENING ] && { s=$(ls renders/P1/OPENING_v*_score.mp4 2>/dev/null | sort -V | tail -1); [ -n "$s" ] && f=$s; }
  [ -z "$f" ] && { echo "MISSING $2" | tee -a $OUT/manifest_$stamp.txt; continue; }
  echo "$2 $f" >> $OUT/manifest_$stamp.txt
  n=$OUT/_parts/$2.mp4
  bash render_queue/cpu_gate.sh
  nice -n 5 ffmpeg -v error -y -i "$f" -vf "scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2,fps=24,format=yuv420p" -c:v libx264 -crf 18 -preset medium -c:a aac -b:a 192k -ar 48000 -ac 2 "$n"
  echo "file '$(realpath $n)'" >> $OUT/_parts/list.txt
done
ffmpeg -v error -y -f concat -safe 0 -i $OUT/_parts/list.txt -c copy $OUT/Dawn_full_$stamp.mp4
nice -n 5 ffmpeg -v error -y -i $OUT/Dawn_full_$stamp.mp4 -vf scale=960:-2 -c:v libx264 -crf 27 -preset veryfast -c:a aac -b:a 96k -movflags +faststart $OUT/Dawn_full_${stamp}_960.mp4
echo "done $OUT/Dawn_full_$stamp.mp4 $(ffprobe -v error -show_entries format=duration -of csv=p=0 $OUT/Dawn_full_$stamp.mp4 | tr -d ,) s"
