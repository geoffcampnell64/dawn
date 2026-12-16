#!/bin/bash
# P2B v14 (16 Dec): QA F21 Dividend opening label + fund on "national"; chunks seeded from v13 except 5280-6719
# P2B v13 (16 Dec, film v8): all v8 changes (see docs/v8/CHANGES_v8.md); job copied from 9y1_P2B_v12 with the version bumped
# P2B v12: 15 Dec film v5: VO re-paced (pace2.py, swap 15 Dec), D1/D2/D4 script changes, notes-round builds (P1-P7), labels audit. After the 1080p coin-spin plate (9y0).
# P2B v11: 14 Dec re-render for film v4: chart text fixes + sparkle (fd80fac), film-wide visual tweaks (16173b5), match cuts, caption RECEDE follow-up + ambient clips (2e62015). + J2-B/J3 coin dawn (public/sectionC/c12_dawn)
# paced narration (tools/vo/pace_all.py), hard-coded times warped; supersedes 9k3_P2B_v09.sh
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
python3 -I tools/data/export_ims_stations.py $ROOT
COMP=P2B; ENTRY=src/p2b/entry.tsx; CH=480
NF=$(python3 -I -c "import json,sys; L={l['line']: l for l in json.load(open(sys.argv[1]))['lines']}; print(int((L['L61']['start'] + L['L61']['dur'] - L['L47']['start'] + 2.0) * 24 + 0.5))" $ROOT/vo/P2/lines.json)   # = P2B_FRAMES (7702)
PIC=renders/P2/_${COMP}_v14_picture.mp4; OUT=renders/P2/${COMP}_v14.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v14-$HASH; B=$W/bundle; P=$W/public
mkdir -p renders/P2 $W
cd $ROOT/motion
if [ ! -f $B/index.html ]; then
  rm -rf "${B:?}" "${P:?}"; mkdir -p $P
  for d in p2b paper earth coin logos parallax; do if [ -d public/$d ]; then cp -al public/$d $P/; fi; done
  mkdir -p $P/sectionC; cp -al public/sectionC/c12_dawn $P/sectionC/
  bash $ROOT/render_queue/cpu_gate.sh
  npx remotion bundle $ENTRY --public-dir $P --out-dir $B --log=error
fi
: > $W/list.txt
# v14 splice: re-render only chunks 5280-6719 (P2-041 Dividend, 5738-6323); head/tail stream-copied from v13 (chunk starts are keyframes)
ffmpeg -v error -y -i $ROOT/renders/P2/P2B_v13.mp4 -map 0:v -c copy -f segment -segment_frames 5280,6720 -reset_timestamps 1 $W/seg%d.mp4
echo "file '$W/seg0.mp4'" >> $W/list.txt
for ((s=5280; s<6720; s+=CH)); do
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
echo "file '$W/seg2.mp4'" >> $W/list.txt
for q in 0 2; do ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of default=nw=1:nk=1 $W/seg$q.mp4; done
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
t0 = L['L47']['start']                        # span start (229.627 paced; 221.883 before)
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
