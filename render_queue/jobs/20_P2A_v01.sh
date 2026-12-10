#!/bin/bash
# P2A (Part Two L37-L46, Part time 0 -> 204.433 s): full 1920x1080 render (muted), then the VO lines muxed in at their
# vo/P2/lines.json starts (span start = Part time 0, so no offset). Output: renders/P2/P2A_v01.mp4
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
SILENT=renders/P2/_P2A_silent.mp4; OUT=renders/P2/P2A_v01.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p renders/P2
T=$(mktemp -d); cd $ROOT/motion
npx remotion bundle src/index.ts --out-dir $T/bundle --log=error
npx remotion render $T/bundle P2A $ROOT/$SILENT --concurrency 4 --muted --gl=swangle --timeout=120000 --browser-executable=$BROWSER --log=error
cd $ROOT; rm -rf $T
python3 -I - "$ROOT" "$SILENT" "$OUT" <<'PY'
import json, subprocess, sys
from pathlib import Path
root, src, out = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
t0, lines = 0.0, ['L37', 'L39', 'L41', 'L43', 'L45', 'L46']
L = {l['line']: l for l in json.load(open(root / 'vo/P2/lines.json'))['lines']}
cmd, flt = ['ffmpeg', '-v', 'error', '-y', '-i', src], []
for k, n in enumerate(lines):
    cmd += ['-i', str(root / 'vo/P2' / L[n]['file'])]
    ms = round((L[n]['start'] - t0) * 1000)
    flt.append(f'[{k + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[a{k}]')
flt.append(''.join(f'[a{k}]' for k in range(len(lines))) + f'amix=inputs={len(lines)}:normalize=0:dropout_transition=0,apad[vo]')
cmd += ['-filter_complex', ';'.join(flt), '-map', '0:v', '-map', '[vo]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', out]
subprocess.run(cmd, check=True); print(out)
PY
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT
