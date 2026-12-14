"""COIN-LAND v3 (Geoff, 14 Dec: "as physically real as possible ... just about to tip either way by the end"). The SAME coin from
tools/coin/blender_coin.py (run it first in the same Blender call with --mode none), moved by a real rigid-body simulation instead
of a hand-made curve: tools/coin/coinsim.c (steel disk, Hertz contact with Hunt-Crossley damping on the exact rim, Coulomb friction)
-> tools/coin/sim/COIN-LAND_sim.csv.gz. It drops from 12 cm, strikes on its edge, hops 18 mm, chatters, spins up on its edge, and as
the spin dies the lean rocks with a growing swing (6 -> 45 deg). The edit cuts (CUT_S) on the biggest swing, before it goes down.

Only the playback speed is a choice: like every coin shot the film watches it in slow motion. Screen time -> sim time:
  hold above frame 0.4 s, 0.25x through the strike and hops, ramp to a plateau (solved so the cut lands on --tcut), ramp to 0.3x
  for the last seconds under the quote.

  blender -b -P tools/coin/blender_coin.py -P tools/coin/coin_physics.py -- --mode none [--test] [--step 3] [--samples 32]
--test: 480x270, 8 samples, every --step-th frame -> renders/coin/COIN-LAND_test/; without it: 1920x1080 -> renders/coin/COIN-LAND/
"""
import csv, gzip, math, os, sys
import bpy
from mathutils import Vector, Quaternion

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
opt = lambda k, d: args[args.index(k) + 1] if k in args else d
TEST, STEP = '--test' in args, int(opt('--step', '3'))
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
sc = bpy.context.scene; coin = bpy.data.objects['COIN']; cam = bpy.data.objects['cam']
R = 0.019
FPS, DUR, CUT_S = 24, 13.0, 12.4
TCUT = float(opt('--tcut', '4.92'))       # sim second at the cut: passing back through upright after nearly falling tails (-49 deg)
GROUND = -R                                # blender z = sim z + GROUND (sim floor at z = 0)

# ---------- the simulation ----------
sim = os.path.join(ROOT, opt('--sim', 'tools/coin/sim/COIN-LAND_sim.csv.gz'))
rows = [[float(v) for v in r[:8]] for r in list(csv.reader(gzip.open(sim, 'rt')))[1:]]
DT = rows[1][0] - rows[0][0]
def state(s):
    """(location, quaternion) at sim second s, interpolated between samples (lerp / slerp)."""
    i = min(max(int((s - rows[0][0]) / DT), 0), len(rows) - 2); a, b = rows[i], rows[i + 1]; u = min(max((s - a[0]) / DT, 0), 1)
    loc = Vector(a[1:4]).lerp(Vector(b[1:4]), u); qa, qb = Quaternion(a[4:8]), Quaternion(b[4:8])
    return loc + Vector((0, 0, GROUND)), qa.slerp(qb, u)

# ---------- screen time -> sim time ----------
def smooth(u): u = min(max(u, 0), 1); return u * u * (3 - 2 * u)
def rate(tau, P):
    if tau < 0.4: return 0.0
    if tau < 2.8: return 0.25
    if tau < 4.8: return 0.25 + (P - 0.25) * smooth((tau - 2.8) / 2.0)
    if tau < 8.0: return P
    if tau < 10.0: return P + (0.3 - P) * smooth((tau - 8.0) / 2.0)
    return 0.3
H = 1 / 960
def sim_time(tau, P):
    s, t = 0.0, 0.0
    while t + H <= tau: s += rate(t + H / 2, P) * H; t += H
    return s + rate(t, P) * (tau - t)
lo, hi = 0.25, 1.5
for _ in range(40):
    P = (lo + hi) / 2
    if sim_time(CUT_S, P) < TCUT: lo = P
    else: hi = P
P = (lo + hi) / 2
print(f'[coin_physics] plateau {P:.3f}x, sim at cut {sim_time(CUT_S, P):.3f} s, sim at end {sim_time(DUR, P):.3f} s')

# ---------- floor and lens (as coin_land.py) ----------
bpy.ops.mesh.primitive_plane_add(size=2.0, location=(0, 0, GROUND))
floor = bpy.context.active_object; m = bpy.data.materials.new('floor'); m.use_nodes = True
b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (0.004, 0.004, 0.004, 1); b.inputs['Roughness'].default_value = 0.9
for k, v in (('Specular IOR Level', 0.0), ('IOR', 1.0)):
    if k in b.inputs: b.inputs[k].default_value = v
