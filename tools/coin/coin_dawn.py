"""COIN-DAWN (J2-B v3, 14 Dec; docs/match_cuts_20261212.md): the coin at the end of Part One becomes the night side of the planet. The SAME
coin (tools/coin/blender_coin.py, untouched: run it first in the same Blender call with --mode none) with a new light and camera only:
- frame 1 continues C12 exactly: COIN-TURN's camera (100 mm, (0.035, -0.30, -0.045)), the coin where c12_coin.mp4 has it 2.5 s before the cut (theta 144,
  COIN-TURN's convention: heads to the lens at 90, edge-on at 180, tails at 270), so the cut from c12_coin.mp4 is a cut on the same coin;
- the coin keeps turning (36 deg/s, C12's rate, easing to 15 deg/s) until its dark face (tails) is ~8 deg off square to the lens;
- the light is BEHIND it, high and to the right: only a thin crescent of rim catches it, the face stays dark (a little sunrise
  environment in the steel, --env 0.15): a planet's night side just before sunrise;
- the camera pushes in and down on the coin's axis, with lens shift, so at the last frame the rim circle sits exactly where the Part
  Two card's limb is (centre 1289, 1880 px, radius 1044 px at 1920x1080): f = 100/36 x 1920 = 5333 px, distance = f x R / 1044.
  blender -b -P tools/coin/blender_coin.py -P tools/coin/coin_dawn.py -- --mode none --env 0.4 [--test] [--pct 50] [--samples 16] [--lf 26]
--test: 25 %, 8 samples, frames 1, 30, 60. Frames -> renders/coin/COIN-DAWN[_test]/####.png (60 frames = 2.5 s; 6 frames handle).
"""
import math, os, sys
import bpy
from mathutils import Vector, Matrix

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
opt = lambda k, d: args[args.index(k) + 1] if k in args else d
TEST = '--test' in args
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sc = bpy.context.scene; coin = bpy.data.objects['COIN']; cam = bpy.data.objects['cam']
R = 0.019
FPS, N = 24, 66                       # 2.5 s move + handle
F_END = 60                            # the frame that must match the card's limb (the cut is after frame 60)
LF = int(opt('--lf', '26'))           # the light is behind the coin from this frame (44 let the skull face catch the key mid-turn, pass 2)
TH0, TH1 = float(opt('--th0', '144')), 262.0   # theta at frame 1 = C12's coin at the cut (render 94.6, 36 deg/s; edge-on at 180 lands on "took") -> 8 deg short of the tails face
Z = 0.0055                            # COIN-TURN's height mid-shot

# light: the front key and the cool rim off; one small hard light behind the coin, high and right
for o in bpy.data.objects:
    if o.type == 'LIGHT': o.data.energy = 0.0
L = bpy.data.lights.new('back', 'AREA'); L.size = float(opt('--lsize', '0.012')); L.energy = float(opt('--energy', '20')); L.color = (1, 0.93, 0.85)
back = bpy.data.objects.new('back', L); sc.collection.objects.link(back)


def smooth(u): u = min(max(u, 0), 1); return u * u * (3 - 2 * u)
def theta(f):                          # C12's 36 deg/s (1.5 deg/frame) easing to 15 deg/s (0.62), landing on TH1 at F_END (cubic Hermite)
    h = F_END - 1
    if f >= F_END: return TH1 + 0.62 * (f - F_END)
    u = (f - 1) / h
    h00, h10, h01, h11 = 2*u**3 - 3*u**2 + 1, u**3 - 2*u**2 + u, -2*u**3 + 3*u**2, u**3 - u**2
    return h00 * TH0 + h10 * h * 1.5 + h01 * TH1 + h11 * h * 0.62

