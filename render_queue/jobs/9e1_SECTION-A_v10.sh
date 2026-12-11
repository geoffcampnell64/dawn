#!/bin/bash
# SECTION-A v10 (Geoff, Review 6 batch 3, 11 Dec; re-takes of L5 and L9). Timeline v06 (sectionA/timeline.json): 151.8885 s, 3645 frames.
# Re-takes: L5 (hours, no cubes: vo/L05v3.mp3, split in the gap after "eight trillion hours."), A03 cuts in on "hours." 0.91 s in;
#   L9 with Anthropic's December threshold sentence (vo/L09v3.mp3, 29.15 s): everything from L11 on moves +6.162 s.
# A03: no machine cubes in the 2027 beat (machines come in B8); on "Machines ... thinking work first" the date stays on today and
#   the physical group dims. The count 1 -> 1,000 voxels lands on "puts"; 1800 lands on "eighteen hundred".
# A10: one whole METR page (metr_th11_fig.png, fresh screenshot of the TH1.1 post): the lit sentence ("doubling-time is 131 days") at the
#   TOP, the whole figure below it. A11: dashed extrapolation starts AT the last measured point, METR's 95% doubling range as a band;
#   payoff "about 5 working weeks by mid-2027". A12: METR page -> AECI chart (now 3.9 s, + "Anthropic, 10 Dec 2026: 2.17×") ->
#   Anthropic's "AI R&D Risk Update: December 2026" (cover, p. 17 "crossed this threshold sooner ...", p. 15 "likely ... substantially AI-driven").
# A14: labelled placeholder (footage to find: docs/footage_requests_sectionA.md). A17: the comet never pauses (monotone, accelerating
#   laps from 0.3 s); the "unknown" region is a flat wash (G1). G9: captions/sources/rule lifted out of the subtitle band.
# Bundle-free render of the Part One preview entry src/p1/entry.tsx (same SECTION-A). Expected: 3645 frames (24 fps).
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=/home/user/Dawn/renders/P1; mkdir -p "$OUT"
RAW="$OUT/_SECTION-A_v10_raw.mp4"
bash /home/user/Dawn/render_queue/cpu_gate.sh
npx remotion render src/p1/entry.tsx SECTION-A "$RAW" --concurrency 4 --gl=swangle --browser-executable=$BR --timeout=120000 --log=error
bash /home/user/Dawn/render_queue/cpu_gate.sh
ffmpeg -y -v error -i "$RAW" -map 0:v:0 -map 0:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT/SECTION-A_v10.mp4"
rm -f "$RAW"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 "$OUT/SECTION-A_v10.mp4"
echo "renders/P1/SECTION-A_v10.mp4"
# frame-count check: the video must be round(total * 24) frames long, total from the timeline (ffprobe csv can end in a comma)
python3 - <<'PY'
import json, subprocess, sys
t = json.load(open('/home/user/Dawn/motion/src/sectionA/timeline.json'))['total']; exp = round(t * 24) / 24
o = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0',
                    '/home/user/Dawn/renders/P1/SECTION-A_v10.mp4'], capture_output=True, text=True).stdout
d = float(o.strip().splitlines()[0].strip().rstrip(','))
print('video', d, 'expected', round(exp, 4)); sys.exit(abs(d - exp) > 0.05)
PY
