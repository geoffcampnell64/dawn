#!/bin/bash
# One-line progress of the side jobs (16 Dec): the under-400 MB AV1 copy (chunked queue job c01) and the coin-toss render (c02).
cd /home/user/Dawn
W=renders/_chunks/AV1_small; done_c=$(ls $W/v_??.mkv 2>/dev/null | wc -l)
if [ -f renders/FILM/Dawn_v8_small_av1.mp4 ] && [ ! -d $W ]; then echo "AV1 small copy: done, $(( $(stat -c%s renders/FILM/Dawn_v8_small_av1.mp4) / 1048576 )) MB"
else
  cur=0; P=$(pgrep -f libsvtav1 | head -1)
  if [ -n "$P" ]; then f=$(ls -t $W/*.part.mkv 2>/dev/null | head -1); el=$(ps -o etimes= -p $P | tr -d ' '); cur=$(python3 -c "print(min(0.99, $el/480))"); fi
  python3 -c "print(f'AV1 small copy: {($done_c + $cur) / 12 * 100:.0f}% ({$done_c}/12 chunks done)')"
fi
n=$(ls renders/coin/TOSS_thumb/*.png 2>/dev/null | wc -l)
st=$(ls render_queue/running_c02* >/dev/null 2>&1 && echo rendering || { ls render_queue/jobs/c02* >/dev/null 2>&1 && echo "queued (after the AV1 copy)" || echo "not queued"; })
echo "Coin toss render: $n/13 frames ($((n*100/13))%), $st"
tail -1 render_queue/queue.log
