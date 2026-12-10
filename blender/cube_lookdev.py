"""CUBES v4 LOOKDEV (docs/cubes_v4_final.md, appendix "Lookdev R2-R3"): single frames only, no animation.

Builds the Decimal Plain (one cube = 10 m = one trillion hours of work a year) on a golden-hour playa that runs to a real
horizon, and renders the six key moments of the one continuous shot. Defaults reproduce round 3:

  blender -b --factory-startup -P blender/cube_lookdev.py -- [--moments m1 m2 ...] [--variants R3]
          [--res 960 540] [--samples 24] [--engine CYCLES|EEVEE] [--out review/cubes/r3] [--scale-ref figure|container|none]
          [--framing] [--no-stamp] [--no-sheet]

Round 2 (both looks):  ... -- --variants G R --out review/cubes/r2     (cameras since refined in r3; see the appendix)

Moments (times are word times; A = vo/P1v2/L05.words.json with L7 placed at 38.5 s, B = L25 in vo/P1/words.json):
  m1 A  5.0  person + one cube in the 1800 tray          m4 B  5.0  late 2028: glass equals the ivory (2.09)
  m2 A 23.0  1800 1.29 . 1900 2.14 . today 7.75          m5 B  8.5  2030: 123 glass = 1 block + 2 columns + 3
  m3 A 35.0  today split: ivory 1.91 + ember 5.83        m6 B 20.0  2040: 108,200 glass to the horizon; people 9.19
Variants: G golden side key (I sheets: low sun behind camera-right, long shadows forward-left);
          R rim / contre-jour (C1-C4, SAS: low sun ahead-right, rim-lit edges, shadows toward camera);
          R3 round 3, the default: R's low raking key moved to the west-north-west (screen left), long shadows screen-right.
Per-moment framing (target, distance, pitch, heading, lens): the subject fills the frame and the sky keeps the top of
frame clean for the Remotion dates. A continuous move must later be re-derived through these framings.
Procedural only: no external assets. Nothing emissive; one hard warm low sun; AgX Medium High Contrast; true blacks in the shadows.
--framing renders a quick Workbench pass to check composition only.
"""
import bpy, math, os, sys, time, json, random, argparse
import numpy as np
from mathutils import Vector, Euler

# ------------------------------------------------------------------ args
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ap = argparse.ArgumentParser(prog="cube_lookdev.py")
ap.add_argument("--moments", nargs="+", default=["m1", "m2", "m3", "m4", "m5", "m6"])
ap.add_argument("--variants", nargs="+", default=["R3"])
ap.add_argument("--res", nargs=2, type=int, default=[960, 540])
ap.add_argument("--samples", type=int, default=24)
ap.add_argument("--engine", default="CYCLES", choices=["CYCLES", "EEVEE"])
ap.add_argument("--out", default=None)
ap.add_argument("--scale-ref", default="figure", choices=["figure", "container", "none"])
ap.add_argument("--framing", action="store_true", help="Workbench composition check only")
ap.add_argument("--no-stamp", action="store_true")
ap.add_argument("--no-sheet", action="store_true")
ARGS = ap.parse_args(argv)
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = ARGS.out or os.path.join(REPO, "review", "cubes", "r3")

# ------------------------------------------------------------------ world layout (metres; +x = time runs right, +y = north)
CUBE = 10.0                       # one cube = 10 m = one trillion hours a year
LANE_X = {"1800": 0.0, "1900": 25.0, "2026": 56.5}   # linear time road: 0.25 m per year
MACH_X = 86.5                     # machine field starts after a 20 m avenue (not on the time road)
BLOCK, STREET, AVENUE = 100.0, 10.0, 40.0            # ten columns of ten = a block; 10 m streets; 40 m avenue every 10 blocks
CITY_W, CITY_H = 36, 31           # block grid bound (1,082 blocks fill 36 x 30 + 2)
PYLON_X, PYLON_SPAN = -150.0, 380.0
HAZE_DEPTH = 60000.0               # aerial perspective: f = haze_max * (1 - exp(-haze_k * depth / HAZE_DEPTH))                  # far scale landmark: a 45 m lattice power line running north to the horizon

# ------------------------------------------------------------------ R1 camera law (kept for the overlay timeline; R2+ frames below)
LENS, SENSOR = 50.0, 36.0
A_DECADE = 40.0
A_W0, A_T0, A_END = 38.0, -0.5, 42.9
B_LEAP, B_DRIFT = 3.5, 300.0
B_UP, B_DOWN = (9.0, 1.2), (12.0, 1.4)


def _blend_int(u, u0, T, ra, rb):
    s = min(max((u - u0) / T, 0.0), 1.0); d = s * T
    return ra * d + (rb - ra) / 2.0 * (d - T / math.pi * math.sin(math.pi * s))


def cam_width(section, t):
    """R1 frame width W (m) at the anchor depth (log W = integral of a continuous rate). Used only for labels now."""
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


# ------------------------------------------------------------------ data per moment
def mach_count(year):
    tab = {2027: 0.0006721, 2028: 0.05713, 2029: 4.984, 2030: 123.0, 2031: 866.9, 2032: 2121, 2033: 3890, 2034: 7114,
           2035: 1.156e4, 2036: 1.699e4, 2037: 2.610e4, 2038: 4.209e4, 2039: 6.733e4, 2040: 1.082e5}   # data/wargame_labour_by_year.csv
    y0 = int(math.floor(year)); f = year - y0
    if y0 >= 2040: return tab[2040]
    return 10 ** (math.log10(tab[y0]) * (1 - f) + math.log10(tab[y0 + 1]) * f)


# cam: target (m), dist (m), pitch (deg down), heading (deg clockwise from north), lens (mm). The sky fills the top of frame.
HIST = {"1800": [("ember", 1.293)], "1900": [("ember", 2.140)]}
MOMENTS = {
    "m1": dict(sec="A", t=5.0, label="person + one cube", lanes={"1800": [("ember", 1.0)]}, glass=0,
               cam=dict(target=(3.0, 4.0, 4.0), dist=36.0, pitch=3.0, heading=16.0, lens=32.0)),
    "m2": dict(sec="A", t=23.0, label="1800 . 1900 . today", lanes={**HIST, "2026": [("ember", 7.745)]}, glass=0,
               cam=dict(target=(34.0, 34.0, 0.0), dist=88.0, pitch=13.0, heading=20.0, lens=30.0)),
    "m3": dict(sec="A", t=35.0, label="today: thinking / physical", lanes={**HIST, "2026": [("ivory", 1.911), ("ember", 5.834)]},
               glass=0, cam=dict(target=(40.0, 26.0, 0.0), dist=86.0, pitch=11.0, heading=22.0, lens=30.0)),
    # from 2027 the people lane follows the simulation (csv): at the late-2028 crossing glass = thinking = 2.087
    "m4": dict(sec="B", t=5.0, label="machines pass, late 2028", lanes={**HIST, "2026": [("ivory", 2.087), ("ember", 6.263)]},
               glass=2.087, cam=dict(target=(62.0, 20.0, 0.0), dist=92.0, pitch=10.0, heading=22.0, lens=30.0)),
    "m5": dict(sec="B", t=8.5, label="2030: 123 cubes", lanes={**HIST, "2026": [("ivory", 2.110), ("ember", 6.329)]},
               glass=mach_count(2030.0), cam=dict(target=(112.0, 48.0, 0.0), dist=230.0, pitch=13.0, heading=22.0, lens=30.0)),
    # 2040: low oblique from the south-west, the people lanes a small ember strip near camera, glass to the horizon
    "m6": dict(sec="B", t=20.0, label="2040: 108,200 cubes", lanes={**HIST, "2026": [("ivory", 2.298), ("ember", 6.893)]},
               glass=mach_count(2040.0), cam=dict(pos=(-120.0, -110.0, 53.0), pitch=4.5, heading=45.0, lens=40.0)),
}

# ------------------------------------------------------------------ looks
VARIANTS = {
    # sun_az: degrees clockwise from north (the direction the light comes FROM); sky_cam/sky_fill: sky as seen vs as fill light
    "G": dict(name="Golden side key", sun_elev=11.0, sun_az=168.0, sun_K=3300, sun_str=5.0, sky_cam=0.30, sky_fill=0.04,
              aerosol=0.8, look="AgX - Medium High Contrast", exposure=-0.2,
              ember=(0xB4, 0x44, 0x1A), ivory=(0xEE, 0xE7, 0xD8), ground=(0x6A, 0x58, 0x46), tray=(0x1A, 0x17, 0x15),
              glass_tint=(0x3F, 0xA7, 0xC9), glass_dens=0.10, glass_base=(0x0E, 0x1E, 0x26), spec_tint=(0x5F, 0xC4, 0xE6),
              edge=(0xB8, 0xD8, 0xE2), edge_mix=0.2, haze=(0xD8, 0xB8, 0x98), haze_max=0.75, haze_k=14.0),
    "R": dict(name="Rim contre-jour", sun_elev=8.0, sun_az=52.0, sun_K=2900, sun_str=6.0, sky_cam=0.30, sky_fill=0.05,
              aerosol=1.2, look="AgX - Medium High Contrast", exposure=0.2,
              ember=(0xB4, 0x44, 0x1A), ivory=(0xEE, 0xE7, 0xD8), ground=(0x4E, 0x44, 0x3C), tray=(0x16, 0x14, 0x13),
              glass_tint=(0x3F, 0xA7, 0xC9), glass_dens=0.10, glass_base=(0x0E, 0x1E, 0x26), spec_tint=(0x5F, 0xC4, 0xE6),
              edge=(0xB8, 0xD8, 0xE2), edge_mix=0.2, haze=(0xE0, 0xB0, 0x88), haze_max=0.8, haze_k=14.0),
}
# Round 3: R refined. The low sun moves to the west-north-west (screen left, slightly ahead), so it lights the long west
# sides of the bars that these cameras see, and the long shadows fall screen-right toward camera. More fill (ember stays ember); glass without the ink plate and
# with 85 % shadow transmission (the ground under and behind it stays lit, so the cube reads clear with a teal core);
# stronger cool reflections; matte trays that no longer mirror the sky; more ceramic grain and mottling.
VARIANTS["R3"] = dict(VARIANTS["R"], name="Low key R3", sun_elev=10.0, sun_az=300.0, sky_fill=0.08, exposure=0.25,
                      glass_base=None, shadow_T=0.85, glass_dens=0.12, spec_tint=(0x3F, 0xA7, 0xC9), edge_mix=0.3,
                      tray_spec=0.05, grain=0.35, mottle=0.18, bars_unshadowed=True)


def srgb(c):
    """8-bit sRGB -> linear RGBA."""
    f = lambda v: (v / 255) / 12.92 if v / 255 <= 0.04045 else ((v / 255 + 0.055) / 1.055) ** 2.4
    return (f(c[0]), f(c[1]), f(c[2]), 1.0)


# ------------------------------------------------------------------ node helpers
def new_mat(name):
    m = bpy.data.materials.new(name)
    if m.node_tree is None:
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
    """Base colour varied per object (handmade: no two alike) via Object Info > Random."""
    oi = N(nt, "ShaderNodeObjectInfo")
    hsv = N(nt, "ShaderNodeHueSaturation", Hue=0.5, Saturation=1.0, Value=1.0, Fac=1.0)
    hsv.inputs["Color"].default_value = color
    mr = N(nt, "ShaderNodeMapRange", **{"From Min": 0.0, "From Max": 1.0, "To Min": 1 - amount, "To Max": 1 + amount})
    L(nt, oi.outputs["Random"], mr.inputs["Value"]); L(nt, mr.outputs["Result"], hsv.inputs["Value"])
    return hsv.outputs["Color"]


def mat_ember(V):
    """Physical work: matte unglazed ceramic (terracotta ember). Large soft mottling, fine grain bump, no bands."""
    m, nt, out = new_mat("ember")
    bs = N(nt, "ShaderNodeBsdfPrincipled", Roughness=0.62)
    bs.inputs["Specular IOR Level"].default_value = 0.35
    col = per_object_jitter(nt, srgb(V["ember"]), 0.05)
    tc = N(nt, "ShaderNodeTexCoord")
    mott = N(nt, "ShaderNodeTexNoise", Scale=0.18, Detail=3.0, Roughness=0.5)
    L(nt, tc.outputs["Object"], mott.inputs["Vector"])
    mr = N(nt, "ShaderNodeMapRange", **{"To Min": 1 - V.get("mottle", 0.13), "To Max": 1 + V.get("mottle", 0.13) * 0.9}); L(nt, mott.outputs["Fac"], mr.inputs["Value"])
    mix = N(nt, "ShaderNodeMix", _data_type="RGBA", _blend_type="MULTIPLY", Factor=1.0)
    L(nt, col, mix.inputs[6]); L(nt, mr.outputs["Result"], mix.inputs[7])
    L(nt, mix.outputs[2], bs.inputs["Base Color"])
    grain = N(nt, "ShaderNodeTexNoise", Scale=6.0, Detail=10.0, Roughness=0.7)
    L(nt, tc.outputs["Object"], grain.inputs["Vector"])
    bump = N(nt, "ShaderNodeBump", Strength=V.get("grain", 0.18), Distance=0.03)
    L(nt, grain.outputs["Fac"], bump.inputs["Height"]); L(nt, bump.outputs["Normal"], bs.inputs["Normal"])
    L(nt, bs.outputs[0], out.inputs["Surface"])
    return m


def mat_ivory(V):
    """Thinking work: paper. Each 0.5 m ream is its own object (per-ream value jitter); fine sheet striations as bump."""
    m, nt, out = new_mat("ivory")
    bs = N(nt, "ShaderNodeBsdfPrincipled", Roughness=0.9)
    bs.inputs["Sheen Weight"].default_value = 0.4
    bs.inputs["Subsurface Weight"].default_value = 0.12
    bs.inputs["Subsurface Radius"].default_value = (0.5, 0.4, 0.3)
    col = per_object_jitter(nt, srgb(V["ivory"]), 0.035)
    L(nt, col, bs.inputs["Base Color"])
    tc = N(nt, "ShaderNodeTexCoord")
    wave = N(nt, "ShaderNodeTexWave", _wave_type="BANDS", _bands_direction="Z", Scale=12.0, Distortion=0.4, Detail=2.0)
    L(nt, tc.outputs["Object"], wave.inputs["Vector"])
    bump = N(nt, "ShaderNodeBump", Strength=0.25, Distance=0.01)
    L(nt, wave.outputs["Fac"], bump.inputs["Height"]); L(nt, bump.outputs["Normal"], bs.inputs["Normal"])
    L(nt, bs.outputs[0], out.inputs["Surface"])
    return m


def mat_glass(V, chamfer=False):
    """Machine work: identical optical glass. A Fresnel shell (tinted transparent + cool coated reflection, no refraction:
    Cycles' refraction through 10 m bars traps rays by total internal reflection and renders them black) over a deep teal
    absorbing volume, so the cube is clear at its faces and darkens toward its core. The chamfer is frosted (rougher
    reflection plus some diffuse white), so the edges catch the light from any view. Shadow rays see shadow_T of the
    light, tinted: glass lays a cool pool, not a black shadow."""
    m, nt, out = new_mat(f"glass{'_chamfer' if chamfer else ''}")
    tint = srgb(V["glass_tint"])
    fr = N(nt, "ShaderNodeFresnel", IOR=1.5)
    tr_cam = N(nt, "ShaderNodeBsdfTransparent", Color=(0.96, 0.99, 1.0, 1.0))
    gl = N(nt, "ShaderNodeBsdfGlossy", Roughness=0.25 if chamfer else 0.02)
    gl.inputs["Color"].default_value = srgb(V["spec_tint"])
    shell = N(nt, "ShaderNodeMixShader")
    L(nt, fr.outputs[0], shell.inputs["Fac"]); L(nt, tr_cam.outputs[0], shell.inputs[1]); L(nt, gl.outputs[0], shell.inputs[2])
    surf = shell.outputs[0]
    if chamfer:
        d = N(nt, "ShaderNodeBsdfDiffuse", Color=srgb(V["edge"]))
        mc = N(nt, "ShaderNodeMixShader", Fac=V["edge_mix"]); L(nt, surf, mc.inputs[1]); L(nt, d.outputs[0], mc.inputs[2])
        surf = mc.outputs[0]
    lp = N(nt, "ShaderNodeLightPath")
    sT = V.get("shadow_T", 0.62)
    tr = N(nt, "ShaderNodeBsdfTransparent", Color=tuple(sT + (1 - sT) * c for c in tint[:3]) + (1,))
    mx = N(nt, "ShaderNodeMixShader")
    L(nt, lp.outputs["Is Shadow Ray"], mx.inputs["Fac"]); L(nt, surf, mx.inputs[1]); L(nt, tr.outputs[0], mx.inputs[2])
    L(nt, mx.outputs[0], out.inputs["Surface"])
    va = N(nt, "ShaderNodeVolumeAbsorption", Density=V["glass_dens"])
    va.inputs["Color"].default_value = tint
    L(nt, va.outputs[0], out.inputs["Volume"])
    return m


