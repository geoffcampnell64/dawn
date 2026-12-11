#!/bin/bash
# P2B v08 (Part Two L47-L61, Part time 221.883 -> 527.258 s, 7329 frames) = v07 + batch 4 (review 7 P2B notes, 11 Dec):
# P2-021 Template + P2-023 Gate grown from the node-mind network (src/p2b/nodeTree.ts: nodes, links, cross-links re-routing,
# searches finding pathways; the encryption / biology branches clamped); P2-034 Pact = north-polar map (PactMap.tsx, all of the US
# and China; chips / models / coins flowing to the accepting countries; climate share = green slice of every hub into a climate
# panel); P2-038b clips start at their own cuts (no freeze) + new machine clip; P2-039 refinery -> desert oil field (video);
# P2-040 people's vs machines' share of all work (simulation, dashed); P2-041 dividend flows as coins and notes; P2-043 civic
# work clip (no 2.5D); P2-045 Alaska line chart + unit-square scale comparison. Media: tools/edit/p2b_r8_media.py,
# tools/edit/p2b_pact_map.py (outputs already in motion/public/p2b). Stills review/stills/p2b_r8/.
# Picture rendered muted in resumable chunks from the Part-only entry (src/p2b/entry.tsx), slim hardlinked public, --gl=swangle;
# then the VO lines muxed in at their vo/P2/lines.json starts minus the span start (the L47 start). Output: renders/P2/P2B_v08.mp4.
# Supersedes 9h6_P2B_v07 (already started when this was queued). Bundle, slim public and chunks deleted at the end.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
python3 -I tools/data/export_ims_stations.py $ROOT
COMP=P2B; ENTRY=src/p2b/entry.tsx; NF=7329; CH=480
PIC=renders/P2/_${COMP}_v08_picture.mp4; OUT=renders/P2/${COMP}_v08.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v08-$HASH; B=$W/bundle; P=$W/public
mkdir -p renders/P2 $W
cd $ROOT/motion
if [ ! -f $B/index.html ]; then
  rm -rf "${B:?}" "${P:?}"; mkdir -p $P
  for d in p2b paper earth coin logos parallax; do if [ -d public/$d ]; then cp -al public/$d $P/; fi; done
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
N=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of default=nw=1:nk=1 $PIC | tr -dc 0-9)
[ "$N" = "$NF" ] || { echo "picture has $N frames, expected $NF"; exit 1; }
bash $ROOT/render_queue/cpu_gate.sh
python3 -I - "$ROOT" "$PIC" "$OUT" <<'PY'
import json, subprocess, sys
from pathlib import Path
root, src, out = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
lines = ['L47', 'L49', 'L51', 'L53', 'L55', 'L57', 'L59', 'L61']
L = {l['line']: l for l in json.load(open(root / 'vo/P2/lines.json'))['lines']}
t0 = L['L47']['start']                        # span start (221.883 after the 11 Dec L41 re-take)
cmd, flt = ['ffmpeg', '-v', 'error', '-y', '-i', src], []
for k, n in enumerate(lines):
    cmd += ['-i', str(root / 'vo/P2' / L[n]['file'])]
    ms = max(0, round((L[n]['start'] - t0) * 1000))
    flt.append(f'[{k + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[a{k}]')
flt.append(''.join(f'[a{k}]' for k in range(len(lines))) + f'amix=inputs={len(lines)}:normalize=0:dropout_transition=0,apad[vo]')
cmd += ['-filter_complex', ';'.join(flt), '-map', '0:v', '-map', '[vo]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', out]
subprocess.run(cmd, check=True); print(out)
PY
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT | sed "s/,*$//"   # strip csv trailing commas
rm -rf "${W:?}" "${ROOT:?}/${PIC:?}"
