#!/bin/bash
# SECTION-A v11 (11 Dec, batch 3 r7; L13 re-take with I. J. Good). Timeline v07 (sectionA/timeline.json): 160.0685 s, 3842 frames.
# L13 = vo/L13v3.mp3 (= vo/P1/L13.mp3, 37.33 s). A17 loop cut in two around A18-good (L13 15.0 -> 25.2 s, "In 1965 ... singularity."):
#   a QUOTATION CARD (sectionA/GoodCard.tsx; typeset, not a facsimile: no freely licensed scan was reachable), Good's title and byline,
#   then the section 2 passage (p. 33) with "intelligence explosion" highlighted on the words. The loop resumes at its own 15.0 s
#   (FeedbackLoop.tsx SH = 245 frames): landings 3-19 rescaled to slam into the limit on "limits" (30.72 s), steel flash on "hardware".
# A20 towers cut on "physical" (35.08 s), same 1.5 s tail. The teacher clip (first shot) now starts 1.0 s into its source: its first
#   second ends OPENING v13 under the Part One card's dissolve. Run with 9h0.
# Bundle-free render of the Part One preview entry src/p1/entry.tsx (same SECTION-A). Expected: 3842 frames (24 fps).
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=/home/user/Dawn/renders/P1; mkdir -p "$OUT"
RAW="$OUT/_SECTION-A_v11_raw.mp4"
bash /home/user/Dawn/render_queue/cpu_gate.sh
npx remotion render src/p1/entry.tsx SECTION-A "$RAW" --concurrency 4 --gl=swangle --browser-executable=$BR --timeout=120000 --log=error
bash /home/user/Dawn/render_queue/cpu_gate.sh
ffmpeg -y -v error -i "$RAW" -map 0:v:0 -map 0:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT/SECTION-A_v11.mp4"
rm -f "$RAW"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 "$OUT/SECTION-A_v11.mp4"
echo "renders/P1/SECTION-A_v11.mp4"
# frame-count check: the video must be round(total * 24) frames long, total from the timeline (ffprobe csv can end in a comma)
python3 - <<'PY'
import json, subprocess, sys
t = json.load(open('/home/user/Dawn/motion/src/sectionA/timeline.json'))['total']; exp = round(t * 24) / 24
o = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0',
                    '/home/user/Dawn/renders/P1/SECTION-A_v11.mp4'], capture_output=True, text=True).stdout
d = float(o.strip().splitlines()[0].strip().rstrip(','))
print('video', d, 'expected', round(exp, 4)); sys.exit(abs(d - exp) > 0.05)
PY
