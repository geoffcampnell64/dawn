#!/bin/bash
# Wait until the 1-minute load average is below the limit (default 6) before a heavy step.
LIM=${1:-6}
while awk -v l="$LIM" '{exit !($1 >= l)}' /proc/loadavg; do sleep 15; done
