"""THE CUBE WORLD kit (docs/local_render_queue.md Q1): lookdev stills S1-S5b.

Run headless:
  blender.exe -b --factory-startup -P blender/cube_world.py -- --still S2 [S1 S3 ...] [--res 1920 1080]
          [--samples 64] [--engine CYCLES|EEVEE] [--suffix v01] [--out renders/cubes_lookdev] [--sun-elev 1]

One cube = 1 m = one trillion hours of work a year. Three materials that differ at a glance:
  physical work = matte ember ceramic, handmade      thinking work = ivory paper, handmade
  machine work  = precise clear glass (slight smoke), identical, crisp 3 mm bevel, pass_index 1 (mask)
Light: first light, the sun +1 deg, always screen right of the lens (the sundial: P5 +8, P7 +20 via --sun-elev).
No fog, no text, no ink network (Remotion draws labels and the network inside the glass).
Built from blender/cubes_tests.py (curved Earth, handmade cube, physical sky).
"""
import bpy, bmesh, math, os, random, sys
from mathutils import Vector, Euler

# ---------------------------------------------------------------- args
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(name, n=1, default=None):
    if name in argv:
        i = argv.index(name); vals = []
        for v in argv[i + 1:]:
            if v.startswith("--"): break
            vals.append(v)
        return vals if n != 1 else vals[0]
    return default

STILLS = arg("--still", n=0, default=["S2"])
RES = [int(v) for v in arg("--res", n=2, default=["960", "540"])]
SAMPLES = int(arg("--samples", default="16"))
ENGINE = arg("--engine", default="CYCLES").upper()
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = arg("--out", default=os.path.join(REPO, "renders", "cubes_lookdev"))
SUFFIX = arg("--suffix", default="v01")

R_EARTH = 6_371_000.0
SUN_ELEV = float(arg("--sun-elev", default="1.0"))   # deg: first light
SUN_SIDE = 80.0      # deg the sun sits to the right of the lens axis: screen right, just out of frame, shadows to the left
SUN_ANGLE = 0.53     # deg, true solar disc: one hard key
COL_LAYERS = 12_000  # 108,000 / 9
NEAR_WINDOW = 300.0  # metres of real instanced cubes; beyond, one box with the seam bump

def srgb(hexstr):
    h = hexstr.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return (*[x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c], 1.0)

EMBER, IVORY = srgb("#B8562C"), srgb("#E9E2D3")

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def link(obj):
    scene.collection.objects.link(obj); return obj

def new_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    return m, m.node_tree.nodes, m.node_tree.links

