"""THE CUBES, test stills for P1-029 (docs/blender_brief.md section 1).

Run headless:
  blender.exe -b --factory-startup -P blender/cubes_tests.py -- --still a b c [--res 960 540] [--samples 32]

(a) ground: the human square in pre-dawn shadow, eye height
(b) line:   looking up the machine column where the sunlight line falls (~7-10 km)
(c) top:    the column top (12 km) against the curved limb of the Earth

World: one curved Earth (R = 6371 km) as a radial mesh, so the sunlight line on the
column comes from the Earth's own shadow, not a cheat. Sun below the horizon at screen right.
Units are metres. One cube = 1 m = one trillion hours of work a year.
"""
import bpy, bmesh, math, os, random, sys
from mathutils import Vector, Euler

# ---------------------------------------------------------------- args
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
def arg(name, n=1, default=None):
    if name in argv:
        i = argv.index(name)
        vals = []
        for v in argv[i + 1:]:
            if v.startswith("--"):
                break
            vals.append(v)
        return vals if n != 1 else vals[0]
    return default

STILLS = arg("--still", n=0, default=["a", "b", "c"])
RES = [int(v) for v in arg("--res", n=2, default=["960", "540"])]
SAMPLES = int(arg("--samples", default="32"))
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = arg("--out", default=os.path.join(REPO, "renders", "cubes_tests"))
SUFFIX = arg("--suffix", default="v01")

# ---------------------------------------------------------------- constants
R_EARTH = 6_371_000.0
SUN_ELEV = -3.0      # deg, geometric. Sunlit above ~8.7 km (penumbra 7.3-10.4 km). See note in STATUS.
SUN_AZ = 60.0        # deg from +X toward +Y: behind-right of the cubes; lights their +X faces
SUN_ANGLE = 0.53     # deg, true solar disc
COL_LAYERS = 12_000  # 108,000 cubes / 9
COL_CX, COL_CY = -4.0, 0.0   # machine column centre (3x3 footprint), left of the human square
SKY_PRE, SKY_GAMMA = 4.0, 1.6   # sky grade toward DOG11 (see build_world)
NEAR_WINDOW = 300.0  # metres of real instanced cubes around each camera; beyond, one box + seam bump

def srgb(hexstr):
    h = hexstr.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return (*lin, 1.0)

GROUND = srgb("#33261F")
BONE = srgb("#E6D6CC")
BONE_THINK = srgb("#8C7A6E")

# ---------------------------------------------------------------- scene reset
bpy.ops.wm.read_factory_settings(use_empty=True)
import addon_utils
addon_utils.enable("cycles", default_set=True, persistent=True)
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"

def link(obj):
    scene.collection.objects.link(obj)
    return obj

