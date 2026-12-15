#!/bin/bash
# SECTION-C v13 (16 Dec, film v8): all v8 changes (see docs/v8/CHANGES_v8.md); job copied from 9w3_SECTION-C_v12 with the version bumped
# SECTION-C v12: 15 Dec film v5: VO re-paced (pace2.py, swap 15 Dec), D1/D2/D4 script changes, notes-round builds (P1-P7), labels audit. Blender actuator, Unitree motor clip, c01 fix.
# 14 Dec 17:45 retry: OddsStrip now draws coin/*_patina.png and an Earth texture; coin/ and earth/ added to the bundle public (v11 failed on the 404s).
# Part One Section C (L29-L35) v11 (14 Dec): as v10, re-rendered after the M2 VO change (L21 removed, L19 shorter: L29 starts 47.6 s earlier on the
# Part One timeline). Every time in Section C is a cue()/lineStart() of L29-L35, so its own cut is unchanged; supersedes 9m1_SECTION-C_v10.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
COMP=SECTION-C; ENTRY=src/p1/entry.tsx; CH=480
PIC=renders/P1/_${COMP}_v13_picture.mp4; OUT=renders/P1/${COMP}_v13.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
read C0 NF < <(python3 -I - "$ROOT" <<'PY'
import json, re, sys
root = sys.argv[1]
L = {l['line']: l['start'] for l in json.load(open(f'{root}/vo/P1/lines.json'))['lines']}
W = json.load(open(f'{root}/vo/P1/words.json'))
took = next(L['L35'] + a for t, a, b in W['L35'] if re.sub(r'[^a-z]', '', t.lower()).startswith('took'))
print(L['L29'], round((took + 1.5 - L['L29']) * 24))
PY
)
echo "C start $C0 s, $NF frames"
[ -s motion/public/sectionC/c04_line.mp4 ] || { bash $ROOT/render_queue/cpu_gate.sh; python3 -I tools/edit/c04_line_media.py $ROOT; }
# paced narration: C3b/C5/C6/C10 got longer; their sources were re-cut longer (12 Dec). Rebuild any clip still at its old length.
dur() { ffprobe -v error -show_entries format=duration -of csv=p=0 "$1" 2>/dev/null | tr -d ', \r' || echo 0; }
short() { python3 -c "import sys; sys.exit(0 if float('${1:-0}' or 0) < $2 else 1)"; }
if [ ! -s motion/public/sectionC/c05_unitree.mp4 ] || short "$(dur motion/public/sectionC/c05_unitree.mp4)" 7.0; then
  bash $ROOT/render_queue/cpu_gate.sh; python3 -I tools/edit/supplied_11dec_media.py $ROOT c05_unitree; fi
for cm in c03_power:4.75 c06_port:5.85 c10_site:6.05; do
  c=${cm%%:*}; m=${cm##*:}
  if [ ! -s motion/public/sectionC/$c.mp4 ] || short "$(dur motion/public/sectionC/$c.mp4)" $m; then
    bash $ROOT/render_queue/cpu_gate.sh; python3 -I tools/edit/sectionBC_broll.py $ROOT $c; fi
done
# the coin clip (edit only, from COIN-TURN_v01; timed from lines.json)
bash $ROOT/render_queue/cpu_gate.sh
python3 -I tools/edit/coin_c12.py $ROOT
HASH=$(cd $ROOT/motion && find src public/sectionC/c12_coin.mp4 public/sectionC/c05_unitree.mp4 public/sectionC/c04_line.mp4 public/sectionC/kr10 -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v13-$HASH; B=$W/bundle; P=$W/public
mkdir -p renders/P1 $W
cd $ROOT/motion
if [ ! -f $B/index.html ]; then
  rm -rf $B $P; mkdir -p $P
  cp -al public/sectionC public/coin public/earth public/logos public/paper public/sectionB public/parallax $P/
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
N=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 $PIC | head -n1 | tr -dc 0-9)
[ "$N" = "$NF" ] || { echo "picture has $N frames, expected $NF"; exit 1; }
bash $ROOT/render_queue/cpu_gate.sh
python3 -I tools/edit/section_vo_mux.py $ROOT $PIC $OUT $C0 L29 L31 L33 L35
# durations: ffprobe csv can end in a trailing comma; strip it before comparing
DV=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 $OUT | head -n1 | tr -d ', \r')
DA=$(ffprobe -v error -select_streams a:0 -show_entries stream=duration -of csv=p=0 $OUT | head -n1 | tr -d ', \r')
echo "video ${DV} s, audio ${DA} s"
python3 -c "import sys; v,a=float('$DV'),float('$DA'); sys.exit(0 if abs(v-a)<0.15 else 1)" || { echo "duration mismatch"; exit 1; }
rm -rf $W $ROOT/$PIC
echo $OUT