# ---------------------------------------------------------------- the Earth (curved ground)
def build_earth(centre=(0.0, 0.0), falloff=35.0):
    segs = 1024; radii = [0.0]; r = 0.5
    while r < 900_000:
        radii.append(r); r *= 1.045 if r > 50 else 1.12
    radii.append(900_000)
    verts, faces = [], []
    for ri, rr in enumerate(radii):
        z = math.sqrt(R_EARTH ** 2 - rr ** 2) - R_EARTH
        if ri == 0: verts.append((0, 0, 0)); continue
        for s in range(segs):
            a = 2 * math.pi * s / segs; verts.append((rr * math.cos(a), rr * math.sin(a), z))
    vid = lambda ri, s: 0 if ri == 0 else 1 + (ri - 1) * segs + (s % segs)
    for s in range(segs): faces.append((0, vid(1, s), vid(1, s + 1)))
    for ri in range(1, len(radii) - 1):
        for s in range(segs): faces.append((vid(ri, s), vid(ri + 1, s), vid(ri + 1, s + 1), vid(ri, s + 1)))
    me = bpy.data.meshes.new("Earth"); me.from_pydata(verts, [], faces); me.shade_smooth()
    ob = link(bpy.data.objects.new("Earth", me))
    m, n, l = new_mat("Ground"); b = n["Principled BSDF"]
    b.inputs["Roughness"].default_value = 0.95; b.inputs["Specular IOR Level"].default_value = 0.2
    # dusty brown-black (#33261F) near the subject, falling to true black away from it
    geo = n.new("ShaderNodeNewGeometry"); sep = n.new("ShaderNodeSeparateXYZ"); l.new(geo.outputs["Position"], sep.inputs[0])
    dx = n.new("ShaderNodeMath"); dx.operation = "SUBTRACT"; dx.inputs[1].default_value = centre[0]; l.new(sep.outputs["X"], dx.inputs[0])
    dy = n.new("ShaderNodeMath"); dy.operation = "SUBTRACT"; dy.inputs[1].default_value = centre[1]; l.new(sep.outputs["Y"], dy.inputs[0])
    comb = n.new("ShaderNodeCombineXYZ"); l.new(dx.outputs[0], comb.inputs["X"]); l.new(dy.outputs[0], comb.inputs["Y"])
    ln = n.new("ShaderNodeVectorMath"); ln.operation = "LENGTH"; l.new(comb.outputs[0], ln.inputs[0])
    k = n.new("ShaderNodeMath"); k.operation = "DIVIDE"; k.inputs[1].default_value = -falloff; l.new(ln.outputs["Value"], k.inputs[0])
    ex = n.new("ShaderNodeMath"); ex.operation = "EXPONENT"; l.new(k.outputs[0], ex.inputs[0])
    tc = n.new("ShaderNodeTexCoord")
    noise = n.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 0.6; noise.inputs["Detail"].default_value = 8
    l.new(tc.outputs["Object"], noise.inputs["Vector"])
    vr = n.new("ShaderNodeMapRange"); vr.inputs["To Min"].default_value = 0.7; vr.inputs["To Max"].default_value = 1.2
    l.new(noise.outputs["Fac"], vr.inputs["Value"])
    mul = n.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; l.new(ex.outputs[0], mul.inputs[0]); l.new(vr.outputs[0], mul.inputs[1])
    mix = n.new("ShaderNodeMix"); mix.data_type = "RGBA"
    mix.inputs["A"].default_value = (0, 0, 0, 1); mix.inputs["B"].default_value = (0.034, 0.019, 0.013, 1)   # ~#33261F
    l.new(mul.outputs[0], mix.inputs["Factor"]); l.new(mix.outputs["Result"], b.inputs["Base Color"])
    grit = n.new("ShaderNodeTexNoise"); grit.inputs["Scale"].default_value = 40; grit.inputs["Detail"].default_value = 6
    l.new(tc.outputs["Object"], grit.inputs["Vector"])
    bump = n.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.3; bump.inputs["Distance"].default_value = 0.01
    l.new(grit.outputs["Fac"], bump.inputs["Height"]); l.new(bump.outputs[0], b.inputs["Normal"])
    me.materials.append(m)
    return ob

