#!/bin/bash
# P7 v08 (NF from vo/P7/lines.json: ~236.7 s + 2 s) = v07 + review 7 batch 4 (11 Dec) and the 11 Dec (3) L137 + L143 re-takes:
# skid ~1 s longer with a slow linear drift; Zones = three corporations dividing the map (territories); the Utah still -> the record
# (code city: tracks + messages) + a real surveillance control room (Pixabay 99048, green monitors keyed to the record); L137 call to
# action as three steps cut on the new take's words (learn -> ballot -> treaty/grid -> letter with the question); common ground: the group
# bickers first; languages close view decluttered (waveforms read); sperm whale: real clip (Commons, Trescot) WITH its own click audio
# (muxed below from src/p7/data/sfx.json); LCRT one take at normal speed (no satellite shot); the Sun as a lens (to-scale zoom to the
# 550 AU focal line) resolving into an exoplanet (NASA Kepler-186f concept); probes across the solar system + dozens bound for
# interstellar space (expert forecasts); P7-021 rebuilt (physical-work curves, the gap narrowing to the ~2040 crossover); CO2 drawdown on
# a 2300 time axis (100-250 years). Every L137-L147 cut hangs on words.json (src/p7/shots.tsx).
# Picture rendered muted in resumable chunks from the Part-only entry, slim hardlinked public (p7 earth plates burst), --gl=swangle;
# then the VO lines muxed in at their vo/P7/lines.json starts, plus the sfx entries. Output: renders/P7/P7_v08.mp4. Supersedes 9h8_P7_v07 (held).

set -euo pipefail
ROOT=/home/user/Dawn; cd $ROOT
COMP=P7; ENTRY=src/p7/entry.tsx; CH=480
# P7_FRAMES = round((last line start + dur + 2.0) * 24), as in src/p7/P7.tsx
NF=$(python3 -I -c "import json; l=json.load(open('$ROOT/vo/P7/lines.json'))['lines'][-1]; print(round((l['start']+l['dur']+2.0)*24))")
PIC=renders/P7/_${COMP}_v08_picture.mp4; OUT=renders/P7/${COMP}_v08.mp4
BROWSER=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
HASH=$(cd $ROOT/motion && find src -type f -print0 | sort -z | xargs -0 md5sum | md5sum | cut -c1-10)
W=$ROOT/renders/_chunks/${COMP}_v08-$HASH; B=$W/bundle; P=$W/public
mkdir -p renders/P7 $W
cd $ROOT/motion
if [ ! -f $B/index.html ]; then
  rm -rf $B $P; mkdir -p $P
  for d in p7 earth plates burst; do if [ -d public/$d ]; then cp -al public/$d $P/; fi; done
  bash $ROOT/render_queue/cpu_gate.sh
  npx remotion bundle $ENTRY --public-dir $P --out-dir $B --log=error
fi
: > $W/list.txt
for ((s=0; s<NF; s+=CH)); do
  e=$((s+CH-1)); [ $e -ge $NF ] && e=$((NF-1))
  f=$(printf "%s/c_%06d_%06d.mp4" $W $s $e)
  if [ ! -s $f ]; then
    bash $ROOT/render_queue/cpu_gate.sh
    npx remotion render $B $COMP $f.part.mp4 --frames=$s-$e --concurrency 4 --muted --gl=swangle --timeout=120000 --browser-executable=$BROWSER --log=error
    mv $f.part.mp4 $f
  fi
  echo "file '$f'" >> $W/list.txt
done
cd $ROOT
bash $ROOT/render_queue/cpu_gate.sh
ffmpeg -v error -y -f concat -safe 0 -i $W/list.txt -c copy $PIC
N=$(ffprobe -v error -select_streams v:0 -count_packets -show_entries stream=nb_read_packets -of default=nw=1:nk=1 $PIC)
[ "$N" = "$NF" ] || { echo "picture has $N frames, expected $NF"; exit 1; }
bash $ROOT/render_queue/cpu_gate.sh
python3 -I - "$ROOT" "$PIC" "$OUT" <<'PY'
import json, re, subprocess, sys
from pathlib import Path
root, src, out = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
LS = json.load(open(root / 'vo/P7/lines.json'))['lines']
START = {l['line']: l['start'] for l in LS}
WORDS = json.load(open(root / 'vo/P7/words.json'))
norm = lambda s: re.sub(r'[^a-z0-9]', '', s.lower())
def at(e):                                   # same rule as src/p7/P7.tsx: line start (+ n-th word starting with `word`) + offset
    t = START[e['line']]
    if e.get('word'):
        k = 0
        for w, a, b in WORDS[e['line']]:
            if norm(w).startswith(norm(e['word'])):
                k += 1
                if k == e.get('n', 1): t += a; break
        else: raise SystemExit(f"sfx cue not found: {e}")
    return t + e.get('offset', 0)
SFX = json.load(open(root / 'motion/src/p7/data/sfx.json'))['sfx']
cmd, flt = ['ffmpeg', '-v', 'error', '-y', '-i', src], []
for k, l in enumerate(LS):
    cmd += ['-i', str(root / 'vo/P7' / l['file'])]
    ms = max(0, round(l['start'] * 1000))
    flt.append(f'[{k + 1}:a]aresample=48000,aformat=channel_layouts=stereo,adelay={ms}|{ms}[a{k}]')
n = len(LS)
for j, e in enumerate(SFX):
    f = root / 'motion/public' / e['file']
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)], capture_output=True, text=True, check=True).stdout)
    cmd += ['-i', str(f)]
    ms, fo = max(0, round(at(e) * 1000)), e.get('fade_out', 0.3)
    flt.append(f"[{n + 1 + j}:a]aresample=48000,aformat=channel_layouts=stereo,volume={e['gain_db']}dB,afade=t=out:st={max(0, d - fo):.3f}:d={fo},adelay={ms}|{ms}[s{j}]")
    print('sfx', e['id'], 'at', round(at(e), 3), 's', e['gain_db'], 'dB')
ins = ''.join(f'[a{k}]' for k in range(n)) + ''.join(f'[s{j}]' for j in range(len(SFX)))
flt.append(ins + f'amix=inputs={n + len(SFX)}:normalize=0:dropout_transition=0,apad[vo]')
cmd += ['-filter_complex', ';'.join(flt), '-map', '0:v', '-map', '[vo]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', out]
subprocess.run(cmd, check=True); print(out)
PY
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 $OUT
VD=$(ffprobe -v error -select_streams v:0 -show_entries stream=duration -of csv=p=0 $OUT | head -1 | sed 's/,*$//')
python3 -I -c "import sys; d=float('$VD'); e=$NF/24; print('video', d, 'expected', e); sys.exit(abs(d-e) > 0.1)"
rm -rf $W $ROOT/$PIC
