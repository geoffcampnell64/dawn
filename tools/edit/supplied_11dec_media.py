"""Geoff's supplied footage of 11 Dec (assets/broll/incoming_geoff_11dec, see CLIPS.md there) trimmed, conformed to 24 fps,
cover-cropped to 1920x1080 and given the P4/P5 grade in ONE ffmpeg pass each. Writes motion/public/p4/sup_*.mp4, p5/sup_*.mp4 and sectionC/c05_unitree.mp4.
The picture components read these through one constant per clip (motion/src/p4/supplied.ts, motion/src/p5/supplied.ts): to swap a
clip, change its row here and its constant there. Credits: description only (docs/description_credits.md, "supplied footage").
AV1 sources are decoded with libaom-av1 (this ffmpeg's dav1d path aborts on some seeks).
Usage: python3 -I tools/edit/supplied_11dec_media.py ROOT [name ...]   (no names = all; existing outputs are skipped)"""
import subprocess, sys
from pathlib import Path
ROOT = Path(sys.argv[1]); ONLY = set(sys.argv[2:])
SRC = ROOT / 'assets/broll/incoming_geoff_11dec'; PUB = ROOT / 'motion/public'
POST = 'colorlevels=rimin=0.06:gimin=0.06:bimin=0.06,eq=contrast=1.05'
FIT = 'scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,setsar=1'
# out: (source, AV1?, in s, duration s of source used, filter chain before FIT/grade)
CLIPS = {
    # FC06 L101 "holding a plasma many times hotter than the Sun's core" (6.5 s shot): 25 -> 24 fps by retiming (4% slower)
    'p4/sup_plasma': ('F12_iter_plasma.mp4', False, 0.15, 7.8, 'setpts=PTS*25/24,fps=24'),
    # FC07 L101 "In the early twenty thirties an experimental reactor" (2.7 s shot): NIF target bay
    'p4/sup_nif': ('F13_nif.mp4', False, 0.0, 3.1, 'fps=24'),
    # FC08 L101 "By twenty forty the first fusion power plants are under construction" (8.28 s shot): the whole ITER sector
    # time-lapse sped 2.35x (19.65 s -> 8.36 s) so the sector visibly lands; the dark lens-edge pillar at right cropped off
    'p4/sup_iter_pit': ('F11_iter_vv_sector_pit.mp4', True, 0.1, 19.65, 'crop=1800:1012:0:34,setpts=PTS/2.35,fps=24'),
    # 16 Dec v8 QA P4_F32: the same cut pre-slowed to 0.75 (PTS/(2.35*0.75)) so shots.tsx plays it at rate 1 with no repeated frames
    'p4/sup_iter_pit_s75': ('F11_iter_vv_sector_pit.mp4', True, 0.1, 19.65, 'crop=1800:1012:0:34,setpts=PTS/1.7625,fps=24'),
    # FC16 L115 "robotic shipyards turn out cargo ships powered by small nuclear reactors" (4.8 s shot): one shot of the
    # compilation (cuts at 112.44 / 117.20): a bow hull block lowered into the building dock; 25 -> 24 fps retime = 4.86 s
    'p5/sup_hull': ('F17_container_ship_construction.mp4', True, 112.50, 4.66, 'setpts=(PTS-STARTPTS)*25/24,fps=24'),
    # FC15 L115 "Robots lay high-speed rail at thousands of kilometres a year" (3.9 s shot): F16 (ETF track-laying film, logo-cropped
    # copy), the uncaptioned top-down shot (cuts 118.52 / 124.68) of a walking spider excavator guiding a long welded rail onto new
    # sleepers. Only 118.53-121.88 is used (after it the drone pulls back and the maker's name and logo on the cab come into view),
    # slowed 1.21x to ~4 s with motion-compensated interpolation; cropped to the top 78% (1.28x up) to keep the cab lettering and the
    # white edge strips out.
    'p5/sup_rail': ('F16_rail_laying_nologo.mp4', False, 118.53, 3.35,
                    'crop=1500:844:40:0,setpts=PTS*1.21,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1'),
    # FC18 L117 "tanks like the ones that brew beer are producing real dairy proteins…" (8.8 s shot): the 3.0 s tank-hall shot,
    # cropped clear of the hose print, the wall notice, the "B1" marking and the worker (no slow-motion person), then slowed
    # 3.1x with motion-compensated interpolation (camera drift only, so the slow-down does not show). The control-panel half of
    # F18_kombucha_full.mp4 is not used: its plaque, HMI bezel and screen carry maker names and "kombucha brewing system".
    'p5/sup_tanks': ('F18_kombucha_tanks.mp4', False, 0.0, 3.0,
                     'crop=2208:1242:768:440,scale=1920:1080:flags=lanczos,setpts=PTS*3.1,minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1'),
    # P1 C5 L29 "They matter because they can work anywhere built for people, including the factories that make more robots."
    # (6.21 s shot): F23 Unitree, the second shot (cuts 23.0 / 42.4; the 42.4+ end card with the logo and the first shot's
    # "2x speed" caption are not used): humanoids working a parts line, nearest one picking from a blue tray. The supplied clip
    # runs at 2x (its own caption), so 23.1-26.3 is played at half speed = real time (50 -> 25 -> 24 fps by dropping frames,
    # no interpolation). No logo or watermark in this stretch (the shelf's bin label is the factory's own).
    # 12 Dec paced narration: the shot is now 6.82 s, so 23.1-26.65 (3.55 s -> 7.1 s; same shot, still no logo; was 3.2)
    # 14 Dec note 3: swapped to the first shot, the MOTOR ASSEMBLY (humanoid picks up a wound stator and seats parts on it on a blue
    # bench): 4.6-8.0 s, clean of the title (0-0.5 s) and the "2x speed" caption (0.5-4.2 s). Half speed = real time = 6.8 s.
    # c05_unitree_s24 (what SectionC.tsx plays) is the same cut conformed 25 -> 24 fps by retiming (0.96x, every frame kept, 7.08 s).
    'sectionC/c05_unitree': ('F23_unitree.webm', False, 4.6, 3.4, 'setpts=PTS*2,fps=24'),
    'sectionC/c05_unitree_s24': ('F23_unitree.webm', False, 4.6, 3.4, 'setpts=PTS*2*25/24,fps=24'),
}
for n, (src, av1, t0, dur, pre) in CLIPS.items():
    o = PUB / f'{n}.mp4'
    if (ONLY and n not in ONLY and n.split('/')[-1] not in ONLY) or (not ONLY and o.exists()): continue
    o.parent.mkdir(parents=True, exist_ok=True)
    vf = ','.join(x for x in [pre, FIT, POST] if x)
    dec = ['-c:v', 'libaom-av1'] if av1 else []
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-t', str(dur), *dec, '-i', str(SRC / src), '-an', '-vf', vf,
                    '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', str(o)], check=True)
    d = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(o)], capture_output=True, text=True).stdout
    print('clip', n, d.strip().rstrip(','))
