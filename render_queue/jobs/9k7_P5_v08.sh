#!/bin/bash
# P5 v08 = v07 + film QA fixes (12 Dec, docs/qa_review_p4p5.md): P5-016 Moe "oxygen out" moved off the source line, "today: pilot
# cells only" / "mid-2030s ... industrial scale" lifted from y 1000 (subtitle band) to y 858; P5-032a Debris: "decades of debris from
# earlier launches" moved low and centred (it overprinted "robots capture the big pieces"); P5-024a Lab: "precision fermentation" lands
# on "Precision" (was 1.5 s late) with a top shade so it reads on the white wall; P5-008 Lines: production lines start at y 262 so the
# top robots clear the source line. Output: renders/P5/P5_v08.mp4. Supersedes 9h7_P5_v07.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
COMP=P5; ENTRY=src/p5/entry.tsx; CH=480
# frame count from the VO layout (last line end + 2 s), so a re-laid-out vo/P5/lines.json is picked up
NF=$(python3 -I -c "import json; l=json.load(open('vo/P5/lines.json'))['lines'][-1]; print(round((l['start'] + l['dur'] + 2) * 24))")
echo "frames: $NF"
PIC=renders/P5/_${COMP}_v08_picture.mp4; OUT=renders/P5/${COMP}_v08.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v08-$HASH; B=$W/bundle; P=$W/public
mkdir -p renders/P5 $W
cd $ROOT/motion
if [ ! -f $B/index.html ]; then
  rm -rf $B $P; mkdir -p $P
  for d in p5 earth plates; do if [ -d public/$d ]; then cp -al public/$d $P/; fi; done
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
