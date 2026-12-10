"""THE COIN, built in Blender 5.3 from the approved faces (assets/coin/face_*_v2.png).
Geometry: a reeded steel body, a raised plain rim, and two relief fields displaced by assets/coin/height_{heads,tails}.png
(Hi3D relief + line detail from the designs, tools/coin/build_height.py). No text anywhere.
Coin alignment: tails is mounted upside-down relative to heads, and the coin always flips about its horizontal X axis,
so BOTH faces come round upright to camera while it turns end over end.
Material: brushed steel everywhere, the sphere included; dark patina in recesses (AO).
The orb is rebuilt as a true dome (--orb, crown height); hero and flip reflect an Earth sunrise from orbit (--env), black frame.
The height maps are softened (--soften, gaussian sigma in px) before displacing: the mesh samples them every ~2 px,
and their micro-texture otherwise aliases into speckle.

Run on the PC (quote the paths, they contain spaces):
  blender -b -P "<repo>/tools/coin/blender_coin.py" -- --mode check
  blender -b -P "<repo>/tools/coin/blender_coin.py" -- --mode flip --frames 1-240
  blender    -P "<repo>/tools/coin/blender_coin.py" -- --mode flip      (opens the scene to look around; no render)
Modes:
  check : two orthographic, evenly lit frontal stills (heads, tails) to compare with the designs -> assets/coin/checks/check_*.png
  hero  : one dramatic still, raking key from screen right on black -> assets/coin/checks/hero.png
  flip  : (old test) slow-motion flip, 10 s
  encode : --shot P1-004 -> assets/coin/shots/P1-004_v01.mp4 from renders/coin/P1-004/*.png (Blender's own encoder)
  P1-004 / P1-004a : the intro's two coin shots (see SHOTS). Add --test for three half-size stills -> assets/coin/checks/;
                     without --test the full sequence renders to renders/coin/<shot>/####.png (optionally --frames a-b)
"""
import math, os, sys
import bpy, bmesh
from mathutils import Vector, Euler

# ---------- settings ----------
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
opt = lambda k, d: args[args.index(k) + 1] if k in args else d
MODE, FRAMES, SAMPLES = opt('--mode', 'check'), opt('--frames', ''), int(opt('--samples', '96'))
GRID = int(opt('--grid', '900'))           # vertices across each face (900 -> about 0.64 M per face)
SOFTEN = float(opt('--soften', '1.5'))     # gaussian blur of the height maps, in pixels of the 2048 px map (0 = off)
ORB_TOP = float(opt('--orb', '3.4'))        # orb crown, in RELIEF units (3.4 -> 3.1 mm proud: near a half-sphere of its 4.2 mm radius)
SCRATCH = float(opt('--scratch', '0.25'))  # strength of the fine hairline-scratch bump in the steel (0 = off)
CORE = tuple(float(v) for v in opt('--core', '0.02,0.06').split(','))   # coring thresholds for fine relief detail (0,0 = off)
ENV = float(opt('--env', '1.0'))            # strength of the Earth-sunrise reflection map (seen only in reflections; camera sees black)
ENV_TILT = float(opt('--env-tilt', '30'))   # tilt of the sunrise map about X (deg), so the limb sits where the face reflects
SUN_EL, SUN_AZ =float(opt('--sun-el', '1.5')), float(opt('--sun-az', '-70'))   # sunrise sun: elevation, azimuth from +X toward +Y (deg)
mm = 0.001
R, T = 19 * mm, 3.0 * mm                    # radius, thickness (a large medal: reads well on screen)
RIM_W, RIM_H = 1.2 * mm, 0.35 * mm          # plain raised rim
RELIEF = 0.9 * mm                           # deepest relief (high relief, dramatic)
REEDS, REED_D = 160, 0.10 * mm              # milled edge
FIELD = {'heads': 0.910, 'tails': 0.890}    # field radius as a fraction of the image half-width (from build_height.py)
OUT = os.path.join(ROOT, 'assets', 'coin', 'checks'); os.makedirs(OUT, exist_ok=True)   # small stills, tracked in git
FLIP = os.path.join(ROOT, 'renders', 'coin', 'flip')                                  # frames stay local

