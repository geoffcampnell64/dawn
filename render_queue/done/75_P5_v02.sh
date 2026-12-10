#!/bin/bash
# P5 (Part Five "The Hands", L103-L119, Part time 0 -> last word + 2 s, 7360 frames at 24 fps): picture + VO.
# Renders the P5 composition (motion/src/p5) muted at 1920x1080, then muxes the VO lines in at their vo/P5/lines.json
# starts (span start = Part time 0, so no offset). Output: renders/P5/P5_v02.mp4
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
PIC=renders/P5/_P5_picture.mp4; OUT=renders/P5/P5_v02.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p renders/P5
N=$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of default=nw=1:nk=1 $PIC 2>/dev/null || echo 0)
if [ "$N" != "7360" ]; then
  T=$(mktemp -d); cd $ROOT/motion
  npx remotion bundle src/index.ts --out-dir $T/bundle --log=error
  npx remotion render $T/bundle P5 $ROOT/$PIC --concurrency 4 --muted --gl=swangle --timeout=120000 --browser-executable=$BROWSER --log=error
  cd $ROOT; rm -rf $T
fi
python3 -I - "$ROOT" "$PIC" "$OUT" <<'PY'
import json, subprocess, sys
from pathlib import Path
root, src, out = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
t0 = 0.0
LL = json.load(open(root / 'vo/P5/lines.json'))['lines']
cmd, flt = ['ffmpeg', '-v', 'error', '-y', '-i', src], []
for k, l in enumerate(LL):
    cmd += ['-i', str(root / 'vo/P5' / l['file'])]
    ms = round((l['start'] - t0) * 1000)
    flt.append(f'[{k + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[a{k}]')
flt.append(''.join(f'[a{k}]' for k in range(len(LL))) + f'amix=inputs={len(LL)}:normalize=0:dropout_transition=0,apad[vo]')
cmd += ['-filter_complex', ';'.join(flt), '-map', '0:v', '-map', '[vo]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', out]
subprocess.run(cmd, check=True); print(out)
PY
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT
