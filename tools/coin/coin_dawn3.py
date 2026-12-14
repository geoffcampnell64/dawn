"""COIN-DAWN3 (J3 v3, 14 Dec; docs/match_cuts_20261212.md): the coin that ends Part Two becomes the Part Three planet with a dawn, in
J2-B v3's grammar (its lit rim becomes the limb and the sun breaks over it) but varied: a different face, no turn, a different sunrise.
The SAME coin (tools/coin/blender_coin.py, untouched: run it first in the same Blender call with --mode none), a new light and camera:
- frame 1 = P2B's coin at its hang: heads (the hand holding the orb, the rays) square to COIN-TURN's lens (theta 95 = render 219), lit
  by COIN-TURN's key and cool rim, so P2B's coin.mp4 dissolves into it;
- the coin does not turn (it drifts 3 deg): the LIGHT moves. It slides round from the key's place to behind the coin, low on the right,
  so night falls across the hand and the rays from left to right; the domed orb, standing proud of the face, holds the light longest;
- the camera pushes in and down onto the coin's axis (12 deg above it, so the top of the edge shows) with lens shift, so at frame 60
  the rim lies on the Part Three card's limb (haze edge: centre 1293, 1715 px, R 975 at 1920x1080); the lit crescent sits on the
  upper RIGHT of the rim (J2-B's on the crest), where the sun will break.
  blender -b -P tools/coin/blender_coin.py -P tools/coin/coin_dawn3.py -- --mode none --env 0.4 [--test] [--pct 50] [--samples 16]
Frames -> renders/coin/COIN-DAWN3[_test]/####.png (frames 1-60 used: the last 2.5 s of P2B; 6 frames handle).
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
LF = int(opt('--lf', '40'))           # the light is behind the coin from this frame (the night crossing the hand is the event: slower than J2's)
TH0, TH1 = float(opt('--th0', '95')), float(opt('--th1', '98'))   # heads square to the lens (render 219 = P2B's hang), a 3 deg drift
Z = 0.0062                            # COIN-TURN's height at render 219 (z eases 0.004 -> 0.007 over its 14 s)
WOB = 3.8                              # COIN-TURN's slight precession about Z at render 219 (4 sin(0.9 t), t = 9.08 s)

# light: COIN-TURN's key off (the moving light takes its place); its cool rim fades out with the day
lights = [o for o in bpy.data.objects if o.type == 'LIGHT']
for o in lights: o.data.energy = 0.0
cool = next((o for o in lights if abs(o.location.x + 0.10) < 1e-3), None)    # blender_coin.py's 'rim' light at (-0.10, 0.14, 0.02)
L = bpy.data.lights.new('back', 'AREA'); L.size = float(opt('--lsize', '0.012')); L.energy = float(opt('--energy', '20')); L.color = (1, 0.93, 0.85)
back = bpy.data.objects.new('back', L); sc.collection.objects.link(back)


def smooth(u): u = min(max(u, 0), 1); return u * u * (3 - 2 * u)
def theta(f): return TH0 + (TH1 - TH0) * (f - 1) / (F_END - 1)   # no turn: a slow drift (the coin hangs, as P2B left it)

cd = cam.data; cd.lens = 100; cd.sensor_fit = 'HORIZONTAL'; cd.sensor_width = 36; cd.dof.use_dof = False
cd.clip_start = 0.002                 # the end distance is 0.097 m: Blender's default near clip (0.1 m) cut the coin away (test 3)
aim0 = Vector((0, 0, 0.004)); c0 = aim0 + (Vector((0.035, -0.30, -0.045)) - aim0) * 0.987   # COIN-TURN's camera at render 219 (its 2 % push)
fpx = 100 / 36 * 1920
CX, CY, CR = 1293, 1715, 975          # the Part Three card's limb (haze edge, frame 0 of P3A)
d1 = fpx * R / CR
SX1, SY1 = -(CX - 960) / 1920, (CY - 540) / 1920
th_end = math.radians(TH1)
m_end = Vector((0, -math.sin(th_end), math.cos(th_end)))           # heads normal at the end (toward the lens)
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
    coin.rotation_euler = (math.radians(theta(f)), 0, math.radians(WOB)); coin.location = (0, 0, Z)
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
    # the light slides from the key's place round the right, low, to behind the coin: night crosses the hand from the left
    u = smooth((f - 1) / (LF - 1))
    D0, D1 = Vector((0.16, -0.02, 0.05)).normalized(), Vector((float(opt('--lx', '0.10')), 0.12, float(opt('--lz', '0.05')))).normalized()
    dl = D0.slerp(D1, u) if hasattr(D0, 'slerp') else D0.lerp(D1, u).normalized()
    bk = Vector((0, 0, Z)) + dl * 0.16
    back.location = bk; back.rotation_euler = (Vector((0, 0, Z)) - bk).to_track_quat('-Z', 'Y').to_euler()
    L.energy = 9 + (float(opt('--energy', '40')) - 9) * u; L.size = 0.03 + (float(opt('--lsize', '0.012')) - 0.03) * u
    L.keyframe_insert('energy'); L.keyframe_insert('size')
    if cool: cool.data.energy = 2.5 * (1 - u); cool.data.keyframe_insert('energy')
    for k in ('location', 'rotation_euler'): back.keyframe_insert(k)

sc.render.use_motion_blur = False
out = os.path.join(ROOT, 'renders', 'coin', 'COIN-DAWN3_test' if TEST else opt('--outname', 'COIN-DAWN3')); os.makedirs(out, exist_ok=True)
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
