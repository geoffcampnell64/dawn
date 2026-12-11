#!/bin/bash
# P2B v05 (Part Two L47-L61, Part time 203.963 -> 490.060 s, 6866 frames). Supersedes the held 99k job.
# 11 Dec: L47 re-take ("in December 2026"): L47 cuts re-landed on its words, every shot from L49 on +1.202 s.
# Review 5 + audit: P2-021 capability tree (N30, no reused pages); P2-022b Commerce plain push (N31, no 2.5D tear);
# P2-023 rule card + steel clamps + pace dial (N32, no minds); P2-023b calendar months (no hatched bars); the Pact as a charter
# (intro / domestic / complete, no network); P2-030 evaluation panel (no minds) and P2-030c sixty-day calendar (no
# cut-and-return around the proof); P2-038b three NEW clips (no Part One reuse). Keeps L51/L53/L55 beats; the CTBT map beat
# runs on data/ims_stations.csv (317 CTBTO map facilities; US/China found by territory).
# Picture rendered muted in resumable chunks from the Part-only entry (src/p2b/entry.tsx), slim hardlinked public, --gl=swangle;
# then the VO lines muxed in at their vo/P2/lines.json starts minus the span start (203.963). Output: renders/P2/P2B_v05.mp4.
# Bundle, slim public and chunks deleted at the end.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
python3 -I tools/data/export_ims_stations.py $ROOT
COMP=P2B; ENTRY=src/p2b/entry.tsx; NF=6866; CH=480
PIC=renders/P2/_${COMP}_v05_picture.mp4; OUT=renders/P2/${COMP}_v05.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v05-$HASH; B=$W/bundle; P=$W/public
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
t0, lines = 203.963, ['L47', 'L49', 'L51', 'L53', 'L55', 'L57', 'L59', 'L61']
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
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT | sed "s/,*$//"   # strip csv trailing commas
rm -rf "${W:?}" "${ROOT:?}/${PIC:?}"
