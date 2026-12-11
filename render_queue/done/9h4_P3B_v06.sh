#!/bin/bash
# P3B v06 (Part Three L75-L87, 274.40 s, 6586 frames): picture + VO. VO re-takes of L81 and L83 (11 Dec) + Geoff's picks:
# telehealth = options A+B combined (Telehealth.tsx: clinical UI; six records each in range, the literature streaming to PubMed's
# 36 million+, three real papers docked on her records, 18 months of history, the AI's cross-source drift -> early kidney decline,
# booked GP; docs/telehealth_options.md "Chosen: A+B"), cut from just before "By 2030" to "... there | at three" (Night follows);
# malaria chart = MEASURED Debug Fresno 2018 weekly female Ae. aegypti per trap, release vs untreated neighbourhoods, from the paper's
# Source Data (Crawford et al., Nat Biotechnol 2020; data/fresno2018.json), -95.5% = published peak two-week suppression;
# L81 BP beat on live time: readings on "Today", "about 1 in 5" on "one person in five", 1 in 2 on "half"; L83 gallery opens on
# "Expert forecasts" (title + held EXPERT FORECASTS note, no SIMULATION tag); the cut into L83 follows lines.json.
# Picture rendered muted in resumable chunks from the Part-only entry (src/p3b/entry.tsx) with a slim hardlinked public dir,
# --gl=swangle; then the VO lines L75-L87 muxed in at their vo/P3/lines.json starts minus the L75 start.
# Output: renders/P3/P3B_v06.mp4. Bundle, slim public and chunks deleted at the end.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
COMP=P3B; ENTRY=src/p3b/entry.tsx; NF=6586; CH=480
PIC=renders/P3/_${COMP}_v06_picture.mp4; OUT=renders/P3/${COMP}_v06.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v06-$HASH; B=$W/bundle; P=$W/public
mkdir -p renders/P3 $W
cd $ROOT/motion
if [ ! -f $B/index.html ]; then
  rm -rf $B $P; mkdir -p $P
  for d in p3b parallax plates paper logos coin earth; do if [ -d public/$d ]; then cp -al public/$d $P/; fi; done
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
lines = ['L75', 'L77', 'L79', 'L81', 'L83', 'L85', 'L87']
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
