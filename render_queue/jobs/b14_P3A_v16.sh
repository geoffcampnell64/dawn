#!/bin/bash
# P3A v16 (16 Dec): QA F05 River label jump fix; re-renders frames 0-653 only and splices onto v15 from its keyframe at 654
# P3A v15 (16 Dec, film v8): all v8 changes (see docs/v8/CHANGES_v8.md); job copied from 9w5_P3A_v14 with the version bumped
# P3A v14: 15 Dec film v5: VO re-paced (pace2.py, swap 15 Dec), D1/D2/D4 script changes, notes-round builds (P1-P7), labels audit.
# P3A v13: 14 Dec re-render for film v4: chart text fixes + sparkle (fd80fac), film-wide visual tweaks (16173b5), match cuts, caption RECEDE follow-up + ambient clips (2e62015).
# P3A v12: paced narration (tools/vo/pace_all.py), hard-coded times warped; supersedes 9k3_P3A_v11 (renders/P3/P3A_v11.mp4).
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
PIC=renders/P3/_P3A_v16_picture.mp4; OUT=renders/P3/P3A_v16.mp4
NF=$(python3 -I -c "import json; L={l['line']: l for l in json.load(open('$ROOT/vo/P3/lines.json'))['lines']}; print(round(L['L75']['start'] * 24))")   # P3A_FRAMES (p3a/P3A.tsx)
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p renders/P3
T=$(mktemp -d); cd $ROOT/motion
bash $ROOT/render_queue/cpu_gate.sh
# slim public dir (hardlinks, no extra disk): the bundle copies only what P3A reads, not all 3 GB of motion/public
mkdir -p $T/public/sectionA; for d in p3a earth plates parallax paper logos coin; do cp -al public/$d $T/public/; done
for f in blackboard_clean.png blackboard_light_a.png a14_campus.mp4; do ln public/sectionA/$f $T/public/sectionA/; done
npx remotion bundle src/p3a/entry.tsx --public-dir $T/public --out-dir $T/bundle --log=error   # P3A-only entry: the full Root bundle throws on SECTION-A L25 cues (VO v5)
npx remotion render $T/bundle P3A $T/head.mp4 --frames=0-653 --concurrency 4 --muted --gl=swangle --timeout=120000 --browser-executable=$BROWSER --log=error
cd $ROOT
ffmpeg -v error -y -i renders/P3/P3A_v15.mp4 -map 0:v -c copy -f segment -segment_frames 654 -reset_timestamps 1 $T/seg%d.mp4
H=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of csv=p=0 $T/seg0.mp4 | tr -dc 0-9); [ "$H" = 654 ] || { echo "v15 split at $H, expected 654"; exit 1; }
printf "file '%s'\nfile '%s'\n" $T/head.mp4 $T/seg1.mp4 > $T/list.txt
ffmpeg -v error -y -f concat -safe 0 -i $T/list.txt -c copy $PIC
rm -rf $T
N=$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of csv=p=0 $PIC | tr -d ',[:space:]')   # csv: strip trailing commas
[ "$N" = "$NF" ] || { echo "picture has $N frames, expected $NF"; exit 1; }
bash $ROOT/render_queue/cpu_gate.sh
python3 -I - "$ROOT" "$PIC" "$OUT" <<'PY'
import json, subprocess, sys
from pathlib import Path
root, src, out = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
t0, lines = 0.0, ['L63', 'L65', 'L67', 'L69', 'L71', 'L73']
L = {l['line']: l for l in json.load(open(root / 'vo/P3/lines.json'))['lines']}
cmd, flt = ['ffmpeg', '-v', 'error', '-y', '-i', src], []
for k, n in enumerate(lines):
    cmd += ['-i', str(root / 'vo/P3' / L[n]['file'])]
    ms = round((L[n]['start'] - t0) * 1000)
    flt.append(f'[{k + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[a{k}]')
flt.append(''.join(f'[a{k}]' for k in range(len(lines))) + f'amix=inputs={len(lines)}:normalize=0:dropout_transition=0,apad[vo]')
cmd += ['-filter_complex', ';'.join(flt), '-map', '0:v', '-map', '[vo]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', out]
subprocess.run(cmd, check=True); print(out)
PY
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT | sed 's/,*$//'
D=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 $OUT | tr -d ',[:space:]')
python3 -c "import sys; d=float('$D'); sys.exit(0 if abs(d-$NF/24)<0.1 else 'video duration %.3f, expected %.2f' % (d, $NF/24))"
rm -f $ROOT/$PIC   # disk is tight: the muxed file carries the same picture