def mat_flat(name, rgb, rough=0.8, metal=0.0, spec=0.5):
    m, nt, out = new_mat(name)
    bs = N(nt, "ShaderNodeBsdfPrincipled", Roughness=rough, Metallic=metal); bs.inputs["Base Color"].default_value = srgb(rgb)
    bs.inputs["Specular IOR Level"].default_value = spec
    L(nt, bs.outputs[0], out.inputs["Surface"])
    return m


def mat_container(rgb):
    """Weathered corrugated steel (40 ft box): corrugation bump every 0.28 m along the length (local y)."""
    m, nt, out = new_mat("container")
    bs = N(nt, "ShaderNodeBsdfPrincipled", Roughness=0.6, Metallic=0.3)
    col = per_object_jitter(nt, srgb(rgb), 0.12); L(nt, col, bs.inputs["Base Color"])
    tc = N(nt, "ShaderNodeTexCoord")
    wave = N(nt, "ShaderNodeTexWave", _wave_type="BANDS", _bands_direction="Y", Scale=1.1, Distortion=0.0)
    L(nt, tc.outputs["Object"], wave.inputs["Vector"])
    bump = N(nt, "ShaderNodeBump", Strength=0.6, Distance=0.05)
    L(nt, wave.outputs["Fac"], bump.inputs["Height"]); L(nt, bump.outputs["Normal"], bs.inputs["Normal"])
    L(nt, bs.outputs[0], out.inputs["Surface"])
    return m


def mat_ground(V):
    """Dusty playa: cracks at three scales and broad tonal drift. No falloff to black: it runs to the horizon
    (aerial perspective comes from the depth pass in the compositor)."""
    m, nt, out = new_mat("ground")
    bs = N(nt, "ShaderNodeBsdfPrincipled", Roughness=0.97)
    bs.inputs["Specular IOR Level"].default_value = 0.12
    tc = N(nt, "ShaderNodeTexCoord")
    crack = None
    for sc, depth in ((0.6, 0.62), (7.0, 0.82), (90.0, 0.88)):
        vo = N(nt, "ShaderNodeTexVoronoi", _feature="DISTANCE_TO_EDGE", Scale=1.0 / sc)
        L(nt, tc.outputs["Object"], vo.inputs["Vector"])
        mr = N(nt, "ShaderNodeMapRange", **{"From Min": 0.0, "From Max": 0.035, "To Min": depth, "To Max": 1.0})
        L(nt, vo.outputs["Distance"], mr.inputs["Value"])
        if crack is None:
            crack = mr.outputs["Result"]
        else:
            mul = N(nt, "ShaderNodeMath", _operation="MULTIPLY"); L(nt, crack, mul.inputs[0]); L(nt, mr.outputs["Result"], mul.inputs[1])
            crack = mul.outputs[0]
    drift = N(nt, "ShaderNodeTexNoise", Scale=0.004, Detail=6.0, Roughness=0.6)
    L(nt, tc.outputs["Object"], drift.inputs["Vector"])
    dmr = N(nt, "ShaderNodeMapRange", **{"To Min": 0.7, "To Max": 1.25}); L(nt, drift.outputs["Fac"], dmr.inputs["Value"])
    f = N(nt, "ShaderNodeMath", _operation="MULTIPLY"); L(nt, crack, f.inputs[0]); L(nt, dmr.outputs["Result"], f.inputs[1])
    mix = N(nt, "ShaderNodeMix", _data_type="RGBA", _blend_type="MULTIPLY", Factor=1.0)
    mix.inputs[6].default_value = srgb(V["ground"])
    L(nt, f.outputs[0], mix.inputs[7]); L(nt, mix.outputs[2], bs.inputs["Base Color"])
    bump = N(nt, "ShaderNodeBump", Strength=0.3, Distance=0.02); L(nt, crack, bump.inputs["Height"])
    L(nt, bump.outputs["Normal"], bs.inputs["Normal"])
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


def add_box(name, x, y, z, sx, sy, sz, mat, bevel=0.0, segments=2, jitter=0.0, rng=None):
    ob = link(bpy.data.objects.new(name, box_mesh(name, sx, sy, sz)))
    ob.location = (x, y, z); ob.data.materials.append(mat)
    if bevel: bevelled(ob, bevel, segments)
    if jitter and rng:   # handmade: tiny rotation and size differences
        ob.rotation_euler = (0, 0, math.radians(rng.uniform(-jitter, jitter)))
        s = 1 + rng.uniform(-0.008, 0.008); ob.scale = (s, s, 1 + rng.uniform(-0.01, 0.01))
    return ob


def ream_block(name, x, y, depth, mats, rng):
    """Ivory as stacked paper reams: 20 slabs of 0.5 m, each nudged a few cm, so the ream edges read as lines."""
    for k in range(20):
        dx, dy = rng.uniform(-0.07, 0.07), rng.uniform(-0.05, 0.05)
        ob = add_box(f"{name}_r{k}", x + dx, y + dy, k * 0.5, CUBE, depth, 0.5, mats["ivory"], bevel=0.035, segments=1)
        ob.rotation_euler = (0, 0, math.radians(rng.uniform(-0.25, 0.25)))


def build_lane(key, parts, mats, rng):
    """A human lane: a ten-slot basalt tray (one cube wide, 100 m long, running north) filled with cubes and one cut slice."""
    x0 = LANE_X[key]
    add_box(f"tray_{key}", x0 - 0.6, -0.6, -0.05, CUBE + 1.2, 10 * CUBE + 1.2, 0.09, mats["tray"], bevel=0.04, segments=1)
    for k in range(1, 10):     # slot grooves: the base-ten ruler under every lane
        add_box(f"groove_{key}_{k}", x0 - 0.3, k * CUBE - 0.1, 0.0, CUBE + 0.6, 0.2, 0.05, mats["chalk"])
    y = 0.0
    for kind, length in parts:
        whole, frac = int(math.floor(length + 1e-9)), length - math.floor(length + 1e-9)
        pieces = [CUBE] * whole + ([frac * CUBE] if frac > 1e-3 else [])
        for i, d in enumerate(pieces):
            if kind == "ivory":
                ream_block(f"{key}_ivory_{i}", x0, y, d, mats, rng)
            else:
                add_box(f"{key}_ember_{i}", x0, y, 0, CUBE, d, CUBE, mats["ember"], bevel=min(0.22, d * 0.3), segments=3,
                        jitter=0.5 if d == CUBE else 0.3, rng=rng)
            y += d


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


def build_glass(n, V):
    if n <= 0: return
    pts, nxt = glass_points(n)
    gm, gc = mat_glass(V), mat_glass(V, chamfer=True)
    gb = mat_flat("glass_base", V["glass_base"], 0.35) if V.get("glass_base") else gm   # R3: no plate, the ground shows through
    proto = link(bpy.data.objects.new("glass_proto", box_mesh("glass_proto", CUBE, CUBE, CUBE)))
    for mm in (gm, gc, gb): proto.data.materials.append(mm)
    proto.data.polygons[4].material_index = 2      # the bottom face: black ink base plate (the dark core seen from above)
    bevelled(proto, 0.22, segments=1, chamfer_slot=1)
    proto.location = (0, 0, -1000); proto.hide_render = True
    if len(pts):
        me = bpy.data.meshes.new("glass_pts"); me.vertices.add(len(pts)); me.vertices.foreach_set("co", pts.astype(np.float32).ravel())
        me.update()
        ob = link(bpy.data.objects.new("glass_city", me))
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
        sl.location = (x, y, 0)
        for mm in (gm, gc, gb): sl.data.materials.append(mm)
        sl.data.polygons[4].material_index = 2
        bevelled(sl, min(0.22, f * CUBE * 0.3), segments=1, chamfer_slot=1)


def build_time_road(mats):
    """Chalk time road under the lane fronts: linear 0.25 m a year, ticks every 10 years 1800-2026 (plates come from Remotion)."""
    add_box("road", -2.0, -7.0, 0.0, 70.5, 0.35, 0.03, mats["chalk"])
    for yr in range(1800, 2027, 10):
        x = (yr - 1800) * 0.25; tall = yr % 100 == 0
        add_box(f"tick_{yr}", x - 0.06, -7.0 - (1.6 if tall else 0.8), 0.0, 0.12, 1.6 if tall else 0.8, 0.03, mats["chalk"])


def mesh_from_beams(name, beams, w):
    """One mesh of square-section beams (p, q, width)."""
    verts, faces = [], []
    for p, q, ww in beams:
        p, q = Vector(p), Vector(q); d = (q - p).normalized()
        a = d.cross(Vector((0, 0, 1)) if abs(d.z) < 0.95 else Vector((1, 0, 0))).normalized() * (ww or w) / 2
        b = d.cross(a).normalized() * (ww or w) / 2
        i0 = len(verts)
        for e in (p, q):
            for s1, s2 in ((1, 1), (-1, 1), (-1, -1), (1, -1)):
                verts.append(tuple(e + a * s1 + b * s2))
        for k in range(4):
            faces.append((i0 + k, i0 + (k + 1) % 4, i0 + 4 + (k + 1) % 4, i0 + 4 + k))
        faces += [(i0, i0 + 1, i0 + 2, i0 + 3), (i0 + 7, i0 + 6, i0 + 5, i0 + 4)]
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    return me


def pylon_mesh():
    """A 45 m lattice transmission tower: four tapering legs, X bracing, two cross-arms, a peak."""
    lv = [(0, 4.2), (10, 3.2), (20, 2.3), (30, 1.4), (38, 1.0)]
    beams = []
    corners = lambda h: [(-h, -h), (h, -h), (h, h), (-h, h)]
    for (z0, h0), (z1, h1) in zip(lv, lv[1:]):
        c0, c1 = corners(h0), corners(h1)
        for i in range(4):
            j = (i + 1) % 4
            beams.append(((*c0[i], z0), (*c1[i], z1), 0.45))
            beams.append(((*c0[i], z0), (*c1[j], z1), 0.14)); beams.append(((*c0[j], z0), (*c1[i], z1), 0.14))
            beams.append(((*c1[i], z1), (*c1[j], z1), 0.14))
    for z, half in ((30, 10.0), (37, 7.5)):
        beams.append(((-half, 0, z), (half, 0, z), 0.5)); beams.append(((-half, 0, z), (-1.4, 0, z - 3), 0.2))
        beams.append(((half, 0, z), (1.4, 0, z - 3), 0.2))
    beams.append(((-1.0, -1.0, 38), (0, 0, 45), 0.25)); beams.append(((1.0, 1.0, 38), (0, 0, 45), 0.25))
    beams.append(((1.0, -1.0, 38), (0, 0, 45), 0.25)); beams.append(((-1.0, 1.0, 38), (0, 0, 45), 0.25))
    return mesh_from_beams("pylon", beams, 0.2)


def build_pylons(mats):
    """Far scale landmark: a power line running due north past the plain to the horizon (towers every 380 m),
    with four sagging conductors. Real 45 m towers give a ruler that keeps working from 30 m to 10 km frames."""
    me = pylon_mesh(); me.materials.append(mats["steel"])
    ys = [-1520 + i * PYLON_SPAN for i in range(110)]
    for i, y in enumerate(ys):
        ob = link(bpy.data.objects.new(f"pylon_{i}", me)); ob.location = (PYLON_X, y, 0); ob.rotation_euler = (0, 0, math.radians(90))
    cu = bpy.data.curves.new("conductors", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.09; cu.bevel_resolution = 0
    for dx, z in ((-10.0, 30.0), (10.0, 30.0), (-7.5, 37.0), (7.5, 37.0)):
        for y0, y1 in zip(ys, ys[1:]):
            sp = cu.splines.new("POLY"); n = 9; sp.points.add(n - 1)
            for k in range(n):
                s = k / (n - 1); sag = 9.0 * 4 * s * (1 - s)
                sp.points[k].co = (PYLON_X + dx, y0 + s * (y1 - y0), z - 2.5 - sag, 1)
    ob = link(bpy.data.objects.new("conductors", cu)); ob.data.materials.append(mats["wire"])


def build_figure(mats, x, y, heading=0.0):
    """A 1.8 m faceless worker: dark workwear, ember hi-vis vest, white hard hat (refs I12, I15, I24)."""
    parts = []
    def cyl(r, h, loc, mat, rot=(0, 0, 0)):
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=r, depth=h, location=loc, rotation=rot)
        o = bpy.context.active_object; o.data.materials.append(mat); bpy.ops.object.shade_smooth(); parts.append(o); return o
    def sph(r, loc, mat, sz=1.0):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=loc, segments=16, ring_count=8)
        o = bpy.context.active_object; o.scale.z = sz; o.data.materials.append(mat); bpy.ops.object.shade_smooth(); parts.append(o)
    for side in (-1, 1):
        cyl(0.085, 0.86, (side * 0.11, 0.0, 0.43), mats["workwear"])
        cyl(0.055, 0.64, (side * 0.27, 0.0, 1.13), mats["workwear"], (0, math.radians(side * 6), 0))
    cyl(0.19, 0.62, (0, 0, 1.17), mats["vest"])
    sph(0.105, (0, 0, 1.6), mats["skin"], 1.1)
    sph(0.13, (0, 0, 1.69), mats["hat"], 0.55)
    bpy.ops.object.select_all(action="DESELECT")
    for o in parts: o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]; bpy.ops.object.join()
    fig = bpy.context.active_object
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR"); fig.location = (x, y, 0); fig.rotation_euler = (0, 0, math.radians(heading))
    return fig


def build_scale_refs(kind, mats):
    """Near scale: a worker beside the 1800 cube and a stack of three 40 ft containers (12.2 x 2.44 x 2.59 m) west of
    the lanes, a second worker at the stack. Far scale: the power line (build_pylons)."""
    if kind == "none": return
    if kind in ("figure", "container"):
        build_figure(mats, -3.6, -2.6, 10.0)      # west of the cube, in the sun; its shadow runs toward the cube
    for i, (x, y, z, r) in enumerate(((-22.0, 4.0, 0.0, 0.0), (-18.9, 4.6, 0.0, 0.0), (-20.4, 4.3, 2.59, 1.5))):
        ob = add_box(f"container_{i}", x, y, z, 2.44, 12.19, 2.59, mats["container"], bevel=0.04, segments=1)
        ob.rotation_euler = (0, 0, math.radians(r))
    build_figure(mats, -14.8, 3.0, -20.0)


# ------------------------------------------------------------------ world, light, camera
def sun_dir(V):
    e, a = math.radians(V["sun_elev"]), math.radians(V["sun_az"])
    return Vector((math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), math.sin(e)))   # toward the sun


def build_world(V):
    """Physical sky with a real horizon gradient. The camera (and glossy/transmission rays) see it at sky_cam; diffuse
    rays see it only at sky_fill, so the shadows stay deep while the sky reads bright and the glass reflects it."""
    w = bpy.data.worlds.new("world"); bpy.context.scene.world = w
    if w.node_tree is None: w.use_nodes = True
    nt = w.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputWorld")
    sky = nt.nodes.new("ShaderNodeTexSky"); sky.sky_type = "MULTIPLE_SCATTERING"
    sky.sun_disc = False
    d = sun_dir(V)
    sky.sun_elevation = math.radians(V["sun_elev"])
    sky.sun_rotation = math.atan2(d.y, d.x) - math.pi / 2       # Blender's sky: rotation 0 = sun toward -y; checked by render
    sky.air_density = 1.0; sky.aerosol_density = V["aerosol"]
    b_cam = nt.nodes.new("ShaderNodeBackground"); b_cam.inputs["Strength"].default_value = V["sky_cam"]
    b_fill = nt.nodes.new("ShaderNodeBackground"); b_fill.inputs["Strength"].default_value = V["sky_fill"]
    L(nt, sky.outputs[0], b_cam.inputs["Color"]); L(nt, sky.outputs[0], b_fill.inputs["Color"])
    lp = nt.nodes.new("ShaderNodeLightPath")
    mx = nt.nodes.new("ShaderNodeMixShader")
    L(nt, lp.outputs["Is Diffuse Ray"], mx.inputs["Fac"]); L(nt, b_cam.outputs[0], mx.inputs[1]); L(nt, b_fill.outputs[0], mx.inputs[2])
    L(nt, mx.outputs[0], out.inputs["Surface"])


def build_sun(V):
    ld = bpy.data.lights.new("sun", "SUN"); ld.energy = V["sun_str"]; ld.angle = math.radians(0.53)
    k = V["sun_K"]   # approximate blackbody tint
    ld.color = (1.0, min(1.0, 0.39 * math.log(k / 100) - 0.63 + 0.02), min(1.0, max(0.0, 0.54 * math.log(k / 100 - 10) - 1.19)))
    ob = link(bpy.data.objects.new("sun", ld))
    ob.rotation_euler = sun_dir(V).to_track_quat("Z", "Y").to_euler()
    if V.get("bars_unshadowed"):
        # The long low-sun shadows would fall across the neighbouring lanes and read as notches cut out of the data
        # bars. Light linking (Cycles): this sun lights everything but the bars; an identical twin lights only the
        # bars and nothing blocks it. The ground keeps every shadow; the bars keep their face shading.
        not_bars, bars = bpy.data.collections.new("not_bars"), bpy.data.collections.new("bars")
        for o in bpy.context.scene.objects:
            if "_ember_" in o.name or "_ivory_" in o.name: not_bars.objects.link(o); bars.objects.link(o)
        ob.light_linking.receiver_collection = not_bars
        for co in not_bars.collection_objects: co.light_linking.link_state = "EXCLUDE"
        twin = link(bpy.data.objects.new("sun_bars", ld)); twin.rotation_euler = ob.rotation_euler
        twin.light_linking.receiver_collection = bars
        none = bpy.data.collections.new("no_blockers")
        dummy = link(bpy.data.objects.new("no_blocker", box_mesh("no_blocker", 0.01, 0.01, 0.01)))
        dummy.location = (0, 0, -500); none.objects.link(dummy)
        twin.light_linking.blocker_collection = none


def build_compositor(V):
    """Aerial perspective: mix toward a warm haze colour by depth, f = haze_max * (1 - exp(-k * depth / 60 km));
    the sky itself (depth beyond the 60 km ground) is left untouched. Distance reads as scale; the ground and the far glass fade into the horizon."""
    sc = bpy.context.scene
    vl = sc.view_layers[0]; vl.use_pass_z = True
    vl.pass_alpha_threshold = 0.0      # depth of the first surface, glass included (the mist pass sees through the glass shell)
    ng = bpy.data.node_groups.new("comp", "CompositorNodeTree")
    ng.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    rl = ng.nodes.new("CompositorNodeRLayers"); go = ng.nodes.new("NodeGroupOutput")
    m1 = ng.nodes.new("ShaderNodeMath"); m1.operation = "MULTIPLY"; m1.inputs[1].default_value = -V["haze_k"] / HAZE_DEPTH
    ex = ng.nodes.new("ShaderNodeMath"); ex.operation = "EXPONENT"
    m2 = ng.nodes.new("ShaderNodeMath"); m2.operation = "MULTIPLY_ADD"
    m2.inputs[1].default_value = -V["haze_max"]; m2.inputs[2].default_value = V["haze_max"]
    mix = ng.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MIX"
    hz = srgb(V["haze"]); s = V["sky_cam"] / 0.3 * 0.55
    mix.inputs[7].default_value = (hz[0] * s, hz[1] * s, hz[2] * s, 1.0)
    ng.links.new(rl.outputs["Depth"], m1.inputs[0]); ng.links.new(m1.outputs[0], ex.inputs[0])
    lt = ng.nodes.new("ShaderNodeMath"); lt.operation = "LESS_THAN"; lt.inputs[1].default_value = HAZE_DEPTH   # the sky is not hazed
    m3 = ng.nodes.new("ShaderNodeMath"); m3.operation = "MULTIPLY"
    ng.links.new(rl.outputs["Depth"], lt.inputs[0])
    ng.links.new(ex.outputs[0], m2.inputs[0]); ng.links.new(m2.outputs[0], m3.inputs[0]); ng.links.new(lt.outputs[0], m3.inputs[1])
    ng.links.new(m3.outputs[0], mix.inputs[0])
    ng.links.new(rl.outputs["Image"], mix.inputs[6]); ng.links.new(mix.outputs[2], go.inputs[0])
    sc.compositing_node_group = ng


def build_camera(C):
    sc = bpy.context.scene
    cd = bpy.data.cameras.new("cam"); cd.lens = C["lens"]; cd.sensor_width = 36.0; cd.sensor_fit = "HORIZONTAL"
    p, h = math.radians(C["pitch"]), math.radians(C["heading"])
    fwd = Vector((math.sin(h) * math.cos(p), math.cos(h) * math.cos(p), -math.sin(p)))
    pos = Vector(C["pos"]) if "pos" in C else Vector(C["target"]) - fwd * C["dist"]
    cd.clip_start = 0.1; cd.clip_end = 80000.0
    ob = link(bpy.data.objects.new("cam", cd)); ob.location = pos
    ob.rotation_euler = Euler((math.pi / 2 - p, 0.0, -h), "XYZ")
    sc.camera = ob
    return ob, pos


def projection_json(cam, C):
    """What Remotion will get per frame: K, world->camera matrix. Printed, not written."""
    sc = bpy.context.scene; rx, ry = sc.render.resolution_x, sc.render.resolution_y
    f = C["lens"] / 36.0 * rx
    RT = [list(r) for r in cam.matrix_world.inverted()]
    return json.dumps({"K": [[f, 0, rx / 2], [0, f, ry / 2], [0, 0, 1]], "RT": [[round(v, 6) for v in r] for r in RT]})