# ---------------------------------------------------------------- materials
def handmade_material(name, color, rough, sss, fibre):
    """Ember ceramic (fibre=False) or ivory paper (fibre=True). Tonal variation per object: no two alike."""
    m, n, l = new_mat(name); b = n["Principled BSDF"]
    b.inputs["Roughness"].default_value = rough
    b.inputs["Subsurface Weight"].default_value = sss
    b.inputs["Subsurface Radius"].default_value = (1.0, 0.5, 0.3)
    b.inputs["Subsurface Scale"].default_value = 0.004
    b.inputs["Specular IOR Level"].default_value = 0.3 if not fibre else 0.18
    tc = n.new("ShaderNodeTexCoord"); oi = n.new("ShaderNodeObjectInfo")
    off = n.new("ShaderNodeVectorMath"); off.operation = "ADD"
    l.new(tc.outputs["Object"], off.inputs[0]); l.new(oi.outputs["Random"], off.inputs[1])
    tone = n.new("ShaderNodeTexNoise"); tone.inputs["Scale"].default_value = 3; tone.inputs["Detail"].default_value = 4
    l.new(off.outputs[0], tone.inputs["Vector"])
    tr = n.new("ShaderNodeMapRange"); tr.inputs["To Min"].default_value = 0.88; tr.inputs["To Max"].default_value = 1.06
    l.new(tone.outputs["Fac"], tr.inputs["Value"])
    cm = n.new("ShaderNodeMix"); cm.data_type = "RGBA"; cm.blend_type = "MULTIPLY"; cm.inputs["Factor"].default_value = 1
    cm.inputs["A"].default_value = color
    cc = n.new("ShaderNodeCombineXYZ")
    for ch in "XYZ": l.new(tr.outputs[0], cc.inputs[ch])
    l.new(cc.outputs[0], cm.inputs["B"]); l.new(cm.outputs["Result"], b.inputs["Base Color"])
    # tiny chips (Voronoi pocks) + grain; paper adds a faint stretched fibre
    vor = n.new("ShaderNodeTexVoronoi"); vor.inputs["Scale"].default_value = 18; l.new(off.outputs[0], vor.inputs["Vector"])
    chip = n.new("ShaderNodeMapRange"); chip.inputs["From Min"].default_value = 0.0; chip.inputs["From Max"].default_value = 0.06
    l.new(vor.outputs["Distance"], chip.inputs["Value"])
    grain = n.new("ShaderNodeTexNoise"); grain.inputs["Scale"].default_value = 120 if not fibre else 300
    l.new(off.outputs[0], grain.inputs["Vector"])
    hm = n.new("ShaderNodeMath"); hm.operation = "MULTIPLY_ADD"; hm.inputs[1].default_value = 0.15 if not fibre else 0.06
    l.new(grain.outputs["Fac"], hm.inputs[0]); l.new(chip.outputs[0], hm.inputs[2])
    h = hm.outputs[0]
    if fibre:
        mp = n.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (40, 40, 400)
        mp.inputs["Rotation"].default_value = (0.3, 0.5, 0.2); l.new(off.outputs[0], mp.inputs["Vector"])
        fn = n.new("ShaderNodeTexNoise"); fn.inputs["Scale"].default_value = 6; fn.inputs["Detail"].default_value = 6
        l.new(mp.outputs[0], fn.inputs["Vector"])
        fa = n.new("ShaderNodeMath"); fa.operation = "MULTIPLY_ADD"; fa.inputs[1].default_value = 0.25
        l.new(fn.outputs["Fac"], fa.inputs[0]); l.new(h, fa.inputs[2]); h = fa.outputs[0]
    bump = n.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.35 if not fibre else 0.25
    bump.inputs["Distance"].default_value = 0.002
    l.new(h, bump.inputs["Height"]); l.new(bump.outputs[0], b.inputs["Normal"])
    return m

def glass_material(seams=False):
    m, n, l = new_mat("Glass" + ("_far" if seams else "")); b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.86, 0.86, 0.88, 1)      # a very slight smoke tint
    b.inputs["Transmission Weight"].default_value = 1.0
    b.inputs["Roughness"].default_value = 0.0
    b.inputs["IOR"].default_value = 1.45
    if seams:   # far column: one box; a fine seam bump every metre shows it is cubes you cannot count
        tc = n.new("ShaderNodeTexCoord"); sep = n.new("ShaderNodeSeparateXYZ"); l.new(tc.outputs["Object"], sep.inputs[0])
        def seam(sock, offset):
            a = n.new("ShaderNodeMath"); a.operation = "ADD"; a.inputs[1].default_value = offset; l.new(sock, a.inputs[0])
            f = n.new("ShaderNodeMath"); f.operation = "PINGPONG"; f.inputs[1].default_value = 0.5; l.new(a.outputs[0], f.inputs[0])
            return f.outputs[0]
        mn = n.new("ShaderNodeMath"); mn.operation = "MINIMUM"
        mn2 = n.new("ShaderNodeMath"); mn2.operation = "MINIMUM"
        l.new(seam(sep.outputs["X"], 0.5), mn.inputs[0]); l.new(seam(sep.outputs["Y"], 0.5), mn.inputs[1])
        l.new(mn.outputs[0], mn2.inputs[0]); l.new(seam(sep.outputs["Z"], 0.0), mn2.inputs[1])
        sm = n.new("ShaderNodeMapRange"); sm.interpolation_type = "SMOOTHSTEP"
        sm.inputs["From Min"].default_value = 0.0; sm.inputs["From Max"].default_value = 0.01
        l.new(mn2.outputs[0], sm.inputs["Value"])
        bump = n.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 1.0; bump.inputs["Distance"].default_value = 0.004
        l.new(sm.outputs[0], bump.inputs["Height"]); l.new(bump.outputs[0], b.inputs["Normal"])
    return m

