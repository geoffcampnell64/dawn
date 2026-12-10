#!/bin/bash
# P5 v03 (card progression, Geoff review 3 r3-cards; docs/card_progression.md): the Part card now sits at its step of the one
# journey across the six cards (cardout/CardExit cardStage, k = 0.6: the disc half up, full morning over the Mediterranean in the cool-down). Everything else as the
# current code. Full 1920x1080 render (muted, resumable chunks), then the VO lines muxed in at their vo/P5/lines.json starts.
# Output: renders/P5/P5_v03.mp4
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
SILENT=renders/P5/_P5_v03_silent.mp4; OUT=renders/P5/P5_v03.mp4
mkdir -p renders/P5
bash $ROOT/render_queue/cpu_gate.sh
$ROOT/tools/render_chunked.sh src/index.ts P5 $ROOT/$SILENT --gl=swangle
cd $ROOT
python3 -I - "$ROOT" "$SILENT" "$OUT" "vo/P5" <<'PY'
import json, subprocess, sys
from pathlib import Path
root, src, out, vo = Path(sys.argv[1]), sys.argv[2], sys.argv[3], sys.argv[4]
t0 = 0.0
LS = json.load(open(root / vo / 'lines.json'))['lines']
cmd, flt = ['ffmpeg', '-v', 'error', '-y', '-i', src], []
for k, l in enumerate(LS):
    cmd += ['-i', str(root / vo / l['file'])]
    ms = max(0, round((l['start'] - t0) * 1000))
    flt.append(f'[{k + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[a{k}]')
flt.append(''.join(f'[a{k}]' for k in range(len(LS))) + f'amix=inputs={len(LS)}:normalize=0:dropout_transition=0,apad[vo]')
cmd += ['-filter_complex', ';'.join(flt), '-map', '0:v', '-map', '[vo]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', out]
subprocess.run(cmd, check=True); print(out)
PY
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT
