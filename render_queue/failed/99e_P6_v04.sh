#!/bin/bash
# P6 v04 (Part Six L121-L133, 5758 frames, current vo/P6 = VO v5). P6-024 = the curve over Mauna Loa (src/p6/Charts.tsx Ppm): NOAA GML
# photo of the observatory's air-sampling tower (public/p6/mlo_tower.jpg, public domain), the Keeling curve in its sky with 350 ppm on
# the sea horizon; measured monthly + seasonally adjusted (src/p6/data/co2_mlo.json, to Oct 2026) solid; the simulation dashed from the
# last measured month, joined smoothly to the measured trend (offset fades out by 2035), small noise + the seasonal cycle on the
# hairline, to the 2039 peak (448.5) and the fall. Everything else as P6_v03.
# Picture rendered muted in resumable chunks from the Part-only entry, bundled with a slim hardlinked public (p6 earth), --gl=swangle;
# then the VO lines muxed in at their vo/P6/lines.json starts. Output: renders/P6/P6_v04.mp4. Bundle/chunks deleted.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
COMP=P6; ENTRY=src/p6/entry.tsx; NF=5758; CH=480
PIC=renders/P6/_${COMP}_v04_picture.mp4; OUT=renders/P6/${COMP}_v04.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v04-$HASH; B=$W/bundle; P=$W/public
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
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT
rm -rf $W $ROOT/$PIC
