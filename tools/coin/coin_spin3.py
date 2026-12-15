"""COIN-SPIN3 (J3 v4, 14 Dec notes, item 12): P2B's coin into the Part Three card without a pause.
Geoff: "It's fine if it's face-on, but it shouldn't look like the coin pauses in the air, then moves down and turns into the planet ...
Use the WHOLE coin." So the coin never stops: it keeps its momentum, comes face-on, and flies at the lens until its WHOLE disc is the
planet's disc; its rim becomes the lit limb at dawn (the comp, cardout/CoinSpin3.tsx, dissolves the metal into the Earth).
The SAME coin (tools/coin/blender_coin.py, untouched: run it first in the same Blender call with --mode none), a new move only:
- plate frame 1 = P2B's shot frame FA = 185 - N (p2b/coin.mp4 = COIN-TURN renders 163-284 played at 121/184 per shot frame), so the
  first DIS frames repeat COIN-TURN exactly (pose, camera, key, cool rim) and P2B's clip dissolves into the plate with nothing ghosting;
- the end-over-end turn (39.5 deg/s on screen) then hands its momentum to a spin about the coin's own axis: the flip decays
  exponentially onto heads-square while the spin rate rises by the same amount, so the coin never slows (|turn| + |spin| = const);
- the camera flies in along the coin's axis (12 deg above it, so the top of the reeded edge shows: the limb), distance eased in log
  space, lens shift sliding in, until the rim lies on the Part Three card's limb (LIMB3: centre 1291, 1670, R 942 at 1920x1080);
- the key slides round behind the coin (as COIN-DAWN3): night crosses the face, the top of the edge catches the low sun.
  blender -b -P tools/coin/blender_coin.py -P tools/coin/coin_spin3.py -- --mode none --env 0.4 [--test] [--pct 50] [--samples 16]
Frames -> renders/coin/COIN-SPIN3[_test]/####.png (N frames, the last N of P2B's coin shot).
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
SHOT, N, DIS = 185, int(opt('--n', '124')), 8          # P2B's coin shot (frames), the plate's length, the matched dissolve
FA = SHOT - N                                           # the shot frame of plate frame 1
V0 = 121 / (SHOT - 1)                                   # COIN-TURN render frames per shot frame (p2b/coin.mp4 re-timed, Footage.tsx)
LAND = N - int(opt('--settle', '10'))                   # the disc lies on the limb from this frame (the comp's dissolve runs over it)
LS, LF = N - int(opt('--lstart', '66')), N - int(opt('--lback', '12'))   # the key slides behind the coin over these frames (night falls late:
#                                                       the whole coin reads lit while it flies in)
TH_END = 450.0                                          # heads square to the coin's own axis (90 + 360)
CX, CY, CR = 1291, 1670, 942                            # LIMB3 (cardout/CoinDawn3.tsx): the Part Three limb with heat only at the rim
ELEV = float(opt('--elev', '12'))
SLAG = int(opt('--slag', '24'))                         # frames the lens shift lags the approach

def tr(i): return (162 + V0 * (FA + i - 1)) / 24             # COIN-TURN's own time (s) at plate frame i
def lin_z(t): u = min(max(t / 14, 0), 1); return 0.004 + 0.003 * (u * u * (3 - 2 * u))
def smooth(u): u = min(max(u, 0), 1); return u * u * (3 - 2 * u)
def smoother(u): u = min(max(u, 0), 1); return u * u * u * (u * (6 * u - 15) + 10)

# the turn: COIN-TURN's 60 deg/s (render time) until DIS, then the flip decays onto heads-square while the spin takes the rate over
w0 = 60 * V0 / 24                                        # deg per plate frame (1.64)
th_dis = -90 + 60 * tr(DIS)
tau = (TH_END - th_dis) / w0                             # exponential decay that lands exactly on TH_END with the same start rate
def theta(i): return -90 + 60 * tr(i) if i <= DIS else TH_END - (TH_END - th_dis) * math.exp(-(i - DIS) / tau)
def spin(i): return 0.0 if i <= DIS else w0 * (i - DIS) - (theta(i) - th_dis)   # the rate the flip loses, the spin gains
SPIN_DIR = -1 if '--ccw' not in args else 1             # clockwise seen from the lens: the top of the disc runs left to right
def wob(i): return 4 * math.sin(tr(i) * 0.9) * (1 - smooth((i - DIS) / 40))

lights = [o for o in bpy.data.objects if o.type == 'LIGHT']
key = next((o for o in lights if abs(o.location.x - 0.16) < 1e-3), None)    # blender_coin.py's key (0.16, -0.02, 0.05), 9 W
cool = next((o for o in lights if abs(o.location.x + 0.10) < 1e-3), None)   # its cool rim (-0.10, 0.14, 0.02), 2.5 W
for o in lights: o.data.energy = 0.0
L = bpy.data.lights.new('back', 'AREA'); L.color = (1, 0.93, 0.85)
back = bpy.data.objects.new('back', L); sc.collection.objects.link(back)

cd = cam.data; cd.lens = 100; cd.sensor_fit = 'HORIZONTAL'; cd.sensor_width = 36; cd.dof.use_dof = False; cd.clip_start = 0.002
aim0 = Vector((0, 0, 0.004)); C0 = Vector((0.035, -0.30, -0.045))
fpx = 100 / 36 * 1920
d1 = fpx * R / CR
SX1, SY1 = -(CX - 960) / 1920, (CY - 540) / 1920
m_end = Vector((0, -math.sin(math.radians(TH_END)), math.cos(math.radians(TH_END))))
v_end = Matrix.Rotation(math.radians(-ELEV), 3, 'X') @ m_end

def look_dir(o, fwd):
    up = Vector((0, 0, 1)); up = (up - fwd * up.dot(fwd)).normalized(); right = fwd.cross(up)
    o.rotation_euler = Matrix((right, up, -fwd)).transposed().to_euler()

sc.frame_start, sc.frame_end = 1, N
prev = None
for i in range(1, N + 1):
    sc.frame_set(i)
    t = tr(i); Z = lin_z(t)
    rot = Matrix.Rotation(math.radians(wob(i)), 3, 'Z') @ Matrix.Rotation(math.radians(theta(i)), 3, 'X') @ Matrix.Rotation(math.radians(SPIN_DIR * spin(i)), 3, 'Z')
    eul = rot.to_euler('XYZ', prev) if prev else rot.to_euler('XYZ'); prev = eul
    coin.rotation_euler = eul; coin.location = (0, 0, Z)
    coin.keyframe_insert('rotation_euler'); coin.keyframe_insert('location')
    # COIN-TURN's camera (its 2 % push over 14 s) until DIS; then one eased flight onto the coin's axis
    kpush = 1 - 0.02 * (t / (335 / 24))
    cA = aim0 + (C0 - aim0) * kpush
    e = smoother((i - DIS) / (LAND - DIS)) if i > DIS else 0.0
    es = smoother((i - DIS - SLAG) / (LAND - DIS - SLAG)) if i > DIS + SLAG else 0.0   # aim and lens shift lag the approach: it grows first
    p0 = cA - aim0; p1 = v_end * d1
    dist = math.exp((1 - e) * math.log(p0.length) + e * math.log(p1.length))
    dirv = p0.normalized().lerp(p1.normalized(), e).normalized()
    tgt = aim0.lerp(Vector((0, 0, Z)), e)
    cam.location = tgt + dirv * dist; look_dir(cam, (-dirv).normalized())
    cd.shift_x, cd.shift_y = SX1 * es, SY1 * es
    for k in ('location', 'rotation_euler'): cam.keyframe_insert(k)
    cd.keyframe_insert('shift_x'); cd.keyframe_insert('shift_y')
    # the key slides from its own place round the right, low, to behind the coin; the cool rim fades with the day
    u = smooth((i - LS) / (LF - LS))
    D0, D1 = Vector((0.16, -0.02, 0.05)).normalized(), Vector((float(opt('--lx', '0.10')), 0.12, float(opt('--lz', '0.05')))).normalized()
    dl = D0.slerp(D1, u) if hasattr(D0, 'slerp') else D0.lerp(D1, u).normalized()
    bk = Vector((0, 0, Z)) + dl * 0.169
    back.location = bk; back.rotation_euler = (Vector((0, 0, Z)) - bk).to_track_quat('-Z', 'Y').to_euler()
    L.energy = 9 + (float(opt('--energy', '40')) - 9) * u; L.size = 0.03 + (float(opt('--lsize', '0.012')) - 0.03) * u
    L.keyframe_insert('energy'); L.keyframe_insert('size')
    for k in ('location', 'rotation_euler'): back.keyframe_insert(k)
    if cool: cool.data.energy = 2.5 * (1 - u); cool.data.keyframe_insert('energy')

sc.render.use_motion_blur = False
out = os.path.join(ROOT, 'renders', 'coin', 'COIN-SPIN3_test' if TEST else opt('--outname', 'COIN-SPIN3')); os.makedirs(out, exist_ok=True)
sc.render.resolution_percentage = 25 if TEST else int(opt('--pct', '50'))
sc.cycles.samples = 8 if TEST else int(opt('--samples', '16'))
sc.render.use_overwrite = False; sc.render.use_placeholder = True
sc.render.use_persistent_data = True
print(f'[coin_spin3] N {N} FA {FA} theta(1) {theta(1):.1f} theta(DIS) {th_dis:.1f} tau {tau:.1f} spin(N) {spin(N):.0f} d1 {d1:.4f}')
if bpy.app.background and '--dry' not in args:
    if TEST:
        for f in [int(v) for v in opt('--tf', '1,40,80,124').split(',')]:
            sc.frame_set(f); sc.render.filepath = os.path.join(out, f'{f:04d}.png'); bpy.ops.render.render(write_still=True)
        sys.exit(0)
    sc.render.filepath = os.path.join(out, '####')
    if opt('--frames', ''): a2, b2 = (int(v) for v in opt('--frames', '').split('-')); sc.frame_start, sc.frame_end = a2, b2
    bpy.ops.render.render(animation=True); sys.exit(0)
