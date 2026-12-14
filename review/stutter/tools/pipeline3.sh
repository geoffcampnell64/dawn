#!/bin/bash
# Step 3: after pipeline2's after-stats: rescan the public clips the first scan lost, re-run new s24 jobs, refresh after-stats.
D=/home/user/Dawn/review/stutter; cd /home/user/Dawn
log(){ echo "$(date +%T) $*" >> $D/data/pipeline.log; }
until grep -q "s24 after-stats done" $D/data/pipeline.log; do sleep 30; done
$D/tools/scan_public.sh $D/data/public_used_files.txt >> $D/data/pipeline.log 2>&1; log "public rescan done"
python3 -I $D/tools/run_s24.py >> $D/data/pipeline.log 2>&1
for s in $(find motion/public -name '*_s24.mp4' -o -name '*_s24.webm' | sort); do
  o=$D/data/s24/$(echo $s | tr / _ ).npz; [ -s $o ] || python3 -I $D/tools/framediff.py $s $o < /dev/null >> $D/data/pipeline.log 2>&1
done; log "pipeline3 done"
