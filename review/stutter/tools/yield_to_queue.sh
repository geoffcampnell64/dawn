#!/bin/bash
# Keeps the stutter-audit jobs out of the render queue's way: while the queue runner is waiting in cpu_gate.sh
# (load >= 6), SIGSTOP every process of ours (stopped processes do not count in the load average); SIGCONT when it is rendering.
# Ours = command line contains "flags=area,format=gray" (framediff) or "stutter_s24" (media prep). Stops itself with the file STOP_YIELD.
D=/home/user/Dawn/review/stutter
while [ ! -f $D/STOP_YIELD ]; do
  R=$(pgrep -f "render_queue/runner.sh" | head -1)
  gate=0
  if [ -n "$R" ]; then
    for g in $(pgrep -f "cpu_gate.sh"); do
      p=$g; while [ -n "$p" ] && [ "$p" -gt 1 ]; do [ "$p" = "$R" ] && { gate=1; break; }; p=$(ps -o ppid= -p $p | tr -d ' '); done
    done
  fi
  ours=$(pgrep -f "flags=area,format=gray|stutter_s24" | tr '\n' ' ')
  if [ -n "$ours" ]; then
    if [ $gate = 1 ]; then kill -STOP $ours 2>/dev/null; echo "$(date +%T) gate waiting: paused $ours" >> $D/data/yield.log
    else kill -CONT $ours 2>/dev/null; fi
  fi
  sleep 5
done