if MODE == 'encode':
    # PNG frames -> H.264 MP4 with Blender's built-in encoder (no separate ffmpeg needed). The frames are already graded:
    # the view transform is set to Standard so nothing is applied twice.
    shot = opt('--shot', 'P1-004'); src = os.path.join(ROOT, 'renders', 'coin', shot)
    files = sorted(f for f in os.listdir(src) if f.endswith('.png'))
    dst = os.path.join(ROOT, 'assets', 'coin', 'shots'); os.makedirs(dst, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True); e = bpy.context.scene
    se = e.sequence_editor_create(); col = se.strips if hasattr(se, 'strips') else se.sequences   # Blender 5: strips (an empty one is falsy)
    st = col.new_image(name=shot, filepath=os.path.join(src, files[0]), channel=1, frame_start=1)
    for f in files[1:]: st.elements.append(f)
    e.frame_start, e.frame_end = 1, len(files); e.render.fps = 24
    e.render.resolution_x, e.render.resolution_y, e.render.resolution_percentage = 1920, 1080, 100
    e.view_settings.view_transform = 'Standard'; e.render.use_sequencer = True
    if hasattr(e.render.image_settings, 'media_type'): e.render.image_settings.media_type = 'VIDEO'   # Blender 5: video formats sit under media_type
    e.render.image_settings.file_format = 'FFMPEG'; e.render.ffmpeg.format = 'MPEG4'; e.render.ffmpeg.codec = 'H264'
    e.render.ffmpeg.constant_rate_factor = 'HIGH'; e.render.ffmpeg.ffmpeg_preset = 'GOOD'
    e.render.filepath = os.path.join(dst, f'{shot}_v01.mp4')
    bpy.ops.render.render(animation=True); sys.exit(0)

# ---------- scene ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = 1920, 1080; sc.render.fps = 24
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
world = bpy.data.worlds.new('sunrise'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)   # check mode keeps a plain black world

def build_env():
    """Earth sunrise seen from orbit, as a reflection map: night Earth below the horizon, a thin gold limb fading through
    orange and crimson to deep blue, black space above, brightest toward the sun, plus a warm sun glare and core.
    Built from nodes (not the physical sky: at orbital altitude it is a tiny sun disc on black). Camera rays see black."""
    N, L = world.node_tree.nodes, world.node_tree.links; N.clear()
    out = N.new('ShaderNodeOutputWorld')
    tc = N.new('ShaderNodeTexCoord'); n0 = N.new('ShaderNodeVectorMath'); n0.operation = 'NORMALIZE'; L.new(tc.outputs['Generated'], n0.inputs[0])
    # tilt the whole map about X so the limb crosses what the coin face reflects (about 35 deg up behind the camera)
    rot = N.new('ShaderNodeMapping'); rot.inputs['Rotation'].default_value = (math.radians(ENV_TILT), 0, 0); L.new(n0.outputs['Vector'], rot.inputs['Vector'])
    nm = N.new('ShaderNodeVectorMath'); nm.operation = 'NORMALIZE'; L.new(rot.outputs['Vector'], nm.inputs[0])
    sep = N.new('ShaderNodeSeparateXYZ'); L.new(nm.outputs['Vector'], sep.inputs[0])
    # limb colours by elevation (z = sin elevation)
    mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -0.05; mr.inputs['From Max'].default_value = 0.6
    L.new(sep.outputs['Z'], mr.inputs['Value'])
    ramp = N.new('ShaderNodeValToRGB'); L.new(mr.outputs[0], ramp.inputs['Fac']); el = ramp.color_ramp.elements
    stops = [(0.00, (0.002, 0.003, 0.006)), (0.118, (0.006, 0.007, 0.012)), (0.125, (1.0, 0.78, 0.45)), (0.135, (0.95, 0.42, 0.10)),
             (0.16, (0.50, 0.07, 0.04)), (0.21, (0.05, 0.06, 0.22)), (0.33, (0.004, 0.005, 0.02)), (1.0, (0, 0, 0))]
    el[0].position, el[0].color = stops[0][0], (*stops[0][1], 1); el[1].position, el[1].color = stops[-1][0], (*stops[-1][1], 1)
    for p, c in stops[1:-1]: e = el.new(p); e.color = (*c, 1)
    # brighter toward the sun: 0.15 + 0.85 * ((dot + 1) / 2) ^ 4 ; plus glare and core around the sun direction
    sa, se = math.radians(SUN_AZ), math.radians(SUN_EL)
    sun = (math.cos(se) * math.cos(sa), math.cos(se) * math.sin(sa), math.sin(se))
    dot = N.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'; L.new(nm.outputs['Vector'], dot.inputs[0]); dot.inputs[1].default_value = sun
    def m(op, a, b=None, c=None):
        n = N.new('ShaderNodeMath'); n.operation = op
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L.new(v, n.inputs[i])
        return n.outputs[0]
    dv = dot.outputs['Value']
    side = m('MULTIPLY_ADD', m('POWER', m('MULTIPLY_ADD', dv, 0.5, 0.5), 4.0), 0.85, 0.15)
    pos = m('MAXIMUM', dv, 0.0)
    glare = m('ADD', m('MULTIPLY', m('POWER', pos, 60.0), 2.5), m('MULTIPLY', m('POWER', pos, 6000.0), 60.0))
    mulc = N.new('ShaderNodeMix'); mulc.data_type = 'RGBA'; mulc.blend_type = 'MULTIPLY'; mulc.inputs['Factor'].default_value = 1.0
    mA = [x for x in mulc.inputs if x.name == 'A' and x.type == 'RGBA'][0]; mB = [x for x in mulc.inputs if x.name == 'B' and x.type == 'RGBA'][0]
    L.new(ramp.outputs['Color'], mA); L.new(side, mB)
    mout = [x for x in mulc.outputs if x.type == 'RGBA'][0]
    gl = N.new('ShaderNodeEmission'); gl.inputs['Color'].default_value = (1.0, 0.62, 0.32, 1); L.new(m('MULTIPLY', glare, ENV), gl.inputs['Strength'])
    bgs = N.new('ShaderNodeBackground'); bgs.inputs['Strength'].default_value = ENV; L.new(mout, bgs.inputs['Color'])
    bg = N.new('ShaderNodeAddShader'); L.new(bgs.outputs[0], bg.inputs[0]); L.new(gl.outputs[0], bg.inputs[1])
    black = N.new('ShaderNodeBackground'); black.inputs['Color'].default_value = (0, 0, 0, 1)
    lp = N.new('ShaderNodeLightPath'); mx = N.new('ShaderNodeMixShader')
    L.new(lp.outputs['Is Camera Ray'], mx.inputs['Fac']); L.new(bg.outputs[0], mx.inputs[1]); L.new(black.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], out.inputs['Surface'])

def img(name, colour=False):
    im = bpy.data.images.load(os.path.join(ROOT, 'assets', 'coin', name)); im.colorspace_settings.name = 'sRGB' if colour else 'Non-Color'; return im

def heights(side, sigma):
    """The height map as a float image: on heads the orb is rebuilt as a true dome, then all of it is
    gaussian-blurred by sigma pixels (separable, numpy)."""
    import numpy as np
    def grey(im):
        w, h = im.size; px = np.empty(w * h * 4, dtype=np.float32); im.pixels.foreach_get(px); return px.reshape(h, w, 4)[:, :, 0].copy()
    def blur(a, sg):
        if sg <= 0: return a
        r = max(1, int(3 * sg + 0.5)); k = np.exp(-0.5 * (np.arange(-r, r + 1) / sg) ** 2); k /= k.sum()
        for ax in (0, 1):
            p = np.pad(a, [(r, r) if i == ax else (0, 0) for i in range(2)], mode='edge'); out = np.zeros_like(a)
            for i, kv in enumerate(k):
                out += kv * (p[i:i + h, :] if ax == 0 else p[:, i:i + w])
            a = out
        return a
    im = img(f'height_{side}.png'); w, h = im.size; raw = grey(im).astype(np.float64); a = raw
    if CORE[1] > 0:
        # coring: drop fine detail weaker than CORE[0] (the pebbly micro-texture on the palm and skulls), keep detail
        # stronger than CORE[1] (rays, finger and skull outlines), blend between
        low = blur(a, 6.0); det = a - low
        t = np.clip((np.abs(det) - CORE[0]) / (CORE[1] - CORE[0]), 0, 1); a = low + det * t * t * (3 - 2 * t)
    if side == 'heads' and ORB_TOP > 0:
        # the design's orb came through as a flat plateau (a disk). Its mask (polish_heads.png) gives centre and radius.
        # Rebuild it as a near-hemisphere a little wider than the plateau, so no flat ledge is left at its foot;
        # keep anything outside the mask that stands higher (the fingertips touching it); give it the design's surface detail.
        m = grey(img('polish_heads.png')); s = w / m.shape[1]
        ys, xs = np.nonzero(m > 0.5); cx, cy, rr = xs.mean() * s, ys.mean() * s, np.sqrt((m > 0.5).sum() / np.pi) * s
        if m.shape != a.shape: m = np.kron(m, np.ones((int(s), int(s)), np.float32))[:h, :w]
        yy, xx = np.mgrid[0:h, 0:w]; d = np.hypot(xx - cx, yy - cy) / (rr * 1.05)
        ring = raw[(d > 1.05) & (d < 1.3)]; base = float(np.percentile(ring, 20))
        dome = base + (ORB_TOP - base) * np.sqrt(np.clip(1 - d * d, 0, 1))
        dome += np.clip(1 - d, 0, 1) ** 0.5 * (raw - blur(raw, 6.0)) * 2.0           # the orb's own surface texture
        md = np.clip(blur(m.astype(np.float64), 4.0) * 3, 0, 1)                         # mask grown over the old ledge
        a = np.where(d < 1.0, np.maximum(dome, a * (1 - md)), a * (1 - md) + np.maximum(dome, base) * md)
    a = blur(a, sigma)
    rgba = np.repeat(a[:, :, None], 4, axis=2); rgba[:, :, 3] = 1
    s = bpy.data.images.new(im.name + '_final', w, h, float_buffer=True, is_data=True)
    s.pixels.foreach_set(rgba.astype(np.float32).ravel()); return s

# ---------- materials ----------
def mixcol(N):  # the Mix node in colour mode; returns (node, factor, A, B, out) sockets (works in Blender 4.x and 5.x)
    n = N.new('ShaderNodeMix'); n.data_type = 'RGBA'
    A = [x for x in n.inputs if x.name == 'A' and x.type == 'RGBA'][0]; B = [x for x in n.inputs if x.name == 'B' and x.type == 'RGBA'][0]
    return n, n.inputs['Factor'], A, B, [x for x in n.outputs if x.type == 'RGBA'][0]

