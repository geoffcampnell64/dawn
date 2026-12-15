#!/bin/bash
# v8 picture fixes (Geoff 15 Dec, docs/v8/CHANGES_v8.md #16 and #18): the media for two P4 shots.
#   p4/gm_sodium_cell.jpg (+ _depth.png)  P4-012a "Cheap sodium batteries,": the second sodium shot that was offered and not used (Geoff's
#       g03, review/shots_needed/yours/g03.jpg: a still of a GM sodium-ion cell from GM's press video, news.gm.com, Kurt Kelty, 9 Jun 2026;
#       verdict MAYBE in docs/geoff_images_20261212.md, "optional 1.5 s insert before the yard"). The screenshot's pillarbox and the
#       burned-in "Source:" caption of the video it was grabbed from are cropped off (654x368 of 900x415, 16:9), then upscaled 2.9x to
#       1920x1080 (lanczos + a light unsharp). The depth map is flat: the still is held dead like the yard (Still25 push 0, drift 0).
#   p4/mjv_stringing_rev.mp4  P4-019 "Robots string the lines,": the HappyWan take of Geoff's MJ still played backwards (all 121 frames,
#       ffmpeg reverse), so the helicopter backs away from the tower and draws the orange pilot rope up through the blocks. The original
#       p4/mjv_stringing.mp4 is kept.
set -e
cd "$(dirname "$0")/../.."
P=motion/public/p4
ffmpeg -v error -y -i review/shots_needed/yours/g03.jpg -vf "crop=654:368:110:0,scale=1920:1080:flags=lanczos,unsharp=5:5:0.4,setsar=1" -q:v 2 $P/gm_sodium_cell.jpg
ffmpeg -v error -y -f lavfi -i color=c=0x808080:s=1920x1080 -frames:v 1 -pix_fmt gray $P/gm_sodium_cell_depth.png
ffmpeg -v error -y -i $P/mjv_stringing.mp4 -an -vf reverse -r 24 -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p -movflags +faststart $P/mjv_stringing_rev.mp4
echo done
