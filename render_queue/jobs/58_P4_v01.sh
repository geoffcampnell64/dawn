#!/bin/bash
# P4 v01 (Part Four, The Engine, L89-L101; Part time 0 -> end of L101 + 2 s; composition frame 0 = Part time 0): full 1920x1080
# render (muted) of composition P4 from its own entry (motion/src/p4/entry.tsx, same component as Root.tsx's P4), then the VO
# lines muxed in at their vo/P4/lines.json starts. Output: renders/P4/P4_v01.mp4
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
SILENT=renders/P4/_P4_silent.mp4; OUT=renders/P4/P4_v01.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p renders/P4
T=$(mktemp -d); cd $ROOT/motion
npx remotion bundle src/p4/entry.tsx --out-dir $T/bundle --bundle-cache=false --log=error
npx remotion render $T/bundle P4 $ROOT/$SILENT --concurrency 4 --muted --gl=swangle --timeout=120000 --browser-executable=$BROWSER --log=error
cd $ROOT; rm -rf $T
python3 -I - "$ROOT" "$SILENT" "$OUT" <<'PY'
import json, subprocess, sys
from pathlib import Path
root, src, out = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
t0 = 0.0
LS = json.load(open(root / 'vo/P4/lines.json'))['lines']
cmd, flt = ['ffmpeg', '-v', 'error', '-y', '-i', src], []
for k, l in enumerate(LS):
    cmd += ['-i', str(root / 'vo/P4' / l['file'])]
    ms = max(0, round((l['start'] - t0) * 1000))
    flt.append(f'[{k + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[a{k}]')
flt.append(''.join(f'[a{k}]' for k in range(len(LS))) + f'amix=inputs={len(LS)}:normalize=0:dropout_transition=0,apad[vo]')
cmd += ['-filter_complex', ';'.join(flt), '-map', '0:v', '-map', '[vo]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', out]
subprocess.run(cmd, check=True); print(out)
PY
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT
