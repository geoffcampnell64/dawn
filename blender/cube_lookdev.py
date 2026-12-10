"""CUBES v4 LOOKDEV ROUND 1 (docs/cubes_v4_final.md): single frames only, no animation.

Builds the Decimal Plain (one cube = 10 m = one trillion hours of work a year) and renders key moments of the
one continuous shot, each in look variants A/B/C, to review/cubes/r1/<moment>_<variant>.jpg plus contact_sheet.jpg.

  blender -b --factory-startup -P blender/cube_lookdev.py -- [--moments m1 m2 ...] [--variants A B C]
          [--res 960 540] [--samples 24] [--engine CYCLES|EEVEE] [--out review/cubes/r1] [--scale-ref figure|container|none]
          [--no-stamp] [--no-sheet]

Moments (times are word times; A = vo/P1v2/L05.words.json with L7 placed at 38.5 s, B = L25 in vo/P1/words.json):
  m1 A  5.0  person + one cube in the 1800 tray          m4 B  5.0  late 2028: glass equals the ivory (1.91)
  m2 A 23.0  1800 1.29 . 1900 2.14 . today 7.75          m5 B  8.5  2030: 123 glass = 1 block + 2 columns + 3
  m3 A 35.0  today split: ivory 1.91 + ember 5.83        m6 B 20.0  2040: 108,200 glass, a 4 km city; people 9.19
Variants: A Port daylight (I sheets) . B Glass studio (TCR) . C First light (brief sundial, C1-C4, SAS2, DOG11).
Procedural only: no external assets. Nothing emissive; one hard sun from screen right; AgX; true blacks.
The camera is the closed-form law of the final shot (cam_width / cam_pose); it prints the per-frame projection as JSON.
"""
import bpy, math, os, sys, time, json, random, argparse
import numpy as np
from mathutils import Vector, Euler, Matrix

# ------------------------------------------------------------------ args
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ap = argparse.ArgumentParser(prog="cube_lookdev.py")
ap.add_argument("--moments", nargs="+", default=["m1", "m2", "m3", "m4", "m5", "m6"])
ap.add_argument("--variants", nargs="+", default=["A", "B", "C"])
ap.add_argument("--res", nargs=2, type=int, default=[960, 540])
ap.add_argument("--samples", type=int, default=24)
ap.add_argument("--engine", default="CYCLES", choices=["CYCLES", "EEVEE"])
ap.add_argument("--out", default=None)
ap.add_argument("--scale-ref", default="figure", choices=["figure", "container", "none"])
ap.add_argument("--no-stamp", action="store_true")
ap.add_argument("--no-sheet", action="store_true")
ARGS = ap.parse_args(argv)
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = ARGS.out or os.path.join(REPO, "review", "cubes", "r1")

# ------------------------------------------------------------------ world layout (metres; +x = time runs right, +y = north)
CUBE = 10.0                       # one cube = 10 m = one trillion hours a year
LANE_X = {"1800": 0.0, "1900": 25.0, "2026": 56.5}   # linear time road: 0.25 m per year
MACH_X = 86.5                     # machine field starts after a 20 m avenue (not on the time road)
BLOCK, STREET, AVENUE = 100.0, 10.0, 40.0            # ten columns of ten = a block; 10 m streets; 40 m avenue every 10 blocks
CITY_W, CITY_H = 36, 31           # block grid bound (1,082 blocks fill 36 x 30 + 2)

# ------------------------------------------------------------------ camera law (closed form, one ray, fixed orientation)
LENS, SENSOR = 50.0, 36.0
PITCH = 55.0                      # degrees below horizontal, looking north; no yaw, no roll
ANCHOR = Vector((0.0, 0.0, 0.0))  # front-left corner of the 1800 tray
ANCHOR_SCREEN = (0.15, 0.86)      # where the anchor sits on screen (from left, from top), for the whole shot
A_DECADE = 40.0                   # section A: x10 frame width every 40 s
A_W0, A_T0, A_END = 38.0, -0.5, 42.9
B_LEAP, B_DRIFT = 3.5, 300.0      # section B: x10 per 3.5 s at the leap, x10 per 300 s drift
B_UP, B_DOWN = (9.0, 1.2), (12.0, 1.4)   # raised-cosine rate blends (start, length) in L25 seconds


def _blend_int(u, u0, T, ra, rb):
    """Integral of a raised-cosine rate blend ra->rb over [u0, u]."""
    s = min(max((u - u0) / T, 0.0), 1.0); d = s * T
    return ra * d + (rb - ra) / 2.0 * (d - T / math.pi * math.sin(math.pi * s))


def cam_width(section, t):
    """Frame width W (m) at the anchor depth. log W is the integral of a continuous rate: no keys, no stutter."""
    LA = lambda tt: math.log10(A_W0) + (tt - A_T0) / A_DECADE
    if section == "A":
        return 10 ** LA(t)
    r0, r1, r2 = 1 / A_DECADE, 1 / B_LEAP, 1 / B_DRIFT
    L = LA(A_END) + r0 * min(t, B_UP[0])
    L += _blend_int(t, B_UP[0], B_UP[1], r0, r1) if t > B_UP[0] else 0.0
    e1 = sum(B_UP)
    L += r1 * (min(t, B_DOWN[0]) - e1) if t > e1 else 0.0
    L += _blend_int(t, B_DOWN[0], B_DOWN[1], r1, r2) if t > B_DOWN[0] else 0.0
    L += r2 * (t - sum(B_DOWN)) if t > sum(B_DOWN) else 0.0
    return 10 ** L


