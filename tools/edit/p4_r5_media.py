"""Part Four, Review 5 media (N47, N50, N51): free real photos and footage, cover-cropped to 1920x1080 and given the P4 grade.
Writes motion/public/p4/r5_*.jpg|mp4. Credits: description only (docs/description_credits.md, Part Four, Review 5).
  r5_truck.jpg   Volvo FH Electric on the A16, Rotterdam · Frans Berkelaar, Flickr, CC BY 2.0 (1024 px source, upscaled)
  r5_robot.jpg   Robonaut 2, a humanoid robot, at work in the ISS US Laboratory (iss030e148260) · NASA, public domain
  r5_heli.jpg    helicopter long-line work on a 230 kV line, Trinity-to-Carr · Western Area Power Administration, Flickr, CC BY 2.0
  r5_pcb.mp4     electronics board, slow macro pass · Pixabay video 47217 (nanoslavic), Pixabay Content License
Usage: python3 -I tools/edit/p4_r5_media.py ROOT"""
import subprocess, sys
from pathlib import Path
ROOT = Path(sys.argv[1]); A = ROOT / 'assets/broll'; P = ROOT / 'motion/public/p4'
GRADE = 'colorlevels=rimin=0.04:gimin=0.04:bimin=0.04,eq=contrast=1.04:saturation=0.95'
def still(src, out, crop_y=0.5, extra=''):
    # cover to 1920x1080 (crop_y: where the vertical crop sits, 0 top .. 1 bottom), light sharpen after the upscale
    vf = (f"scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080:(iw-1920)/2:(ih-1080)*{crop_y},"
          f"unsharp=5:5:0.6,{GRADE}{extra}")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(src), '-vf', vf, '-q:v', '2', str(P / out)], check=True); print(out)
still(A / 'P4r5/volvo_fh_electric_a16.jpg', 'r5_truck.jpg', 0.55)
still(A / 'P4r5/robonaut_iss030e148260.jpg', 'r5_robot.jpg', 0.35)
still(A / 'P4r5/wapa_longline.jpg', 'r5_heli.jpg', 0.2)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '14', '-i', str(A / 'P4-018b_47217.mp4'), '-t', '6.5', '-an',
                '-vf', f'fps=24,scale=1920:1080:flags=lanczos,{GRADE}', '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p',
                str(P / 'r5_pcb.mp4')], check=True); print('r5_pcb.mp4')