def steel(polish_mask=None):
    m = bpy.data.materials.new('steel'); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N['Principled BSDF']; b.inputs['Metallic'].default_value = 1.0
    b.inputs['Anisotropic'].default_value = 0.55                       # brushed
    # fine hairline scratches, as in the designs: stretched noise as a very faint bump (object space, metres)
    tco = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (120, 2500, 120)
    mp.inputs['Rotation'].default_value = (0, 0, math.radians(35)); L.new(tco.outputs['Object'], mp.inputs['Vector'])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.0; nz.inputs['Detail'].default_value = 3.0; L.new(mp.outputs['Vector'], nz.inputs['Vector'])
    bump = N.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = SCRATCH; bump.inputs['Distance'].default_value = 0.04 * mm
    L.new(nz.outputs['Fac'], bump.inputs['Height']); L.new(bump.outputs['Normal'], b.inputs['Normal'])
    ao = N.new('ShaderNodeAmbientOcclusion'); ao.samples = 16; ao.inputs['Distance'].default_value = 0.6 * mm
    _, bF, bA, bB, bOut = mixcol(N); bA.default_value = (0.20, 0.19, 0.18, 1); bB.default_value = (0.62, 0.62, 0.63, 1)
    L.new(ao.outputs['AO'], bF)                            # recesses -> dark patina, crests -> bright steel
    rough = N.new('ShaderNodeMapRange'); rough.inputs['To Min'].default_value = 0.55; rough.inputs['To Max'].default_value = 0.28
    L.new(ao.outputs['AO'], rough.inputs['Value'])
    if polish_mask is not None:                                        # the sphere: mirror-polished, brightest point on the coin
        uv = N.new('ShaderNodeTexImage'); uv.image = polish_mask
        _, cF, cA, cB, cOut = mixcol(N); L.new(uv.outputs['Color'], cF); L.new(bOut, cA); cB.default_value = (0.92, 0.92, 0.93, 1)
        mixr = N.new('ShaderNodeMath'); mixr.operation = 'MULTIPLY_ADD'                 # rough * (1 - mask) + 0.03 * mask
        inv = N.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1; L.new(uv.outputs['Color'], inv.inputs[1])
        L.new(rough.outputs[0], mixr.inputs[0]); L.new(inv.outputs[0], mixr.inputs[1]); mixr.inputs[2].default_value = 0
        add = N.new('ShaderNodeMath'); add.operation = 'MULTIPLY_ADD'; L.new(uv.outputs['Color'], add.inputs[0]); add.inputs[1].default_value = 0.03; L.new(mixr.outputs[0], add.inputs[2])
        L.new(cOut, b.inputs['Base Color']); L.new(add.outputs[0], b.inputs['Roughness'])
        aniso = N.new('ShaderNodeMath'); aniso.operation = 'MULTIPLY'; L.new(inv.outputs[0], aniso.inputs[0]); aniso.inputs[1].default_value = 0.55; L.new(aniso.outputs[0], b.inputs['Anisotropic'])
    else:
        # the scratches also vary the roughness, so they read as a brushed sheen (on the orb too), not only as bump
        rv = N.new('ShaderNodeMath'); rv.operation = 'MULTIPLY_ADD'; L.new(nz.outputs['Fac'], rv.inputs[0])
        rv.inputs[1].default_value = 0.5 * SCRATCH; L.new(rough.outputs[0], rv.inputs[2])
        rc = N.new('ShaderNodeMath'); rc.operation = 'SUBTRACT'; L.new(rv.outputs[0], rc.inputs[0]); rc.inputs[1].default_value = 0.25 * SCRATCH
        L.new(bOut, b.inputs['Base Color']); L.new(rc.outputs[0], b.inputs['Roughness'])
    return m
M_BODY, M_HEADS, M_TAILS = steel(), steel(), steel()   # the sphere is the same brushed steel as the rest (Geoff, 2026-12-08)

# ---------- geometry ----------
coin = bpy.data.objects.new('COIN', None); sc.collection.objects.link(coin)
def link(name, bm, mat):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.materials.append(mat)
    ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); ob.parent = coin; return ob

# body: reeded cylinder, slightly below the rim on both sides
bm = bmesh.new(); n = REEDS * 4; top, bot = [], []
for i in range(n):
    a = 2 * math.pi * i / n; rr = R - (REED_D if (i // 2) % 2 else 0)
    top.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), T / 2))); bot.append(bm.verts.new((rr * math.cos(a), rr * math.sin(a), -T / 2)))
for i in range(n): bm.faces.new((bot[i], bot[(i + 1) % n], top[(i + 1) % n], top[i]))
bm.faces.new(top); bm.faces.new(list(reversed(bot)))
body = link('body', bm, M_BODY)
bev = body.modifiers.new('bevel', 'BEVEL'); bev.width = 0.12 * mm; bev.segments = 2; bev.limit_method = 'ANGLE'

# rims: plain raised rings on both faces
def rim(z, s):
    b2 = bmesh.new(); ring = 192; ri, ro = R - RIM_W, R - REED_D - 0.02 * mm
    L = [[b2.verts.new((r_ * math.cos(2 * math.pi * k / ring), r_ * math.sin(2 * math.pi * k / ring), z + s * h)) for k in range(ring)]
         for r_, h in [(ri, 0), (ri + 0.15 * RIM_W, RIM_H), (ro - 0.15 * RIM_W, RIM_H), (ro, 0)]]
    for j in range(3):
        for k in range(ring):
            f = (L[j][k], L[j][(k + 1) % ring], L[j + 1][(k + 1) % ring], L[j + 1][k]); b2.faces.new(f if s > 0 else f[::-1])
    return link('rim', b2, M_BODY)
rim(T / 2, 1); rim(-T / 2, -1)

# relief fields: a circular grid inside the rim, UV-mapped to the height image, displaced along its normal
def field(side, mat):
    b3 = bmesh.new(); rf = R - RIM_W + 0.05 * mm; step = 2 * rf / GRID; grid = {}
    for j in range(GRID + 1):
        for i in range(GRID + 1):
            x, y = -rf + i * step, -rf + j * step
            if x * x + y * y <= (rf + step) ** 2: grid[i, j] = b3.verts.new((x, y, 0))
    uvl = b3.loops.layers.uv.new('UVMap'); k = FIELD[side]
    for j in range(GRID):
        for i in range(GRID):
            q = [grid.get(c) for c in ((i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1))]
            if all(q):
                f = b3.faces.new(q)
                for lp in f.loops:   # image half-width covers rf / k
                    lp[uvl].uv = (0.5 + lp.vert.co.x / (2 * rf / k), 0.5 + lp.vert.co.y / (2 * rf / k))
    ob = link('field_' + side, b3, mat)
    tex = bpy.data.textures.new('h_' + side, 'IMAGE'); tex.image = heights(side, SOFTEN); tex.extension = 'EXTEND'
    d = ob.modifiers.new('relief', 'DISPLACE'); d.texture = tex; d.texture_coords = 'UV'; d.strength = RELIEF; d.mid_level = 0
    sm = ob.modifiers.new('smooth', 'SMOOTH'); sm.factor = 0.3; sm.iterations = 1
    for p in ob.data.polygons: p.use_smooth = True
    return ob
fh = field('heads', M_HEADS); fh.location.z = T / 2
ft = field('tails', M_TAILS)
# coin alignment: build tails upright as if it were on top, then turn it over about X to the underside
ft.rotation_euler.x = math.pi; ft.location.z = -T / 2

# ---------- light and camera ----------
def area(name, loc, size, energy, colour=(1, 0.97, 0.93)):
    L = bpy.data.lights.new(name, 'AREA'); L.size = size; L.energy = energy; L.color = colour
    o = bpy.data.objects.new(name, L); sc.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector((0, 0, 0)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
cam_data = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cam_data); sc.collection.objects.link(cam); sc.camera = cam

def look(o, target=(0, 0, 0)):
    o.rotation_euler = (Vector(target) - o.location).to_track_quat('-Z', 'Y').to_euler()

if MODE == 'check':
    # evenly lit, orthographic, straight on: compare with assets/coin/face_*_v2.png
    cam_data.type = 'ORTHO'; cam_data.ortho_scale = 2.05 * R; sc.render.resolution_x = sc.render.resolution_y = 1400
    for k, (x, y) in enumerate([(-1, 1), (1, 1), (0, -1.2)]): area(f'soft{k}', (x * 0.08, y * 0.08, 0.12), 0.12, 1.5)
    for side, rx in [('heads', 0.0), ('tails', math.pi)]:
        coin.rotation_euler = (rx, 0, 0)                      # turn the coin over about X (end over end)
        cam.location = (0, 0, 0.2); cam.rotation_euler = (0, 0, 0)
        sc.render.filepath = os.path.join(OUT, f'check_{side}.png'); bpy.ops.render.render(write_still=True)
    sys.exit(0) if bpy.app.background else None

# dramatic set: one hard raking key from screen right, a faint cool rim from behind, black frame; the steel reflects an Earth sunrise
build_env()
area('key', (0.16, -0.02, 0.05), 0.03, 9)
area('rim', (-0.10, 0.14, 0.02), 0.06, 2.5, (0.85, 0.9, 1.0))
cam_data.lens = 85; cam_data.dof.use_dof = True; cam_data.dof.aperture_fstop = 4.0
cam.location = (0, -0.21, 0.02); look(cam); cam_data.dof.focus_object = coin

if MODE == 'hero':
    coin.rotation_euler = (math.radians(90 - 18), 0, math.radians(8))   # heads toward camera, tilted into the key
    sc.render.filepath = os.path.join(OUT, 'hero.png')
    if bpy.app.background: bpy.ops.render.render(write_still=True); sys.exit(0)

# ---------- the intro's two coin shots (cold open, L1) ----------
# Times are film times from the edit (vo/P1/words.json): "Several" 21.42 s, "coin flip." 26.50 s, "This" 27.72 s, "goes well" 29.40 s,
# "there." ends 31.44 s, L3 starts 32.11 s. Each shot renders 0.5 s of handle before and after its slot.
# Rotation is about X only (end over end), so both faces come round upright: heads faces the camera at theta = 90 deg (+360 k).
SHOTS = {
    # P1-004 THE FLICK: slot 21.3-27.6 s. Low angle, 100 mm, f/2.8. High-speed slow motion: 0.5 -> 0.3 turns/s.
    # The coin rises into frame already spinning (the flick happened just below frame: the ping sits on the cut),
    # decelerating as it climbs; heads squares up to the lens on "coin flip" (26.50 s = shot time 5.70 s).
    'P1-004': dict(frames=175, lens=100, fstop=2.8, cam=(0.035, -0.30, -0.045), aim=(0, 0, 0.004), push=0.03,
                   theta=[(0.0, 90 - 840.75, 180), (5.70, 90, 115), (7.25, 265, 105)],
                   z=[(0.0, -0.030), (4.5, -0.002), (7.29, 0.004)], wob=6),
    # P1-004a THE HANG -> INTO THE SPHERE (revised 9 Dec): slot from "This film is about" to the burst. A new angle: level,
    # three-quarter from screen left, 150 mm, f/4 (coin about 45% of frame height; exposure -0.7 so heads does not blow out). The coin hangs; heads turns to face us on "goes well" (shot time 2.30 s),
    # settles, and the camera pushes in until the sphere fills the frame (shot time 3.30 s). That last frame is the first
    # circle of the burst (P1-001a), which carries on from it under "...and what it would take to get there."
    'P1-004a': dict(frames=92, lens=150, fstop=4.0, cam=(-0.344, -0.516, 0.021), aim=(0, 0, 0.0), push=0.02, exposure=-0.7,
                    theta=[(0.0, 90 - 146, 85), (2.30, 90, 30), (3.80, 92, 1)],
                    z=[(0.0, 0.0015), (3.8, 0.0020)], wob=3,
                    face=(2.30, 3.45, 0.4225)),    # swing round to face the coin straight on: start, end (shot s), final distance (m)
                                                   # 0.4225 m at 150 mm -> the coin is 720 px across (the burst's shared circle), centred and upright
    # COIN-TURN (10 Dec): the master for every later coin appearance (end of Part One L35, end of Part Two, the close).
    # Same camera, lens and key as P1-004 at its end position. The coin turns end over end at a CONSTANT 60 deg/s (one turn
    # per 6 s) and never settles; heads faces the lens at 3.0 s and 9.0 s, tails at 6.0 s and 12.0 s, edge-on in between.
    # 14 s. Each later scene cuts a different stretch of it under its own grade. --alpha renders RGBA (transparent film).
    'COIN-TURN': dict(frames=336, lens=100, fstop=2.8, cam=(0.035, -0.30, -0.045), aim=(0, 0, 0.004), push=0.02,
                      theta=[(0.0, -90, 60), (14.0, 750, 60)],
                      z=[(0.0, 0.0040), (14.0, 0.0070)], wob=4),
}
def hermite(keys, t):
    """Smooth curve through (time, value, slope-per-second) keys; slopes taken from the keys (cubic Hermite)."""
    for (t0, v0, m0), (t1, v1, m1) in zip(keys, keys[1:]):
        if t <= t1 or (t1, v1, m1) == keys[-1]:
            h = t1 - t0; u = min(max((t - t0) / h, 0), 1)
            h00, h10, h01, h11 = 2*u**3 - 3*u**2 + 1, u**3 - 2*u**2 + u, -2*u**3 + 3*u**2, u**3 - u**2
            return h00 * v0 + h10 * h * m0 + h01 * v1 + h11 * h * m1
def lin(keys, t):
    for (t0, v0), (t1, v1) in zip(keys, keys[1:]):
        if t <= t1 or (t1, v1) == keys[-1]: u = min(max((t - t0) / (t1 - t0), 0), 1); return v0 + (v1 - v0) * (u * u * (3 - 2 * u))