cd = cam.data; cd.lens = 100; cd.sensor_fit = 'HORIZONTAL'; cd.sensor_width = 36; cd.dof.use_dof = False
cd.clip_start = 0.002                 # the end distance is 0.097 m: Blender's default near clip (0.1 m) cut the coin away (test 3)
c0, aim0 = Vector((0.035, -0.30, -0.045)), Vector((0, 0, 0.004))
fpx = 100 / 36 * 1920
d1 = fpx * R / 1044
SX1, SY1 = -(1289 - 960) / 1920, (1880 - 540) / 1920
th_end = math.radians(TH1)
m_end = -Vector((0, -math.sin(th_end), math.cos(th_end)))          # tails normal at the end (toward the lens)
# the lens sits ELEV above the coin's axis, so the top of the reeded edge shows as a thin band, lit from behind: the crescent (a coin
# seen exactly on its axis shows no edge at all; test 1). The rim reads 2 % flatter than a circle (cos 12 deg), corrected in the comp.
ELEV = float(opt('--elev', '12'))
v_end = Matrix.Rotation(math.radians(-ELEV), 3, 'X') @ m_end
c1 = Vector((0, 0, Z)) + v_end * d1
def look_dir(o, fwd):
    up = Vector((0, 0, 1)); up = (up - fwd * up.dot(fwd)).normalized(); right = fwd.cross(up)
    o.rotation_euler = Matrix((right, up, -fwd)).transposed().to_euler()

sc.frame_start, sc.frame_end = 1, N
for f in range(1, N + 1):
    sc.frame_set(f)
    coin.rotation_euler = (math.radians(theta(f)), 0, 0); coin.location = (0, 0, Z)
    coin.keyframe_insert('rotation_euler'); coin.keyframe_insert('location')
    e = smooth((f - 1) / (F_END - 1))
    # distance eases in log space (an even push), the axis turns from COIN-TURN's view to the coin's axis, the shift slides in
    p0 = c0 - aim0; p1 = c1 - Vector((0, 0, Z))
    dist = math.exp((1 - e) * math.log(p0.length) + e * math.log(p1.length))
    dirv = p0.normalized().lerp(p1.normalized(), e).normalized()
    tgt = aim0.lerp(Vector((0, 0, Z)), e)
    cam.location = tgt + dirv * dist; look_dir(cam, (-dirv).normalized())
    cd.shift_x, cd.shift_y = SX1 * e, SY1 * e
    for k in ('location', 'rotation_euler'): cam.keyframe_insert(k)
    cd.keyframe_insert('shift_x'); cd.keyframe_insert('shift_y')
    # the light sets behind the coin: it starts where COIN-TURN's key is (front right, so the cut from C12 holds), swings round the right
    # side, low (17 deg up: passing overhead lit the skull face full on mid-turn, test 4), and behind
    # by frame LF, and night falls across the face; at the end only the top of the edge catches it: the crescent
    u = smooth((f - 1) / (LF - 1))
    D0, D1 = Vector((0.16, -0.02, 0.05)).normalized(), Vector((float(opt('--lx', '0.05')), 0.14, float(opt('--lz', '0.045')))).normalized()
    dl = D0.slerp(D1, u) if hasattr(D0, 'slerp') else D0.lerp(D1, u).normalized()
    bk = Vector((0, 0, Z)) + dl * 0.16
    back.location = bk; back.rotation_euler = (Vector((0, 0, Z)) - bk).to_track_quat('-Z', 'Y').to_euler()
    L.energy = 9 + (float(opt('--energy', '40')) - 9) * u; L.size = 0.03 + (float(opt('--lsize', '0.012')) - 0.03) * u
    L.keyframe_insert('energy'); L.keyframe_insert('size')
    for k in ('location', 'rotation_euler'): back.keyframe_insert(k)

sc.render.use_motion_blur = False
out = os.path.join(ROOT, 'renders', 'coin', 'COIN-DAWN_test' if TEST else opt('--outname', 'COIN-DAWN')); os.makedirs(out, exist_ok=True)
sc.render.resolution_percentage = 25 if TEST else int(opt('--pct', '50'))
sc.cycles.samples = 8 if TEST else int(opt('--samples', '16'))
sc.render.use_overwrite = False; sc.render.use_placeholder = True
if bpy.app.background and '--dry' not in args:
    if TEST:
        for f in [int(v) for v in opt('--tf', '1,30,60').split(',')]:
            sc.frame_set(f); sc.render.filepath = os.path.join(out, f'{f:04d}.png'); bpy.ops.render.render(write_still=True)
        sys.exit(0)
    sc.render.filepath = os.path.join(out, '####')
    if opt('--frames', ''): a2, b2 = (int(v) for v in opt('--frames', '').split('-')); sc.frame_start, sc.frame_end = a2, b2
    bpy.ops.render.render(animation=True); sys.exit(0)
