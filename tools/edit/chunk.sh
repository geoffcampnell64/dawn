#!/bin/bash
# chunk.sh OUT.mp4 in1.mp4 in2.mp4 ... : join sections continuously (audio trimmed to picture, 10 ms join fades), 1080p, sized for sending (<380 MiB)
set -euo pipefail
out=$1; shift; fv=""; fa=""; n=0; ins=(); T=0
for f in "$@"; do d=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 "$f" | tr -d ',[:space:]'); ins+=(-i "$f"); T=$(python3 -c "print($T+$d)")
  fo=$(python3 -c "print(max(0.0,$d-0.010))")
  fv+="[$n:v]fps=24,format=yuv420p,setpts=PTS-STARTPTS[v$n];"
  fa+="[$n:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,apad,atrim=0:$d,asetpts=PTS-STARTPTS,afade=t=in:d=0.010,afade=t=out:st=$fo:d=0.010[a$n];"
  n=$((n+1)); done
c=""; for ((i=0;i<n;i++)); do c+="[v$i][a$i]"; done
vb=$(python3 -c "print(min(9000,int(370e6*8/$T/1000)-192))")k
nice -n 5 ffmpeg -v error -y "${ins[@]}" -filter_complex "${fv}${fa}${c}concat=n=$n:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -b:v $vb -maxrate $vb -bufsize 2M -preset fast -c:a aac -b:a 192k -movflags +faststart "$out"
ls -la "$out"