if MODE in SHOTS:
    S = SHOTS[MODE]; TEST = '--test' in args
    sc.frame_start, sc.frame_end = 1, S['frames']
    sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = 0.5            # 180-degree shutter
    sc.view_settings.exposure = S.get('exposure', 0.0)
    sc.render.use_persistent_data = True                                            # don't rebuild the scene every frame
    if '--alpha' in args:                                                           # RGBA: the coin over other plates (the close)
        sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'
    cam_data.lens = S['lens']; cam_data.dof.aperture_fstop = S['fstop']
    c0 = Vector(S['cam']); aim = Vector(S['aim'])
    for f in range(1, S['frames'] + 1):
        t = (f - 1) / 24
        sc.frame_set(f)
        th = hermite(S['theta'], t); wob = S['wob'] * math.sin(t * 0.9)                # slight precession: the edge catches light differently
        coin.rotation_euler = (math.radians(th), 0, math.radians(wob)); coin.location.z = lin(S['z'], t)
        coin.keyframe_insert('rotation_euler'); coin.keyframe_insert('location')
        k = 1 - S['push'] * (t / ((S['frames'] - 1) / 24))                               # a slow push in
        base = aim + (c0 - aim) * k; tgt = aim.copy()
        if 'face' in S and t > S['face'][0]:
            # swing round to look straight at the heads face: the camera ends on the face's normal, the coin centred and upright.
            # That last frame (the full coin face) is the first circle of the burst (P1-001a).
            nrm = Euler((math.radians(th), 0, math.radians(wob)), 'XYZ').to_matrix() @ Vector((0, 0, 1))
            u = min(1, (t - S['face'][0]) / (S['face'][1] - S['face'][0])); u = u * u * (3 - 2 * u)
            end = coin.location + nrm * S['face'][2]
            tgt = aim.lerp(coin.location.copy(), u); base = base.lerp(end, u)
            cam_data.dof.focus_object = None; cam_data.dof.focus_distance = (base - coin.location).length
            cam_data.dof.keyframe_insert('focus_distance')
        cam.location = base; look(cam, tgt)
        cam.keyframe_insert('location'); cam.keyframe_insert('rotation_euler')
    def fcurves(ob):   # Blender 5: actions are layered; F-curves live in the channelbag of the object's slot
        ad = ob.animation_data
        if hasattr(ad.action, 'fcurves'): return list(ad.action.fcurves)
        from bpy_extras import anim_utils
        return list(anim_utils.action_get_channelbag_for_slot(ad.action, ad.action_slot).fcurves)
    for fc in fcurves(coin) + fcurves(cam):
        for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'
    out = os.path.join(ROOT, 'renders', 'coin', MODE); os.makedirs(out, exist_ok=True)
    if TEST:   # three stills at half size, 32 samples: start, the word beat, end -> assets/coin/checks/ (tracked)
        sc.render.resolution_percentage = 50; sc.cycles.samples = 32
        beats = {'P1-004': [1, 137, 175], 'P1-004a': [1, 56, 92], 'COIN-TURN': [1, 73, 109, 145]}[MODE]
        for f in beats:
            sc.frame_set(f); sc.render.filepath = os.path.join(OUT, f'{MODE}_test_f{f:03d}.png'); bpy.ops.render.render(write_still=True)
        sys.exit(0) if bpy.app.background else None
    else:
        sc.render.filepath = os.path.join(out, '####')
        if bpy.app.background:
            if FRAMES: a2, b2 = (int(v) for v in FRAMES.split('-')); sc.frame_start, sc.frame_end = a2, b2
            bpy.ops.render.render(animation=True); sys.exit(0)

if MODE == 'flip':
    # P1-004: slow motion. The coin turns end over end about X (heads up at 90 deg, tails up at 270 deg, both upright),
    # 1.75 turns in 10 s, easing slower as it rises, a slight drift up through frame and a small wobble about Z.
    sc.frame_start, sc.frame_end = 1, 240
    for f, turns, z, wob in [(1, 0.0, -0.010, 0), (120, 0.95, 0.002, 4), (240, 1.75, 0.008, -3)]:
        sc.frame_set(f); coin.rotation_euler = (math.radians(90) + 2 * math.pi * turns, 0, math.radians(wob)); coin.location.z = z
        coin.keyframe_insert('rotation_euler'); coin.keyframe_insert('location')
    sc.render.filepath = os.path.join(FLIP, '####')
    if bpy.app.background and FRAMES:
        a, b = (int(v) for v in FRAMES.split('-')); sc.frame_start, sc.frame_end = a, b
        bpy.ops.render.render(animation=True); sys.exit(0)
