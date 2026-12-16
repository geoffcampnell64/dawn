"""The face-on skull coin, re-rendered for the thumbnail master (Geoff, 16 Dec: "fully re-render the flat-on skull coin to really sell
the image"). The SAME coin and set (run tools/coin/blender_coin.py --mode none first in the same Blender call: steel, reliefs, the
raking key, the rim and the sunrise reflections); the same camera as the thumbnail toss (orthographic, ELEV deg above, frame 12 of 24 =
tails square). What changes is light made for the relief, so the skulls read as skulls and the steel still looks like steel:
- a large soft area light above and in front (--sheen W): a broad gradient across the face, the metal's own highlight;
- a soft spotlight on the centre skull (--spot W, --spot-deg cone): lifts it the honest way, with real light, so the metal stays metal;
- the hard raking key and cool rim stay (--key-scale scales the key).
  blender -b -P tools/coin/blender_coin.py -P tools/coin/coin_skull_hero.py -- --mode none --env 1.0 --grid 900 --px 1200 --samples 96 --out DIR --name NAME
"""
import math, os, sys
import bpy
from mathutils import Vector
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
opt = lambda k, d: args[args.index(k) + 1] if k in args else d
sc = bpy.context.scene; coin = bpy.data.objects['COIN']; cam = bpy.data.objects['cam']; R = 0.019
ELEV, PX = float(opt('--elev', '14')), int(opt('--px', '1200'))
cd = cam.data; cd.type = 'ORTHO'; cd.ortho_scale = 2.16 * R; cd.dof.use_dof = False; cd.clip_start = 0.001
d = 0.25; cam.location = Vector((0, -d * math.cos(math.radians(ELEV)), d * math.sin(math.radians(ELEV))))
cam.rotation_euler = (Vector((0, 0, 0)) - cam.location).to_track_quat('-Z', 'Y').to_euler()
coin.location = (0, 0, 0); coin.rotation_euler = (math.radians(90 + 360 * 12 / 24), 0, 0)      # tails square, as toss frame 12
def aim(o, t): o.rotation_euler = (Vector(t) - o.location).to_track_quat('-Z', 'Y').to_euler()
K = bpy.data.objects['key']; K.data.energy *= float(opt('--key-scale', '1.0'))
if '--key-pos' in args: K.location = Vector(tuple(float(v) for v in opt('--key-pos', '').split(','))); aim(K, (0, 0, 0))   # e.g. a low raking key from upper left
K.data.size *= float(opt('--key-size', '1.0'))
SHEEN = float(opt('--sheen', '1.2'))
if SHEEN > 0:
    L = bpy.data.lights.new('sheen', 'AREA'); L.size = 0.22; L.energy = SHEEN; L.color = (1, 0.98, 0.95)
    o = bpy.data.objects.new('sheen', L); sc.collection.objects.link(o); o.location = Vector((-0.05, -0.15, 0.16)); aim(o, (0, 0, 0))
SPOT = float(opt('--spot', '0.6'))
if SPOT > 0:
    L = bpy.data.lights.new('spot', 'SPOT'); L.energy = SPOT; L.spot_size = math.radians(float(opt('--spot-deg', '9'))); L.spot_blend = 0.85
    L.shadow_soft_size = 0.004; L.color = (0.95, 0.97, 1.0)
    o = bpy.data.objects.new('spot', L); sc.collection.objects.link(o); o.location = Vector(tuple(float(v) for v in opt('--spot-pos', '-0.06,-0.20,0.10').split(','))); aim(o, tuple(float(v) for v in opt('--spot-aim', '0.0008,0,-0.0005').split(',')))
sc.render.resolution_x = sc.render.resolution_y = PX; sc.render.resolution_percentage = 100
sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'; sc.render.image_settings.file_format = 'PNG'
sc.render.use_motion_blur = False; sc.cycles.samples = int(opt('--samples', '96'))
out = opt('--out', '.'); os.makedirs(out, exist_ok=True)
sc.render.filepath = os.path.join(out, opt('--name', 'skull_hero') + '.png')
if bpy.app.background: bpy.ops.render.render(write_still=True); sys.exit(0)
