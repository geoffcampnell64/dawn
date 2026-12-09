"""THE COIN, built in Blender 5.3 from the approved faces (assets/coin/face_*_v2.png).
Geometry: a reeded steel body, a raised plain rim, and two relief fields displaced by assets/coin/height_{heads,tails}.png
(Hi3D relief + line detail from the designs, tools/coin/build_height.py). No text anywhere.
Coin alignment: tails is mounted upside-down relative to heads, and the coin always flips about its horizontal X axis,
so BOTH faces come round upright to camera while it turns end over end.
Material: brushed steel; dark patina in recesses (AO); the sphere mirror-polished (assets/coin/polish_heads.png).

Run on the PC (quote the paths, they contain spaces):
  blender -b -P "<repo>/tools/coin/blender_coin.py" -- --mode check
  blender -b -P "<repo>/tools/coin/blender_coin.py" -- --mode flip --frames 1-240
  blender    -P "<repo>/tools/coin/blender_coin.py" -- --mode flip      (opens the scene to look around; no render)
Modes:
  check : two orthographic, evenly lit frontal stills (heads, tails) to compare with the designs -> assets/coin/checks/check_*.png
  hero  : one dramatic still, raking key from screen right on black -> assets/coin/checks/hero.png
  flip  : P1-004 slow-motion flip, 10 s at 24 fps, raking key, 85 mm -> renders/coin/flip/####.png (render with --frames)
"""
import math, os, sys
import bpy, bmesh
from mathutils import Vector

# ---------- settings ----------
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
opt = lambda k, d: args[args.index(k) + 1] if k in args else d
MODE, FRAMES, SAMPLES = opt('--mode', 'check'), opt('--frames', ''), int(opt('--samples', '96'))
GRID = int(opt('--grid', '900'))           # vertices across each face (900 -> about 0.64 M per face)
mm = 0.001
R, T = 19 * mm, 3.0 * mm                    # radius, thickness (a large medal: reads well on screen)
RIM_W, RIM_H = 1.2 * mm, 0.35 * mm          # plain raised rim
RELIEF = 0.9 * mm                           # deepest relief (high relief, dramatic)
REEDS, REED_D = 160, 0.10 * mm              # milled edge
FIELD = {'heads': 0.910, 'tails': 0.890}    # field radius as a fraction of the image half-width (from build_height.py)
OUT = os.path.join(ROOT, 'assets', 'coin', 'checks'); os.makedirs(OUT, exist_ok=True)   # small stills, tracked in git
FLIP = os.path.join(ROOT, 'renders', 'coin', 'flip')                                  # frames stay local

# ---------- scene ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.render.resolution_x, sc.render.resolution_y = 1920, 1080; sc.render.fps = 24
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
world = bpy.data.worlds.new('black'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)

def img(name, colour=False):
    im = bpy.data.images.load(os.path.join(ROOT, 'assets', 'coin', name)); im.colorspace_settings.name = 'sRGB' if colour else 'Non-Color'; return im

# ---------- materials ----------
def mixcol(N):  # the Mix node in colour mode; returns (node, factor, A, B, out) sockets (works in Blender 4.x and 5.x)
    n = N.new('ShaderNodeMix'); n.data_type = 'RGBA'
    A = [x for x in n.inputs if x.name == 'A' and x.type == 'RGBA'][0]; B = [x for x in n.inputs if x.name == 'B' and x.type == 'RGBA'][0]
    return n, n.inputs['Factor'], A, B, [x for x in n.outputs if x.type == 'RGBA'][0]

def steel(polish_mask=None):
    m = bpy.data.materials.new('steel'); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N['Principled BSDF']; b.inputs['Metallic'].default_value = 1.0
    b.inputs['Anisotropic'].default_value = 0.55                       # brushed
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
        L.new(bOut, b.inputs['Base Color']); L.new(rough.outputs[0], b.inputs['Roughness'])
    return m
M_BODY, M_HEADS, M_TAILS = steel(), steel(img('polish_heads.png')), steel()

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
    tex = bpy.data.textures.new('h_' + side, 'IMAGE'); tex.image = img(f'height_{side}.png'); tex.extension = 'EXTEND'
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
    for k, (x, y) in enumerate([(-1, 1), (1, 1), (0, -1.2)]): area(f'soft{k}', (x * 0.08, y * 0.08, 0.12), 0.12, 6)
    for side, rx in [('heads', 0.0), ('tails', math.pi)]:
        coin.rotation_euler = (rx, 0, 0)                      # turn the coin over about X (end over end)
        cam.location = (0, 0, 0.2); cam.rotation_euler = (0, 0, 0)
        sc.render.filepath = os.path.join(OUT, f'check_{side}.png'); bpy.ops.render.render(write_still=True)
    sys.exit(0) if bpy.app.background else None

# dramatic set: one hard raking key from screen right, a faint cool rim from behind, black world
area('key', (0.16, -0.02, 0.05), 0.03, 9)
area('rim', (-0.10, 0.14, 0.02), 0.06, 2.5, (0.85, 0.9, 1.0))
cam_data.lens = 85; cam_data.dof.use_dof = True; cam_data.dof.aperture_fstop = 4.0
cam.location = (0, -0.21, 0.02); look(cam); cam_data.dof.focus_object = coin

if MODE == 'hero':
    coin.rotation_euler = (math.radians(90 - 18), 0, math.radians(8))   # heads toward camera, tilted into the key
    sc.render.filepath = os.path.join(OUT, 'hero.png')
    if bpy.app.background: bpy.ops.render.render(write_still=True); sys.exit(0)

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
