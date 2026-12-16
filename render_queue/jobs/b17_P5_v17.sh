#!/bin/bash
# P5 v17 (16 Dec): v8 QA F18 shipyard clip rebuilt without repeated frames (sup_hull STARTPTS fix); re-renders chunk 4800-5279 and splices it into v16
# P5 v16 (16 Dec, film v8): all v8 changes (see docs/v8/CHANGES_v8.md); job copied from 9y3_P5_v15 with the version bumped
# P5 v15 (15 Dec, night): the Commons drip-irrigation photo with its depth map (P5-026b).
# P5 v14: 15 Dec film v5: VO re-paced (pace2.py, swap 15 Dec), D1/D2/D4 script changes, notes-round builds (P1-P7), labels audit.
# P5 v13: 14 Dec re-render for film v4: chart text fixes + sparkle (fd80fac), film-wide visual tweaks (16173b5), match cuts, caption RECEDE follow-up + ambient clips (2e62015). + supplied clips (office, container robot, cultured meat), lunar launcher + chem plant clips; p6/stone_mine.jpg
# P5 v12 (14 Dec b): Geoff's office clip (P5-011), the container-unloading robot (P5-011b, "robots are still too few"), cultured meat in a pan (P5-025a2, "reaches the price of farmed meat"); supersedes 9n1_P5_v11.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
COMP=P5; ENTRY=src/p5/entry.tsx; CH=480
# frame count from the VO layout (last line end + 2 s), so a re-laid-out vo/P5/lines.json is picked up
NF=$(python3 -I -c "import json; l=json.load(open('vo/P5/lines.json'))['lines'][-1]; print(round((l['start'] + l['dur'] + 2) * 24))")
echo "frames: $NF"
PIC=renders/P5/_${COMP}_v17_picture.mp4; OUT=renders/P5/${COMP}_v17.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v17-$HASH; B=$W/bundle; P=$W/public
mkdir -p renders/P5 $W
cd $ROOT/motion
if [ ! -f $B/index.html ]; then
  rm -rf $B $P; mkdir -p $P
  for d in p5 earth plates parallax; do if [ -d public/$d ]; then cp -al public/$d $P/; fi; done
  mkdir -p $P/p6; ln public/p6/stone_mine.jpg $P/p6/stone_mine.jpg
  bash $ROOT/render_queue/cpu_gate.sh
  npx remotion bundle $ENTRY --public-dir $P --out-dir $B --log=error
fi
: > $W/list.txt
ffmpeg -v error -y -i $ROOT/renders/P5/P5_v16.mp4 -map 0:v -c copy -f segment -segment_frames 4800,5280 -reset_timestamps 1 $W/seg%d.mp4
for q in 0 1; do H=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 $W/seg$q.mp4 | tr -dc 0-9); [ "$H" = $((4800 - q * 4320)) ] || { echo "v16 seg$q has $H frames"; exit 1; }; done
echo "file '$W/seg0.mp4'" >> $W/list.txt
for ((s=4800; s<5280; s+=CH)); do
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
echo "file '$W/seg2.mp4'" >> $W/list.txt
ffmpeg -v error -y -f concat -safe 0 -i $W/list.txt -c copy $PIC
bash $ROOT/tools/ops/retime_reencode.sh $PIC $PIC.rt.mp4 $NF && mv $PIC.rt.mp4 $PIC   # splice repair (mixed time bases)
N=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of default=nw=1:nk=1 $PIC)
[ "$N" = "$NF" ] || { echo "picture has $N frames, expected $NF"; exit 1; }
bash $ROOT/render_queue/cpu_gate.sh
python3 -I - "$ROOT" "$PIC" "$OUT" <<'PY'
import json, subprocess, sys
from pathlib import Path
root, src, out = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
LS = json.load(open(root / 'vo/P5/lines.json'))['lines']
cmd, flt = ['ffmpeg', '-v', 'error', '-y', '-i', src], []
for k, l in enumerate(LS):
    cmd += ['-i', str(root / 'vo/P5' / l['file'])]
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