# ------------------------------------------------------------------ render
def setup_render(V, label):
    sc = bpy.context.scene; r = sc.render
    r.resolution_x, r.resolution_y = ARGS.res; r.resolution_percentage = 100
    r.image_settings.file_format = "JPEG"; r.image_settings.quality = 88
    sc.view_settings.view_transform = "AgX"
    try:
        sc.view_settings.look = V["look"]
    except TypeError:
        print(f"[lookdev] look {V['look']} unavailable", flush=True)
    sc.view_settings.exposure = V["exposure"]
    if ARGS.framing:
        r.engine = "BLENDER_WORKBENCH"; sc.display.shading.light = "STUDIO"; sc.display.shading.color_type = "MATERIAL"
    elif ARGS.engine == "EEVEE":
        r.engine = "BLENDER_EEVEE"; ee = sc.eevee; ee.taa_render_samples = ARGS.samples
        if hasattr(ee, "use_raytracing"): ee.use_raytracing = True
    else:
        r.engine = "CYCLES"; c = sc.cycles
        c.device = "CPU"; c.samples = ARGS.samples; c.use_adaptive_sampling = True
        c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"
        c.max_bounces = 8; c.diffuse_bounces = 2; c.glossy_bounces = 3; c.transmission_bounces = 6
        c.volume_bounces = 0; c.transparent_max_bounces = 8
        c.caustics_reflective = False; c.caustics_refractive = False
        c.film_exposure = 1.0
    r.use_stamp = not ARGS.no_stamp
    for p in ("date", "time", "frame", "frame_range", "camera", "lens", "scene", "marker", "filename", "sequencer_strip",
              "memory", "hostname"):
        setattr(r, f"use_stamp_{p}", False)
    r.use_stamp_render_time = False; r.use_stamp_note = True; r.stamp_note_text = label
    r.stamp_font_size = max(10, ARGS.res[1] // 45)


def render_one(mid, vid):
    M, V = MOMENTS[mid], VARIANTS[vid]
    bpy.ops.wm.read_factory_settings(use_empty=True)
    C = M["cam"]
    label = f"{mid} {vid} | {M['label']} | {V['name']} | {M['sec']} t={M['t']}s"
    setup_render(V, label)
    rng = random.Random(7)
    mats = {"ember": mat_ember(V), "ivory": mat_ivory(V), "tray": mat_flat("tray", V["tray"], 1.0, spec=V.get("tray_spec", 0.5)),
            "chalk": mat_flat("chalk", (0xB8, 0xB0, 0xA2), 0.95), "steel": mat_flat("steel", (0x8A, 0x90, 0x96), 0.45, 0.8),
            "wire": mat_flat("wire", (0x50, 0x54, 0x58), 0.4, 0.9), "container": mat_container((0x3C, 0x55, 0x66)),
            "workwear": mat_flat("workwear", (0x26, 0x2A, 0x33), 0.8), "vest": mat_flat("vest", (0xF0, 0x6A, 0x2A), 0.6),
            "skin": mat_flat("skin", (0x8C, 0x64, 0x4C), 0.6), "hat": mat_flat("hat", (0xF2, 0xF2, 0xEE), 0.35)}
    gp = bpy.data.meshes.new("ground"); s = 60000.0
    gp.from_pydata([(-s, -s, 0), (s, -s, 0), (s, s, 0), (-s, s, 0)], [], [(0, 1, 2, 3)])
    g = link(bpy.data.objects.new("ground", gp)); g.location.z = -0.03
    g.data.materials.append(mat_ground(V))
    for key in LANE_X:
        build_lane(key, M["lanes"].get(key, []), mats, rng)
    build_time_road(mats)
    build_scale_refs(ARGS.scale_ref, mats)
    build_pylons(mats)
    if M["glass"] > 0:
        add_box("tray_machines", MACH_X - 0.6, -0.6, -0.05, CUBE + 1.2, 10 * CUBE + 1.2, 0.09, mats["tray"])
    build_glass(M["glass"], V)
    build_world(V); build_sun(V)
    if not ARGS.framing: build_compositor(V)
    cam, pos = build_camera(C)
    path = os.path.join(OUT, f"{mid}_{vid}.jpg"); bpy.context.scene.render.filepath = path
    print(f"[lookdev] {label} cam at {tuple(round(v, 1) for v in pos)} -> {path}", flush=True)
    print(f"[lookdev] cam {projection_json(cam, C)}", flush=True)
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
    bpy.context.scene.render.image_settings.quality = 85
    out.save()
    print(f"[lookdev] contact sheet -> {out.filepath_raw}", flush=True)


def main():
    os.makedirs(OUT, exist_ok=True)
    times = []
    for mid in ARGS.moments:
        if mid not in MOMENTS: raise SystemExit(f"unknown moment {mid}; choose from {list(MOMENTS)}")
        for vid in ARGS.variants:
            if vid not in VARIANTS: raise SystemExit(f"unknown variant {vid}; choose from {list(VARIANTS)}")
            p, dt = render_one(mid, vid); times.append(dt)
    if not ARGS.no_sheet and len(times) > 1:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        # re-list every JPG present for the full grid, so partial reruns still give a complete sheet
        full = [[os.path.join(OUT, f"{m}_{v}.jpg") if os.path.exists(os.path.join(OUT, f"{m}_{v}.jpg")) else None
                 for v in ARGS.variants] for m in MOMENTS]
        contact_sheet(full)
    print(f"[lookdev] done: {len(times)} frames, mean {sum(times) / max(1, len(times)):.1f} s, total {sum(times) / 60:.1f} min",
          flush=True)


if __name__ == "__main__":
    main()
