#!/bin/bash
# Splice repair (16 Dec, v8 QA): stream-copy splices of Remotion renders end up with broken timestamps (mixed time bases).
# Re-derive the frames from the bitstream itself (Annex B, no container timestamps), decode at 24 fps and re-encode
# near-transparently (x264 crf 12) so the picture is a clean CFR file. Usage: retime_reencode.sh IN OUT EXPECTED_FRAMES [IN2 ...]
# With several inputs, each is converted to Annex B on its own (keeps each file's own SPS/PPS) and they are joined in order.
set -euo pipefail
IN=$1; OUT=$2; NF=$3; shift 3
T=$(mktemp -d); : > $T/all.h264
for f in "$IN" "$@"; do ffmpeg -v error -y -i "$f" -map 0:v -c copy -bsf:v h264_mp4toannexb -f h264 $T/one.h264; cat $T/one.h264 >> $T/all.h264; done
nice -n 5 ffmpeg -v error -y -r 24 -f h264 -i $T/all.h264 -c:v libx264 -crf 12 -preset medium -pix_fmt yuv420p -r 24 "$OUT"
rm -rf $T
N=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$OUT" | tr -dc 0-9)
D=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$OUT" | tr -dc 0-9.)
echo "retime: $N frames, ${D}s (expected $NF)"; [ "$N" = "$NF" ] || { echo "retime: frame count $N != $NF"; exit 1; }
