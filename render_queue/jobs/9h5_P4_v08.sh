#!/bin/bash
# P4 v08 (r7, Geoff's decisions on v07): 030 Gain = the standard Lawson plot on LOG axes (one-off exception; every record visible,
# T-3/TFTR/JET/JT-60U/KSTAR/EAST/W7-X labelled, Q onion, simulation dot inside Q>10 + SIMULATION tag, "log scale" in the axis
# titles); 013r Robonaut -> PLACEHOLDER (humanoid robot working a full shift, footage to come); 004 = Seedream gas campus 2.5D back
# with turbine-exhaust heat shimmer + faint haze plumes in code (src/p4/Exhaust.tsx), then 004b PLACEHOLDER (close turbine-stack
# shimmer, Geoff's footage) from "and much of the American build-out"; nothing in the subtitle band. Stills review/stills/p4_r7/.
# Media: tools/edit/p4_r6_media.py · data: tools/data/p4_r6_data.py. three.js shots (004, 016, 029) need --gl=swangle (set below).
# Picture rendered muted in resumable chunks from the Part-only entry (src/p4/entry.tsx), bundled with a slim hardlinked public dir
# (p4 + earth only); then the VO lines muxed in at their vo/P4/lines.json starts.
# Output: renders/P4/P4_v08.mp4. Bundle, slim public and chunks deleted at the end.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
COMP=P4; ENTRY=src/p4/entry.tsx; CH=480
# frame count from the VO layout (last line end + 2 s), so a re-laid-out vo/P4/lines.json is picked up
NF=$(python3 -I -c "import json; l=json.load(open('vo/P4/lines.json'))['lines'][-1]; print(round((l['start'] + l['dur'] + 2) * 24))")
echo "frames: $NF"
PIC=renders/P4/_${COMP}_v08_picture.mp4; OUT=renders/P4/${COMP}_v08.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v08-$HASH; B=$W/bundle; P=$W/public
mkdir -p renders/P4 $W
cd $ROOT/motion
if [ ! -f $B/index.html ]; then
  rm -rf $B $P; mkdir -p $P
  for d in p4 earth; do if [ -d public/$d ]; then cp -al public/$d $P/; fi; done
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
LS = json.load(open(root / 'vo/P4/lines.json'))['lines']
cmd, flt = ['ffmpeg', '-v', 'error', '-y', '-i', src], []
for k, l in enumerate(LS):
    cmd += ['-i', str(root / 'vo/P4' / l['file'])]
    ms = max(0, round(l['start'] * 1000))
    flt.append(f'[{k + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[a{k}]')
flt.append(''.join(f'[a{k}]' for k in range(len(LS))) + f'amix=inputs={len(LS)}:normalize=0:dropout_transition=0,apad[vo]')
cmd += ['-filter_complex', ';'.join(flt), '-map', '0:v', '-map', '[vo]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', out]
subprocess.run(cmd, check=True); print(out)
PY
# durations: csv lines can carry a trailing comma; strip it before using the number
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT | tr -d ',' | sed 's/^\(video\|audio\)/\1 /'
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $OUT | tr -d ',\r\n ')
python3 -I -c "import sys; d=float(sys.argv[1]); n=int(sys.argv[2]); print(f'duration {d:.3f} s, picture {n/24:.3f} s'); sys.exit(0 if abs(d - n/24) < 0.2 else 1)" "$D" "$NF"
rm -rf $W $ROOT/$PIC
