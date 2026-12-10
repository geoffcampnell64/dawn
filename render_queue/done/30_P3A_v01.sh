#!/bin/bash
# P3A (Part Three L63-L73, Part time 0 -> start of L75 = 195.682 s, 4696 frames): picture + VO.
# The full 1920x1080 picture was already rendered from the current motion/src/p3a code (renders/P3/_P3A_picture.mp4,
# 4696 frames). If it is missing or incomplete, it is re-rendered here (muted); then the VO lines are muxed in at their
# vo/P3/lines.json starts (span start = Part time 0, so no offset). Output: renders/P3/P3A_v01.mp4
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
PIC=renders/P3/_P3A_picture.mp4; OUT=renders/P3/P3A_v01.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p renders/P3
N=$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of default=nw=1:nk=1 $PIC 2>/dev/null || echo 0)
if [ "$N" != "4696" ]; then
  echo "picture missing or incomplete ($N frames): rendering"
  T=$(mktemp -d); cd $ROOT/motion
  npx remotion bundle src/index.ts --out-dir $T/bundle --log=error
  npx remotion render $T/bundle P3A $ROOT/$PIC --concurrency 4 --muted --gl=swangle --timeout=120000 --browser-executable=$BROWSER --log=error
  cd $ROOT; rm -rf $T
fi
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
