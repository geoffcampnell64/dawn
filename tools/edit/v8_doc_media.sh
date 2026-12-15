#!/bin/bash
# v8 documentary swaps (Geoff 15 Dec, docs/v8/stock_feel_survey.md #2-#6): media for the picks from review/v8/candidates (README.md there).
# One ffmpeg pass per clip, real speed (fps=24 drops frames from the 25 fps sources; no interpolation, no conform), cover-fit to 1920x1080,
# each Part's existing finish (POST = the P2B/P5 grade; OPEN = the cold open's warm grade). Stills are copied as is (2A/2B) or downsized (3B).
set -e
cd "$(dirname "$0")/../.."
C=review/v8/candidates; P=motion/public
FIT='scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,setsar=1'
POST='colorlevels=rimin=0.06:gimin=0.06:bimin=0.06,eq=contrast=1.05'
OPEN='colorbalance=rm=0.04:bm=-0.04,colorlevels=rimin=0.06:gimin=0.06:bimin=0.06,eq=contrast=1.05,noise=alls=3:allf=t'
ENC=(-c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p)

# #4 P3B L79 "and the conditions ... under-funded": Pixabay 40353 (AlexKopeykin), source 11.8-15.5 s (the camera has drifted past the
# right-hand Windows monitor by then). On the left EEG monitor two boxes are soft-blurred in 4K source coordinates (the camera is
# near-static in this span): its XP taskbar (start button; box 760x90 at 1120,870) and its top bezel + window title bar (the NEC and
# MultiSync marks, and a patient's name and date in the title; box 700x125 at 1160,330). Then a 90 % crop from the left edge takes
# off the right-hand monitor (Philips badge, Windows desktop) that still peeks in at the frame edge.
ffmpeg -v error -y -ss 11.8 -t 3.7 -i "$C/4/4B_Clinician_at_diagnostic_screens_in_a_hos.mp4" -an -filter_complex \
  "[0:v]split=3[a][b][c];[b]crop=760:90:1120:870,gblur=sigma=14[bl];[c]crop=700:125:1160:330,gblur=sigma=16[tl];[a][bl]overlay=1120:870[a2];[a2][tl]overlay=1160:330,crop=3456:1944:0:108,fps=24,$FIT,$POST[v]" \
  -map "[v]" "${ENC[@]}" $P/p3b/eeg_40353.mp4

# #5 P5 L109: Pixabay 66598 (AlexKopeykin), neonatal nurse at the incubators, source 2.0-12.0 s
ffmpeg -v error -y -ss 2.0 -t 10 -i "$C/5/5B_Neonatal_nurse_at_the_incubators__Pixaba.mp4" -an -vf "fps=24,$FIT,$POST" "${ENC[@]}" $P/p5/nicu_66598.mp4

# #6 OPENING L1 "thinking work": Pixabay 38919 (AlexKopeykin), office at work, source 0.5-4.5 s, real speed
ffmpeg -v error -y -ss 0.5 -t 4 -i "$C/6/6B_Office_staff_at_laptops__Pixabay_38919.mp4" -an -vf "fps=24,$FIT,$OPEN" "${ENC[@]}" $P/open/office_38919.mp4

# #2 P3B L79 stills (NCI Visuals Online #1866, #1864; 1920 px thumbnails of the 2700 px originals) and #3 P2B L59 (Grand Canyon Conservancy)
python3 - <<'EOF'
from PIL import Image
C, P = 'review/v8/candidates/', 'motion/public/'
for src, dst, w in [('2/2A_Immunology_Laboratory_at_the_Central_Can.jpg', 'p3b/nci_immunology_1931.jpg', None),
                    ('2/2B_Metabolism_Branch_at_the_Central_Cancer.jpg', 'p3b/nci_metabolism_1931.jpg', None),
                    ('3/3B_Trail_Crew_Working_on_Bright_Angel_Point.jpg', 'p2b/trail_crew_gcc.jpg', 2560)]:
    im = Image.open(C + src).convert('RGB')
    if w: im = im.resize((w, round(w * im.size[1] / im.size[0])), Image.LANCZOS)
    im.save(P + dst, quality=93); print(dst, im.size)
EOF

# #1 P7 L147 (Geoff's second pick for shot 1): Pixabay 84973 (alexborodai), evening crowd at golden hour, source 2.0-7.2 s, real speed,
# P7's grade (tools/edit/reuse_fix_media.py: WARM + POST). The night-market half (Pixabay 24602) is not made: it is a time-lapse full of brands.
ffmpeg -v error -y -ss 2.0 -t 5.2 -i "$C/1b/1bD_Evening_crowd_walking_home_at_golden_hou.mp4" -an \
  -vf "fps=24,$FIT,colorbalance=rm=0.04:gm=0.01:bm=-0.04,$POST" "${ENC[@]}" $P/p7/crowd_84973.mp4

# P6-022b (Geoff 15 Dec: no boulder; the grinding and the dust in hands held longer). Source: Geoff's supplied F02b ERW explainer
# (3840x2160, 25 fps). The crusher take is 27.36-31.56 s (scene cuts); 27.40-31.52 s slowed to 0.91x with gentle frame blending
# (framerate, not motion interpolation) = 109 frames. The hands shot starts at 48.32 s; 49.70-52.50 s (lift and pour) at real speed.
F02B=assets/broll/incoming_geoff_11dec/F02b_erw_explainer_long.mp4
ffmpeg -v error -y -ss 27.40 -t 4.12 -i $F02B -an -vf "setpts=(PTS-STARTPTS)*1.0945,framerate=fps=24,$FIT,$POST" "${ENC[@]}" $P/p6/erw_crusher_v8.mp4
ffmpeg -v error -y -ss 49.70 -t 2.80 -i $F02B -an -vf "fps=24,$FIT,$POST" "${ENC[@]}" $P/p6/erw_flour_v8.mp4
