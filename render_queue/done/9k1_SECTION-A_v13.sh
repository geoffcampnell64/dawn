#!/bin/bash
# SECTION-A v13 (12 Dec, film QA p1; docs/qa_review_p1.md) = v12 + QA fixes: A12 AECI chart plot top 250->290 / bottom 860->850 ("AECI points" and the today label no longer on the source lines; "Oct 2025" above the subtitle band); A15 caption in four short lines (the clock sat on it); A16 caption top-left (was in the subtitle band); A03 timeline labels 64 px from the frame edge (were 24). Everything else as v12, which was: (L5 re-take "Count that work in hours, and picture each trillion of them as a cube. A rough estimate ...").
# Timeline v08 (sectionA/timeline.json): 162.1485 s, 3892 frames. L5 = vo/L05v4.mp3 (= vo/P1/L05.mp3, 38.27 s), split at frame 573 in
# the silence after "eight trillion hours." (same 29-frame hold); A03 still cuts in on "hours," 0.91 s in and runs +2.08 s; everything
# from L7 on moved +2.08 s. A03 (voxelCam.ts KEYS): the 1 -> 1,000 voxel count completes on the spoken "cube" (was "puts"); 1800's
# beat keys on the second "trillion"; the camera's pull is keyed to "cube" and a slower history drift keeps the framing from "Today"
# on (and B8's start) as before; the corner drift starts as 1800 arrives. On-screen labels in hours, the cube named once: the one key
# "1 cube = 1 trillion hours of work a year" (A03); scale bar "1 billion / 1 trillion / 10 trillion hours" (voxelKit ScaleBar);
# timeline labels "a little over 1 trillion hours*", "about 2 trillion hours*", "nearly 8 trillion hours"; unit line "= 1 trillion
# hours" (no "· 1 cube"). OPENING v13 (done) still joins: the teacher clip is unchanged.
# Bundle-free render of the Part One preview entry src/p1/entry.tsx (same SECTION-A). Expected: 3892 frames (24 fps).
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=/home/user/Dawn/renders/P1; mkdir -p "$OUT"
RAW="$OUT/_SECTION-A_v13_raw.mp4"
bash /home/user/Dawn/render_queue/cpu_gate.sh
npx remotion render src/p1/entry.tsx SECTION-A "$RAW" --concurrency 4 --gl=swangle --browser-executable=$BR --timeout=120000 --log=error
bash /home/user/Dawn/render_queue/cpu_gate.sh
ffmpeg -y -v error -i "$RAW" -map 0:v:0 -map 0:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT/SECTION-A_v13.mp4"
rm -f "$RAW"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 "$OUT/SECTION-A_v13.mp4"
echo "renders/P1/SECTION-A_v13.mp4"
# frame-count check: the video must be round(total * 24) frames long, total from the timeline (ffprobe csv can end in a comma)
python3 - <<'PY'
import json, subprocess, sys
t = json.load(open('/home/user/Dawn/motion/src/sectionA/timeline.json'))['total']; exp = round(t * 24) / 24
o = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0',
                    '/home/user/Dawn/renders/P1/SECTION-A_v13.mp4'], capture_output=True, text=True).stdout
d = float(o.strip().splitlines()[0].strip().rstrip(','))
print('video', d, 'expected', round(exp, 4)); sys.exit(abs(d - exp) > 0.05)
PY
