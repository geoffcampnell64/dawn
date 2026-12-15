"""14 Dec notes, Parts Four to Six + the office swap (review/notes_1214/locate_p4_p7.md notes 2-11, locate_p1_p3.md note 18):
the media for each fix, one ffmpeg pass per item, each in its Part's existing finish.
  p4/gxo_timelapse.mp4      P4-013r "robots that work a full shift": the time-lapse in F38 (GXO / Agility Digit), source 1.20-4.37 s
                            (frames 36-131 at 30 fps, every frame played at 24 fps = 3.96 s), cropped clear of the red GXO wall sign at the
                            top centre and the corner logo bottom-left (crop below), cover 1920x1080, P4 grade + grain
  p4/etruck.jpg             P4-013t: an electric long-haul tractor unit on a highway (Wikimedia Commons, credit in docs/description_credits.md)
  p4/lithium_metal.jpg      P4-027: lithium metal, a sharp real photo (Wikimedia Commons, credit in docs/description_credits.md)
  p5/chem_full.mp4          P5-018: the approved HappyWan take of Geoff's modular chemical plant (gen/ambient/out), full frame, no mirror;
                            slowed 0.57x with motion-compensated interpolation so it fills the 13.5 s shot (the take orbits slowly: MCI is
                            clean on it), P5 grade + generated-clip grain
  p5/crops_heat.mp4 / p5/drip_line.mp4   P5-026: real B-roll (see the credits) for "Crops bred for heat and drought" / "and irrigation ..."
  open/office_f35_s24.mp4   cold open (L1 "thinking work"): Geoff's F35 office clip, upscaled (see notes) and graded to the cold open
  p5/office_27091.mp4       P5-011 "mortgages": the old cold-open office clip (Pixabay 27091), P5 grade
Usage: python3 -I tools/edit/notes1214_p4p6_media.py MAIN_ROOT OUT_PUBLIC [name ...]"""
import subprocess, sys
from pathlib import Path
ROOT = Path(sys.argv[1]); PUB = Path(sys.argv[2]); ONLY = set(sys.argv[3:])
SRC14 = ROOT / 'assets/broll/incoming_geoff_14dec'; GEN = ROOT / 'gen/ambient/out'
FIT = 'scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,setsar=1'
G_P4 = 'colorlevels=rimin=0.04:gimin=0.04:bimin=0.04,eq=contrast=1.04:saturation=0.95'     # tools/edit/p4_r6_media.py GRADE
G_P5 = 'colorlevels=rimin=0.06:gimin=0.06:bimin=0.06,eq=contrast=1.05'                     # tools/edit/p5_r6_media.py POST
GRAIN = 'noise=alls=5:allf=t'; GEN_GRAIN = 'noise=alls=2:allf=t'
MCI = 'minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1'

def want(n): return (n in ONLY) if ONLY else True
def run(cmd): subprocess.run(cmd, check=True)
def enc(src, out, vf, pre=(), post=()):
    out.parent.mkdir(parents=True, exist_ok=True); tmp = out.with_name(out.stem + '.part' + out.suffix)
    run(['ffmpeg', '-v', 'error', '-y', *pre, '-i', str(src), *post, '-an', '-vf', vf, '-c:v', 'libx264', '-crf', '17', '-preset', 'medium',
         '-pix_fmt', 'yuv420p', '-r', '24', str(tmp)])
    tmp.replace(out)
    d = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=nb_read_packets,width,height',
                        '-of', 'csv=p=0', str(out)], capture_output=True, text=True).stdout.strip()
    print(out.relative_to(PUB), d)

CHEM_SLOW = 0.57                    # 192 source intervals -> 337 frames (the shot is ~323)
if want('chem_full'):
    enc(GEN / 'P5-018_hwprime_chem_0.mp4', PUB / 'p5/chem_full.mp4',
        f'setpts=N/{CHEM_SLOW}/(24*TB),{MCI},{FIT},unsharp=5:5:0.3,{G_P5},{GEN_GRAIN}')

# P4-013r: the F38 time-lapse only (source frames 36-131 = 1.20-4.37 s; the 1.07 s scene cut leaves a smear in frames 32-35). The red
# GXO wall sign sits at x 60-73 %, y 7-20 % of the source and the corner logo at x 4-16 %, y 82-93 %: the crop keeps x 18-96 %,
# y 22-100 % (16:9), clear of both. That is a 1.92x upscale of a 720p source: Lanczos + a light unsharp. Every frame at 24 fps.
if want('gxo_timelapse'):
    enc(SRC14 / 'F38_humanoid_warehouse_tote.mp4', PUB / 'p4/gxo_timelapse.mp4',
        f"select=between(n\\,36\\,131),setpts=N/(24*TB),crop=iw*0.78:ih*0.78:iw*0.18:ih*0.22,{FIT},unsharp=5:5:0.5,{G_P4},{GRAIN}")

# P5-011 "mortgages": the old cold-open office clip, as the cold open had it (Pixabay 27091 in 2.0 s, the stutter-audit 24 fps copy
# public/open/thinking_office_s24.mp4: 80 frames, fps=24, cover, the warm people lean + the P5/cold-open POST grade). Copied as is.
if want('office_27091'):
    import shutil; o = PUB / 'p5/office_27091.mp4'; shutil.copyfile(ROOT / 'motion/public/open/thinking_office_s24.mp4', o); print(o.relative_to(PUB))

# P5-026a "Crops bred for heat and drought,": red sorghum in hard sun (Pixabay 263587, TimePROTV, 2560x1440 copy), from 1.0 s, P5 grade
if want('crops_heat'):
    enc(Path(sys.argv[0]).resolve().parents[2] / '.media_in/crops_263587.mp4' if False else Path('/tmp/claude-0/s/986688174226/scratchpad/a46/px/assets/broll/crops_263587.mp4'),
        PUB / 'p5/crops_heat.mp4', f'fps=24,{FIT},{G_P5}', pre=['-ss', '1.0', '-t', '5.0'])

# P4-009 "robots install solar" (coordinator, 14 Dec): Geoff's supplied clip, Luminous Robotics "Pallet LUMI v2" announcement
# (YouTube QrjB2Z2SnvQ; footage/supplied_1214/lumi_v2.mp4, 1920x1080, 29.97 fps). Top-down: the robot picks a panel from the pallet,
# lifts, lays it on the tracker rail and turns for the next one: source 7.4-15.3 s = one full cycle (the shot is ~7.5 s). Real speed
# (fps=24 drops frames, no slow-mo). Cropped to the left 90 % x the middle 90 % (then cover 1920x1080), so the "LUMINOUS" lettering
# on the far end of the carrier never enters; 0.0-18.5 s is clean, 19 s is a whip blur, 20 s+ the logo card. P4 grade + grain.
if want('lumi'):
    enc(ROOT / 'footage/supplied_1214/lumi_v2.mp4', PUB / 'p4/lumi_install.mp4',
        f'fps=24,crop=iw*0.9:ih*0.9:0:ih*0.05,{FIT},{G_P4},{GRAIN}', pre=['-ss', '7.4', '-t', '7.9'])

# P6-020b: Geoff's F04 thin section under crossed polars, the WHOLE 12 s (360 frames at 30 fps): the microscope stage turns one full
# revolution in it, clockwise at a steady ~30.1 deg/s (measured frame to frame, rotation search on the 160 px field: 1.003 deg a frame),
# so it is a seamless loop. Real speed (fps=24), Lanczos 488 -> 880 px for the bigger loupe with a light unsharp, the P6 grade.
if want('xpl12'):
    enc(ROOT / 'assets/broll/incoming_geoff_11dec/F04_basalt_crossed_polars.mp4', PUB / 'p6/xpl12.mp4',
        'fps=24,scale=880:880:flags=lanczos,unsharp=5:5:0.6,colorlevels=rimin=0.06:gimin=0.06:bimin=0.06,eq=contrast=1.05')

# Cold open (L1 "thinking work", 2.2 s at L1 + 1.80): Geoff's F35 office clip (1280x720, 23.976 fps), source frames 12-71 (60 frames,
# every frame at 24 fps = 2.5 s for the 2.2 s slot). Upscaled with Real-ESRGAN realesr-general-x4v3 (the project's compact general /
# video model; ONNX Runtime on the CPU, tiles of 360 px; 4x then Lanczos down to 1920x1080), then BLENDED 65 / 35 with a plain Lanczos
# upscale of the same frame: the model alone smooths skin and hair a little (waxy at full size on the nearest faces), the blend keeps
# the natural texture and the model's cleaner edges. Then the cold open's grade (the warm people lean + POST, as thinking_office) and
# light grain. ESR = the folder of upscaled frames (ESRGAN venv, /tmp/claude-0/s/986688174226/scratchpad/esrgan; not kept).
ESR = Path('/tmp/claude-0/s/986688174226/scratchpad/esrgan')
if want('office_f35'):
    from PIL import Image
    tmpd = ESR / 'blend'; tmpd.mkdir(exist_ok=True)
    for k in range(12, 72):
        a = Image.open(ESR / f'up/f{k:04d}.png').convert('RGB'); b = Image.open(ESR / f'in/f{k:04d}.png').convert('RGB').resize((1920, 1080), Image.LANCZOS)
        Image.blend(b, a, 0.65).save(tmpd / f'b{k - 12:04d}.png')
    enc(tmpd / 'b%04d.png', PUB / 'open/office_f35_s24.mp4', 'colorbalance=rm=0.04:bm=-0.04,colorlevels=rimin=0.06:gimin=0.06:bimin=0.06,eq=contrast=1.05,noise=alls=3:allf=t',
        pre=['-framerate', '24'])
