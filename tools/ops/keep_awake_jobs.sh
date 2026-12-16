#!/bin/bash
# Keeps the cloud session busy while the side jobs run (AV1 copy, coin render); exits when neither runs, or after ~115 min.
end=$((SECONDS + 6900))
while [ $SECONDS -lt $end ]; do
  ls /home/user/Dawn/render_queue/jobs/*.sh /home/user/Dawn/render_queue/running_*.sh >/dev/null 2>&1 || pgrep -f libsvtav1 >/dev/null || pgrep -f coin_sprites.py >/dev/null || { echo "jobs finished"; exit 0; }
  bash /home/user/Dawn/tools/ops/ensure_runner.sh >/dev/null
  sleep 60
done
echo "keeper window over; restart it"
