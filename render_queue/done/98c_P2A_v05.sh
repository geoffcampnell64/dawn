#!/bin/bash
# P2A v05 (Part Two L37-L46, Part time 0 -> 203.963 s, 4895 frames). Novelty treatments #2 + #4 (Geoff, 10 Dec), cues = vo/P2 (VO v5/v6, unchanged for P2A):
#  - P2-003 takeoff becomes ONE continuous shot Minds -> lineage -> Minds (src/p2a/Takeoff.tsx): on "while people review" (21.63) the two
#    minds glide onto a 2027-28 time axis; a beat per phrase of L39 (review sample, drift, makers' intent, hand-down, learns it, generations
#    arriving faster with a camera pull-back, people still on gen 3, misaligned, invisible from outside, exactly what makers intend, whose
#    intentions, ideas of good); on "and the first superintelligence" (51.99) they glide back into the Minds chain; company boundary + "nobody elected".
#  - P2-011 racing = run threads (src/p2a/Threads.tsx, style 'trail'): all 10,000 real v5 NOACT runs as light trails Dec 2026 -> 2040,
#    brightness = each run's AI compute, the cut on "lost control" stops each lost run at its real loss quarter; 45% on "half".
#    Data motion/src/data/wg5_noact_threads.json (tools/data/export_wg5_threads.py).
# Picture rendered muted in resumable chunks from the Part-only entry (src/p2a/entry.tsx), bundled with a slim hardlinked public dir
# (only what P2A reads), --gl=swangle; then the VO lines muxed in at their vo/P2/lines.json starts (span start 0.0).
# Output: renders/P2/P2A_v05.mp4. Bundle, slim public and chunks deleted at the end.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
COMP=P2A; ENTRY=src/p2a/entry.tsx; NF=4895; CH=480
PIC=renders/P2/_${COMP}_v05_picture.mp4; OUT=renders/P2/${COMP}_v05.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v05-$HASH; B=$W/bundle; P=$W/public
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
python3 -c "import sys; d=float('$DUR'); print('duration', d); sys.exit(0 if abs(d - 4895/24) < 0.2 else 1)" || { echo "output duration $DUR, expected ~203.96"; exit 1; }
rm -rf $W $ROOT/$PIC
