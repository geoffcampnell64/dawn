"""SUPERSEDED by tools/coin/coin_physics.py (real simulation, 14 Dec). COIN-LAND (proposal, 14 Dec; docs/match_cuts_20261212.md "The last image"): the film's last image. The SAME coin (geometry, faces,
steel, lights and lens built by tools/coin/blender_coin.py, untouched: run it first in the same Blender call with --mode none) is given
a new move and a floor: it drops in still turning end over end at COIN-TURN's 60 deg/s, lands on its edge, spins about the vertical
(heads, edge, tails, edge flickering past the lens), and as the spin dies it leans further and further, so the lean swings toward
the lens (heads) and away (tails) faster each time: the Euler's-disk wobble. The edit cuts to black before it settles (CUT_S).
No new design, no generation: one asset, a new camera move, as P1-004, P1-004a and COIN-TURN are.

  blender -b -P tools/coin/blender_coin.py -P tools/coin/coin_land.py -- --mode none [--test] [--step 3] [--samples 48]
--test: 480x270, 8 samples, every --step-th frame -> renders/coin/COIN-LAND_test/ (a motion check); without it: 1920x1080 frames
-> renders/coin/COIN-LAND/####.png, then tools/coin/encode_turn.py --src renders/coin/COIN-LAND --name COIN-LAND_v01.
"""
import math, os, sys
import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
opt = lambda k, d: args[args.index(k) + 1] if k in args else d
TEST, STEP = '--test' in args, int(opt('--step', '3'))
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sc = bpy.context.scene; coin = bpy.data.objects['COIN']; cam = bpy.data.objects['cam']
mm, R, T = 0.001, 19 * 0.001, 3.0 * 0.001
FPS, DUR = 24, 13.0
# v2 (Geoff, 14 Dec): a real bounce before the spin, and a spin whose lean keeps swapping sides so you can't tell which way it will
# fall; the Haldane quote is read over the spin, and the edit cuts (CUT_S) before it decides.
T_HIT1, T_HIT2, T_SPIN = 1.0, 1.42, 1.66   # first strike (edge, tilted), a smaller second strike, then up on its edge and spinning
CUT_S = 12.4                               # render runs to 13.0 s as a handle
GROUND = -R                                # the coin stands on its edge with its centre at the origin
# the floor: matte near-black (the contact shadow only; the frame reads as black)
bpy.ops.mesh.primitive_plane_add(size=2.0, location=(0, 0, GROUND))
floor = bpy.context.active_object; m = bpy.data.materials.new('floor'); m.use_nodes = True
b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (0.004, 0.004, 0.004, 1); b.inputs['Roughness'].default_value = 0.9
for k, v in (('Specular IOR Level', 0.0), ('IOR', 1.0)):          # no grazing glare: at the lens height a glossy floor turns white (test 1)
    if k in b.inputs: b.inputs[k].default_value = v
floor.data.materials.append(m)

# lens: COIN-TURN's 100 mm, f/2.8, but down at the floor (6 mm up), 0.32 m away, looking just above the contact
cd = cam.data; cd.lens = 100; cd.dof.use_dof = True; cd.dof.aperture_fstop = 2.8; cd.dof.focus_object = None
cam.location = Vector((0.03, -0.32, GROUND + 0.006))
def look(o, tgt): o.rotation_euler = (Vector(tgt) - o.location).to_track_quat('-Z', 'Y').to_euler()
look(cam, (0, 0, GROUND + 0.6 * R)); cd.dof.focus_distance = (cam.location - Vector((0, 0, 0))).length

def smooth(u): u = min(max(u, 0), 1); return u * u * (3 - 2 * u)
def stand_z(a):                            # centre height when the coin rests on its edge leaning by a degrees
    return GROUND + R * math.cos(math.radians(a)) + (T / 2) * abs(math.sin(math.radians(a)))
