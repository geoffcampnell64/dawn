#!/bin/bash
# P6 v02 (opening globe: slow orbit, smoothed five-year GISTEMP frames, stepped year run; Part Six, The Home, L121-L133; Part time 0 -> end of L133 + 2 s; composition frame 0 = Part time 0): full 1920x1080
# render (muted), then the VO lines muxed in at their vo/P6/lines.json starts. Output: renders/P6/P6_v02.mp4
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
SILENT=renders/P6/_P6_silent.mp4; OUT=renders/P6/P6_v02.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p renders/P6
T=$(mktemp -d); cd $ROOT/motion
npx remotion bundle src/index.ts --out-dir $T/bundle --log=error
npx remotion render $T/bundle P6 $ROOT/$SILENT --concurrency 4 --muted --gl=swangle --timeout=120000 --browser-executable=$BROWSER --log=error
cd $ROOT; rm -rf $T
python3 -I - "$ROOT" "$SILENT" "$OUT" <<'PY'
import json, subprocess, sys
from pathlib import Path
root, src, out = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
t0 = 0.0
LS = json.load(open(root / 'vo/P6/lines.json'))['lines']
cmd, flt = ['ffmpeg', '-v', 'error', '-y', '-i', src], []
for k, l in enumerate(LS):
    cmd += ['-i', str(root / 'vo/P6' / l['file'])]
    ms = max(0, round((l['start'] - t0) * 1000))
    flt.append(f'[{k + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[a{k}]')
flt.append(''.join(f'[a{k}]' for k in range(len(LS))) + f'amix=inputs={len(LS)}:normalize=0:dropout_transition=0,apad[vo]')
cmd += ['-filter_complex', ';'.join(flt), '-map', '0:v', '-map', '[vo]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', out]
subprocess.run(cmd, check=True); print(out)
PY
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT
