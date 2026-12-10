#!/bin/bash
# P3A v03 (Part Three L63-L73, Part time 0 -> start of L75 = 195.682 s, 4696 frames): full re-render of the picture from the
# current motion/src/p3a code (maths L65-L67: the blackboard Wall replaced by River.tsx, ART-MATHS-6 timeline river), muted, then the
# VO lines muxed in at their vo/P3/lines.json starts exactly as in 30_P3A_v01. Output: renders/P3/P3A_v03.mp4
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
PIC=renders/P3/_P3A_v03_picture.mp4; OUT=renders/P3/P3A_v03.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p renders/P3
T=$(mktemp -d); cd $ROOT/motion
npx remotion bundle src/index.ts --out-dir $T/bundle --log=error
npx remotion render $T/bundle P3A $ROOT/$PIC --concurrency 4 --muted --gl=swangle --timeout=120000 --browser-executable=$BROWSER --log=error
cd $ROOT; rm -rf $T
N=$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of default=nw=1:nk=1 $PIC)
[ "$N" = "4696" ] || { echo "picture has $N frames, expected 4696"; exit 1; }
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
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT
