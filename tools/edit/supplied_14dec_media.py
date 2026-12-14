"""Geoff's supplied footage and Midjourney V9 stills of 14 Dec (assets/broll/incoming_geoff_14dec, assets/mj_v9) and the Kling 4
first take for P4-009, conformed / trimmed / graded with each section's existing finish. One ffmpeg pass per item.
  sectionA/a14_quincy.mp4    A14 "...chips that already exist": F32 server aisle (Quincy), 25 -> 24 fps by playing every frame
                             (100 frames = 4.17 s, 4% slower, nothing dropped); Section A's finish (tools/gen/finish_clip.py: fixed LAB
                             transfer toward the cool steel crops SAS2 + S1 at 0.45, as a20_towers, + its grain)
  p2a/sub_ice.mp4            P2-019d contact card: F34 (USS Toledo surfaced through Arctic ice, close), 30 -> 24 fps by playing every
                             frame (210 frames = 8.75 s); boot at the right edge cropped off; 960x540 for the card; P2 grade, cool, grain
  p4/sup_stack_thermal.mp4   P4-004b: F31 (PBS Terra) thermal aerial only (source frames 3-114, 0.125-4.79 s; the presenters' 2 frames and the daylight
                             stack after the cut at 4.80 s left out); letterbox (1920x960) cropped, cover 1920x1080; 23.976 -> 24 every frame
  p4/robots_kling4.mp4       P4-009: Kling 4 first take, frames 0-124 only (the base and cab morph after ~5.2 s), slowed with
                             motion-compensated interpolation to fill the shot (rate SLOW below, ~0.69x), cover 1920x1080, P4 grade + grain
  p4/solar_field_r7.mp4      P4-010: Pixabay 152624 re-trimmed 0.7 s earlier (P4-010 now opens at the end of "forty."; old solar_field.mp4
                             started at 2.0 s and is 6.0 s, one second short of the longer shot)
  p5/sez_mosaic.jpg          P5-004b: sez_satellite.png, Lanczos upscale to 2400 px wide (covers 1920 with room for the push), P5 grade
  p5/chem_mirror.jpg         P5-018: chem_modular.png, Lanczos x1.40, cropped so the seam between the centre module and the next one
                             (x 763 of 1456) lands on the frame's centre line, where the Mirror splits
  p5/lunar_massdriver.jpg    P5-030b: lunar_massdriver.png, cover 1920x1080, P5 grade, + depth map (Depth Anything V2 small) for 2.5D
  p5/lunar_massdriver.mp4    P5-030b (14 Dec, replaces the still): the approved HappyWan Prime take made from it (gen/ambient/out), all
                             193 frames at 24 fps (every frame played), cover 1920x1080, P5 grade, light grain as generated clips get
                             (tools/gen/finish_clip.py alls=2; the assembly adds the rest)
  p5/chem_mirror.mp4         P5-018 (14 Dec, replaces the still): the approved take made from chem_modular.png, same finish, cropped as
                             chem_mirror.jpg (the take frames the still a little tighter: x1.0583 + crop 105,31 matches it within 2 px), so
                             frame 0's module seam is on the centre line where the Mirror splits
  p5/chem_mirror_hold.jpg    P5-018: the take's frame CHEM_HOLD (the split's last frame) for the mirrored half, held. The take orbits
                             slowly right, so by then the seam has drifted CHEM_SEAM px left: this frame is cropped that much further
                             left, which puts the seam back on the centre line
Credits (footage only): docs/description_credits.md. Midjourney stills: no credit (STATUS.md).
Usage: python3 -I tools/edit/supplied_14dec_media.py ROOT [name ...]   (no names = all; existing outputs are skipped)"""
import subprocess, sys
from pathlib import Path
ROOT = Path(sys.argv[1]); ONLY = set(sys.argv[2:])
SRC = ROOT / 'assets/broll/incoming_geoff_14dec'; MJ = ROOT / 'assets/mj_v9'; PUB = ROOT / 'motion/public'
DEPTH_MODEL = '/tmp/claude-0/s/986688174226/scratchpad/da/model.onnx'   # onnx-community/depth-anything-v2-small (onnx/model.onnx)
FIT = 'scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,setsar=1'
G_P4 = 'colorlevels=rimin=0.04:gimin=0.04:bimin=0.04,eq=contrast=1.04:saturation=0.95'     # tools/edit/p4_r6_media.py GRADE
G_P5 = 'colorlevels=rimin=0.06:gimin=0.06:bimin=0.06,eq=contrast=1.05'                     # tools/edit/p5_r6_media.py POST
G_P2 = 'colorlevels=rimin=0.06:gimin=0.06:bimin=0.06,eq=contrast=1.05,colorbalance=bs=0.04:bm=0.02'   # P2 grade, machine = cool
GRAIN = 'noise=alls=5:allf=t'
MCI = 'minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1'
KLING_LAST = 124                    # last clean frame of the Kling take (5.17 s)
KLING_FRAMES = 181                  # P4-009 shot: B.sim (frame 2450) -> end of "forty." (frame 2631)
SLOW = KLING_LAST / (KLING_FRAMES - 1)   # 0.689x: frame 124 lands on output frame 180

def want(n): return (n in ONLY) if ONLY else True
def run(cmd): subprocess.run(cmd, check=True)
def enc(src, out, vf, pre=(), post=()):
    tmp = out.with_name(out.stem + '.part' + out.suffix)    # write aside, then rename: render bundles hold hard links to old files
    run(['ffmpeg', '-v', 'error', '-y', *pre, '-i', str(src), *post, '-an', '-vf', vf, '-c:v', 'libx264', '-crf', '16', '-preset', 'medium',
         '-pix_fmt', 'yuv420p', '-r', '24', str(tmp)])
    tmp.replace(out)
    d = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=nb_read_packets,width,height',
                        '-of', 'csv=p=0', str(out)], capture_output=True, text=True).stdout.strip()
    print(out.relative_to(PUB), d)

# 14 Dec stutter audit (docs/stutter_audit_20261212.md §7): F32 and F31's thermal part carry 15 duplicate frames each. F32 now comes
# from the de-duplicated 100-frame file (same length as before); F31's duplicates are dropped in the select (97 frames, 4.04 s).
o = PUB / 'sectionA/a14_quincy.mp4'
if want('a14_quincy') and (ONLY or not o.exists()):
    tmp = o.with_name('_a14_quincy.mp4')
    run(['ffmpeg', '-v', 'error', '-y', '-i', str(SRC / 'F32_quincy_server_aisle_s24_100fr.mp4'), '-an', '-vf', 'setpts=N/(24*TB),scale=1920:1080:flags=lanczos',
         '-r', '24', '-c:v', 'libx264', '-crf', '12', str(tmp)])
    refs = [str(ROOT / 'refs/crops' / f'{x}.jpg') for x in ('SAS2', 'S1')]
    run([sys.executable, '-I', str(ROOT / 'tools/gen/finish_clip.py'), str(tmp), str(o), '0.45', *refs]); tmp.unlink(); print(o.name)

o = PUB / 'p2a/sub_ice.mp4'
if want('sub_ice') and (ONLY or not o.exists()):
    enc(SRC / 'F34_toledo_ice_close.mp4', o, f'setpts=N/(24*TB),crop=1776:999:0:20,scale=960:540:flags=lanczos,{G_P2},{GRAIN}')

o = PUB / 'p4/sup_stack_thermal.mp4'
if want('sup_stack_thermal') and (ONLY or not o.exists()):
    enc(SRC / 'F31_pbs_terra_turbines_thermal.mp4', o, f'select=between(n\\,3\\,114)*not(eq(n\\,8)+eq(n\\,13)+eq(n\\,18)+eq(n\\,32)+eq(n\\,37)+eq(n\\,51)+eq(n\\,56)+eq(n\\,61)+eq(n\\,75)+eq(n\\,80)+eq(n\\,85)+eq(n\\,99)+eq(n\\,104)+eq(n\\,105)+eq(n\\,109)),setpts=N/(24*TB),crop=1920:960:0:60,{FIT},{G_P4}')

o = PUB / 'p4/robots_kling4.mp4'
if want('robots_kling4') and (ONLY or not o.exists()):
    enc(ROOT / 'gen/P4/robots_kling4/P4-009_kling4_8s_a_0.mp4', o,
        f'select=lte(n\\,{KLING_LAST}),setpts=N*{KLING_FRAMES - 1}/{KLING_LAST}/(24*TB),{MCI},tpad=stop_mode=clone:stop=4,{FIT},{G_P4},{GRAIN}', post=['-frames:v', str(KLING_FRAMES)])

o = PUB / 'p4/solar_field_r7.mp4'
if want('solar_field_r7') and (ONLY or not o.exists()):
    enc(ROOT / 'assets/broll/P4-008_152624.mp4', o, f'fps=24,{FIT},{G_P4},eq=contrast=1.15:brightness=0.03:gamma=0.95', pre=['-ss', '1.3', '-t', '6.8'])

def still(name, src, vf, depth=False):
    o = PUB / name
    if not want(o.stem) or (not ONLY and o.exists()): return
    run(['ffmpeg', '-v', 'error', '-y', '-i', str(src), '-vf', vf, '-q:v', '2', str(o)])
    if depth: run([sys.executable, '-I', str(ROOT / 'tools/coin/depth.py'), DEPTH_MODEL, str(o), str(o.with_name(o.stem + '_depth.png'))])
    print(name)
still('p5/sez_mosaic.jpg', MJ / 'sez_satellite.png', f'scale=2400:-2:flags=lanczos,unsharp=5:5:0.35,{G_P5}')
still('p5/chem_mirror.jpg', MJ / 'chem_modular.png', f'scale=2038:1142:flags=lanczos,crop=1920:1080:108:31,unsharp=5:5:0.3,{G_P5}')
still('p5/lunar_massdriver.jpg', MJ / 'lunar_massdriver.png', f'{FIT},unsharp=5:5:0.3,{G_P5}', depth=True)

# 14 Dec: the approved ambient takes (G1: played as clips, no added push)
GEN = ROOT / 'gen/ambient/out'; GEN_GRAIN = 'noise=alls=2:allf=t'
CHEM_FIT = 'scale=2032:1143:flags=lanczos,crop=1920:1080:{x}:31'
CHEM_HOLD, CHEM_SEAM = 155, 30      # Mirror: the split ends at shot frame 155 (tPact + 0.8 s); the seam is 30 px left of centre there
o = PUB / 'p5/lunar_massdriver.mp4'
if want('lunar_massdriver_clip') and (ONLY or not o.exists()):
    enc(GEN / 'P5-030b_hwprime_lunar_0.mp4', o, f'setpts=N/(24*TB),{FIT},{G_P5},{GEN_GRAIN}')
o = PUB / 'p5/chem_mirror.mp4'
if want('chem_mirror_clip') and (ONLY or not o.exists()):
    enc(GEN / 'P5-018_hwprime_chem_0.mp4', o, f'setpts=N/(24*TB),{CHEM_FIT.format(x=105)},unsharp=5:5:0.3,{G_P5},{GEN_GRAIN}')
o = PUB / 'p5/chem_mirror_hold.jpg'
if want('chem_mirror_clip') and (ONLY or not o.exists()):
    run(['ffmpeg', '-v', 'error', '-y', '-i', str(GEN / 'P5-018_hwprime_chem_0.mp4'), '-vf',
         f'select=eq(n\\,{CHEM_HOLD}),{CHEM_FIT.format(x=105 - CHEM_SEAM)},unsharp=5:5:0.3,{G_P5}', '-frames:v', '1', '-q:v', '2', str(o)])
    print(o.relative_to(PUB))