# ---------------------------------------------------------------- cubes
def handmade_cube(name, loc, size, mat, rng):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0); bm.to_mesh(me); bm.free()
    ob = link(bpy.data.objects.new(name, me))
    sx, sy, sz = size; j = lambda a: 1.0 - rng.uniform(0, a)
    ob.scale = (sx * j(0.018), sy * j(0.018), sz * j(0.012))
    ob.location = (loc[0] + rng.uniform(-0.012, 0.012), loc[1] + rng.uniform(-0.012, 0.012), loc[2] + ob.scale[2] / 2)
    ob.rotation_euler = Euler((math.radians(rng.uniform(-0.5, 0.5)), math.radians(rng.uniform(-0.5, 0.5)),
                               math.radians(rng.uniform(-1.6, 1.6))))
    bev = ob.modifiers.new("bevel", "BEVEL"); bev.width = rng.uniform(0.012, 0.03); bev.segments = 4; bev.use_clamp_overlap = True
    sub = ob.modifiers.new("sub", "SUBSURF"); sub.subdivision_type = "SIMPLE"; sub.levels = 3; sub.render_levels = 3
    tex = bpy.data.textures.new(name + "_wobble", "CLOUDS"); tex.noise_scale = rng.uniform(0.25, 0.45)
    disp = ob.modifiers.new("wobble", "DISPLACE"); disp.texture = tex; disp.strength = 0.006; disp.mid_level = 0.5
    disp.texture_coords = "GLOBAL"
    ob.data.materials.append(mat); ob.data.shade_smooth()
    return ob

def glass_proto(size, mat):
    """One precise glass cube (origin at its base centre), reused by every instance: perfectly identical."""
    me = bpy.data.meshes.new("GlassCube"); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=size * 0.998)
    for v in bm.verts: v.co.z += size * 0.499
    bm.to_mesh(me); bm.free()
    ob = link(bpy.data.objects.new("GlassCube", me)); ob.pass_index = 1
    bev = ob.modifiers.new("bevel", "BEVEL"); bev.width = 0.003; bev.segments = 3; bev.limit_method = "NONE"
    ob.data.materials.append(mat)
    for p in ob.data.polygons: p.use_smooth = False
    return ob

def glass_instances(name, points, size=1.0, mat=None):
    """Vertex instancing: one mesh, any count (108,000 is cheap)."""
    mat = mat or glass_material()
    proto = glass_proto(size, mat)
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in points], [], [])
    holder = link(bpy.data.objects.new(name, me)); holder.instance_type = "VERTS"; holder.pass_index = 1
    holder.show_instancer_for_render = False
    proto.parent = holder
    return holder

def glass_box(name, x0, y0, z0, sx, sy, sz):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co.x = (v.co.x + 0.5) * sx; v.co.y = (v.co.y + 0.5) * sy; v.co.z = (v.co.z + 0.5) * sz
    bm.to_mesh(me); bm.free()
    ob = link(bpy.data.objects.new(name, me)); ob.location = (x0, y0, z0); ob.pass_index = 1
    ob.data.materials.append(glass_material(seams=True))
    return ob

# ---------------------------------------------------------------- layout (in the lens frame: right, forward)
VIEW_AZ = 45.0                       # the lens looks along this azimuth (deg from +X): three-quarter onto the square
D = Vector((math.cos(math.radians(VIEW_AZ)), math.sin(math.radians(VIEW_AZ)), 0))
RGT = Vector((D.y, -D.x, 0))         # screen right on the ground
def W(right, fwd, z=0.0): return RGT * right + D * fwd + Vector((0, 0, z))

def human_today(rng, ember, ivory, gap=(1, 1), ivory_cells=((-1, 0), (-1, 1))):
    """Today: 8 cubes on the 3x3 footprint, one gap (back right). 2 ivory (thinking) + 6 ember (physical)."""
    for ix in (-1, 0, 1):
        for iy in (-1, 0, 1):
            if (ix, iy) == gap: continue
            handmade_cube(f"H_{ix}{iy}", (ix, iy, 0), (1, 1, 1), ivory if (ix, iy) in ivory_cells else ember, rng)

def column_points(cx, cy, layers, extra=0, z0=0):
    pts = [(cx + ix, cy + iy, z0 + k) for k in range(layers) for ix in (-1, 0, 1) for iy in (-1, 0, 1)]
    cells = [(ix, iy) for ix in (-1, 0, 1) for iy in (-1, 0, 1)]
    pts += [(cx + ix, cy + iy, z0 + layers) for ix, iy in cells[:extra]]
    return pts

