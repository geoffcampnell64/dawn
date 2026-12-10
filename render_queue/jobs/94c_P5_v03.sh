#!/bin/bash
# P5_v03 (card progression k = 0.6 (as failed job 83) + v5 labour data: robots added per year, heavy-industry share and the 2033 robot sliver from wargame v5 Pact run 4316; VO v6: L107 re-take (+1.045 s, "nearly five hundred million a year" by 2038), L109+ shifted). Picture rendered (muted, chunked/resumable) from the Part's own entry (src/p5/entry.tsx, same component
# as Root.tsx's P5; Root may fail to load while other folders await their VO v5 retime), frame count checked (7385 frames),
# then the VO lines muxed in at their vo/P5/lines.json starts. Output: renders/P5/P5_v03.mp4
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
SILENT=renders/P5/_P5_v03_silent.mp4; OUT=renders/P5/P5_v03.mp4
mkdir -p renders/P5
bash $ROOT/render_queue/cpu_gate.sh
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
rm -rf $ROOT/renders/_chunks/bundle-$HASH          # a bundle of the same source built from another entry would lack P5
$ROOT/tools/render_chunked.sh src/p5/entry.tsx P5 $ROOT/$SILENT --gl=swangle
rm -rf $ROOT/renders/_chunks/bundle-$HASH
N=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of default=nw=1:nk=1 $SILENT)
[ "$N" = "7385" ] || { echo "picture has $N frames, expected 7385"; exit 1; }
bash $ROOT/render_queue/cpu_gate.sh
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
rm -rf $ROOT/renders/_chunks/P5-$HASH
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT
