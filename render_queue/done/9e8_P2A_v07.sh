#!/bin/bash
# P2A v07 (Part Two L37-L46, 0 -> 221.883 s, 5325 frames). 11 Dec L41 re-take: two new sentences = P2-007b leaked answer (Alignment Risk
# Update p.34, 59% vs 17%, test-box creature) and P2-009b read very little (p.11, the reader under the agents' stream); L41 shots re-landed
# by word-anchored time warps, L43+ +17.92 s; lattice toy = option B (LWE); viz audit: SimTag on Stretch/Racing, captions out of the
# subtitle band (kit), Racing/lineage/approvals/handover labels lifted, Stretch hatch removed.
# Picture rendered muted in resumable chunks from the Part-only entry (src/p2a/entry.tsx), bundled with a slim hardlinked public dir
# (only what P2A reads), --gl=swangle; then the VO lines muxed in at their vo/P2/lines.json starts (span start 0.0).
# Output: renders/P2/P2A_v07.mp4. Bundle, slim public and chunks deleted at the end.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
COMP=P2A; ENTRY=src/p2a/entry.tsx; NF=5325; CH=480
PIC=renders/P2/_${COMP}_v07_picture.mp4; OUT=renders/P2/${COMP}_v07.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v07-$HASH; B=$W/bundle; P=$W/public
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
python3 -c "import sys; d=float('$DUR'); print('duration', d); sys.exit(0 if abs(d - 5325/24) < 0.2 else 1)" || { echo "output duration $DUR, expected ~221.88"; exit 1; }
rm -rf $W $ROOT/$PIC
