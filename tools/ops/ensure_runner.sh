#!/bin/bash
# SessionStart hook (16 Dec, Geoff): after a container restart, put any interrupted render job back in the queue and start the
# render runner if it isn't running. Safe to run any time; does nothing when the runner is already up. Chunked jobs resume.
cd /home/user/Dawn 2>/dev/null || exit 0
pgrep -f render_queue/runner.sh >/dev/null && exit 0
moved=""
for r in render_queue/running_*.sh; do [ -f "$r" ] && mv "$r" "render_queue/jobs/${r#render_queue/running_}" && moved="$moved ${r#render_queue/running_}"; done
nohup render_queue/runner.sh >/dev/null 2>&1 &
echo "$(date +%H:%M) session start: runner was down, restarted${moved:+; re-queued$moved}" >> render_queue/queue.log
echo "render runner restarted${moved:+ (re-queued$moved)}"