# ---------------------------------------------------------------- sky, sun, camera
def build_world(altitude=2.0):
    w = bpy.data.worlds.new("Sky"); scene.world = w; w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links; n.clear()
    tcw = n.new("ShaderNodeTexCoord"); sepw = n.new("ShaderNodeSeparateXYZ"); l.new(tcw.outputs["Generated"], sepw.inputs[0])
    zc = n.new("ShaderNodeMath"); zc.operation = "MAXIMUM"; zc.inputs[1].default_value = 0.004; l.new(sepw.outputs["Z"], zc.inputs[0])
    cmw = n.new("ShaderNodeCombineXYZ")
    l.new(sepw.outputs["X"], cmw.inputs["X"]); l.new(sepw.outputs["Y"], cmw.inputs["Y"]); l.new(zc.outputs[0], cmw.inputs["Z"])
    nmw = n.new("ShaderNodeVectorMath"); nmw.operation = "NORMALIZE"; l.new(cmw.outputs[0], nmw.inputs[0])
    sky = n.new("ShaderNodeTexSky"); l.new(nmw.outputs["Vector"], sky.inputs[0])
    sky.sky_type = "MULTIPLE_SCATTERING"; sky.sun_disc = False
    sky.sun_elevation = math.radians(SUN_ELEV); sky.sun_rotation = math.radians(90.0 - SUN_AZ)
    sky.altitude = min(altitude, 100_000); sky.aerosol_density = 1.6
    # grade toward DOG11: black zenith -> dusty indigo -> crimson band -> orange at the horizon
    PRE, GAM = float(arg("--sky-pre", default="4.0")), float(arg("--sky-gamma", default="1.6"))
    pre = n.new("ShaderNodeMix"); pre.data_type = "RGBA"; pre.blend_type = "MULTIPLY"
    pre.inputs["Factor"].default_value = 1.0; pre.inputs["B"].default_value = (PRE, PRE, PRE, 1)
    gam = n.new("ShaderNodeGamma"); gam.inputs["Gamma"].default_value = GAM
    hs = n.new("ShaderNodeHueSaturation"); hs.inputs["Saturation"].default_value = 0.8
    tint = n.new("ShaderNodeMix"); tint.data_type = "RGBA"; tint.blend_type = "MULTIPLY"
    tint.inputs["Factor"].default_value = 1.0; tint.inputs["B"].default_value = (1.0, 0.8, 0.68, 1)
    bg = n.new("ShaderNodeBackground"); bg.inputs["Strength"].default_value = float(arg("--sky", default="0.12")) / PRE
    out = n.new("ShaderNodeOutputWorld")
    l.new(sky.outputs["Color"], pre.inputs["A"]); l.new(pre.outputs["Result"], gam.inputs["Color"])
    l.new(gam.outputs["Color"], hs.inputs["Color"]); l.new(hs.outputs["Color"], tint.inputs["A"])
    l.new(tint.outputs["Result"], bg.inputs["Color"]); l.new(bg.outputs[0], out.inputs["Surface"])

SUN_AZ = VIEW_AZ - SUN_SIDE          # screen right of the lens

def build_sun():
    ld = bpy.data.lights.new("Sun", "SUN"); ld.energy = float(arg("--sun", default="3.0"))
    ld.color = (1.0, 0.52, 0.26)     # first light: copper-orange through a long air path
    ld.angle = math.radians(SUN_ANGLE)
    ob = link(bpy.data.objects.new("Sun", ld))
    e, a = math.radians(SUN_ELEV), math.radians(SUN_AZ)
    to_sun = Vector((math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e)))
    ob.rotation_euler = (-to_sun).to_track_quat("-Z", "Y").to_euler()

def make_camera(loc, target, lens):
    cd = bpy.data.cameras.new("Cam"); cd.lens = lens; cd.sensor_width = 36; cd.clip_start = 0.05; cd.clip_end = 2_000_000
    ob = link(bpy.data.objects.new("Cam", cd)); ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    scene.camera = ob
    return ob

