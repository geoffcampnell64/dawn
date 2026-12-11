#!/bin/bash
# P6 v05 (Part Six L121-L133, 5748 frames = vo/P6 with L133 re-recorded 11 Dec "comparable in size to", 33.959 s). Runs after 99e.
# Rock weathering rebuilt as design B "Follow the boulder" (src/p6/Weathering.tsx, docs/field_design.md): rain -> basalt hand specimen ->
# Geoff's crossed-polars thin section as a loupe with the dissolving crystal edge; ions into the delta; weathered boulder with its skin traced;
# supplied ERW crusher + rock dust under the 1 m -> 0.1 mm surface ladder (6 -> 60,000 m², 100 µm); supplied spreading aerial -> the field
# from the ISS with the boulder's 6 ha to scale -> soil close-up with Ca/Mg/K; P6-024 (Mauna Loa, other agent) to 220.05; one pull-out
# Calcite quarry/dock/farms -> globe with one year's rock (5 million km²) and the 2040-2140-2290 rule; stone bars vs all mining (range);
# P6-026b = LABELLED PLACEHOLDER for the future-operation still. Picture rendered muted in resumable chunks from the Part-only entry,
# slim hardlinked public (p6 earth), --gl=swangle; VO lines muxed at their vo/P6/lines.json starts. Output renders/P6/P6_v05.mp4.
# Bundle/chunks deleted at the end.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
COMP=P6; ENTRY=src/p6/entry.tsx; NF=5748; CH=480
PIC=renders/P6/_${COMP}_v05_picture.mp4; OUT=renders/P6/${COMP}_v05.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v05-$HASH; B=$W/bundle; P=$W/public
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
python3 -c "import sys; v, a = float(sys.argv[1]), float(sys.argv[2]); sys.exit(0 if abs(v - 5748 / 24) < 0.1 and a > 237.4 else 1)" "$DV" "$DA" || { echo "duration check failed"; exit 1; }
rm -rf $W $ROOT/$PIC