def pose(t):
    """(rotation_euler, location) at time t. Euler XYZ = (pitch about X, 0, yaw about Z): the coin plane leans by alpha toward its
    heads side and turns about the vertical by psi; upright on its edge is pitch 90 deg."""
    g = 9.81 * 0.06                                             # slowed gravity (slow motion, as every coin shot)
    if t < T_HIT1:   # the drop: end over end at COIN-TURN's 60 deg/s; strikes the floor 25 deg off upright
        th = 65 + 60 * (t - T_HIT1)
        z = stand_z(25) + 0.5 * 9.81 * 0.06 * (T_HIT1 - t) ** 2 * 1.0
        return (math.radians(th), 0, math.radians(6 * (T_HIT1 - t))), (0, 0, z)
    if t < T_HIT2:   # first bounce: kicked up 0.55 radii, the tumble checked and reversed by the strike, a spin starting
        u, d = t - T_HIT1, T_HIT2 - T_HIT1
        h = 0.55 * R * 4 * (u / d) * (1 - u / d)                  # parabola, 0 at both strikes
        th = 65 + 18 * math.sin(math.pi * u / d) + 10 * (u / d)  # rocks back toward upright in the air
        psi = 160 * (u / d) ** 1.5
        x = 0.002 * (u / d)                                     # it skips a couple of millimetres sideways
        return (math.radians(th), 0, math.radians(psi)), (x, 0, stand_z(90 - (th - 0)) * 0 + stand_z(abs(90 - th)) + h)
    if t < T_SPIN:   # second, smaller hop: it catches its edge and rises upright as the spin takes over
        u, d = t - T_HIT2, T_SPIN - T_HIT2
        h = 0.16 * R * 4 * (u / d) * (1 - u / d)
        th = 75 + 15 * smooth(u / d)
        psi = 160 + 330 * (u / d)
        return (math.radians(th), 0, math.radians(psi)), (0.002, 0, stand_z(abs(90 - th)) + h)
    u = t - T_SPIN
    # the spin: fast about the vertical (heads, edge, tails, edge flicker past the lens), slowing gently, never stopping before the cut
    w0, k = 2.2 * 360, 0.11
    psi = 490 + w0 / k * (1 - math.exp(-k * u))
    # the lean keeps changing side: an oscillation toward heads then tails whose period shortens and whose size swells and shrinks,
    # so at no point does it commit to one side (amplitude 3 -> 11 deg with two "near-upright" recoveries)
    amp = 3 + 8 * smooth(u / (CUT_S - T_SPIN)) * (0.65 + 0.35 * math.cos(u * 0.9))
    freq = 0.55 + 0.9 * smooth(u / (CUT_S - T_SPIN))           # 0.55 Hz -> 1.45 Hz: the wobble quickens
    phase = 2 * math.pi * (0.55 * u + 0.45 * smooth(u / (CUT_S - T_SPIN)) * u)
    jolt = 9 * math.exp(-u / 0.10) * math.cos(u * 46)
    a = jolt + amp * math.sin(phase)
    drift = 0.002 + 0.0006 * math.sin(u * 0.7)                  # the contact point wanders slightly, as a real spinning coin does
    return (math.radians(90 + a), 0, math.radians(psi)), (drift, 0.0003 * math.sin(u * 1.3), stand_z(abs(a)))

sc.frame_start, sc.frame_end = 1, int(DUR * FPS)
sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = 0.5
# exposure: a face square to the key at floor level blows out (test 2); P1-004a used -0.7 for the same reason
sc.view_settings.exposure = float(opt('--exposure', '-0.7'))
for f in range(1, int(DUR * FPS) + 1):
    sc.frame_set(f); rot, loc = pose((f - 1) / FPS)
    coin.rotation_euler = rot; coin.location = loc
    coin.keyframe_insert('rotation_euler'); coin.keyframe_insert('location')

out = os.path.join(ROOT, 'renders', 'coin', opt('--outname', 'COIN-LAND_test') if TEST else 'COIN-LAND'); os.makedirs(out, exist_ok=True)
if TEST:
    sc.render.resolution_percentage = 25; sc.cycles.samples = int(opt('--samples', '8')); sc.render.use_motion_blur = False
    sc.frame_step = STEP
sc.render.filepath = os.path.join(out, '####')
sc.render.use_overwrite = False; sc.render.use_placeholder = True   # resumable: a rerun skips frames already on disk
if bpy.app.background:
    if opt('--frames', ''): a2, b2 = (int(v) for v in opt('--frames', '').split('-')); sc.frame_start, sc.frame_end = a2, b2
    bpy.ops.render.render(animation=True); sys.exit(0)
