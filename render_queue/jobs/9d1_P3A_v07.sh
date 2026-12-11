#!/bin/bash
# P3A v07 (Part Three L63-L73, Part time 0 -> start of L75 = 201.612 s, 4839 frames; length unchanged). Geoff's Review 5 (11 Dec)
# P3 notes N34-N38 + G1: catalyst swap at normal reaction speed, slightly quicker only once the new surface is in (N34); L71 virtual
# cell = segmented cardiomyocyte volume with a tomogram scan plane, false-colour organelles and a drug's spreading effect (src/p3a/
# vcell.ts, docs/design_p3_virtualcell.md; N35); trial beat = drug vials in phase II, failures stop and are shelved, a virtual-cell
# bench catches failures before the first patient, failed-trial cost chips carried onto the drugs that pass (N36); L73 brain = 14
# coronal atlas plates from MNI152 with cell-type colours, scan plane, counters (public/p3a/brain, tools/p3/brain_sections.py; N38);
# River researcher-years outline solid (G1). Intro and River otherwise as the previous version.
# Picture muted, then the VO lines muxed in at their vo/P3/lines.json starts (same mux as the previous P3A job). Output: renders/P3/P3A_v07.mp4
set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
PIC=renders/P3/_P3A_v07_picture.mp4; OUT=renders/P3/P3A_v07.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
mkdir -p renders/P3
T=$(mktemp -d); cd $ROOT/motion
bash $ROOT/render_queue/cpu_gate.sh
# slim public dir (hardlinks, no extra disk): the bundle copies only what P3A reads, not all 3 GB of motion/public
mkdir -p $T/public/sectionA; for d in p3a earth plates parallax paper logos coin; do cp -al public/$d $T/public/; done
for f in blackboard_clean.png blackboard_light_a.png a14_campus.mp4; do ln public/sectionA/$f $T/public/sectionA/; done
npx remotion bundle src/p3a/entry.tsx --public-dir $T/public --out-dir $T/bundle --log=error   # P3A-only entry: the full Root bundle throws on SECTION-A L25 cues (VO v5)
npx remotion render $T/bundle P3A $ROOT/$PIC --concurrency 4 --muted --gl=swangle --timeout=120000 --browser-executable=$BROWSER --log=error
cd $ROOT; rm -rf $T
N=$(ffprobe -v error -select_streams v:0 -show_entries stream=nb_frames -of csv=p=0 $PIC | tr -d ',[:space:]')   # csv: strip trailing commas
[ "$N" = "4839" ] || { echo "picture has $N frames, expected 4839"; exit 1; }
bash $ROOT/render_queue/cpu_gate.sh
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
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT | sed 's/,*$//'
D=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 $OUT | tr -d ',[:space:]')
python3 -c "import sys; d=float('$D'); sys.exit(0 if abs(d-4839/24)<0.1 else 'video duration %.3f, expected 201.625' % d)"
rm -f $ROOT/$PIC   # disk is tight: the muxed file carries the same picture
