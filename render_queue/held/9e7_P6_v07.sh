#!/bin/bash
# P6 v07 (Part Six L121-L133, 5936 frames: L129 re-recorded 11 Dec, vo/P6 relaid, L131+ +7.836 s). Review 5 N64-N71 + G1-G7:
# film climate layer v2 PATH B (tools/climate/sim_v2.py, docs/climate_sim_v2.md): emissions rise, level off ~2033, net ~15 Gt (a third)
# at the end of 2040, CO2 peak 457 ppm in 2040; every dashed simulation line starts on the last measurement, with a small wiggle and a
# p10-p90 range band. Pinatubo photo to "stratosphere", SAGE II haze on "haze ... half a degree", P6-016 "Held" retimed (no termination
# beat; removals grow; releases scaled down step by step, illustrative inset), Pact charter on "It runs under the Pact". Card 1980->2025,
# heat-field wet-bulb map, DAC code build, G1/G2 cleanups. P6-025 (other agent) only retimed. Built for the drafted L123/L133 wording
# (labels "a third", "455"); the current L123/L133 takes still say "eighteen"/"two fifths"/"450 in 2039" until re-recorded.
# Picture rendered muted in resumable chunks from the Part-only entry, slim hardlinked public (p6 earth), --gl=swangle; VO lines muxed
# at their vo/P6/lines.json starts. Output renders/P6/P6_v07.mp4. Bundle/chunks deleted at the end.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
COMP=P6; ENTRY=src/p6/entry.tsx; NF=5936; CH=480
PIC=renders/P6/_${COMP}_v07_picture.mp4; OUT=renders/P6/${COMP}_v07.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v07-$HASH; B=$W/bundle; P=$W/public
mkdir -p renders/P6 $W
cd $ROOT/motion
if [ ! -f $B/index.html ]; then
  rm -rf $B $P; mkdir -p $P
  for d in p6 earth; do if [ -d public/$d ]; then cp -al public/$d $P/; fi; done
  bash $ROOT/render_queue/cpu_gate.sh
  npx remotion bundle $ENTRY --public-dir $P --out-dir $B --log=error
fi
: > $W/list.txt
for ((s=0; s<NF; s+=CH)); do
  e=$((s+CH-1)); [ $e -ge $NF ] && e=$((NF-1))
  f=$(printf "%s/c_%06d_%06d.mp4" $W $s $e)
  if [ ! -s $f ]; then
    bash $ROOT/render_queue/cpu_gate.sh
    npx remotion render $B $COMP $f.part.mp4 --frames=$s-$e --concurrency 4 --muted --gl=swangle --timeout=120000 --browser-executable=$BROWSER --log=error
    mv $f.part.mp4 $f
  fi
  echo "file '$f'" >> $W/list.txt
done
cd $ROOT
bash $ROOT/render_queue/cpu_gate.sh
ffmpeg -v error -y -f concat -safe 0 -i $W/list.txt -c copy $PIC
N=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of default=nw=1:nk=1 $PIC)
[ "$N" = "$NF" ] || { echo "picture has $N frames, expected $NF"; exit 1; }
bash $ROOT/render_queue/cpu_gate.sh
python3 -I - "$ROOT" "$PIC" "$OUT" <<'PY'
import json, subprocess, sys
from pathlib import Path
root, src, out = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
LS = json.load(open(root / 'vo/P6/lines.json'))['lines']
cmd, flt = ['ffmpeg', '-v', 'error', '-y', '-i', src], []
for k, l in enumerate(LS):
    cmd += ['-i', str(root / 'vo/P6' / l['file'])]
    ms = max(0, round(l['start'] * 1000))
    flt.append(f'[{k + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[a{k}]')
flt.append(''.join(f'[a{k}]' for k in range(len(LS))) + f'amix=inputs={len(LS)}:normalize=0:dropout_transition=0,apad[vo]')
cmd += ['-filter_complex', ';'.join(flt), '-map', '0:v', '-map', '[vo]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', out]
subprocess.run(cmd, check=True); print(out)
PY
# durations (ffprobe csv can end a row with a trailing comma: strip it before comparing)
DV=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 $OUT | tr -d ',' | head -1)
DA=$(ffprobe -v error -select_streams a:0 -show_entries stream=duration -of csv=p=0 $OUT | tr -d ',' | head -1)
echo "video $DV s, audio $DA s"
python3 -c "import sys; v, a = float(sys.argv[1]), float(sys.argv[2]); sys.exit(0 if abs(v - 5936 / 24) < 0.1 and a > 245.2 else 1)" "$DV" "$DA" || { echo "duration check failed"; exit 1; }
rm -rf $W $ROOT/$PIC
