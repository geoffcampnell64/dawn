#!/bin/bash
# keeper for film v5: restarts the runner if it dies; stops when zz_FILM_v5 is done or any job FAILs after "queued film v5 set".
Q=/home/user/Dawn/render_queue; cd $Q
while true; do
  grep -qE "(done|FAIL) +zz_FILM_v5" queue.log && exit 0
  grep -q "FAIL " <(tail -n +$(grep -n "queued film v5 set" queue.log | cut -d: -f1) queue.log) && exit 1
  if ! pgrep -f "bash render_queue/runner.sh" >/dev/null; then
    for r in running_*.sh; do [ -f "$r" ] && mv "$r" "jobs/${r#running_}"; done
    echo "$(date +%T) keeper: runner was dead, restarted" >> queue.log
    (cd /home/user/Dawn && setsid nohup bash render_queue/runner.sh >/dev/null 2>&1 < /dev/null &)
  fi
  sleep 60
done
