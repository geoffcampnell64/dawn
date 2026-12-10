"""Lay the Part One VO lines under a silent section render: each vo/P1/<line>.mp3 at its lines.json start, offset to the
section's start (the Part One time of the section's first line). Video is copied, audio AAC 48 kHz.
Usage: python3 -I tools/edit/section_vo_mux.py ROOT SILENT.mp4 OUT.mp4 SECTION_START L19 L21 ..."""
import json, subprocess, sys
from pathlib import Path
ROOT, src, out, t0, lines = Path(sys.argv[1]), sys.argv[2], sys.argv[3], float(sys.argv[4]), sys.argv[5:]
L = {l['line']: l for l in json.load(open(ROOT / 'vo' / 'P1' / 'lines.json'))['lines']}
cmd, flt = ['ffmpeg', '-v', 'error', '-y', '-i', src], []
for k, n in enumerate(lines):
    cmd += ['-i', str(ROOT / 'vo' / 'P1' / L[n]['file'])]
    ms = round((L[n]['start'] - t0) * 1000)
    flt.append(f'[{k + 1}:a]aresample=48000,adelay={ms}|{ms}[a{k}]')
flt.append(''.join(f'[a{k}]' for k in range(len(lines))) + f'amix=inputs={len(lines)}:normalize=0:dropout_transition=0,apad[vo]')
cmd += ['-filter_complex', ';'.join(flt), '-map', '0:v', '-map', '[vo]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', out]
subprocess.run(cmd, check=True); print(out)
