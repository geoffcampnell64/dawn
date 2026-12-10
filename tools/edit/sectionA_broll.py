"""Section A real B-roll: fetch (by Pixabay id, if missing), trim to the part we use, grade toward the look bible, 1080p.
Human/physical work -> warm golden-hour refs (I series); machines and infrastructure -> cool steel refs (SAS, TCR).
Rebuildable after a container reset: python3 -I tools/edit/sectionA_broll.py ROOT   (needs PIXABAY_API_KEY only to re-fetch)"""
import json, os, subprocess, sys, urllib.parse
from pathlib import Path
ROOT = Path(sys.argv[1]); SRC = ROOT / 'assets' / 'broll'; OUT = ROOT / 'motion' / 'public' / 'sectionA'; OUT.mkdir(parents=True, exist_ok=True)
R = lambda *n: [str(ROOT / 'refs' / 'crops' / f'{x}.jpg') for x in n]
#   out name          source file            pixabay id  in(s) dur(s)  refs                     strength
CLIPS = [
    ('a01_walkers',  'A01_6387.mp4',      6387,  2.0, 6.0, R('I6', 'I5'),            0.45),   # top-down walkers (go to work)
    ('a02_welder',   'A02w_135849.mp4', 135849,  2.0, 5.0, R('I15', 'I16'),          0.35),   # welder in the dark, sparks the only light (real, 2022; the first pick was AI)
    ('a03_city',     'A03_86350.mp4',    86350,  5.0, 7.5, R('I6', 'I9'),            0.35),   # city at night, the hour count
    ('a08_combine',  'A08_86119.mp4',    86119,  3.0, 3.0, R('I6', 'I4'),            0.40),   # fields
    ('a08_laser',    'A08d_88226.mp4',   88226,  8.6, 3.0, R('I16', 'I8'),           0.35),   # factories (laser sparks)
    ('a08_wok',      'A08_24999.mp4',    24999,  1.2, 3.0, R('I16', 'I6'),           0.35),   # kitchens (and care homes)
    ('a01v2_teacher', 'L3_teacher_106705.mp4', 106705, 4.0, 3.4, R('I6', 'I5'),       0.45),   # L3 v2: a teacher with the class (real classroom)
    ('a01v2_line',   'L3_line_271463.mp4', 271463,  2.0, 2.7, R('I6', 'I5'),         0.45),   # L3 v2: a line worker at her machine (textile line)
    ('a20_towers',   'A20_28444.mp4',    28444,  1.5, 5.0, R('SAS2', 'S1'),          0.45),   # cooling towers
]
def fetch(name, pid):
    f = SRC / name
    if f.exists(): return f
    key = os.environ['PIXABAY_API_KEY']
    h = json.loads(subprocess.check_output(['curl', '-sS', 'https://pixabay.com/api/videos/?' + urllib.parse.urlencode({'key': key, 'id': pid})]))['hits'][0]
    subprocess.run(['curl', '-sS', '-L', h['videos']['large']['url'], '-o', str(f)], check=True); return f
# extra per-clip finishing after the grade (black point etc.)
POST = {'a02_welder': 'colorlevels=rimin=0.10:gimin=0.10:bimin=0.10,eq=contrast=1.06:saturation=1.05'}   # Geoff: the welder's blacks read grey
# L3 v2 people: deep blacks, golden warmth (both sources are flat fluorescent interiors)
GOLD = "curves=all='0/0 0.10/0.035 0.5/0.47 0.85/0.86 1/0.98',colortemperature=temperature=4300:mix=0.7,eq=saturation=1.12,vignette=angle=PI/6"
POST.update({'a01v2_teacher': GOLD, 'a01v2_line': GOLD})
# NASA stills given a slow push toward the vanishing point (public domain): (out, file, crop x,y,w,h, vanishing point fx,fy, secs, zoom, refs, k)
STILLS = [
    # (the NASA Pleiades aisle was tried for A14 and dropped: too evenly lit; A14 is a generated still awaiting Geoff's motion choice)
]
for out, f, (cx, cy, cw, ch), (fx, fy), secs, zoom, refs, k in STILLS:
    n = int(secs * 24); tmp = OUT / f'_{out}.mp4'; dst = OUT / f'{out}.mp4'
    vf = (f"crop={cw}:{ch}:{cx}:{cy},scale=3840:2160,zoompan=z='1+{zoom - 1}*on/{n}':x='(iw-iw/zoom)*{fx}':y='(ih-ih/zoom)*{fy}'"
          f":d={n}:s=1920x1080:fps=24")
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(SRC / f), '-vf', vf, '-frames:v', str(n), '-c:v', 'libx264', '-crf', '12', str(tmp)], check=True)
    subprocess.run([sys.executable, '-I', str(ROOT / 'tools' / 'gen' / 'finish_clip.py'), str(tmp), str(dst), str(k), *refs], check=True, capture_output=True)
    tmp.unlink()
    if out in POST:
        fixed = OUT / f'_{out}_post.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(dst), '-vf', POST[out], '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', str(fixed)], check=True)
        fixed.replace(dst)
    print(dst.name)
for out, name, pid, t0, dur, refs, k in CLIPS:
    if (OUT / f'{out}.mp4').exists() and '--all' not in sys.argv: continue
    src = fetch(name, pid); tmp = OUT / f'_{out}.mp4'; dst = OUT / f'{out}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t0), '-i', str(src), '-t', str(dur), '-an', '-vf', 'scale=1920:1080:flags=lanczos',
                    '-c:v', 'libx264', '-crf', '12', str(tmp)], check=True)
    subprocess.run([sys.executable, '-I', str(ROOT / 'tools' / 'gen' / 'finish_clip.py'), str(tmp), str(dst), str(k), *refs], check=True, capture_output=True)
    tmp.unlink()
    if out in POST:
        fixed = OUT / f'_{out}_post.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(dst), '-vf', POST[out], '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', str(fixed)], check=True)
        fixed.replace(dst)
    print(dst.name)
