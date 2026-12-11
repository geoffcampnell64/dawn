#!/bin/bash
# P3A v06 (Part Three L63-L73, Part time 0 -> start of L75 = 201.612 s, 4839 frames; length unchanged). Geoff 11 Dec on the
# Timeline River: clunky, first-time viewer can't tell what it is, must carry useful information, solved = an obvious check mark,
# researcher-years bar is dull. docs/river_v6.md. River.tsx v06: one strand first (Goldbach: posed 1742, "open for N years"
# counting as it draws, ember figures where people made progress, "still open"), then Riemann the same way, the full river only
# on "three hundred"; drawn mint check marks (big one on "day.", one per solved strand in the burst); researcher-years = a crowd
# of 100 mathematician figures over 120 / 350 years on the same time axis vs a mint sliver since May 2026. Intro (Intro.tsx) as v05.
# Picture muted, then the VO lines muxed in at their vo/P3/lines.json starts exactly as in 98a_P3A_v05. Output: renders/P3/P3A_v06.mp4
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
PIC=renders/P3/_P3A_v06_picture.mp4; OUT=renders/P3/P3A_v06.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p renders/P3
T=$(mktemp -d); cd $ROOT/motion
bash $ROOT/render_queue/cpu_gate.sh
# slim public dir (hardlinks, no extra disk): the bundle copies only what P3A reads, not all 3 GB of motion/public
mkdir -p $T/public/sectionA; for d in p3a earth plates parallax paper logos coin; do cp -al public/$d $T/public/; done
for f in blackboard_clean.png blackboard_light_a.png a14_campus.mp4; do ln public/sectionA/$f $T/public/sectionA/; done
npx remotion bundle src/p3a/entry.tsx --public-dir $T/public --out-dir $T/bundle --log=error   # P3A-only entry: the full Root bundle throws on SECTION-A L25 cues (VO v5)
npx remotion render $T/bundle P3A $ROOT/$PIC --concurrency 4 --muted --gl=swangle --timeout=120000 --browser-executable=$BROWSER --log=error
cd $ROOT; rm -rf $T
N=$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of csv=p=0 $PIC | tr -d ',[:space:]')   # csv: strip trailing commas
[ "$N" = "4839" ] || { echo "picture has $N frames, expected 4839"; exit 1; }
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
python3 -c "import sys; d=float('$D'); sys.exit(0 if abs(d-4839/24)<0.1 else 'video duration %.3f, expected 201.625' % d)"
rm -f $ROOT/$PIC   # disk is tight: the muxed file carries the same picture
