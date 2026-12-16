#!/bin/bash
# Keeps this cloud session busy (so the machine is not reclaimed while idle) and the render runner alive.
# Run as a harness-tracked background task; exits after ~115 min (the tool's 2 h cap) or when the v8 master exists.
cd /home/user/Dawn || exit 1
end=$((SECONDS + 6900))
while [ $SECONDS -lt $end ]; do
  { [ -e render_queue/done/zz_FILM_v8.sh ] || [ -e render_queue/failed/zz_FILM_v8.sh ]; } && { echo "film job finished"; exit 0; }
  bash tools/ops/ensure_runner.sh >/dev/null
  sleep 60
done
echo "keeper window over; restart it"