floor.data.materials.append(m)
cd = cam.data; cd.lens = 100; cd.dof.use_dof = True; cd.dof.aperture_fstop = 2.8; cd.dof.focus_object = None
BASE = Vector((0.04, -0.42, GROUND + 0.006))   # coin_land's lens pulled back 10 cm: the coin walks toward it as it spins
AIM = 0.8 * R
def look(o, tgt): o.rotation_euler = (Vector(tgt) - o.location).to_track_quat('-Z', 'Y').to_euler()

# ---------- keys: the coin 4 times a frame (the spin is fast; motion blur needs the path), the lens once a frame ----------
coin.animation_data_clear(); cam.animation_data_clear(); coin.rotation_mode = 'QUATERNION'
NF, SUB = int(DUR * FPS), 4
taus = [(k / SUB) / FPS for k in range(NF * SUB + 1)]
s_of = []; s, t = 0.0, 0.0
for tau in taus:                      # one pass of the integral for all key times
    while t + H <= tau: s += rate(t + H / 2, P) * H; t += H
    s_of.append(s + rate(t, P) * (tau - t))
prev = None; xy = []
for k, tau in enumerate(taus):
    loc, q = state(s_of[k])
    if prev is not None and prev.dot(q) < 0: q = -q        # keep the quaternion path continuous
    prev = q; coin.location = loc; coin.rotation_quaternion = q
    f = 1 + k / SUB
    coin.keyframe_insert('location', frame=f); coin.keyframe_insert('rotation_quaternion', frame=f)
    if k % SUB == 0: xy.append((loc.x, loc.y))
# the lens follows where the coin is on average (it walks a few cm as it spins): gaussian, sd 0.4 s, never the fast orbit
def follow(i, sd=0.4 * FPS):
    w = [math.exp(-0.5 * ((j - i) / sd) ** 2) for j in range(len(xy))]; W = sum(w)
    return (sum(wj * p[0] for wj, p in zip(w, xy)) / W, sum(wj * p[1] for wj, p in zip(w, xy)) / W)
for i in range(NF):
    fx, fy = follow(i)
    cam.location = BASE + Vector((fx, fy, 0)); look(cam, (fx, fy, GROUND + AIM))
    cam.keyframe_insert('location', frame=i + 1); cam.keyframe_insert('rotation_euler', frame=i + 1)
def fcurves(ob):
    ad = ob.animation_data
    if hasattr(ad.action, 'fcurves'): return list(ad.action.fcurves)
    from bpy_extras import anim_utils
    return list(anim_utils.action_get_channelbag_for_slot(ad.action, ad.action_slot).fcurves)
for fc in fcurves(coin) + fcurves(cam):
    for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'
cd.dof.focus_distance = (Vector((0, 0, GROUND + AIM)) - BASE).length

sc.frame_start, sc.frame_end = 1, NF
sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = 0.5
for o in [coin] + list(coin.children_recursive):
    if hasattr(o, 'cycles') and hasattr(o.cycles, 'motion_steps'): o.cycles.motion_steps = 3
sc.view_settings.exposure = float(opt('--exposure', '-1.1'))
out = os.path.join(ROOT, 'renders', 'coin', opt('--outname', 'COIN-LAND_test') if TEST else 'COIN-LAND'); os.makedirs(out, exist_ok=True)
if TEST:
    sc.render.resolution_percentage = 25; sc.cycles.samples = int(opt('--samples', '8')); sc.render.use_motion_blur = '--blur' in args
    sc.frame_step = STEP
else:
    sc.cycles.samples = int(opt('--samples', '32')); sc.cycles.use_denoising = True
sc.render.filepath = os.path.join(out, '####')
sc.render.use_overwrite = False; sc.render.use_placeholder = True   # resumable: a rerun skips frames already on disk
if bpy.app.background:
    if opt('--frames', ''): a2, b2 = (int(v) for v in opt('--frames', '').split('-')); sc.frame_start, sc.frame_end = a2, b2
    bpy.ops.render.render(animation=True); sys.exit(0)
