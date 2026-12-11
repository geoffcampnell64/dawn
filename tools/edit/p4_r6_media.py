"""Part Four, Review 6 media (Geoff's P4 v05 notes, batch 3). Writes motion/public/p4/r6_*. Credits: description only
(docs/description_credits.md, Part Four, Review 6).
  r6_solar.mp4    P4-006 solar panels against a moving sky (replaces the stepped silhouettes) · Pixabay video 156444 (adege),
                  Pixabay Content License
  r6_lithium.jpg  P4-027 lithium metal (replaces the evaporation ponds) · Wikimedia Commons, "Lithium paraffin.jpg" (Tomihahndorf,
                  public domain; lithium pieces floating in paraffin oil; 600 px source, upscaled) if the download has landed in assets/broll/P4r6/, else the shot stays a placeholder
Usage: python3 -I tools/edit/p4_r6_media.py ROOT"""
import subprocess, sys
from pathlib import Path
ROOT = Path(sys.argv[1]); A = ROOT / 'assets/broll'; P = ROOT / 'motion/public/p4'
GRADE = 'colorlevels=rimin=0.04:gimin=0.04:bimin=0.04,eq=contrast=1.04:saturation=0.95'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '6', '-i', str(A / 'P4r6_solar_156444.mp4'), '-t', '6.5', '-an',
                '-vf', f'fps=24,scale=1920:1080:flags=lanczos,{GRADE}', '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p',
                str(P / 'r6_solar.mp4')], check=True); print('r6_solar.mp4')
li = A / 'P4r6/commons_Lithium_paraffin.jpg'
if li.exists():
    vf = ("scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080:(iw-1920)/2:(ih-1080)*0.5,"
          f"unsharp=5:5:0.4,{GRADE}")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(li), '-vf', vf, '-q:v', '2', str(P / 'r6_lithium.jpg')], check=True); print('r6_lithium.jpg')
else: print('lithium photo not downloaded yet: P4-027 stays a placeholder')