def new_mat(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    return m, m.node_tree.nodes, m.node_tree.links

# ---------------------------------------------------------------- the Earth (curved ground)
def build_earth():
    segs = 1024   # fine enough that facet sag (~2 m at the 333 km tangent) does not move the sunlight line
    radii = [0.0]
    r = 0.5
    while r < 900_000:
        radii.append(r)
        r *= 1.045 if r > 50 else 1.12
    radii.append(900_000)
    verts, faces = [], []
    for ri, rr in enumerate(radii):
        z = math.sqrt(R_EARTH ** 2 - rr ** 2) - R_EARTH
        if ri == 0:
            verts.append((0, 0, 0))
            continue
        for s in range(segs):
            a = 2 * math.pi * s / segs
            verts.append((rr * math.cos(a), rr * math.sin(a), z))
    def vid(ri, s):
        return 0 if ri == 0 else 1 + (ri - 1) * segs + (s % segs)
    for s in range(segs):
        faces.append((0, vid(1, s), vid(1, s + 1)))
    for ri in range(1, len(radii) - 1):
        for s in range(segs):
            faces.append((vid(ri, s), vid(ri + 1, s), vid(ri + 1, s + 1), vid(ri, s + 1)))
    me = bpy.data.meshes.new("Earth")
    me.from_pydata(verts, [], faces)
    me.shade_smooth()
    ob = link(bpy.data.objects.new("Earth", me))

    m, n, l = new_mat("Ground")
    bsdf = n["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = 0.95
    bsdf.inputs["Specular IOR Level"].default_value = 0.2
    # dusty brown-black near the cubes, falling to true black away from them (look rule)
    geo = n.new("ShaderNodeNewGeometry")
    sep = n.new("ShaderNodeSeparateXYZ"); l.new(geo.outputs["Position"], sep.inputs[0])
    dx = n.new("ShaderNodeMath"); dx.operation = "SUBTRACT"; dx.inputs[1].default_value = -1.5
    l.new(sep.outputs["X"], dx.inputs[0])
    comb = n.new("ShaderNodeCombineXYZ"); l.new(dx.outputs[0], comb.inputs["X"]); l.new(sep.outputs["Y"], comb.inputs["Y"])
    ln = n.new("ShaderNodeVectorMath"); ln.operation = "LENGTH"; l.new(comb.outputs[0], ln.inputs[0])
    k = n.new("ShaderNodeMath"); k.operation = "DIVIDE"; k.inputs[1].default_value = -35.0
    l.new(ln.outputs["Value"], k.inputs[0])
    ex = n.new("ShaderNodeMath"); ex.operation = "EXPONENT"; l.new(k.outputs[0], ex.inputs[0])
    # dust variation
    noise = n.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 0.6
    noise.inputs["Detail"].default_value = 8
    tc = n.new("ShaderNodeTexCoord"); l.new(tc.outputs["Object"], noise.inputs["Vector"])
    vr = n.new("ShaderNodeMapRange"); vr.inputs["To Min"].default_value = 0.7; vr.inputs["To Max"].default_value = 1.2
    l.new(noise.outputs["Fac"], vr.inputs["Value"])
    mul = n.new("ShaderNodeMath"); mul.operation = "MULTIPLY"
    l.new(ex.outputs[0], mul.inputs[0]); l.new(vr.outputs[0], mul.inputs[1])
    mix = n.new("ShaderNodeMix"); mix.data_type = "RGBA"
    mix.inputs["A"].default_value = (0, 0, 0, 1); mix.inputs["B"].default_value = (0.11, 0.05, 0.022, 1)   # warm albedo so it renders brown-black (~#33261F) under the blue sky, never navy
    l.new(mul.outputs[0], mix.inputs["Factor"])
    l.new(mix.outputs["Result"], bsdf.inputs["Base Color"])
    # fine grit bump
    grit = n.new("ShaderNodeTexNoise"); grit.inputs["Scale"].default_value = 40; grit.inputs["Detail"].default_value = 6
    l.new(tc.outputs["Object"], grit.inputs["Vector"])
    bump = n.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.25; bump.inputs["Distance"].default_value = 0.01
    l.new(grit.outputs["Fac"], bump.inputs["Height"]); l.new(bump.outputs[0], bsdf.inputs["Normal"])
    me.materials.append(m)
    return ob

# ---------------------------------------------------------------- human cubes (handmade ceramic)
def human_material(name, color):
    m, n, l = new_mat(name)
    b = n["Principled BSDF"]
    b.inputs["Base Color"].default_value = color
    b.inputs["Roughness"].default_value = 0.62
    b.inputs["Subsurface Weight"].default_value = 0.08
    b.inputs["Subsurface Radius"].default_value = (1.0, 0.6, 0.45)
    b.inputs["Subsurface Scale"].default_value = 0.004
    b.inputs["Specular IOR Level"].default_value = 0.35
    tc = n.new("ShaderNodeTexCoord")
    oi = n.new("ShaderNodeObjectInfo")
    off = n.new("ShaderNodeVectorMath"); off.operation = "ADD"
    l.new(tc.outputs["Object"], off.inputs[0]); l.new(oi.outputs["Random"], off.inputs[1])
    # tonal variation: no two alike
    tone = n.new("ShaderNodeTexNoise"); tone.inputs["Scale"].default_value = 3; tone.inputs["Detail"].default_value = 4
    l.new(off.outputs[0], tone.inputs["Vector"])
    tr = n.new("ShaderNodeMapRange"); tr.inputs["To Min"].default_value = 0.88; tr.inputs["To Max"].default_value = 1.06
    l.new(tone.outputs["Fac"], tr.inputs["Value"])
    cm = n.new("ShaderNodeMix"); cm.data_type = "RGBA"; cm.blend_type = "MULTIPLY"; cm.inputs["Factor"].default_value = 1
    cm.inputs["A"].default_value = color
    cc = n.new("ShaderNodeCombineXYZ")
    for ch in "XYZ":
        l.new(tr.outputs[0], cc.inputs[ch])
    l.new(cc.outputs[0], cm.inputs["B"])
    l.new(cm.outputs["Result"], b.inputs["Base Color"])
    # tiny chips / pocks (Voronoi) + clay grain
    vor = n.new("ShaderNodeTexVoronoi"); vor.inputs["Scale"].default_value = 18
    l.new(off.outputs[0], vor.inputs["Vector"])
    chip = n.new("ShaderNodeMapRange"); chip.inputs["From Min"].default_value = 0.0; chip.inputs["From Max"].default_value = 0.06
    l.new(vor.outputs["Distance"], chip.inputs["Value"])
    grain = n.new("ShaderNodeTexNoise"); grain.inputs["Scale"].default_value = 120
    l.new(off.outputs[0], grain.inputs["Vector"])
    hm = n.new("ShaderNodeMath"); hm.operation = "MULTIPLY_ADD"; hm.inputs[1].default_value = 0.15
    l.new(grain.outputs["Fac"], hm.inputs[0]); l.new(chip.outputs[0], hm.inputs[2])
    bump = n.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.35; bump.inputs["Distance"].default_value = 0.002
    l.new(hm.outputs[0], bump.inputs["Height"]); l.new(bump.outputs[0], b.inputs["Normal"])
    return m

def handmade_cube(name, loc, size, mat, rng):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bm.to_mesh(me); bm.free()
    ob = link(bpy.data.objects.new(name, me))
    sx, sy, sz = size
    j = lambda a: 1.0 - rng.uniform(0, a)
    ob.scale = (sx * j(0.018), sy * j(0.018), sz * j(0.012))
    ob.location = (loc[0] + rng.uniform(-0.012, 0.012), loc[1] + rng.uniform(-0.012, 0.012), loc[2] + ob.scale[2] / 2)
    ob.rotation_euler = Euler((math.radians(rng.uniform(-0.5, 0.5)), math.radians(rng.uniform(-0.5, 0.5)),
                               math.radians(rng.uniform(-1.6, 1.6))))
    bev = ob.modifiers.new("bevel", "BEVEL")
    bev.width = rng.uniform(0.012, 0.03); bev.segments = 4; bev.affect = "EDGES"
    bev.use_clamp_overlap = True
    sub = ob.modifiers.new("sub", "SUBSURF"); sub.subdivision_type = "SIMPLE"; sub.levels = 3; sub.render_levels = 3
    tex = bpy.data.textures.new(name + "_wobble", "CLOUDS"); tex.noise_scale = rng.uniform(0.25, 0.45)
    disp = ob.modifiers.new("wobble", "DISPLACE"); disp.texture = tex; disp.strength = 0.006; disp.mid_level = 0.5
    disp.texture_coords = "GLOBAL"
    ob.data.materials.append(mat)
    ob.data.shade_smooth()
    return ob

def build_human_square():
    """2040: 9.2 cubes on the 3x3 footprint: a full square + a 0.2 slice (a cut cube)."""
    rng = random.Random(7)
    bone = human_material("Bone", BONE)
    think = human_material("BoneThinking", BONE_THINK)
    thinking = {(0, 2), (1, 2)}   # back row, left: 2 thinking cubes (as today; 2040 split TBC)
    for ix in range(3):
        for iy in range(3):
            mat = think if (ix, iy) in thinking else bone
            handmade_cube(f"H_{ix}{iy}", (ix - 1.0, iy - 1.0, 0.0), (1, 1, 1), mat, rng)
    # the 0.2 slice sits on the front-right cube
    handmade_cube("H_slice", (1.0, -1.0, 1.0), (1, 1, 0.2), bone, rng)

# ---------------------------------------------------------------- machine column
def machine_material():
    m, n, l = new_mat("Machine")
    b = n["Principled BSDF"]
    # anodised metal: satin base (so a grazing sun reads on the faces) under a clear coat
    # that mirrors the sky (so the column carries the gradient by reflection)
    b.inputs["Base Color"].default_value = (0.16, 0.15, 0.17, 1)
    b.inputs["Metallic"].default_value = 1.0
    b.inputs["Roughness"].default_value = 0.55
    b.inputs["Coat Weight"].default_value = 1.0
    b.inputs["Coat Roughness"].default_value = 0.04
    b.inputs["Coat IOR"].default_value = 1.5
    # thin film only at grazing angles: bronze -> magenta -> indigo
    lw = n.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.5
    pw = n.new("ShaderNodeMath"); pw.operation = "POWER"; pw.inputs[1].default_value = 3.0
    l.new(lw.outputs["Facing"], pw.inputs[0])
    th = n.new("ShaderNodeMapRange"); th.inputs["To Min"].default_value = 0.0; th.inputs["To Max"].default_value = 420.0
    l.new(pw.outputs[0], th.inputs["Value"])
    l.new(th.outputs[0], b.inputs["Thin Film Thickness"])
    b.inputs["Thin Film IOR"].default_value = 1.45
    # seams: from far you can see it is cubes, you cannot count them
    tc = n.new("ShaderNodeTexCoord"); geo = n.new("ShaderNodeNewGeometry")
    sep = n.new("ShaderNodeSeparateXYZ"); l.new(tc.outputs["Object"], sep.inputs[0])
    nrm = n.new("ShaderNodeVectorTransform"); nrm.vector_type = "NORMAL"; nrm.convert_from = "WORLD"; nrm.convert_to = "OBJECT"
    l.new(geo.outputs["Normal"], nrm.inputs[0])
    nsep = n.new("ShaderNodeSeparateXYZ"); l.new(nrm.outputs[0], nsep.inputs[0])
    def seam_dist(sock, offset):
        a = n.new("ShaderNodeMath"); a.operation = "ADD"; a.inputs[1].default_value = offset
        l.new(sock, a.inputs[0])
        f = n.new("ShaderNodeMath"); f.operation = "FRACT"; l.new(a.outputs[0], f.inputs[0])
        s = n.new("ShaderNodeMath"); s.operation = "SUBTRACT"; s.inputs[1].default_value = 0.5
        l.new(f.outputs[0], s.inputs[0])
        ab = n.new("ShaderNodeMath"); ab.operation = "ABSOLUTE"; l.new(s.outputs[0], ab.inputs[0])
        inv = n.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.inputs[0].default_value = 0.5
        l.new(ab.outputs[0], inv.inputs[1])
        return inv.outputs[0]   # distance (m) to nearest seam
    dx = seam_dist(sep.outputs["X"], 0.5)   # column centred on x: seams at +-0.5, +-1.5
    dy = seam_dist(sep.outputs["Y"], 0.5)
    dz = seam_dist(sep.outputs["Z"], 0.0)   # layers start at z=0
    def mn(a, b_):
        m_ = n.new("ShaderNodeMath"); m_.operation = "MINIMUM"; l.new(a, m_.inputs[0]); l.new(b_, m_.inputs[1]); return m_.outputs[0]
    def ab(sock):
        m_ = n.new("ShaderNodeMath"); m_.operation = "ABSOLUTE"; l.new(sock, m_.inputs[0]); return m_.outputs[0]
    ax, ay = ab(nsep.outputs["X"]), ab(nsep.outputs["Y"])
    sx_, sy_, sz_ = mn(dy, dz), mn(dx, dz), mn(dx, dy)
    def mul(a, b_):
        m_ = n.new("ShaderNodeMath"); m_.operation = "MULTIPLY"; l.new(a, m_.inputs[0]); l.new(b_, m_.inputs[1]); return m_.outputs[0]
    def add(a, b_):
        m_ = n.new("ShaderNodeMath"); m_.operation = "ADD"; l.new(a, m_.inputs[0]); l.new(b_, m_.inputs[1]); return m_.outputs[0]
    az_ = n.new("ShaderNodeMath"); az_.operation = "SUBTRACT"; az_.inputs[0].default_value = 1.0
    sxy = add(ax, ay); l.new(sxy, az_.inputs[1])
    seam = add(add(mul(ax, sx_), mul(ay, sy_)), mul(az_.outputs[0], sz_))
    sm = n.new("ShaderNodeMapRange"); sm.interpolation_type = "SMOOTHSTEP"
    sm.inputs["From Min"].default_value = 0.0; sm.inputs["From Max"].default_value = 0.012
    l.new(seam, sm.inputs["Value"])
    bump = n.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 1.0; bump.inputs["Distance"].default_value = 0.006
    l.new(sm.outputs[0], bump.inputs["Height"]); l.new(bump.outputs[0], b.inputs["Normal"])
    return m

def column_box(name, z0, z1, mat):
    """Far part of the column: one tall box (seam bump draws the cubes)."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= 3.0; v.co.y *= 3.0
        v.co.z = z0 if v.co.z < 0 else z1
    bm.to_mesh(me); bm.free()
    ob = link(bpy.data.objects.new(name, me))
    ob.location = (COL_CX, COL_CY, 0)
    ob.data.materials.append(mat)
    return ob

def column_cubes(name, z0, layers, mat):
    """Near part: real bevelled cubes, 3 x 3 x layers, via array modifiers."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.z += 0.5            # cube spans z 0..1 so layer seams fall on whole metres
    bm.to_mesh(me); bm.free()
    ob = link(bpy.data.objects.new(name, me))
    ob.location = (COL_CX - 1.0, COL_CY - 1.0, z0)
    bev = ob.modifiers.new("bevel", "BEVEL"); bev.width = 0.008; bev.segments = 2
    for axis, count in ((0, 3), (1, 3), (2, layers)):
        a = ob.modifiers.new(f"arr{axis}", "ARRAY"); a.count = count
        a.relative_offset_displace = [1.0 if i == axis else 0.0 for i in range(3)]
    ob.data.materials.append(mat)
    return ob

def build_column(cam_z):
    mat = machine_material()
    # object-space seams assume the column object is centred at COL_CX, COL_CY with z from 0:
    # array cubes carry their own bevels, so they use the same material (seam bump lands on bevels: harmless)
    z0 = max(0, int(cam_z - NEAR_WINDOW))
    z1 = min(COL_LAYERS, int(cam_z + NEAR_WINDOW))
    objs = []
    if z0 > 0:
        objs.append(column_box("Column_below", 0, z0, mat))
    objs.append(column_cubes("Column_near", z0, z1 - z0, mat))
    if z1 < COL_LAYERS:
        objs.append(column_box("Column_above", z1, COL_LAYERS, mat))
    return objs

# ---------------------------------------------------------------- sky and sun
def build_world(altitude):
    w = bpy.data.worlds.new("Sky"); scene.world = w
    w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    n.clear()
    # below 0 deg the texture shows its own ground (an electric-blue band between the
    # astronomical horizon and our dipped limb). Clamp to just above the horizon so the
    # limb glow continues the horizon colour, as the real tangent atmosphere does.
    tcw = n.new("ShaderNodeTexCoord")
    sepw = n.new("ShaderNodeSeparateXYZ"); l.new(tcw.outputs["Generated"], sepw.inputs[0])
    zc = n.new("ShaderNodeMath"); zc.operation = "MAXIMUM"; zc.inputs[1].default_value = 0.004
    l.new(sepw.outputs["Z"], zc.inputs[0])
    cmw = n.new("ShaderNodeCombineXYZ")
    l.new(sepw.outputs["X"], cmw.inputs["X"]); l.new(sepw.outputs["Y"], cmw.inputs["Y"]); l.new(zc.outputs[0], cmw.inputs["Z"])
    nmw = n.new("ShaderNodeVectorMath"); nmw.operation = "NORMALIZE"; l.new(cmw.outputs[0], nmw.inputs[0])
    sky = n.new("ShaderNodeTexSky")
    l.new(nmw.outputs["Vector"], sky.inputs[0])
    sky.sky_type = "MULTIPLE_SCATTERING"
    sky.sun_disc = False
    sky.sun_elevation = math.radians(SUN_ELEV)
    # measured (pano probe): sky azimuth from +X toward +Y = 90 deg - sun_rotation
    sky.sun_rotation = math.radians(90.0 - SUN_AZ)
    sky.altitude = min(altitude, 100_000)
    sky.aerosol_density = 1.6   # dusty playa air
    # grade toward DOG11: deeper zenith, dusty indigo, warmer band
    # contrast around the horizon brightness: (x * PRE) ^ GAMMA * POST darkens the zenith
    # toward black while the horizon band keeps its level
    pre = n.new("ShaderNodeMix"); pre.data_type = "RGBA"; pre.blend_type = "MULTIPLY"
    pre.inputs["Factor"].default_value = 1.0; pre.inputs["B"].default_value = (SKY_PRE, SKY_PRE, SKY_PRE, 1)
    gam = n.new("ShaderNodeGamma"); gam.inputs["Gamma"].default_value = SKY_GAMMA
    hs = n.new("ShaderNodeHueSaturation"); hs.inputs["Saturation"].default_value = 0.8    # dusty, not electric
    tint = n.new("ShaderNodeMix"); tint.data_type = "RGBA"; tint.blend_type = "MULTIPLY"
    tint.inputs["Factor"].default_value = 1.0; tint.inputs["B"].default_value = (1.0, 0.8, 0.68, 1)
    bg = n.new("ShaderNodeBackground"); bg.inputs["Strength"].default_value = 0.0 if "--no-sky" in argv else 1.0 / SKY_PRE
    out = n.new("ShaderNodeOutputWorld")
    l.new(sky.outputs["Color"], pre.inputs["A"])
    l.new(pre.outputs["Result"], gam.inputs["Color"])
    l.new(gam.outputs["Color"], hs.inputs["Color"])
    l.new(hs.outputs["Color"], tint.inputs["A"])
    l.new(tint.outputs["Result"], bg.inputs["Color"])
    l.new(bg.outputs[0], out.inputs["Surface"])
    return sky

def build_sun():
    ld = bpy.data.lights.new("Sun", "SUN")
    ld.energy = 10.0
    ld.color = (1.0, 0.36, 0.13)     # copper: the low sun through a long air path
    ld.angle = math.radians(float(arg("--sun-angle", default=str(SUN_ANGLE))))
    ob = link(bpy.data.objects.new("Sun", ld))
    e, a = math.radians(SUN_ELEV), math.radians(SUN_AZ)
    to_sun = Vector((math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e)))
    ob.rotation_euler = (-to_sun).to_track_quat("-Z", "Y").to_euler()
    return ob

# ---------------------------------------------------------------- cameras
LOOK_AZ = SUN_AZ + 60.0     # sun 60 deg right of the lens axis: its glow at frame right, the lit +X faces visible

def make_camera(name, loc, target, lens):
    cd = bpy.data.cameras.new(name); cd.lens = lens; cd.sensor_width = 36
    cd.clip_start = 0.05; cd.clip_end = 2_000_000
    ob = link(bpy.data.objects.new(name, cd))
    ob.location = loc
    ob.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return ob

def look_dir(az_deg):
    a = math.radians(az_deg)
    return Vector((math.cos(a), math.sin(a), 0))

def camera_for(still):
    d = look_dir(LOOK_AZ)
    if still == "a":
        # 35 mm, eye height 1.6 m, 6 m from the human square; column's foot at frame left
        tgt = Vector((-1.0, 0.0, 0.5))
        loc = tgt - d * 7.5; loc.z = 1.6      # ~6 m from the square's front face
        return make_camera("Cam_a", loc, tgt, 35), 1.6
    if still == "b":
        # partway up the crane, just under the sunlight line (sun centre clears the limb at
        # h = R(1/cos e - 1) = 8,743 m for e = -3 deg), looking slightly up the lit face;
        # the dawn horizon (dip ~3 deg) along the bottom of frame
        # Cycles (float32 over a 330 km shadow ray) puts the sharp line at ~8,675 m, not 8,743 m
        z = float(arg("--bz", default="8667"))
        col = Vector((COL_CX, COL_CY, z))
        loc = col - d * 14.0 + look_dir(SUN_AZ) * 7.0
        tgt = col + Vector((0, 0, 4.5))
        return make_camera("Cam_b", loc, tgt, 24), z
    if still == "c":
        # the top: 12 km, its edge sitting just above the limb (dip ~3.5 deg); black above
        z = COL_LAYERS + 1.0
        col = Vector((COL_CX, COL_CY, z))
        loc = col - d * 32.0 + look_dir(SUN_AZ) * 6.0
        tgt = loc + d * 100.0 + Vector((0, 0, 100.0 * math.tan(math.radians(1.5))))
        return make_camera("Cam_c", loc, tgt, 35), z
    raise ValueError(still)

# ---------------------------------------------------------------- render setup
def setup_render():
    r = scene.render
    r.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = SAMPLES
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.use_denoising = True
    scene.cycles.denoiser = "OPENIMAGEDENOISE"
    scene.cycles.max_bounces = 6
    scene.cycles.glossy_bounces = 3
    scene.cycles.transmission_bounces = 2
    scene.cycles.volume_bounces = 0
    scene.cycles.caustics_reflective = False
    scene.cycles.caustics_refractive = False
    r.resolution_x, r.resolution_y = RES
    r.resolution_percentage = 100
    r.image_settings.file_format = "PNG"
    r.image_settings.color_depth = "8"
    vs = scene.view_settings
    vs.view_transform = "AgX"
    vs.look = "None"
    r.use_compositing = False
    r.use_sequencer = False

EXPOSURE = {"a": 2.4, "b": 1.3, "c": 0.2}

# ---------------------------------------------------------------- main
def main():
    global scene
    os.makedirs(OUT, exist_ok=True)
    for still in STILLS:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        addon_utils.enable("cycles", default_set=True, persistent=True)
        scene = bpy.context.scene
        setup_render()
        build_earth()
        build_human_square()
        cam, cam_z = camera_for(still)
        scene.camera = cam
        build_column(cam_z)
        build_world(cam_z)
        build_sun()
        if "--diag" in argv:
            dg = bpy.context.evaluated_depsgraph_get()
            e, a = math.radians(SUN_ELEV), math.radians(SUN_AZ)
            to_sun = Vector((math.cos(e) * math.cos(a), math.cos(e) * math.sin(a), math.sin(e)))
            def lit(h):
                hit = scene.ray_cast(dg, Vector((COL_CX + 1.6, COL_CY, h)), to_sun)
                return not hit[0] or hit[4].name != "Earth", (hit[4].name if hit[0] else None, round((hit[1] - Vector((COL_CX, COL_CY, h))).length) if hit[0] else None)
            for h in (1000, 5000, 8000, 8600, 8700, 8743, 8800, 9000, 11000):
                print("[diag] h", h, "lit", lit(h), flush=True)
            lo, hi = 0.0, 20000.0
            for _ in range(40):
                mid = (lo + hi) / 2
                lo, hi = (lo, mid) if lit(mid)[0] else (mid, hi)
            print("[diag] sunlight line at", round(hi, 1), "m; analytic", round(R_EARTH * (1 / math.cos(e) - 1), 1), flush=True)
            continue
        scene.view_settings.exposure = float(arg(f"--exp{still}", default=str(EXPOSURE[still])))
        path = os.path.join(OUT, f"P1-029_test_{still}_{SUFFIX}.png")
        scene.render.filepath = path
        print(f"[cubes] rendering still {still} -> {path}", flush=True)
        bpy.ops.render.render(write_still=True)
        if "--save-blend" in argv:
            bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, f"P1-029_test_{still}.blend"))
    print("[cubes] done", flush=True)


if __name__ == "__main__":   # importable: blender/p1029_animatic.py reuses the builders
    main()
