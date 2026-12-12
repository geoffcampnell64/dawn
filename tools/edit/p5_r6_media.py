"""Part Five + cold open, Review 6 media (11 Dec, batch 3): better real footage for the "installs" beat, the commuters, the
buildings rule (no two building shots in a row; a building going up must be a high-rise), the F16 rail re-scan, and the cold
open's first "thinking work" shot. Trimmed and graded like tools/edit/p5_r5_media.py (one ffmpeg pass per clip: 24 fps,
1920x1080 cover crop, true blacks, light contrast; people lean warm). Writes motion/public/p5/*_r6.mp4 and motion/public/open/.
Sources and licences: assets/broll/CREDITS.txt; credits in docs/description_credits.md (never on screen).
Usage: python3 -I tools/edit/p5_r6_media.py ROOT [name ...]   (no names = all; existing outputs are skipped)"""
import subprocess, sys
from pathlib import Path
ROOT = Path(sys.argv[1]); ONLY = set(sys.argv[2:])
A = ROOT / 'assets/broll'; PUB = ROOT / 'motion/public'
POST = 'colorlevels=rimin=0.06:gimin=0.06:bimin=0.06,eq=contrast=1.05'
FIT = 'scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos,crop=1920:1080,setsar=1'
WARM = 'colorbalance=rm=0.04:bm=-0.04'                     # people shots lean warm (house rule: warm = human)
MCI = 'minterpolate=fps=24:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1'
# out (under motion/public): (source under assets/broll, in s, source duration s, filter before FIT, after FIT).
# Durations cover the shot + ~0.2 s so no clip runs out and freezes.
CLIPS = {
    # P5-005a L107 "What those zones build first is more factories. By the early 2030s a factory cell can make a copy of itself."
    # (7.10 s): a 5-axis machining centre cutting a railway wheel (Pixabay 78332, AlexKopeykin): machines making machine parts,
    # inside a working factory. Replaces the precast factory hall going up (Geoff: a building going up must be a high-rise).
    'p5/factory_r6':   ('P5-005r6f_78332.mp4', 1.0, 8.0, 'fps=24', ''),             # 12 Dec pacing: shot 7.75 s (was 7.4)
    # P5-005b "It builds the machines, installs them, tests them and starts production" (4.04 s): a technician wiring and testing a
    # machine's control cabinet with a multimeter (Pixabay 159674, CreativeCommonsCentral). Replaces the chain-hoist rigging.
    'p5/install_r6':   ('P5-005r6d_159674.mp4', 1.2, 4.4, 'fps=24', WARM),
    # P5-009 L107 "housing and infrastructure cost thirty to fifty percent less to build ... renting and owning" (10.04 s): a
    # residential tower going up under its tower crane on the Ostend seafront, Belgium, from a high static vantage (Pixabay 206315,
    # fokus_media; 2560 px copy). Replaces Pixabay 4150 (mid-rise blocks). Not the P5-002 tower (Pixabay 37179: a different
    # building and shoot, close on a crew fitting facade panels). (Pixabay 1009, a soft close view of a concrete tower, was tried.)
    'p5/housing_r6':   ('P5-009r6b_206315.mp4', 3.0, 11.8, 'fps=24', ''),           # 12 Dec pacing: shot 11.54 s (was 10.3)
    # P5-010 L109 "The years between the two crossovers are hard on people who work for a living" (6.70 s): rush-hour pedestrians
    # and traffic at a Manhattan crossing (Pixabay 173335, TahaImtiaz16). Replaces the station-corridor commuters (36510).
    'p5/commuters_r6': ('P5-010r6_173335.mp4', 2.0, 9.6, 'fps=24', WARM),         # 12 Dec pacing: shot 9.38 s (was 6.9)
    # P5-022a L115 "Robots lay high-speed rail at thousands of kilometres a year," (4.06 s, cut moved to "robotic" 203.80): F16
    # re-scan, the ground-level shot (source cuts 114.32 / 116.96) of two long welded rails coming down off the rail train onto the
    # new sleepers and their fastenings: rail visibly being laid. Logo-free copy (F16_rail_laying_nologo.mp4); the thin white
    # border at left cropped off. 2.58 s slowed 1.62x with motion-compensated interpolation.
    'p5/sup_rail_r6':  ('incoming_geoff_11dec/F16_rail_laying_nologo.mp4', 114.36, 2.58,
                        'crop=iw*0.95:ih*0.95:iw*0.05:0,setpts=PTS*1.62,' + MCI, ''),
    # Cold open, L1 "...more of the world's thinking work" (2.2 s at L1 +1.80): an open-plan office, people at their computers
    # (Pixabay 27091, chuduyen215). Replaces the NASA Mission Control shot (thinking_mcc_v2.mp4).
    'open/thinking_office': ('OPEN-think_27091.mp4', 2.0, 3.2, 'fps=24', WARM),
    # 12 Dec, P5-025f L117 "...the end of factory farming, which confines tens of billions of animals" (3.92 s shot, then the
    # Animals chart): Geoff's supplied clip F30, a slow aerial over a cattle feedlot, Wakanui, New Zealand (source and licence to
    # confirm; credit in the description only). 25 -> 24 fps by retiming (4% slower, as sup_hull), 4.3 s of the 6.0 s source.
    'p5/feedlot':      ('incoming_geoff_12dec/F30_wakanui_feedlot.mp4', 0.8, 4.3, 'setpts=PTS*25/24,fps=24', ''),
}
for n, (src, t0, dur, pre, post) in CLIPS.items():
    o = PUB / f'{n}.mp4'
    if (ONLY and n not in ONLY and n.split('/')[-1] not in ONLY) or (not ONLY and o.exists()): continue
    vf = ','.join(x for x in [pre, FIT, post, POST] if x)
    tmp = o.with_name(o.stem + '.part.mp4')         # write aside, then rename: render bundles hold hard links to the old file
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-t', str(dur), '-i', str(A / src), '-an', '-vf', vf,
                    '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', str(tmp)], check=True)
    tmp.replace(o)
    d = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(o)], capture_output=True, text=True).stdout
    print('clip', n, d.strip().rstrip(','))