def cam_rot():
    return Euler((math.radians(90.0 - PITCH), 0.0, 0.0), "XYZ")


def cam_pose(W, aspect):
    """Camera position for frame width W: pos = anchor - D * ray, the ray through ANCHOR_SCREEN (pure zoom about the anchor)."""
    sx, sy = ANCHOR_SCREEN
    half = SENSOR / 2 / LENS
    d_cam = Vector(((sx - 0.5) * 2 * half, (0.5 - sy) * 2 * half / aspect, -1.0))   # camera space, depth 1
    d_world = cam_rot().to_matrix() @ d_cam
    depth = W / (2 * half)                     # depth along the optical axis where the frame is W wide
    return ANCHOR - d_world * depth, depth


# ------------------------------------------------------------------ data per moment
def mach_count(year):
    tab = {2027: 0.0006721, 2028: 0.05713, 2029: 4.984, 2030: 123.0, 2031: 866.9, 2032: 2121, 2033: 3890, 2034: 7114,
           2035: 1.156e4, 2036: 1.699e4, 2037: 2.610e4, 2038: 4.209e4, 2039: 6.733e4, 2040: 1.082e5}   # data/wargame_labour_by_year.csv
    y0 = int(math.floor(year)); f = year - y0
    if y0 >= 2040: return tab[2040]
    return 10 ** (math.log10(tab[y0]) * (1 - f) + math.log10(tab[y0 + 1]) * f)


# lanes: list of (material, length in cubes) laid north from the tray front, in order
MOMENTS = {
    "m1": dict(sec="A", t=5.0, label="person + one cube", lanes={"1800": [("ember", 1.0)]}, glass=0, ref=True),
    "m2": dict(sec="A", t=23.0, label="1800 . 1900 . today",
               lanes={"1800": [("ember", 1.293)], "1900": [("ember", 2.140)], "2026": [("ember", 7.745)]}, glass=0, ref=True),
    "m3": dict(sec="A", t=35.0, label="today: thinking / physical",
               lanes={"1800": [("ember", 1.293)], "1900": [("ember", 2.140)], "2026": [("ivory", 1.911), ("ember", 5.834)]},
               glass=0, ref=True),
    # from 2027 the people lane follows the simulation (csv): at the late-2028 crossing glass = thinking = 2.087
    "m4": dict(sec="B", t=5.0, label="machines pass, late 2028",
               lanes={"1800": [("ember", 1.293)], "1900": [("ember", 2.140)], "2026": [("ivory", 2.087), ("ember", 6.263)]},
               glass=2.087, ref=True),
    "m5": dict(sec="B", t=8.5, label="2030: 123 cubes",
               lanes={"1800": [("ember", 1.293)], "1900": [("ember", 2.140)], "2026": [("ivory", 2.110), ("ember", 6.329)]},
               glass=mach_count(2030.0), ref=True),
    "m6": dict(sec="B", t=20.0, label="2040: 108,200 cubes",
               lanes={"1800": [("ember", 1.293)], "1900": [("ember", 2.140)], "2026": [("ivory", 2.298), ("ember", 6.893)]},
               glass=mach_count(2040.0), ref=False),
}

# ------------------------------------------------------------------ variants (see docs/cubes_v4_final.md, Materials)
VARIANTS = {
    "A": dict(name="Port daylight", sun_elev=30.0, sun_az=120.0, sun_K=4300, sun_str=4.0, world="sky", sky_str=0.12,
              ember=(0xB8, 0x56, 0x2C), ivory=(0xE9, 0xE2, 0xD3), ground=(0x33, 0x26, 0x1F), ground_rough=0.92,
              glass_tint=(0x3F, 0xA7, 0xC9), glass_dens=0.035, chamfer_rough=0.02, base=(0xD8, 0xE4, 0xE8), thin_film=0.0, strata=1.0, exposure=0.0),
    "B": dict(name="Glass studio", sun_elev=40.0, sun_az=110.0, sun_K=5600, sun_str=4.5, world="studio", sky_str=0.0,
              ember=(0xB0, 0x52, 0x2C), ivory=(0xEC, 0xE8, 0xE0), ground=(0x16, 0x16, 0x18), ground_rough=0.6,
              glass_tint=(0xC8, 0xCE, 0xD2), glass_dens=0.012, chamfer_rough=0.45, base=(0xA8, 0xB4, 0xBC), thin_film=0.0, strata=0.25, exposure=0.0),
    "C": dict(name="First light", sun_elev=8.0, sun_az=15.0, sun_K=3000, sun_str=3.2, world="sky", sky_str=0.25,
              ember=(0xA8, 0x4C, 0x28), ivory=(0xE6, 0xD6, 0xCC), ground=(0x33, 0x26, 0x1F), ground_rough=0.95,
              glass_tint=(0x8F, 0xE3, 0xFF), glass_dens=0.02, chamfer_rough=0.08, base=(0xC8, 0xC4, 0xD8), thin_film=420.0, strata=0.6, exposure=0.3),
}


def srgb(c):
    """8-bit sRGB -> linear RGBA."""
    f = lambda v: (v / 255) / 12.92 if v / 255 <= 0.04045 else ((v / 255 + 0.055) / 1.055) ** 2.4
    return (f(c[0]), f(c[1]), f(c[2]), 1.0)


# ------------------------------------------------------------------ node helpers
def new_mat(name):
    m = bpy.data.materials.new(name)
    if m.node_tree is None:          # Blender < 5 compatibility
        m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    return m, nt, out


def N(nt, kind, **inputs):
    n = nt.nodes.new(kind)
    for k, v in inputs.items():
        if k.startswith("_"):
            setattr(n, k[1:], v)
        else:
            n.inputs[k].default_value = v
    return n


def L(nt, a, b):
    nt.links.new(a, b)


def per_object_jitter(nt, color, amount):
    """Base colour varied per cube (handmade: no two alike) via Object Info > Random."""
    oi = N(nt, "ShaderNodeObjectInfo")
    hsv = N(nt, "ShaderNodeHueSaturation", Hue=0.5, Saturation=1.0, Value=1.0, Fac=1.0)
    hsv.inputs["Color"].default_value = color
    mr = N(nt, "ShaderNodeMapRange", **{"From Min": 0.0, "From Max": 1.0, "To Min": 1 - amount, "To Max": 1 + amount})
    L(nt, oi.outputs["Random"], mr.inputs["Value"]); L(nt, mr.outputs["Result"], hsv.inputs["Value"])
    return hsv.outputs["Color"]


def mat_human(kind, V):
    """ember = physical work (rammed earth / ceramic); ivory = thinking work (paper ream). Matte, handmade, strata/striations."""
    base = srgb(V["ember"] if kind == "ember" else V["ivory"])
    m, nt, out = new_mat(f"{kind}_{V['name']}")
    bs = N(nt, "ShaderNodeBsdfPrincipled", Roughness=0.85 if kind == "ember" else 0.95)
    col = per_object_jitter(nt, base, 0.04 if kind == "ember" else 0.02)
    # horizontal bands up the sides: tamping strata (ember) or sheet striations (ivory), as colour and bump
    tc = N(nt, "ShaderNodeTexCoord")
    wave = N(nt, "ShaderNodeTexWave", _wave_type="BANDS", _bands_direction="Z", Scale=0.9 if kind == "ember" else 6.0,
             Distortion=3.0 if kind == "ember" else 0.6, Detail=4.0)
    L(nt, tc.outputs["Object"], wave.inputs["Vector"])
    mix = N(nt, "ShaderNodeMix", _data_type="RGBA", _blend_type="MULTIPLY", Factor=0.35 * V["strata"])
    L(nt, col, mix.inputs[6]); L(nt, wave.outputs["Color"], mix.inputs[7])
    L(nt, mix.outputs[2], bs.inputs["Base Color"])
    noise = N(nt, "ShaderNodeTexNoise", Scale=1.5, Detail=8.0, Roughness=0.65)
    L(nt, tc.outputs["Object"], noise.inputs["Vector"])
    add = N(nt, "ShaderNodeMath", _operation="ADD")
    L(nt, wave.outputs["Fac"], add.inputs[0]); L(nt, noise.outputs["Fac"], add.inputs[1])
    bump = N(nt, "ShaderNodeBump", Strength=0.35 * max(V["strata"], 0.3), Distance=0.04)
    L(nt, add.outputs[0], bump.inputs["Height"]); L(nt, bump.outputs["Normal"], bs.inputs["Normal"])
    if kind == "ivory" or V["name"] == "First light":
        bs.inputs["Subsurface Weight"].default_value = 0.08
        bs.inputs["Subsurface Radius"].default_value = (0.6, 0.4, 0.3)
    L(nt, bs.outputs[0], out.inputs["Surface"])
    return m


def mat_glass(V, chamfer=False):
    """Machine work: identical optical glass. Faces polished; chamfer polished (A), frosted (B) or thin-film (C).
    Shadow rays see a 60 % tinted transparent BSDF, so the glass lays a cool tinted pool instead of a black shadow."""
    m, nt, out = new_mat(f"glass{'_chamfer' if chamfer else ''}_{V['name']}")
    tint = srgb(V["glass_tint"])
    g = N(nt, "ShaderNodeBsdfPrincipled", IOR=1.5, Roughness=V["chamfer_rough"] if chamfer else 0.0)
    g.inputs["Transmission Weight"].default_value = 1.0
    g.inputs["Base Color"].default_value = (1, 1, 1, 1) if not chamfer else (0.95, 0.97, 0.98, 1)
    if chamfer and V["thin_film"] > 0:
        g.inputs["Thin Film Thickness"].default_value = V["thin_film"]; g.inputs["Thin Film IOR"].default_value = 1.38
    lp = N(nt, "ShaderNodeLightPath")
    tr = N(nt, "ShaderNodeBsdfTransparent", Color=tuple(0.4 + 0.6 * c for c in tint[:3]) + (1,))
    mx = N(nt, "ShaderNodeMixShader")
    L(nt, lp.outputs["Is Shadow Ray"], mx.inputs["Fac"]); L(nt, g.outputs[0], mx.inputs[1]); L(nt, tr.outputs[0], mx.inputs[2])
    L(nt, mx.outputs[0], out.inputs["Surface"])
    va = N(nt, "ShaderNodeVolumeAbsorption", Density=V["glass_dens"])
    va.inputs["Color"].default_value = tint
    L(nt, va.outputs[0], out.inputs["Volume"])
    return m


