#!/bin/bash
# SECTION-B v15 (12 Dec, film QA p1; docs/qa_review_p1.md) = v14 + QA fixes: Premise "if the dates slip" label moved beside the bottom lane (it ran into "1,580 AI researchers"); Crowd "decades of training (time-lapse)" lifted out of the subtitle band (y 937 -> 917, bar TRY+10) and "a copy: no training" beside its network (it sat on the bar and that label); B8 source line keyline (voxelKit Source) and timeline label margins 64 px. Everything else as v14, which was: (11 Dec, batch 4; L19 re-take "This film is a scenario ... That first step follows AI 2027 ... If the dates slip, most of
# what follows still happens, only later."). Length = L29 - L19 from vo/P1/lines.json (164.507 s -> 3948 frames).
# Premise.tsx (B1-B5): "This film is a scenario" lands as a centred title line on the opening words ("built on one assumption about
#   timing" under it), then lifts into a header top-left for the rest of L19 (out of the subtitle band) as the ladder + calendar come up.
# The researcher lane now shows the AI 2027 SCENARIO's milestones (ai-2027.com milestone table): superhuman coder Mar 2027 · superhuman
#   AI researcher Aug 2027 · superintelligence Dec 2027, a purple staircase labelled directly; "AI 2027 scenario" on "follows AI 2027",
#   the AI Futures Project logo + name on "Futures", the researcher step lit with "AI research automated within 2027" on "automated
#   within that year". (Replaces the forecasters' probability ridgelines; data/aif_dists.json no longer used.) AI Impacts survey and
#   Anthropic economists lanes, DEFS and the film's premise marks unchanged; "unless progress is deliberately slowed" under the
#   Anthropic label on "unless". Source caption updated.
# B8 (CubesB8, Section A kit): hours labels (scale bar in trillion hours, "about 200 trillion hours" on the timeline); its key shows a
#   cube glyph "= 1 trillion hours of work a year" (the word "cube" is on screen once, in A03). Everything after L19 as v13.
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=/home/user/Dawn/renders/P1; mkdir -p "$OUT"
SIL="$OUT/_SECTION-B_v15_silent.mp4"
bash /home/user/Dawn/render_queue/cpu_gate.sh
npx remotion render src/p1/entry.tsx SECTION-B "$SIL" --concurrency 3 --gl=swangle --browser-executable=$BR --muted --timeout=120000 --log=info
cd /home/user/Dawn
ARGS=$(python3 - <<'PY'
import json
L = {l['line']: l for l in json.load(open('vo/P1/lines.json'))['lines']}
b0 = L['L19']['start']; ins = []; fl = []
for i, k in enumerate(['L19', 'L21', 'L23', 'L25', 'L27']):
    ms = round((L[k]['start'] - b0) * 1000)
    f = f"vo/P1/{L[k]['file']}"
    ins.append(f"-i {f}")
    fl.append(f"[{i+1}:a]aresample=48000,adelay={ms}|{ms}[a{i}]")
mix = ''.join(f'[a{i}]' for i in range(5)) + 'amix=inputs=5:normalize=0:dropout_transition=0,apad[aout]'
print(' '.join(ins) + ' -filter_complex ' + ';'.join(fl + [mix]))
PY
)
echo "B start from lines.json L19; mux: $ARGS"
set -f   # no globbing of the filter graph
bash /home/user/Dawn/render_queue/cpu_gate.sh
ffmpeg -y -v error -i "$SIL" $ARGS -map 0:v:0 -map "[aout]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart renders/P1/SECTION-B_v15.mp4
rm -f "$SIL"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 renders/P1/SECTION-B_v15.mp4
echo "renders/P1/SECTION-B_v15.mp4"
# frame-count check: the render must be (L29 - L19) long, on whole frames (ffprobe csv lines can end in a comma: strip it)
python3 - <<'PY'
import json, subprocess, sys
L = {l['line']: l for l in json.load(open('/home/user/Dawn/vo/P1/lines.json'))['lines']}
b0 = L['L19']['start']; exp = round((L['L29']['start'] - b0) * 24) / 24
o = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0',
                    '/home/user/Dawn/renders/P1/SECTION-B_v15.mp4'], capture_output=True, text=True).stdout
d = float(o.strip().splitlines()[0].strip().rstrip(','))
print('video', d, 'expected', round(exp, 4)); sys.exit(abs(d - exp) > 0.05)
PY
