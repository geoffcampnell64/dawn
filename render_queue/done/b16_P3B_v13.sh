#!/bin/bash
# P3B v13 (16 Dec): v8 QA F10 one blank OffthreadVideo frame (2870, EEG clip); re-renders chunk 2400-2879 and splices it into v12
# P3B v12 (16 Dec, film v8): all v8 changes (see docs/v8/CHANGES_v8.md); job copied from 9w6_P3B_v11 with the version bumped
# P3B v11: 15 Dec film v5: VO re-paced (pace2.py, swap 15 Dec), D1/D2/D4 script changes, notes-round builds (P1-P7), labels audit.
# P3B v10 (14 Dec): L88 added after L87 ("None of these cures arrives on its own. ..."), a hold on the film's coin (public/sectionC/c12_coin.mp4);
# the length runs to the end of the LAST vo/P3 line + 2 s; the VO mux includes L88; supersedes 9m3_P3B_v09.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
COMP=P3B; ENTRY=src/p3b/entry.tsx; CH=480
# P3B_FRAMES (p3b/P3B.tsx): end of the last line (L88 since 14 Dec) + 2 s tail from the L75 start, from vo/P3/lines.json
NF=$(python3 -I -c "import json; LL=json.load(open('$ROOT/vo/P3/lines.json'))['lines']; L={l['line']: l for l in LL}; E=LL[-1]; s=round((E['start'] + E['dur'] - L['L75']['start'] + 2) * 100) / 100; print(round(s * 24))")
PIC=renders/P3/_${COMP}_v13_picture.mp4; OUT=renders/P3/${COMP}_v13.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v13-$HASH; B=$W/bundle; P=$W/public
mkdir -p renders/P3 $W
cd $ROOT/motion
if [ ! -f $B/index.html ]; then
  rm -rf $B $P; mkdir -p $P
  for d in p3b parallax plates paper logos coin earth sectionC; do if [ -d public/$d ]; then cp -al public/$d $P/; fi; done
  bash $ROOT/render_queue/cpu_gate.sh
  npx remotion bundle $ENTRY --public-dir $P --out-dir $B --log=error
fi
: > $W/list.txt
ffmpeg -v error -y -i $ROOT/renders/P3/P3B_v12.mp4 -map 0:v -c copy -f segment -segment_frames 2400,2880 -reset_timestamps 1 $W/seg%d.mp4
for q in 0 1; do H=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 $W/seg$q.mp4 | tr -dc 0-9); [ "$H" = $((2400 + q * -1920)) ] || { echo "v12 seg$q has $H frames"; exit 1; }; done
echo "file '$W/seg0.mp4'" >> $W/list.txt
for ((s=2400; s<2880; s+=CH)); do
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
ffmpeg -v error -y -f concat -safe 0 -i $W/list.txt -c copy $PIC
N=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of default=nw=1:nk=1 $PIC | tr -dc 0-9)
[ "$N" = "$NF" ] || { echo "picture has $N frames, expected $NF"; exit 1; }
bash $ROOT/render_queue/cpu_gate.sh
python3 -I - "$ROOT" "$PIC" "$OUT" <<'PY'
import json, subprocess, sys
from pathlib import Path
root, src, out = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
lines = ['L75', 'L77', 'L79', 'L81', 'L83', 'L85', 'L87', 'L88']
L = {l['line']: l for l in json.load(open(root / 'vo/P3/lines.json'))['lines']}
t0 = L['L75']['start']
cmd, flt = ['ffmpeg', '-v', 'error', '-y', '-i', src], []
for k, n in enumerate(lines):
    cmd += ['-i', str(root / 'vo/P3' / L[n]['file'])]
    ms = round((L[n]['start'] - t0) * 1000)
    flt.append(f'[{k + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[a{k}]')
flt.append(''.join(f'[a{k}]' for k in range(len(lines))) + f'amix=inputs={len(lines)}:normalize=0:dropout_transition=0,apad[vo]')
cmd += ['-filter_complex', ';'.join(flt), '-map', '0:v', '-map', '[vo]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', out]
subprocess.run(cmd, check=True); print(out)
PY
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT | sed "s/,*$//"   # strip csv trailing commas
rm -rf $W $ROOT/$PIC
