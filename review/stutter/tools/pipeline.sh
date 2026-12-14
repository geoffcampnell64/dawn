#!/bin/bash
# Sequential, resumable measurement + media pipeline (each step skips finished outputs). Log: data/pipeline.log
D=/home/user/Dawn/review/stutter; cd /home/user/Dawn
log(){ echo "$(date +%T) $*" >> $D/data/pipeline.log; }
pgrep -f yield_to_queue.sh > /dev/null || { rm -f $D/STOP_YIELD; nohup $D/tools/yield_to_queue.sh > /dev/null 2>&1 & }
log "start"; $D/tools/scan_public.sh $D/data/public_used_files.txt >> $D/data/pipeline.log 2>&1; log "public scan done"
mkdir -p $D/data/new
for f in renders/P1/OPENING_v14_score.mp4 renders/P1/SECTION-A_v14.mp4 renders/P1/SECTION-B_v16.mp4 renders/P1/SECTION-C_v10.mp4 renders/P2/P2A_v10.mp4 renders/P2/P2B_v10.mp4 renders/P3/P3A_v12.mp4 renders/P3/P3B_v09.mp4 renders/P4/P4_v11.mp4 renders/P5/P5_v10.mp4 renders/P6/P6_v09.mp4; do
  o=$D/data/new/$(basename $f .mp4).npz; [ -s $o ] || { python3 -I $D/tools/framediff.py $f $o >> $D/data/pipeline.log 2>&1; log "measured $f"; }
done
python3 -I $D/tools/run_s24.py >> $D/data/pipeline.log 2>&1; log "s24 done"
