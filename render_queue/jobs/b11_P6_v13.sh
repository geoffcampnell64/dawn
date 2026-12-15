#!/bin/bash
# P6 v13 (16 Dec, film v8): all v8 changes (see docs/v8/CHANGES_v8.md); job copied from 9w9_P6_v12 with the version bumped
# P6 v12: 15 Dec film v5: VO re-paced (pace2.py, swap 15 Dec), D1/D2/D4 script changes, notes-round builds (P1-P7), labels audit.
# P6 v11: 14 Dec re-render for film v4: chart text fixes + sparkle (fd80fac), film-wide visual tweaks (16173b5), match cuts, caption RECEDE follow-up + ambient clips (2e62015). + coral/fans/quarry clips
# 14 Dec: Geoff's Midjourney V9 stills in public/p6 (mj_coral, mj_dac, mj_quarry + depth maps): P6-011 coral, P6-019 fans, P6-026b quarry; supersedes 9m5_P6_v09.sh
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
COMP=P6; ENTRY=src/p6/entry.tsx; CH=480
# P6_FRAMES = round((last line start + dur + 2.0) * 24), as in src/p6/P6.tsx (paced: 6428)
NF=$(python3 -I -c "import json; l=json.load(open('$ROOT/vo/P6/lines.json'))['lines'][-1]; print(round((l['start']+l['dur']+2.0)*24))")
PIC=renders/P6/_${COMP}_v13_picture.mp4; OUT=renders/P6/${COMP}_v13.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v13-$HASH; B=$W/bundle; P=$W/public
mkdir -p renders/P6 $W
cd $ROOT/motion
if [ ! -f $B/index.html ]; then
  rm -rf $B $P; mkdir -p $P
  for d in p6 earth parallax; do if [ -d public/$d ]; then cp -al public/$d $P/; fi; done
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
python3 -c "import sys; v, a = float(sys.argv[1]), float(sys.argv[2]); sys.exit(0 if abs(v - $NF / 24) < 0.1 and a > ($NF / 24 - 2.1) else 1)" "$DV" "$DA" || { echo "duration check failed"; exit 1; }
rm -rf $W $ROOT/$PIC
