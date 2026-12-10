#!/bin/bash
# One render at a time. Jobs are shell scripts in render_queue/jobs/, run in filename order (NN_name.sh).
# Each job renders with all cores; finished jobs move to done/, failed ones to failed/ (log in logs/).
Q=/home/user/Dawn/render_queue
cd /home/user/Dawn
while true; do
  [ -f $Q/STOP ] && exit 0
  j=$(ls $Q/jobs/*.sh 2>/dev/null | sort | head -1)
  if [ -z "$j" ]; then sleep 20; continue; fi
  n=$(basename $j .sh); echo "$(date +%T) start $n" >> $Q/queue.log
  mv $j $Q/running_$n.sh
  if nice -n 5 bash $Q/running_$n.sh > $Q/logs/$n.log 2>&1; then
    mv $Q/running_$n.sh $Q/done/$n.sh; echo "$(date +%T) done  $n" >> $Q/queue.log
  else
    mv $Q/running_$n.sh $Q/failed/$n.sh; echo "$(date +%T) FAIL  $n" >> $Q/queue.log
  fi
done
