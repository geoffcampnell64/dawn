#!/bin/bash
# P2B v03 (Part Two L47-L61, Part time 203.963 -> 455.343 s, 6033 frames; composition frame 0 = Part time 203.963): VO v5 retime, the span start moves from 204.433 to 203.963 (L47 and every later line -0.470 s); shots and cues are span-relative, so the picture is unchanged.
# Picture rendered (muted, chunked/resumable) from the composition's own entry (src/p2b/entry.tsx, same component as Root.tsx's P2B;
# Root currently fails to load while sectionA/voxelCam.ts awaits its L25 retime), then the VO lines muxed in at their
# vo/P2/lines.json starts minus the span start (203.963). Output: renders/P2/P2B_v03.mp4
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
PIC=renders/P2/_P2B_v03_picture.mp4; OUT=renders/P2/P2B_v03.mp4
mkdir -p renders/P2
bash $ROOT/render_queue/cpu_gate.sh
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
$ROOT/tools/render_chunked.sh src/p2b/entry.tsx P2B $ROOT/$PIC --gl=swangle
N=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of default=nw=1:nk=1 $PIC)
[ "$N" = "6033" ] || { echo "picture has $N frames, expected 6033"; exit 1; }
bash $ROOT/render_queue/cpu_gate.sh
python3 -I - "$ROOT" "$PIC" "$OUT" <<'PY'
import json, subprocess, sys
from pathlib import Path
root, src, out = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
t0, lines = 203.963, ['L47', 'L49', 'L51', 'L53', 'L55', 'L57', 'L59', 'L61']
L = {l['line']: l for l in json.load(open(root / 'vo/P2/lines.json'))['lines']}
cmd, flt = ['ffmpeg', '-v', 'error', '-y', '-i', src], []
for k, n in enumerate(lines):
    cmd += ['-i', str(root / 'vo/P2' / L[n]['file'])]
    ms = max(0, round((L[n]['start'] - t0) * 1000))
    flt.append(f'[{k + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[a{k}]')
flt.append(''.join(f'[a{k}]' for k in range(len(lines))) + f'amix=inputs={len(lines)}:normalize=0:dropout_transition=0,apad[vo]')
cmd += ['-filter_complex', ';'.join(flt), '-map', '0:v', '-map', '[vo]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', out]
subprocess.run(cmd, check=True); print(out)
PY
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT
# free disk: this job's scratch bundle and chunks (kept only if the sources changed mid-render, i.e. the hash differs)
rm -rf $ROOT/renders/_chunks/bundle-$HASH $ROOT/renders/_chunks/P2B-$HASH
