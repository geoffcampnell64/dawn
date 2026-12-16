#!/bin/bash
# One-line progress of the side jobs (16 Dec): the under-400 MB AV1 copy and the thumbnail coin-toss render.
cd /home/user/Dawn
P=$(pgrep -f libsvtav1 | head -1)
if [ -n "$P" ]; then
  for fd in /proc/$P/fd/*; do t=$(readlink $fd); case $t in *Dawn_master*) pos=$(awk '/pos/{print $2}' /proc/$P/fdinfo/$(basename $fd)); pct=$((pos*100/$(stat -Lc%s $fd)));; esac; done
  el=$(ps -o etimes= -p $P | tr -d ' '); sz=$(( $(stat -c%s renders/FILM/_Dawn_v8_small_av1.mkv 2>/dev/null || echo 0) / 1048576 ))
  echo "AV1 small copy: ${pct}% (${sz} MB so far, $((el/60)) min in)"
else
  [ -f renders/FILM/Dawn_v8_small_av1.mp4 ] && echo "AV1 small copy: done, $(( $(stat -c%s renders/FILM/_Dawn_v8_small_av1.mkv 2>/dev/null || echo 0) / 1048576 )) MB" || echo "AV1 small copy: not running"
fi
B=$(pgrep -f "coin_sprites.py" | head -1); n=$(ls renders/coin/TOSS_thumb/*.png 2>/dev/null | wc -l)
st=$( [ -n "$B" ] && ps -o stat= -p $B | grep -q T && echo paused || { [ -n "$B" ] && echo rendering || echo stopped; } )
echo "Coin toss render: $n/13 frames ($((n*100/13))%), $st"
