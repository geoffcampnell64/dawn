#!/bin/bash
# Step 2 (after pipeline.sh): incoming 14 Dec footage scan + conform, after-stats of every _s24 file, then P7_v11 once it exists.
D=/home/user/Dawn/review/stutter; cd /home/user/Dawn
log(){ echo "$(date +%T) $*" >> $D/data/pipeline.log; }
while pgrep -f "tools/pipeline.sh" > /dev/null; do sleep 20; done
pgrep -f yield_to_queue.sh > /dev/null || { rm -f $D/STOP_YIELD; nohup $D/tools/yield_to_queue.sh > /dev/null 2>&1 & }
mkdir -p $D/data/incoming $D/data/s24
I=assets/broll/incoming_geoff_14dec
for f in $I/F3[1-4]_*.mp4; do case $f in *_s24.mp4) continue;; esac
  o=$D/data/incoming/$(basename $f .mp4).npz; [ -s $o ] || python3 -I $D/tools/framediff.py $f $o >> $D/data/pipeline.log 2>&1
  s=${f%.mp4}_s24.mp4; [ -s $s ] || python3 -I $D/tools/make_s24.py $f $s --mode conform >> $D/data/s24_incoming.jsonl 2>> $D/data/pipeline.log
done; log "incoming done"
for s in $(find motion/public -name '*_s24.mp4' -o -name '*_s24.webm' | sort) $(ls $I/*_s24.mp4 2>/dev/null); do
  o=$D/data/s24/$(echo $s | tr / _ ).npz; [ -s $o ] || python3 -I $D/tools/framediff.py $s $o >> $D/data/pipeline.log 2>&1
done; log "s24 after-stats done"
until grep -q "done  9m5_P7_v11" render_queue/queue.log; do sleep 60; done
f=renders/P7/P7_v11.mp4; o=$D/data/new/P7_v11.npz; [ -s $o ] || python3 -I $D/tools/framediff.py $f $o >> $D/data/pipeline.log 2>&1; log "measured $f"
