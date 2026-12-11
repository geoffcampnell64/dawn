#!/bin/bash
# P7 v04 (Part Seven L135-L147). Changes since v03 (99d, which FAILED: its slim public lacked p5/units.jpg for P7-005a; fixed here
# by hardlinking p5/units.jpg into the slim public):
# (1) L143 far-side beat re-cut on the words with Geoff's NASA/JPL LCRT deployment animation (F21, CGI concept, fair use):
#     P7-016a DSCOVR far side 134.85-136.55 "On the far side of the Moon," -> P7-016b LCRT wires fan out across the crater
#     136.55-138.80 "shielded from Earth's radio noise," -> P7-016c the finished wire-mesh dish spanning the crater 138.80-143.25
#     "a telescope is set to listen ...". Tagged "CONCEPT" on screen; credit "Concept animation: NASA/JPL-Caltech". Replaces lusee.jpg.
# (2) L147 re-recorded ("a child born in 2026"; 31.87 s, was 30.28): the close (P7-025 newborn, P7-026 flame, P7-027 chamber,
#     the reversed burst, the coin + title) now cuts on L147 cues in src/p7/shots.tsx; newborn clip 8% slower to fill its shot.
#     Frame count = 5517 (computed below from vo/P7/lines.json; was 5479).
# (3) also carries T1 / the 2.5 s pause before L135 and the languages map (v03, never rendered) and whatever else is in src/p7.
# Picture rendered muted in resumable chunks from the Part-only entry, bundled with a slim hardlinked public (p7 earth plates burst
# + p5/units.jpg), --gl=swangle; then the VO lines muxed in at their vo/P7/lines.json starts. Output: renders/P7/P7_v04.mp4.
# Bundle/chunks deleted at the end.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
COMP=P7; ENTRY=src/p7/entry.tsx; CH=480
# P7_FRAMES = round((last line start + dur + 2.0) * 24), as in src/p7/P7.tsx
NF=$(python3 -I -c "import json; l=json.load(open('$ROOT/vo/P7/lines.json'))['lines'][-1]; print(round((l['start']+l['dur']+2.0)*24))")
PIC=renders/P7/_${COMP}_v04_picture.mp4; OUT=renders/P7/${COMP}_v04.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v04-$HASH; B=$W/bundle; P=$W/public
mkdir -p renders/P7 $W
cd $ROOT/motion
if [ ! -f $B/index.html ]; then
  rm -rf $B $P; mkdir -p $P
  for d in p7 earth plates burst; do if [ -d public/$d ]; then cp -al public/$d $P/; fi; done
  mkdir -p $P/p5 && cp -al public/p5/units.jpg $P/p5/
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