def mat_base(V):
    """Frosted white base plate under each glass cube (like TCR acrylic on a light table): sunlight that passes through
    10 m of glass lands on it, so from above the glass reads as lit, tinted volume rather than black. Not emissive."""
    m, nt, out = new_mat(f"glass_base_{V['name']}")
    bs = N(nt, "ShaderNodeBsdfPrincipled", Roughness=0.6); bs.inputs["Base Color"].default_value = srgb(V["base"])
    L(nt, bs.outputs[0], out.inputs["Surface"])
    return m


def mat_ground(V, focus, radius):
    """Basalt playa: cracks at three scales, #33261F near the lanes, falling to true black away from the focus."""
    m, nt, out = new_mat(f"ground_{V['name']}")
    bs = N(nt, "ShaderNodeBsdfPrincipled", Roughness=V["ground_rough"])
    tc = N(nt, "ShaderNodeTexCoord")
    base = srgb(V["ground"])
    crack = None
    for sc, depth in ((0.5, 0.55), (8.0, 0.6), (120.0, 0.8)):     # crack cell sizes (m) and how dark their seams are
        vo = N(nt, "ShaderNodeTexVoronoi", _feature="DISTANCE_TO_EDGE", Scale=1.0 / sc)
        L(nt, tc.outputs["Object"], vo.inputs["Vector"])
        mr = N(nt, "ShaderNodeMapRange", **{"From Min": 0.0, "From Max": 0.04, "To Min": depth, "To Max": 1.0})
        L(nt, vo.outputs["Distance"], mr.inputs["Value"])
        if crack is None:
            crack = mr.outputs["Result"]
        else:
            mul = N(nt, "ShaderNodeMath", _operation="MULTIPLY"); L(nt, crack, mul.inputs[0]); L(nt, mr.outputs["Result"], mul.inputs[1])
            crack = mul.outputs[0]
    noise = N(nt, "ShaderNodeTexNoise", Scale=0.6, Detail=10.0, Roughness=0.7)
    L(nt, tc.outputs["Object"], noise.inputs["Vector"])
    nmr = N(nt, "ShaderNodeMapRange", **{"To Min": 0.75, "To Max": 1.2})
    L(nt, noise.outputs["Fac"], nmr.inputs["Value"])
    # radial falloff to black around the focus (scaled with the frame, so every moment ends in true black at the edges)
    sub = N(nt, "ShaderNodeVectorMath", _operation="SUBTRACT"); sub.inputs[1].default_value = focus
    L(nt, tc.outputs["Object"], sub.inputs[0])
    ln = N(nt, "ShaderNodeVectorMath", _operation="LENGTH"); L(nt, sub.outputs[0], ln.inputs[0])
    fall = N(nt, "ShaderNodeMapRange", **{"From Min": 0.25 * radius, "From Max": 0.85 * radius, "To Min": 1.0, "To Max": 0.0},
             _interpolation_type="SMOOTHSTEP")
    L(nt, ln.outputs["Value"], fall.inputs["Value"])
    f = N(nt, "ShaderNodeMath", _operation="MULTIPLY"); L(nt, crack, f.inputs[0]); L(nt, nmr.outputs["Result"], f.inputs[1])
    f2 = N(nt, "ShaderNodeMath", _operation="MULTIPLY"); L(nt, f.outputs[0], f2.inputs[0]); L(nt, fall.outputs["Result"], f2.inputs[1])
    mix = N(nt, "ShaderNodeMix", _data_type="RGBA", _blend_type="MULTIPLY", Factor=1.0)
    mix.inputs[6].default_value = base
    L(nt, f2.outputs[0], mix.inputs[7])
    L(nt, mix.outputs[2], bs.inputs["Base Color"])
    bump = N(nt, "ShaderNodeBump", Strength=0.25, Distance=0.02); L(nt, crack, bump.inputs["Height"])
    L(nt, bump.outputs["Normal"], bs.inputs["Normal"])
    # the falloff also kills the playa's specular sheen: true black (albedo 0, no reflection) at the frame edge
    black = N(nt, "ShaderNodeBsdfDiffuse", Color=(0, 0, 0, 1))
    mx = N(nt, "ShaderNodeMixShader")
    L(nt, fall.outputs["Result"], mx.inputs["Fac"]); L(nt, black.outputs[0], mx.inputs[1]); L(nt, bs.outputs[0], mx.inputs[2])
    L(nt, mx.outputs[0], out.inputs["Surface"])
    return m


