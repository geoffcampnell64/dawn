#!/bin/bash
# P7 v05 (Part Seven L135-L147). Changes since v04 (clip-reuse and network audit, docs/audit_reuse_network.md, 11 Dec):
# (1) P7-005a units: a real stainless process skid (Pixabay photo 2147446, public/p7/skid.jpg) instead of P5's units.jpg (R10).
# (2) P7-007: a crowded produce market from a rooftop, Vietnam (Pixabay 42932, public/p7/market.mp4) instead of the LadislavBur
#     building-site clip from C10's shoot (S1). Ground camera, no drone (G3).
# (3) P7-026: three generations at one outdoor table (Pixabay 172667, public/p7/meal.mp4) instead of the opening's flame-cut take (R8).
# (4) P7-009a treaty / P7-010 lab / P7-011 common ground rebuilt without minds (N14; src/p7/Civic.tsx): chip trays under tamper seals,
#     inspectors swap sides and tick; a lab in building section (the film's people): one report out, the machine hall rises, thirteen
#     walk out together; statement cards with the six members' approvals, pull-out to a wall of thousands read one by one.
# Media: tools/edit/reuse_fix_media.py. Stills: review/stills/reuse_fix/P7_*.jpg. Shot boundaries unchanged.
# Picture rendered muted in resumable chunks from the Part-only entry, slim hardlinked public (p7 earth plates burst), --gl=swangle;
# then the VO lines muxed in at their vo/P7/lines.json starts. Output: renders/P7/P7_v05.mp4. Bundle/chunks deleted at the end.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
COMP=P7; ENTRY=src/p7/entry.tsx; CH=480
# P7_FRAMES = round((last line start + dur + 2.0) * 24), as in src/p7/P7.tsx
NF=$(python3 -I -c "import json; l=json.load(open('$ROOT/vo/P7/lines.json'))['lines'][-1]; print(round((l['start']+l['dur']+2.0)*24))")
PIC=renders/P7/_${COMP}_v05_picture.mp4; OUT=renders/P7/${COMP}_v05.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v05-$HASH; B=$W/bundle; P=$W/public
mkdir -p renders/P7 $W
cd $ROOT/motion
if [ ! -f $B/index.html ]; then
  rm -rf $B $P; mkdir -p $P
  for d in p7 earth plates burst; do if [ -d public/$d ]; then cp -al public/$d $P/; fi; done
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
LS = json.load(open(root / 'vo/P7/lines.json'))['lines']
cmd, flt = ['ffmpeg', '-v', 'error', '-y', '-i', src], []
for k, l in enumerate(LS):
    cmd += ['-i', str(root / 'vo/P7' / l['file'])]
    ms = max(0, round(l['start'] * 1000))
    flt.append(f'[{k + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[a{k}]')
flt.append(''.join(f'[a{k}]' for k in range(len(LS))) + f'amix=inputs={len(LS)}:normalize=0:dropout_transition=0,apad[vo]')
cmd += ['-filter_complex', ';'.join(flt), '-map', '0:v', '-map', '[vo]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', out]
subprocess.run(cmd, check=True); print(out)
PY
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT
VD=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 $OUT | head -1 | sed 's/,*$//')
python3 -I -c "import sys; d=float('$VD'); e=$NF/24; print('video', d, 'expected', e); sys.exit(abs(d-e) > 0.1)"
rm -rf $W $ROOT/$PIC
