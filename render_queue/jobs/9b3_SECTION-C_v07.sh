#!/bin/bash
# Part One Section C (L29-L35) v07, Geoff review 5 (docs/review5_notes.md N6-N11) + film audit R9 (no clip reuse):
# N6  "The joints alone make up roughly half ..." is its own shot (src/sectionC/CostShare.tsx: Apollo with its joints marked,
#     hairlines into a parts-bill bar that fills to roughly half), from just after "expand." to a HARD CUT into Fleet on "Once".
# N7  Fleet (c) "Robots at work": heat-body bars on one cool ramp (violet base -> blue -> teal -> mint -> ice crest) with a soft
#     haze, crest line and dashed (simulation) outline, replacing the faint teal hatching.
# N8  zoom-out: no arrow hats; 2036-2040 grow one by one and the axis follows the tallest bar, the ruler re-labels as it goes
#     (10 -> 50 -> 100 -> 500 m steps fade by spacing) and the 0-40 million view shrinks to a labelled box.
# N9  crossovers checked against VO v5 + labour.json (thinking 2028.2, physical 2039.8, 11.6 y = "about twelve years", "around
#     2040"; machines 224.6/187,700 = "about 200 by 2030"/"nearly 190,000 by 2040"); panels hold one layout (no slide), 5 px lines
#     with a glow, the lead between the curves filled warm (people ahead) / cool (machines ahead), crossings = solid rule + dot.
# N10 odds strip up from frame 0; haze of possible answers on "calculate" + "no one can calculate it precisely"; names on "people
#     running the leading labs", "among the most optimistic", marks on "estimates", haze closes onto 10-25 %; holds through "Those
#     odds are not fixed yet" (band edges loosen, "not fixed yet").
# N11 coin cuts in on "They move ...", 36 deg/s (was 27), in-betweens are a plain blend (minterpolate tore the rim near edge-on);
#     tools/edit/coin_c12.py rebuilds motion/public/sectionC/c12_coin.mp4 first (render frames 6-130 only; 163-284 are Part Two's).
# R9  C5's interim clip was a second take of C3a's Pixabay 141581: C5 is now Geoff's supplied F23 Unitree (N12; second shot,
#     23.1-26.3 s of the 2x-speed source played at real time; no logo/caption in that stretch; no on-screen credit),
#     motion/public/sectionC/c05_unitree.mp4 from tools/edit/supplied_11dec_media.py (built here if missing).
# Timing: all cues relative to lineStart('L29') (VO after the L19 re-take: C start 326.682 s, section 106.0 s = 2544 frames).
# Picture rendered muted in resumable chunks from the Part One preview entry (src/p1/entry.tsx) with a slim hardlinked public dir
# (sectionC only), --gl=swangle (Actuator is three.js); then L29-L35 muxed at their lines.json starts minus the C start.
# Output: renders/P1/SECTION-C_v07.mp4. Bundle, slim public and chunks deleted at the end.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
COMP=SECTION-C; ENTRY=src/p1/entry.tsx; CH=480
PIC=renders/P1/_${COMP}_v07_picture.mp4; OUT=renders/P1/${COMP}_v07.mp4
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
[ -s motion/public/sectionC/c05_unitree.mp4 ] || { bash $ROOT/render_queue/cpu_gate.sh; python3 -I tools/edit/supplied_11dec_media.py $ROOT c05_unitree; }
# the coin clip (edit only, from COIN-TURN_v01; timed from lines.json)
bash $ROOT/render_queue/cpu_gate.sh
python3 -I tools/edit/coin_c12.py $ROOT
HASH=$(cd $ROOT/motion && find src public/sectionC/c12_coin.mp4 public/sectionC/c05_unitree.mp4 -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v07-$HASH; B=$W/bundle; P=$W/public
mkdir -p renders/P1 $W
cd $ROOT/motion
if [ ! -f $B/index.html ]; then
  rm -rf $B $P; mkdir -p $P
  cp -al public/sectionC $P/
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
