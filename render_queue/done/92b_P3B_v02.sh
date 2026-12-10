#!/bin/bash
# P3B v02 (Part Three L75-L87, Part time 201.612 s = start of L75 -> end of L87 + 2 s tail; 261.18 s, 6268 frames): picture + VO.
# VO v5: L65 re-recorded (+5.93 s), so L75-L87 all start 5.93 s later; P3B_START now reads L75 from vo/P3/lines.json (its shot
# times are L75-relative and unchanged). Renders the picture from motion/src/p3b/entry.tsx (P3B-only entry: the full Root bundle
# throws on SECTION-A L25 cues), muted, --gl=swangle for the parallax stills; then muxes the VO lines in at their lines.json
# starts minus the L75 start. Output: renders/P3/P3B_v02.mp4
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
PIC=renders/P3/_P3B_v02_picture.mp4; OUT=renders/P3/P3B_v02.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p renders/P3
N=$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of default=nw=1:nk=1 $PIC 2>/dev/null || echo 0)
if [ "$N" != "6268" ]; then
  T=$(mktemp -d); cd $ROOT/motion
  bash $ROOT/render_queue/cpu_gate.sh
  # slim public dir (hardlinks, no extra disk): the bundle copies only what P3B reads, not all 3 GB of motion/public
  mkdir -p $T/public; for d in p3b parallax plates paper logos coin earth; do cp -al public/$d $T/public/; done
  npx remotion bundle src/p3b/entry.tsx --public-dir $T/public --out-dir $T/bundle --log=error
  npx remotion render $T/bundle P3B $ROOT/$PIC --concurrency 4 --muted --gl=swangle --timeout=120000 --browser-executable=$BROWSER --log=error
  cd $ROOT; rm -rf $T
  N=$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of default=nw=1:nk=1 $PIC)
  [ "$N" = "6268" ] || { echo "picture has $N frames, expected 6268"; exit 1; }
fi
bash $ROOT/render_queue/cpu_gate.sh
python3 -I - "$ROOT" "$PIC" "$OUT" <<'PY'
import json, subprocess, sys
from pathlib import Path
root, src, out = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
lines = ['L75', 'L77', 'L79', 'L81', 'L83', 'L85', 'L87']
L = {l['line']: l for l in json.load(open(root / 'vo/P3/lines.json'))['lines']}
t0 = L['L75']['start']                                   # 201.612 since VO v5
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
