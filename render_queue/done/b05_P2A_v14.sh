#!/bin/bash
# P2A v14 (16 Dec, film v8): all v8 changes (see docs/v8/CHANGES_v8.md); job copied from 9w4_P2A_v13 with the version bumped
# P2A v13: 15 Dec film v5: VO re-paced (pace2.py, swap 15 Dec), D1/D2/D4 script changes, notes-round builds (P1-P7), labels audit.
# P2A v12: 14 Dec re-render for film v4: chart text fixes + sparkle (fd80fac), film-wide visual tweaks (16173b5), match cuts, caption RECEDE follow-up + ambient clips (2e62015).
# P2A v11 (14 Dec): P2-019d contact card carries Geoff's USS Toledo clip F34 (public/p2a/sub_ice.mp4); otherwise as 9m2_P2A_v10 (paced narration, warped times).
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
COMP=P2A; ENTRY=src/p2a/entry.tsx; CH=480
NF=$(python3 -I -c "import json,sys; L={l['line']: l for l in json.load(open(sys.argv[1]))['lines']}; print(int(L['L47']['start'] * 24 + 0.5))" $ROOT/vo/P2/lines.json)   # = P2A_FRAMES (5511)
PIC=renders/P2/_${COMP}_v14_picture.mp4; OUT=renders/P2/${COMP}_v14.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v14-$HASH; B=$W/bundle; P=$W/public
mkdir -p renders/P2 $W
cd $ROOT/motion
if [ ! -f $B/index.html ]; then
  rm -rf $B $P; mkdir -p $P/sectionA
  for d in p2a earth; do cp -al public/$d $P/; done
  ln public/sectionA/a14_campus.mp4 $P/sectionA/a14_campus.mp4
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
N=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of default=nw=1:nk=1 $PIC | tr -d ',[:space:]')
[ "$N" = "$NF" ] || { echo "picture has $N frames, expected $NF"; exit 1; }
bash $ROOT/render_queue/cpu_gate.sh
python3 -I - "$ROOT" "$PIC" "$OUT" <<'PY'
import json, subprocess, sys
from pathlib import Path
root, src, out = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
t0, lines = 0.0, ['L37', 'L39', 'L41', 'L43', 'L45', 'L46']
L = {l['line']: l for l in json.load(open(root / 'vo/P2/lines.json'))['lines']}
cmd, flt = ['ffmpeg', '-v', 'error', '-y', '-i', src], []
for k, n in enumerate(lines):
    cmd += ['-i', str(root / 'vo/P2' / L[n]['file'])]
    ms = max(0, round((L[n]['start'] - t0) * 1000))
    flt.append(f'[{k + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[a{k}]')
flt.append(''.join(f'[a{k}]' for k in range(len(lines))) + f'amix=inputs={len(lines)}:normalize=0:dropout_transition=0,apad[vo]')
cmd += ['-filter_complex', ';'.join(flt), '-map', '0:v', '-map', '[vo]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', out]
subprocess.run(cmd, check=True); print(out)
PY
# durations: ffprobe csv rows end in a trailing comma on some builds; strip it before comparing
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $OUT | tr -d ',[:space:]')
python3 -c "import sys; d=float('$DUR'); print('duration', d); sys.exit(0 if abs(d - $NF/24) < 0.2 else 1)" || { echo "output duration $DUR, expected ~$NF/24 s"; exit 1; }
rm -rf $W $ROOT/$PIC
