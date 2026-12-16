"""COIN-FLIP48 (v8, Geoff 15 Dec, the odds graphic C11: "can we make those coins look a little bit more real? Just slightly."):
small flip sprites of THE coin for the odds strip (motion/src/sectionC/OddsStrip.tsx). The SAME coin (tools/coin/blender_coin.py,
untouched: run it first in the same Blender call with --mode none), its own key, rim and sunrise reflections; a new camera only:
- orthographic, square, a little above the coin (ELEV deg), so the reeded edge shows as a band while it turns;
- one full end-over-end turn about X (the film's flip axis) in N frames: frame 0 heads square to the lens (theta 90, the
  COIN-TURN convention), frame N/4 edge-on, frame N/2 tails (the skull) square, 3N/4 edge-on again;
- RGBA on a transparent film, so the chart's black shows round it;
- one soft fill from above the lens (--fill, W): at sprite size a face tilted away from the raking key went black and the coin
  vanished for a third of each turn (test 1); the fill keeps a dim sheen on it. The key, rim and sunrise reflections are the film's.
  blender -b -P tools/coin/blender_coin.py -P tools/coin/coin_sprites.py -- --mode none --env 1.0 [--fill 0.6] [--fill-size 0.3] [--px 128] [--samples 24] [--test]
Frames -> renders/coin/COIN-FLIP48[_test]/00.png ... 47.png (copy to motion/public/coin/flip/).
"""
import math, os, sys
import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
opt = lambda k, d: args[args.index(k) + 1] if k in args else d
TEST = '--test' in args
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sc = bpy.context.scene; coin = bpy.data.objects['COIN']; cam = bpy.data.objects['cam']
R = 0.019
N = int(opt('--n', '48'))
ELEV = float(opt('--elev', '14'))
PX = int(opt('--px', '128'))

cd = cam.data; cd.type = 'ORTHO'; cd.ortho_scale = 2.16 * R; cd.dof.use_dof = False; cd.clip_start = 0.001
d = 0.25
cam.location = Vector((0, -d * math.cos(math.radians(ELEV)), d * math.sin(math.radians(ELEV))))
cam.rotation_euler = (Vector((0, 0, 0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
coin.location = (0, 0, 0)
FILL = float(opt('--fill', '0.6'))
if FILL > 0:
    Lf = bpy.data.lights.new('fill', 'AREA'); Lf.size = float(opt('--fill-size', '0.3')); Lf.energy = FILL; Lf.color = (1, 0.97, 0.93)
    fo = bpy.data.objects.new('fill', Lf); sc.collection.objects.link(fo)
    fo.location = Vector((0.03, -0.16, 0.12)); fo.rotation_euler = (Vector((0, 0, 0)) - fo.location).to_track_quat('-Z', 'Y').to_euler()

sc.render.resolution_x = sc.render.resolution_y = PX; sc.render.resolution_percentage = 100
sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'; sc.render.image_settings.file_format = 'PNG'
sc.render.use_motion_blur = False
sc.cycles.samples = 8 if TEST else int(opt('--samples', '24'))
out = opt('--out', os.path.join(ROOT, 'renders', 'coin', 'COIN-FLIP48_test' if TEST else 'COIN-FLIP48')); os.makedirs(out, exist_ok=True)   # --out: another folder (16 Dec thumbnail toss)
frames = [int(v) for v in opt('--tf', '0,6,12,24').split(',')] if TEST else ([int(v) for v in opt('--only', '').split(',')] if '--only' in args else range(N))
if bpy.app.background:
    for i in frames:
        coin.rotation_euler = (math.radians(90 + 360 * i / N), 0, 0)
        sc.render.filepath = os.path.join(out, f'{i:02d}.png'); bpy.ops.render.render(write_still=True)
    sys.exit(0)
