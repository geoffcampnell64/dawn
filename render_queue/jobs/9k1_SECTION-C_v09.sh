#!/bin/bash
# Part One Section C (L29-L35) v09 (12 Dec, film QA p1; docs/qa_review_p1.md) = v08 + QA fixes: SIMULATION tag (lib/SimTag) on Fleet from "In the simulation" (L21 promises the mark on every simulated number); source captions out of the subtitle band (G9): Actuator + Fleet top-right under the tag (kit Caption under), ArmLine/Humanoids/CostShare/Odds top-left under the title (ArmLine Cap, kit Caption top). Everything else as v08.
# v08 was: v07 (9f0) + Geoff's robot pick (11 Dec, review/watch/robots_A1|A2.mp4; docs/stadium_demos_v2.md):
# C4 is now A2 + H2: src/sectionC/ArmLine.tsx ArmLine from "more" (a real car body shop shrinks to a window while
#     the line of KUKA KR 10 R1420 arms runs to the horizon, one every 3 m, "about 15,000 km") and HumanoidsH2 from "Humanoids" (the
#     60,000-seat voxel stadium, seats fill mint) up to the C5 Unitree cut on "They". RobotsToday.tsx is no longer used.
# Geoff's note on A2: "I want all the robots to be moving ... independently": every arm now works on its own seeded task stream
#     (src/sectionC/armRig.ts: pick-and-place, machine tending, inspection, process passes, short idle waits; own speed, dwells,
#     cycle length, start point; minimum-jerk joint moves, straight approach/retract by IK). Nearest 40 arms = real KUKA meshes in
#     three.js (public/sectionC/kr10/kr10_lod.bin from tools/gen/c4_models/kr10_lod.py), further arms = the same kinematics as sticks.
#     Footage window: public/sectionC/c04_line.mp4 = two car body-shop shots from the WEF documentary on Commons (CC BY 3.0, credited in
#     the description), built by tools/edit/c04_line_media.py (replaces A2's Pixabay 141581, which is C3a's clip: no clip used twice).
# Everything else as 9f0 (v07): picture muted in resumable chunks from src/p1/entry.tsx with a slim hardlinked public (sectionC only,
# which now also holds c04_line.mp4 and kr10/), --gl=swangle (Actuator and ArmLine are three.js), then L29-L35 muxed.
# Output: renders/P1/SECTION-C_v09.mp4. Bundle, slim public and chunks deleted at the end.
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
COMP=SECTION-C; ENTRY=src/p1/entry.tsx; CH=480
PIC=renders/P1/_${COMP}_v09_picture.mp4; OUT=renders/P1/${COMP}_v09.mp4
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
[ -s motion/public/sectionC/c05_unitree.mp4 ] || { bash $ROOT/render_queue/cpu_gate.sh; python3 -I tools/edit/supplied_11dec_media.py $ROOT c05_unitree; }
# the coin clip (edit only, from COIN-TURN_v01; timed from lines.json)
bash $ROOT/render_queue/cpu_gate.sh
python3 -I tools/edit/coin_c12.py $ROOT
HASH=$(cd $ROOT/motion && find src public/sectionC/c12_coin.mp4 public/sectionC/c05_unitree.mp4 public/sectionC/c04_line.mp4 public/sectionC/kr10 -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v09-$HASH; B=$W/bundle; P=$W/public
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
