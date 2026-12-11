#!/bin/bash
# P4 v06 (Part Four, Geoff's Review 5 notes N43-N54 + G1/G2/G4/G7, 11 Dec; stills review/stills/p4_r5/):
# 003 daylight: whole-world Blue Marble + data-centre markets -> China's 4,235 real plants (WRI GPPD) pour into one 1 TW disc
#   (China's average output) with the world's data centres as a sliver -> 17.4 one-TW discs for 2040 (today 3.5 solid, AI cool);
#   beats inside the terawatt sentence are fractions (Power.tsx SENT) so the pending L91 re-take retimes itself.
# 008 daylight area chart to 3 TW (early 2026) + 2025 electricity disc; 011 dots on a real all-Europe map (conic, Natural Earth);
# 013 battery cells (daylight) -> Volvo FH Electric photo -> Robonaut 2 photo; 014 whole-world sunlight map; 015 80 million km as
# 2,000 turns round two globes; 018 electronics footage; 019 helicopter line work (no drone); 020 real Europe-Asia HVDC map;
# 022 photonic mesh redrawn as a silicon-photonics layout; 029 realistic tokamak cross-section; no hatching/dashed outlines;
# footage/photo credits off screen (docs/description_credits.md). Media: tools/edit/p4_r5_media.py, tools/data/p4_r5_data.py.
# Picture rendered muted in resumable chunks from the Part-only entry (src/p4/entry.tsx), bundled with a slim hardlinked public dir
# (p4 + earth only), --gl=swangle; then the VO lines muxed in at their vo/P4/lines.json starts.
# Output: renders/P4/P4_v06.mp4. Bundle, slim public and chunks deleted at the end.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
COMP=P4; ENTRY=src/p4/entry.tsx; CH=480
# frame count from the VO layout (last line end + 2 s), so a re-laid-out vo/P4/lines.json is picked up
NF=$(python3 -I -c "import json; l=json.load(open('vo/P4/lines.json'))['lines'][-1]; print(round((l['start'] + l['dur'] + 2) * 24))")
echo "frames: $NF"
PIC=renders/P4/_${COMP}_v06_picture.mp4; OUT=renders/P4/${COMP}_v06.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v06-$HASH; B=$W/bundle; P=$W/public
mkdir -p renders/P4 $W
cd $ROOT/motion
if [ ! -f $B/index.html ]; then
  rm -rf $B $P; mkdir -p $P
  for d in p4 earth; do if [ -d public/$d ]; then cp -al public/$d $P/; fi; done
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
LS = json.load(open(root / 'vo/P4/lines.json'))['lines']
cmd, flt = ['ffmpeg', '-v', 'error', '-y', '-i', src], []
for k, l in enumerate(LS):
    cmd += ['-i', str(root / 'vo/P4' / l['file'])]
    ms = max(0, round(l['start'] * 1000))
    flt.append(f'[{k + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[a{k}]')
flt.append(''.join(f'[a{k}]' for k in range(len(LS))) + f'amix=inputs={len(LS)}:normalize=0:dropout_transition=0,apad[vo]')
cmd += ['-filter_complex', ';'.join(flt), '-map', '0:v', '-map', '[vo]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', out]
subprocess.run(cmd, check=True); print(out)
PY
# durations: csv lines can carry a trailing comma; strip it before using the number
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT | tr -d ',' | sed 's/^\(video\|audio\)/\1 /'
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $OUT | tr -d ',\r\n ')
python3 -I -c "import sys; d=float(sys.argv[1]); n=int(sys.argv[2]); print(f'duration {d:.3f} s, picture {n/24:.3f} s'); sys.exit(0 if abs(d - n/24) < 0.2 else 1)" "$D" "$NF"
rm -rf $W $ROOT/$PIC