# ---------------------------------------------------------------- the stills
def still(sid):
    rng = random.Random(7)
    ember = handmade_material("Ember", EMBER, 0.85, 0.05, False)
    ivory = handmade_material("Ivory", IVORY, 0.95, 0.03, True)
    col_c = W(-4.5, 0.0)                # the machine column / glass sits screen left of the human square
    if sid == "S1":                     # a single ember cube, "one trillion hours"
        handmade_cube("H_one", (0, 0, 0), (1, 1, 1), ember, rng)
        build_earth((0, 0), 20.0); make_camera(W(0, -4.0, 1.6), (0, 0, 0.5), 35); return
    human_today(rng, ember, ivory)
    if sid in ("S2", "S3"):             # today; S3 adds one small glass cube beside the ivory pair
        if sid == "S3":
            glass_instances("Glass_one", [W(-1.45, -1.55)], size=0.3)   # in front-left of the ivory pair, in the sun
        build_earth((0, 0), 25.0); make_camera(W(0, -6.0, 1.6), (0, 0, 0.45), 35); return
    if sid == "S4":                     # 2030: 123 glass cubes = 13 layers on 3x3 + 6, beside the human square
        glass_instances("Glass_2030", column_points(col_c.x, col_c.y, 13, extra=6))
        build_earth((col_c.x / 2, col_c.y / 2), 60.0)
        make_camera(W(-2.25, -200.0, 1.2), W(-2.25, 0, 5.0), 135); return
    if sid == "S5a":                    # 2040 as a block: 60 x 60 x 30 = 108,000 glass cubes, the 8 human cubes at its foot
        bx = W(-12.0, 6.0)              # the block's near corner sits just behind-left of the human square
        pts = []
        for k in range(30):
            for i in range(60):
                for j in range(60):
                    p = bx - RGT * (i + 0.5) + D * (j + 0.5); pts.append((p.x, p.y, k))
        glass_instances("Glass_2040_block", pts)
        print("[cube_world] block cubes:", len(pts), flush=True)
        build_earth((bx.x, bx.y), 160.0)
        make_camera(W(-8.0, -400.0, 1.6), W(-20.0, 20.0, 12.0), 50); return
    if sid == "S5b":                    # 2040 as the column: 3x3 x 12,000 layers (12 km), its top in sunlight
        near = int(NEAR_WINDOW)
        glass_instances("Glass_2040_near", column_points(col_c.x, col_c.y, near))
        glass_box("Glass_2040_far", col_c.x - 1.5, col_c.y - 1.5, near, 3.0, 3.0, COL_LAYERS - near)
        build_earth((0, 0), 30.0)
        make_camera(W(1.2, -2.2, 0.5), W(-4.5, 0.0, 9.0), 24); return
    raise ValueError(sid)

EXPOSURE = {"S1": -0.3, "S2": -0.3, "S3": -0.3, "S4": -0.3, "S5a": -0.3, "S5b": -0.3}

def setup_render():
    r = scene.render
    r.resolution_x, r.resolution_y = RES; r.resolution_percentage = 100
    r.image_settings.file_format = "PNG"; r.image_settings.color_depth = "8"
    scene.view_settings.view_transform = "AgX"; scene.view_settings.look = "None"
    r.use_compositing = False; r.use_sequencer = False
    if ENGINE == "EEVEE":
        r.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items] else "BLENDER_EEVEE"
        ee = scene.eevee; ee.taa_render_samples = SAMPLES
        if hasattr(ee, "use_raytracing"): ee.use_raytracing = True
        if hasattr(ee, "use_shadows"): ee.use_shadows = True
        return
    r.engine = "CYCLES"; c = scene.cycles
    c.device = "CPU"; c.samples = SAMPLES; c.use_adaptive_sampling = True
    c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"
    c.max_bounces = 8; c.glossy_bounces = 3; c.transmission_bounces = 6; c.volume_bounces = 0
    c.caustics_reflective = False; c.caustics_refractive = False
    scene.view_layers[0].use_pass_object_index = True      # glass mask (pass_index 1) for later passes

def main():
    global scene
    os.makedirs(OUT, exist_ok=True)
    for sid in STILLS:
        bpy.ops.wm.read_factory_settings(use_empty=True); scene = bpy.context.scene
        setup_render(); still(sid); build_world(); build_sun()
        scene.view_settings.exposure = float(arg(f"--exp{sid}", default=str(EXPOSURE[sid])))
        path = os.path.join(OUT, f"{sid}_{SUFFIX}.png"); scene.render.filepath = path
        print(f"[cube_world] rendering {sid} ({ENGINE}, {SAMPLES} samples, {RES[0]}x{RES[1]}) -> {path}", flush=True)
        bpy.ops.render.render(write_still=True)
    print("[cube_world] done", flush=True)

if __name__ == "__main__":
    main()