def mat_flat(name, rgb, rough=0.8):
    m, nt, out = new_mat(name)
    bs = N(nt, "ShaderNodeBsdfPrincipled", Roughness=rough); bs.inputs["Base Color"].default_value = srgb(rgb)
    L(nt, bs.outputs[0], out.inputs["Surface"])
    return m


# ------------------------------------------------------------------ geometry
def link(obj):
    bpy.context.scene.collection.objects.link(obj); return obj


def box_mesh(name, sx, sy, sz):
    """Box with its origin at the bottom-front-left corner."""
    me = bpy.data.meshes.new(name)
    v = [(x * sx, y * sy, z * sz) for x in (0, 1) for y in (0, 1) for z in (0, 1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    me.from_pydata(v, [], f); me.update()
    return me


def bevelled(obj, width, segments=2, chamfer_slot=None):
    mod = obj.modifiers.new("bevel", "BEVEL"); mod.width = width; mod.segments = segments
    mod.limit_method = "NONE"; mod.harden_normals = False
    if chamfer_slot is not None:
        mod.material = chamfer_slot
    return mod


def add_box(name, x, y, z, sx, sy, sz, mat, bevel=0.0, pass_index=0, jitter=0.0, rng=None):
    ob = link(bpy.data.objects.new(name, box_mesh(name, sx, sy, sz)))
    ob.location = (x, y, z); ob.data.materials.append(mat); ob.pass_index = pass_index
    if bevel: bevelled(ob, bevel)
    if jitter and rng:   # handmade: tiny rotation and size differences
        ob.rotation_euler = (0, 0, math.radians(rng.uniform(-jitter, jitter)))
        s = 1 + rng.uniform(-0.008, 0.008); ob.scale = (s, s, 1 + rng.uniform(-0.01, 0.01))
    return ob


def build_lane(key, parts, mats, rng):
    """A human lane: a ten-slot basalt tray (one cube wide, 100 m long, running north) filled with cubes and one cut slice."""
    x0 = LANE_X[key]
    tray_dark = mats["tray"]
    add_box(f"tray_{key}", x0 - 0.6, -0.6, -0.05, CUBE + 1.2, 10 * CUBE + 1.2, 0.07, tray_dark)
    for k in range(1, 10):     # slot grooves: the base-ten ruler under every lane
        add_box(f"groove_{key}_{k}", x0 - 0.3, k * CUBE - 0.1, 0.0, CUBE + 0.6, 0.2, 0.03, mats["chalk"])
    y = 0.0
    for kind, length in parts:
        whole, frac = int(math.floor(length + 1e-9)), length - math.floor(length + 1e-9)
        for i in range(whole):
            add_box(f"{key}_{kind}_{i}", x0, y, 0, CUBE, CUBE, CUBE, mats[kind], bevel=0.18, pass_index=2 if kind == "ivory" else 3,
                    jitter=0.5, rng=rng)
            y += CUBE
        if frac > 1e-3:          # honest fractions: a cut slice, never rounded
            add_box(f"{key}_{kind}_slice", x0, y, 0, CUBE, frac * CUBE, CUBE, mats[kind], bevel=min(0.18, frac * CUBE * 0.3),
                    pass_index=2 if kind == "ivory" else 3, jitter=0.3, rng=rng)
            y += frac * CUBE


def glass_points(n):
    """Cube origins for the first n machine cubes: columns of ten fill north, ten columns make a 100 m block,
    blocks ring outward from the seed block (beside today's lane) into the empty plain, one layer deep."""
    blocks = [(bx, by) for bx in range(CITY_W) for by in range(CITY_H)]
    blocks.sort(key=lambda b: (max(b[0] / CITY_W, b[1] / (CITY_H - 1)), b[1] - b[0]))
    nb = int(math.ceil(n / 100.0))
    k = np.arange(int(math.floor(n)))
    b = np.array(blocks[:max(nb, 1)], dtype=np.float64)
    bi = k // 100; c = (k % 100) // 10; s = k % 10
    bx, by = b[bi, 0], b[bi, 1]
    ox = MACH_X + bx * (BLOCK + STREET) + (bx // 10) * (AVENUE - STREET)
    oy = by * (BLOCK + STREET) + (by // 10) * (AVENUE - STREET)
    pts = np.stack([ox + c * CUBE, oy + s * CUBE, np.zeros_like(ox)], axis=1)
    frac = n - math.floor(n)
    nxt = None
    if frac > 1e-3:
        kk = int(math.floor(n)); bb = blocks[kk // 100]
        nxt = (MACH_X + bb[0] * (BLOCK + STREET) + (bb[0] // 10) * (AVENUE - STREET) + ((kk % 100) // 10) * CUBE,
               bb[1] * (BLOCK + STREET) + (bb[1] // 10) * (AVENUE - STREET) + (kk % 10) * CUBE, frac)
    return pts, nxt


def build_glass(n, V, W):
    if n <= 0: return
    pts, nxt = glass_points(n)
    gm, gc, gb = mat_glass(V), mat_glass(V, chamfer=True), mat_base(V)
    near = W < 3000            # LOD: bevelled proto with a chamfer when cubes are >= ~5 px, plain box beyond
    proto = link(bpy.data.objects.new("glass_proto", box_mesh("glass_proto", CUBE, CUBE, CUBE)))
    proto.data.materials.append(gm); proto.data.materials.append(gc); proto.data.materials.append(gb)
    proto.data.polygons[4].material_index = 2      # the bottom face: frosted base plate (box_mesh face 4 is z = 0)
    if near: bevelled(proto, 0.3, segments=1, chamfer_slot=1)
    proto.location = (0, 0, -1000); proto.hide_render = True; proto.pass_index = 1
    if len(pts):
        me = bpy.data.meshes.new("glass_pts"); me.vertices.add(len(pts)); me.vertices.foreach_set("co", pts.astype(np.float32).ravel())
        me.update()
        ob = link(bpy.data.objects.new("glass_city", me)); ob.pass_index = 1
        ng = bpy.data.node_groups.new("glass_instances", "GeometryNodeTree")
        ng.interface.new_socket(name="Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
        ng.interface.new_socket(name="Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
        gi, go = ng.nodes.new("NodeGroupInput"), ng.nodes.new("NodeGroupOutput")
        inst = ng.nodes.new("GeometryNodeInstanceOnPoints")
        info = ng.nodes.new("GeometryNodeObjectInfo"); info.inputs["Object"].default_value = proto
        info.transform_space = "ORIGINAL"
        ng.links.new(gi.outputs[0], inst.inputs["Points"]); ng.links.new(info.outputs["Geometry"], inst.inputs["Instance"])
        ng.links.new(inst.outputs["Instances"], go.inputs[0])
        mod = ob.modifiers.new("instances", "NODES"); mod.node_group = ng
    if nxt:   # the front cube, cut to its fraction
        x, y, f = nxt
        sl = link(bpy.data.objects.new("glass_slice", box_mesh("glass_slice", CUBE, f * CUBE, CUBE)))
        sl.location = (x, y, 0); sl.pass_index = 1
        for mm in (gm, gc, gb): sl.data.materials.append(mm)
        sl.data.polygons[4].material_index = 2
        if near: bevelled(sl, min(0.3, f * CUBE * 0.3), segments=1, chamfer_slot=1)


def build_time_road(mats):
    """Chalk time road under the lane fronts: linear 0.25 m a year, ticks every 10 years 1800-2026 (plates come from Remotion)."""
    add_box("road", -2.0, -7.0, 0.0, 70.5, 0.35, 0.02, mats["chalk"])
    for yr in range(1800, 2027, 10):
        x = (yr - 1800) * 0.25; tall = yr % 100 == 0
        add_box(f"tick_{yr}", x - 0.06, -7.0 - (1.6 if tall else 0.8), 0.0, 0.12, 1.6 if tall else 0.8, 0.02, mats["chalk"])


def build_scale_ref(kind, mats):
    """Scale reference beside the 1800 cube: an architectural scale figure (1.8 m, matte steel clay, no face) or a 40 ft container."""
    if kind == "none": return
    if kind == "container":   # ISO 40 ft: 12.19 x 2.44 x 2.59 m, weathered red (I sheets I3, I31)
        ob = add_box("container", -6.0, -4.0, 0.0, 2.44, 12.19, 2.59, mats["container"], bevel=0.05)
        ob.rotation_euler = (0, 0, math.radians(-8)); return
    steel = mats["figure"]; x, y = 12.6, 4.0   # on the sunlit side, its shadow falls toward camera-left
    def cyl(name, r, h, loc, rot=(0, 0, 0)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=r, depth=h, location=loc, rotation=rot)
        o = bpy.context.active_object; o.name = name; o.data.materials.append(steel); o.pass_index = 4
        bpy.ops.object.shade_smooth(); return o
    for side in (-1, 1):
        cyl("leg", 0.075, 0.86, (x + side * 0.1, y, 0.43))
        cyl("arm", 0.05, 0.62, (x + side * 0.25, y, 1.12), (0, math.radians(side * 4), 0))
    cyl("torso", 0.17, 0.62, (x, y, 1.17))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.115, location=(x, y, 1.68), segments=16, ring_count=8)
    h = bpy.context.active_object; h.data.materials.append(steel); h.pass_index = 4; bpy.ops.object.shade_smooth()


# ------------------------------------------------------------------ world, light, camera
def build_world(V):
    w = bpy.data.worlds.new("world"); bpy.context.scene.world = w
    if w.node_tree is None: w.use_nodes = True
    nt = w.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld"); bg = nt.nodes.new("ShaderNodeBackground")
    if V["world"] == "sky":   # physical sky, seen only in reflections; the hard key is the Sun lamp (disc off: no double sun)
        sky = nt.nodes.new("ShaderNodeTexSky")
        sky.sky_type = "MULTIPLE_SCATTERING" if "MULTIPLE_SCATTERING" in [e.identifier for e in
                                                                           sky.bl_rna.properties["sky_type"].enum_items] else "NISHITA"
        sky.sun_disc = False; sky.sun_elevation = math.radians(V["sun_elev"])
        sky.sun_rotation = math.radians(V["sun_az"])
        L(nt, sky.outputs[0], bg.inputs["Color"]); bg.inputs["Strength"].default_value = V["sky_str"]
    else:                     # black studio: a faint overhead gradient so the glass has something to reflect
        tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].position = 0.0; ramp.color_ramp.elements[0].color = (0, 0, 0, 1)
        ramp.color_ramp.elements[1].position = 1.0; ramp.color_ramp.elements[1].color = (0.025, 0.027, 0.03, 1)
        L(nt, tc.outputs["Generated"], sep.inputs[0]); L(nt, sep.outputs["Z"], ramp.inputs["Fac"])
        L(nt, ramp.outputs["Color"], bg.inputs["Color"]); bg.inputs["Strength"].default_value = 1.0
    L(nt, bg.outputs[0], out.inputs["Surface"])


def build_sun(V):
    """One hard key from screen right. A/B: three-quarter front-right (south-east), shadows fall up-left into the lane gaps
    (gaps are 15-21.5 m; shadow reach stays under them at these elevations). C: low backlight from the north-east,
    long shadows toward camera-left into the empty foreground. Never across another lane."""
    ld = bpy.data.lights.new("sun", "SUN"); ld.energy = V["sun_str"]; ld.angle = math.radians(0.53)
    k = V["sun_K"]   # approximate blackbody tint
    ld.color = (1.0, min(1.0, 0.39 * math.log(k / 100) - 0.63 + 0.02), min(1.0, max(0.0, 0.54 * math.log(k / 100 - 10) - 1.19)))
    ob = link(bpy.data.objects.new("sun", ld))
    e, a = math.radians(V["sun_elev"]), math.radians(V["sun_az"])
    d = Vector((math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), math.sin(e)))   # toward the sun
    ob.rotation_euler = d.to_track_quat("Z", "Y").to_euler()


def build_camera(W):
    sc = bpy.context.scene
    cd = bpy.data.cameras.new("cam"); cd.lens = LENS; cd.sensor_width = SENSOR; cd.sensor_fit = "HORIZONTAL"
    aspect = sc.render.resolution_x / sc.render.resolution_y
    pos, depth = cam_pose(W, aspect)
    cd.clip_start = max(0.05, depth * 0.01); cd.clip_end = depth * 12
    ob = link(bpy.data.objects.new("cam", cd)); ob.location = pos; ob.rotation_euler = cam_rot()
    sc.camera = ob
    return ob, pos, depth


def projection_json(cam, W):
    """What Remotion will get per frame: K, world->camera matrix, frame width, anchor pixel. Printed, not written."""
    sc = bpy.context.scene; rx, ry = sc.render.resolution_x, sc.render.resolution_y
    f = LENS / SENSOR * rx
    K = [[f, 0, rx / 2], [0, f, ry / 2], [0, 0, 1]]
    RT = [list(r) for r in cam.matrix_world.inverted()]
    return json.dumps({"W": round(W, 2), "K": K, "RT": [[round(v, 6) for v in r] for r in RT],
                       "anchor_px": [ANCHOR_SCREEN[0] * rx, ANCHOR_SCREEN[1] * ry]})


# ------------------------------------------------------------------ render
def setup_render(V, label):
    sc = bpy.context.scene; r = sc.render
    r.resolution_x, r.resolution_y = ARGS.res; r.resolution_percentage = 100
    r.image_settings.file_format = "JPEG"; r.image_settings.quality = 90
    sc.view_settings.view_transform = "AgX"; sc.view_settings.look = "None"
    sc.view_settings.exposure = V["exposure"]
    if ARGS.engine == "EEVEE":
        r.engine = "BLENDER_EEVEE"; ee = sc.eevee; ee.taa_render_samples = ARGS.samples
        if hasattr(ee, "use_raytracing"): ee.use_raytracing = True
        if hasattr(ee, "use_shadows"): ee.use_shadows = True
    else:
        r.engine = "CYCLES"; c = sc.cycles
        c.device = "CPU"; c.samples = ARGS.samples; c.use_adaptive_sampling = True
        c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"
        c.max_bounces = 8; c.diffuse_bounces = 1; c.glossy_bounces = 2; c.transmission_bounces = 6
        c.volume_bounces = 0; c.transparent_max_bounces = 8
        c.caustics_reflective = False; c.caustics_refractive = False
        r.use_persistent_data = False
    r.use_stamp = not ARGS.no_stamp
    for p in ("date", "time", "frame", "frame_range", "camera", "lens", "scene", "marker", "filename", "sequencer_strip",
              "memory", "hostname"):
        setattr(r, f"use_stamp_{p}", False)
    r.use_stamp_render_time = True; r.use_stamp_note = True; r.stamp_note_text = label
    r.stamp_font_size = max(10, ARGS.res[1] // 40)


def render_one(mid, vid):
    M, V = MOMENTS[mid], VARIANTS[vid]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    W = cam_width(M["sec"], M["t"])
    label = f"{mid} {vid} | {M['label']} | {V['name']} | {M['sec']} t={M['t']}s W={W:,.0f} m"
    setup_render(V, label)
    rng = random.Random(7)
    focus = (ANCHOR.x + 0.4 * W, ANCHOR.y + 0.35 * W, 0.0)
    mats = {"ember": mat_human("ember", V), "ivory": mat_human("ivory", V),
            "tray": mat_flat("tray", tuple(int(c * 0.4) for c in V["ground"]), 0.85),
            "chalk": mat_flat("chalk", (0x8A, 0x84, 0x7A), 0.95), "figure": mat_flat("figure", (0x7A, 0x84, 0x98), 0.55),
            "container": mat_flat("container", (0x8E, 0x3A, 0x26), 0.7)}
    gp = bpy.data.meshes.new("ground"); s = max(2000.0, W * 30)
    gp.from_pydata([(-s, -s, 0), (s, -s, 0), (s, s, 0), (-s, s, 0)], [], [(0, 1, 2, 3)])
    g = link(bpy.data.objects.new("ground", gp)); g.location.z = -0.03   # just under the cube bases: no coplanar faces
    g.data.materials.append(mat_ground(V, focus, 0.95 * W))
    for key in LANE_X:
        build_lane(key, M["lanes"].get(key, []), mats, rng)
    build_time_road(mats)
    if M["ref"]: build_scale_ref(ARGS.scale_ref, mats)
    if M["glass"] > 0:
        add_box("tray_machines", MACH_X - 0.6, -0.6, -0.05, CUBE + 1.2, 10 * CUBE + 1.2, 0.07, mats["tray"])
    build_glass(M["glass"], V, W)
    build_world(V); build_sun(V)
    cam, pos, depth = build_camera(W)
    path = os.path.join(OUT, f"{mid}_{vid}.jpg"); bpy.context.scene.render.filepath = path
    print(f"[lookdev] {label} -> {path}", flush=True)
    print(f"[lookdev] cam {projection_json(cam, W)}", flush=True)
    t0 = time.time()
    bpy.ops.render.render(write_still=True)
    dt = time.time() - t0
    print(f"[lookdev] {mid}_{vid} rendered in {dt:.1f} s ({ARGS.engine}, {ARGS.samples} spp, {ARGS.res[0]}x{ARGS.res[1]})", flush=True)
    return path, dt


def contact_sheet(paths_grid):
    """Moments down, variants across, at half size, 8 px black gutters. numpy only (bundled with Blender)."""
    rows = [r for r in paths_grid if any(p for p in r)]
    if not rows: return
    cols = max(len(r) for r in rows)
    tw, th = ARGS.res[0] // 2, ARGS.res[1] // 2; gut = 8
    Wt, Ht = cols * tw + (cols + 1) * gut, len(rows) * th + (len(rows) + 1) * gut
    sheet = np.zeros((Ht, Wt, 4), dtype=np.float32); sheet[..., 3] = 1.0
    for ri, row in enumerate(rows):
        for ci, p in enumerate(row):
            if not p or not os.path.exists(p): continue
            im = bpy.data.images.load(p); w, h = im.size
            px = np.empty(w * h * 4, dtype=np.float32); im.pixels.foreach_get(px); px = px.reshape(h, w, 4)
            px = px[: h // 2 * 2, : w // 2 * 2].reshape(h // 2, 2, w // 2, 2, 4).mean(axis=(1, 3))[:th, :tw]
            y0 = Ht - gut - (ri + 1) * th - ri * gut     # Blender images are stored bottom-up
            x0 = gut + ci * (tw + gut)
            sheet[y0:y0 + px.shape[0], x0:x0 + px.shape[1]] = px
            bpy.data.images.remove(im)
    out = bpy.data.images.new("contact_sheet", Wt, Ht, alpha=False)
    out.pixels.foreach_set(sheet.ravel())
    out.filepath_raw = os.path.join(OUT, "contact_sheet.jpg"); out.file_format = "JPEG"
    out.save()
    print(f"[lookdev] contact sheet -> {out.filepath_raw}", flush=True)


def main():
    os.makedirs(OUT, exist_ok=True)
    grid, times = [], []
    for mid in ARGS.moments:
        if mid not in MOMENTS: raise SystemExit(f"unknown moment {mid}; choose from {list(MOMENTS)}")
        row = []
        for vid in ARGS.variants:
            if vid not in VARIANTS: raise SystemExit(f"unknown variant {vid}; choose from {list(VARIANTS)}")
            p, dt = render_one(mid, vid); row.append(p); times.append(dt)
        grid.append(row)
    if not ARGS.no_sheet and len(times) > 1:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        # re-list every JPG present for the full grid, so partial reruns still give a complete sheet
        full = [[os.path.join(OUT, f"{m}_{v}.jpg") if os.path.exists(os.path.join(OUT, f"{m}_{v}.jpg")) else None
                 for v in VARIANTS] for m in MOMENTS]
        contact_sheet(full)
    print(f"[lookdev] done: {len(times)} frames, mean {sum(times) / max(1, len(times)):.1f} s, total {sum(times) / 60:.1f} min",
          flush=True)


if __name__ == "__main__":
    main()
