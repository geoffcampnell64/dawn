#!/bin/bash
# P4 v18 (16 Dec): v8 QA F32 ITER pit time-lapse pre-slowed (sup_iter_pit_s75, rate 1, no repeated frames); re-renders only the last chunk (6240-end) and splices onto v17
# P4 v17 (16 Dec, film v8): all v8 changes (see docs/v8/CHANGES_v8.md); job copied from 9y2_P4_v16 with the version bumped
# P4 v16 (15 Dec, night): the three Commons photos land: Volvo FH Electric tractor (P4-013t) and crystalline lithium (P4-027).
# P4 v15: 15 Dec film v5: VO re-paced (pace2.py, swap 15 Dec), D1/D2/D4 script changes, notes-round builds (P1-P7), labels audit.
# P4 v14: 14 Dec re-render for film v4: chart text fixes + sparkle, film-wide visual tweaks, caption RECEDE follow-up, match cuts + the Blender exploded solar panel in Price (public/p4/solar_panel.webm, tools/blender/solar_panel.py).
# P4 v13 (14 Dec b): Geoff's F38 humanoid-in-a-warehouse clip fills P4-013r ("and robots that work a full shift"); supersedes 9n1_P4_v12.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
COMP=P4; ENTRY=src/p4/entry.tsx; CH=480
# frame count from the VO layout (last line end + 2 s), so a re-laid-out vo/P4/lines.json is picked up
NF=$(python3 -I -c "import json; l=json.load(open('vo/P4/lines.json'))['lines'][-1]; print(round((l['start'] + l['dur'] + 2) * 24))")
echo "frames: $NF"
PIC=renders/P4/_${COMP}_v18_picture.mp4; OUT=renders/P4/${COMP}_v18.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v18-$HASH; B=$W/bundle; P=$W/public
mkdir -p renders/P4 $W
cd $ROOT/motion
if [ ! -f $B/index.html ]; then
  rm -rf $B $P; mkdir -p $P
  for d in p4 earth parallax; do if [ -d public/$d ]; then cp -al public/$d $P/; fi; done
  bash $ROOT/render_queue/cpu_gate.sh
  npx remotion bundle $ENTRY --public-dir $P --out-dir $B --log=error
fi
: > $W/list.txt
ffmpeg -v error -y -i $ROOT/renders/P4/P4_v17.mp4 -map 0:v -c copy -f segment -segment_frames 6240 -reset_timestamps 1 $W/seg%d.mp4
H=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 $W/seg0.mp4 | tr -dc 0-9); [ "$H" = 6240 ] || { echo "v17 split at $H, expected 6240"; exit 1; }
echo "file '$W/seg0.mp4'" >> $W/list.txt
for ((s=6240; s<NF; s+=CH)); do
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
