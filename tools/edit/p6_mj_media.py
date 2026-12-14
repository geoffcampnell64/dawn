"""P6 Midjourney V9 stills (Geoff, 14 Dec): Lanczos cover to 1920x1080, optional light unsharp mask, P6 still grade (saturation +
true-black LUT, as tools/edit/p6_erw_media.py), Depth Anything V2 small depth map for 2.5D. Writes motion/public/p6/<name>.jpg + _depth.png.
--clips (14 Dec): the three approved HappyWan Prime ambient takes made from these stills (gen/ambient/out) replace them in the cut
as clips (G1: no added push). Already 1920x1080 at 24 fps: every frame is played (setpts, no drop or repeat), the 1920x1080 cover is a
no-op kept for safety, then the still's saturation and the P6 footage grade (true blacks, light contrast, as tools/edit/p6_erw_media.py)
and light grain as generated clips get (tools/gen/finish_clip.py alls=2; the assembly adds the rest). Writes p6/<name>.mp4.
  mj_quarry.mp4  P6-026b quarry_r2 take, frames 0-143 only (a fifth truck appears after 6 s)
  mj_dac.mp4     P6-019 air-capture fans, all 121 frames
  mj_coral.mp4   P6-011 coral nursery, all 145 frames
Usage: python3 -I p6_mj_media.py ROOT MODEL [--nosharp] [--out DIR]
       python3 -I p6_mj_media.py ROOT --clips [--out DIR]"""
import subprocess, sys
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter
ROOT = Path(sys.argv[1]); MODEL = sys.argv[2]
SHARP = '--nosharp' not in sys.argv
OUT = Path(sys.argv[sys.argv.index('--out') + 1]) if '--out' in sys.argv else ROOT / 'motion/public/p6'
# name: (source in assets/mj_v9, saturation, vertical crop anchor 0..1)
STILLS = {'mj_coral': ('coral_nursery.png', 0.92, 0.5), 'mj_quarry': ('erw_quarry.png', 0.9, 0.5), 'mj_dac': ('dac_fans.png', 0.9, 0.5)}
LUT = [max(0, min(255, round((v - 15) * 255 / 240))) for v in range(256)] * 3          # P6 true blacks (same crush as the clips)
# name: (take in gen/ambient/out, frames used, the still's saturation)
CLIPS = {'mj_quarry': ('P6-026b_hwprime_quarry_r2_0.mp4', 144, 0.9), 'mj_dac': ('P6-019_hwprime_dac_0.mp4', None, 0.9),
         'mj_coral': ('P6-011_hwprime_coral_0.mp4', None, 0.92)}
POST = 'colorlevels=rimin=0.06:gimin=0.06:bimin=0.06,eq=contrast=1.05'                  # tools/edit/p6_erw_media.py
FIT = 'scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,setsar=1'
if MODEL == '--clips':
    for n, (src, nf, sat) in CLIPS.items():
        o = OUT / f'{n}.mp4'; tmp = o.with_name(o.stem + '.part.mp4')   # write aside, then rename (render bundles hold hard links)
        sel = f'select=lt(n\\,{nf}),' if nf else ''
        vf = f'{sel}setpts=N/(24*TB),{FIT},eq=saturation={sat},{POST},noise=alls=2:allf=t'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(ROOT / 'gen/ambient/out' / src), '-an', '-vf', vf, '-r', '24', '-c:v', 'libx264',
                        '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', str(tmp)], check=True)
        tmp.replace(o); print('clip', n)
    sys.exit(0)
for n, (src, sat, ay) in STILLS.items():
    im = Image.open(ROOT / 'assets/mj_v9' / src).convert('RGB'); w, h = im.size
    k = max(1920 / w, 1080 / h); im = im.resize((round(w * k), round(h * k)), Image.LANCZOS); w, h = im.size
    x0, y0 = (w - 1920) // 2, round((h - 1080) * ay); im = im.crop((x0, y0, x0 + 1920, y0 + 1080))
    if SHARP: im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=35, threshold=3))   # light: x1.32 Lanczos only
    im = ImageEnhance.Color(im).enhance(sat).point(LUT)
    o = OUT / f'{n}.jpg'; im.save(o, quality=94); print('still', n, im.size)
    subprocess.run(['python3', '-I', str(ROOT / 'tools/coin/depth.py'), MODEL, str(o), str(OUT / f'{n}_depth.png')], check=True)
