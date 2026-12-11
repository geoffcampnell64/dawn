#!/bin/bash
# SECTION-A v08 (Geoff, review 3 r3-cubes): A03-cubezone voxel fixes.
# (1) Landing bug: voxels no longer stop mid-drop. Arrival was tied to how far the running count had passed each voxel, so when a
#     count stopped on a beat its last ~140 voxels froze mid-air; every voxel now lands 0.45 s after it launches (voxelWorld.ts landP).
# (2) One rule for numbers (docs/cubes_consistency.md): whole cubes on every beat, as spoken (1800 = 1, 1900 = 2, today = 8 = 2 thinking
#     + 6 physical); on-screen wording = the narrator's ("a little over 1", "about 2", "nearly 8", "about a quarter"); exact data only in
#     the source line. All numbers in motion/src/sectionA/cubeNumbers.ts (CN = WARGAME_V4; v5 block pending Geoff).
# The VO (L03v2, L05v2 split, L07..L13) is laid in by the composition from motion/src/sectionA/timeline.json; ffmpeg remuxes it to AAC.
# 10 Dec (VO v5): CN = WARGAME_V5 (cubeNumbers.ts); 2027 machine speck = 6 voxels ("a few voxels"); "bn people" labels cut.
# Bundle-free render of the Part One preview entry src/p1/entry.tsx (same SECTION-A).
# 10 Dec (RSI-paper VO re-takes L07/L09, Geoff 'Go for the changes'): A10 highlight = METR TH1.1 legend 'doubling time 131 days';
# A11 = METR's trend (every ~4 months since 2023), readout stops at the last measurement ('more than two working days'); A12 = the RSI
# working paper, Figure 1 (15.3 -> 32.3 points per year); A13 remapped to the new L9; L11 on -0.50 s. timeline.json total 145.7267 s.
# Expected: 3497 frames (24 fps).
set -euo pipefail
cd /home/user/Dawn/motion
BR=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
OUT=/home/user/Dawn/renders/P1; mkdir -p "$OUT"
RAW="$OUT/_SECTION-A_v08_raw.mp4"
bash /home/user/Dawn/render_queue/cpu_gate.sh
npx remotion render src/p1/entry.tsx SECTION-A "$RAW" --concurrency 4 --gl=swangle --browser-executable=$BR --log=error
bash /home/user/Dawn/render_queue/cpu_gate.sh
ffmpeg -y -v error -i "$RAW" -map 0:v:0 -map 0:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$OUT/SECTION-A_v08.mp4"
rm -f "$RAW"
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 "$OUT/SECTION-A_v08.mp4"
echo "renders/P1/SECTION-A_v08.mp4"
# frame-count check: the render must be 145.727 s long
python3 -c "import subprocess,sys;d=float(subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=duration','-of','csv=p=0','/home/user/Dawn/renders/P1/SECTION-A_v08.mp4'],capture_output=True,text=True).stdout);print('video',d);sys.exit(abs(d-145.7267)>0.05)"
