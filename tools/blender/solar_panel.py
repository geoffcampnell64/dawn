"""P4-007: one crystalline-silicon solar panel, exploded into its real layers, turning slowly (docs/blender_prompt_solar_panel.md).

Everything is built in code (no downloads). Plays in the right-hand slot of Part Four's price chart (motion/src/p4/Charts.tsx
`Price`, slot x 1250, y 240, 560 x 600; rendered at 2x = 1120 x 1200, transparent background).

  blender -b --factory-startup -P tools/blender/solar_panel.py -- --check            # frame 120 -> assets/p4/solar_panel_check.png
  blender -b --factory-startup -P tools/blender/solar_panel.py -- --json             # assets/p4/solar_panel_layers.json only
  blender -b --factory-startup -P tools/blender/solar_panel.py -- --frames 1 252     # PNG sequence -> assets/p4/solar_panel/####.png
  options: --samples 32  --pct 100 (resolution %)  --out DIR  --still FRAME PATH  --engine CYCLES|EEVEE
  python3 tools/blender/solar_panel.py --alpha-fix assets/p4/solar_panel     # post step on every frame and the check still
  ffmpeg -framerate 24 -i assets/p4/solar_panel/%04d.png -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le assets/p4/solar_panel.mov

Layers, top to bottom (real order and real thicknesses; only the gaps are exaggerated):
  glass 3.2 mm (tempered, AR tint, green edge) · EVA 0.45 mm (milky) · cells 6 x 10 mono, 156.75 mm, 2 mm gaps, 9 busbars,
  fingers, tinned-copper bus ribbons · EVA 0.45 mm · backsheet 0.3 mm white · frame: anodised aluminium, 35 mm profile with the
  lip and channel that hold the laminate · junction box: black, three bypass-diode bumps on the lid (underside), two cables
  with MC4 connectors.
Motion (24 fps): frames 1-36 the layers rise apart from the closed panel (ease out, top layers first); then the stack turns
about the vertical axis, 50 deg over frames 37-240 (eased in over the first ~20 frames, then constant); frames 241-252 continue
at the same rate as handles (the shot in the cut runs 10.17 s). Camera fixed, 3/4 view from 25 deg above.
Shortcuts (see review/p4_panel/notes.md): glass and EVA are thin-sheet shaders (transparent + Fresnel gloss / milky scatter)
instead of refracting solids, so the cells stay legible and frames render fast; the frame's hollow chamber is not modelled
(never seen: the profile is swept round a closed rectangle, so no cut end shows).
"""
import math, os, sys, json, time, argparse

def alpha_fix(src, dst):
    """Cycles denoises colour but not alpha, and partial transparency (the EVA films over empty background) is sampled
    stochastically, so the alpha there is speckled. Smooth alpha only inside semi-transparent areas (opaque edges stay sharp),
    premultiplied-correct. Run with plain python3 (needs numpy + Pillow): python3 tools/blender/solar_panel.py --alpha-fix PNG|DIR"""
    import numpy as np
    from PIL import Image, ImageFilter
    im = Image.open(src).convert("RGBA"); a8 = im.getchannel("A")
    a = np.asarray(a8, np.float32) / 255; pm = np.asarray(im.convert("RGB"), np.float32) * a[..., None]
    smooth = lambda ch: np.asarray(Image.fromarray(np.clip(ch, 0, 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(1.0)), np.float32)
    ab = smooth(a * 255) / 255
    pmb = np.stack([smooth(pm[..., i]) for i in range(3)], -1)
    am = np.asarray(a8.filter(ImageFilter.MedianFilter(5)), np.float32) / 255
    semi = (((am > 0.003) & (am < 0.985)) * 255).astype(np.uint8)
    w = np.asarray(Image.fromarray(semi).filter(ImageFilter.MinFilter(5)), np.float32) / 255
    a2 = a * (1 - w) + ab * w; pm2 = pm * (1 - w[..., None]) + pmb * w[..., None]
    rgb = np.where(a2[..., None] > 1e-4, pm2 / np.maximum(a2[..., None], 1e-4), 0)
    Image.fromarray(np.dstack([np.clip(rgb, 0, 255), np.clip(a2 * 255, 0, 255)]).round().astype(np.uint8), "RGBA").save(dst, compress_level=3)

if "--alpha-fix" in sys.argv:                     # plain-python post step (not inside Blender)
    tgt = sys.argv[sys.argv.index("--alpha-fix") + 1]
    files = [os.path.join(tgt, n) for n in sorted(os.listdir(tgt)) if n.endswith(".png")] if os.path.isdir(tgt) else [tgt]
    for fp in files: alpha_fix(fp, fp)
    print("alpha-fixed %d file(s)" % len(files)); sys.exit(0)

import bpy, bmesh
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ap = argparse.ArgumentParser(prog="solar_panel.py")
ap.add_argument("--check", action="store_true")
ap.add_argument("--json", action="store_true")
ap.add_argument("--frames", nargs=2, type=int)
ap.add_argument("--still", nargs=2, action="append", metavar=("FRAME", "PATH"))
ap.add_argument("--samples", type=int, default=32)
ap.add_argument("--pct", type=int, default=100)
ap.add_argument("--engine", default="CYCLES", choices=["CYCLES", "EEVEE"])
ap.add_argument("--out", default=None)
ap.add_argument("--yaw", nargs=2, type=float, default=None, help="yaw at frame 37 and frame 240, degrees")
ARGS = ap.parse_args(argv)
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = ARGS.out or os.path.join(REPO, "assets", "p4")

# ------------------------------------------------------------------ constants (metres)
RES = (1120, 1200)
F_END, F_TOTAL, F_RISE = 240, 252, 36           # 240 per the brief + 12 handle frames (the cut holds the shot 10.17 s)
YAW0, YAW1 = ARGS.yaw if ARGS.yaw else (-102.0, -52.0)   # +x (junction-box end) swings from front-left to front-right
ELEV = 25.0
GAP = float(os.environ.get("SP_GAP", 0.12))      # exploded gap between layers (brief: about 12 cm)
JB_GAP = GAP                                    # backsheet -> junction box
FW, FL = 1.050, 1.760                           # frame outer: 1.76 x 1.05 m
LAM_IN = 0.002                                  # the laminate stops 2 mm short of the frame's outer wall (inside the channel)
LX, LY = FL - 2 * LAM_IN, FW - 2 * LAM_IN
T_GLASS, T_EVA, T_CELL, T_BACK = 0.0032, 0.00045, 0.00018, 0.0003
CELL, CGAP, NX, NY = 0.15675, 0.002, 10, 6       # M2 mono cells, 10 along the long side, 6 strings
CHAMF = 0.0105                                  # pseudo-square corner (cut from a round ingot)
NBUS = 9

PAL = {"deep": "#13214F", "indigo": "#33409C", "violet": "#5E4AB2", "teal": "#2A8FA6", "gold": "#D6B25A"}

def srgb(h, a=1.0):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return (*lin, a)

# ------------------------------------------------------------------ scene
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.unit_settings.system = "METRIC"
S.render.fps = 24
S.frame_start, S.frame_end = 1, F_TOTAL
S.render.resolution_x, S.render.resolution_y = RES
S.render.resolution_percentage = ARGS.pct
S.render.film_transparent = True
S.render.image_settings.file_format = "PNG"
S.render.image_settings.color_mode = "RGBA"
S.render.image_settings.color_depth = "8"
S.render.image_settings.compression = 15
S.view_settings.view_transform = "AgX"
S.view_settings.look = "None"
if ARGS.engine == "CYCLES":
    S.render.engine = "CYCLES"
    cy = S.cycles
    cy.device = "CPU"
    cy.samples = ARGS.samples
    cy.use_adaptive_sampling = True
    cy.adaptive_threshold = 0.02
    cy.use_denoising = True
    cy.denoiser = "OPENIMAGEDENOISE"
    cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces = 10, 2, 3
    cy.transmission_bounces, cy.transparent_max_bounces, cy.volume_bounces = 4, 32, 0
    cy.caustics_reflective = cy.caustics_refractive = False
    cy.film_transparent_glass = True
    cy.blur_glossy = 1.0
    S.render.use_persistent_data = True
else:
    S.render.engine = "BLENDER_EEVEE"
    S.eevee.taa_render_samples = ARGS.samples

# world: a soft studio gradient (bright above, dark below) seen only in reflections; the film is transparent
W = bpy.data.worlds.new("studio"); S.world = W; W.use_nodes = True
wn, wl = W.node_tree.nodes, W.node_tree.links
for n in list(wn): wn.remove(n)
tc = wn.new("ShaderNodeTexCoord"); sep = wn.new("ShaderNodeSeparateXYZ"); ramp = wn.new("ShaderNodeValToRGB")
bg = wn.new("ShaderNodeBackground"); wo = wn.new("ShaderNodeOutputWorld")
wl.new(tc.outputs["Generated"], sep.inputs[0])
mr = wn.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = -1; mr.inputs["From Max"].default_value = 1
wl.new(sep.outputs["Z"], mr.inputs["Value"]); wl.new(mr.outputs["Result"], ramp.inputs["Fac"])
cr = ramp.color_ramp; cr.elements[0].position = 0.3; cr.elements[0].color = srgb("#6A6E74")
cr.elements[1].position = 0.78; cr.elements[1].color = srgb("#E2E5E8")
e = cr.elements.new(0.5); e.color = srgb("#A4A8AE")
wl.new(ramp.outputs["Color"], bg.inputs["Color"]); bg.inputs["Strength"].default_value = 0.45
wl.new(bg.outputs[0], wo.inputs["Surface"])

# ------------------------------------------------------------------ materials
def mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    return m, nt, out

def principled(nt, color, rough=0.5, metal=0.0, spec=0.5, **kw):
    p = nt.nodes.new("ShaderNodeBsdfPrincipled")
    p.inputs["Base Color"].default_value = srgb(color) if isinstance(color, str) else color
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    p.inputs["Specular IOR Level"].default_value = spec
    for k, v in kw.items(): p.inputs[k].default_value = v
    return p

def simple(name, color, rough=0.5, metal=0.0, spec=0.5):
    m, nt, out = mat(name)
    nt.links.new(principled(nt, color, rough, metal, spec).outputs[0], out.inputs["Surface"])
    return m

def sheet_glass():
    """3.2 mm tempered glass as a thin sheet: see-through (faint green-blue body tint) + Fresnel reflection with a cool AR tint."""
    m, nt, out = mat("glass"); N, L = nt.nodes, nt.links
    tr = N.new("ShaderNodeBsdfTransparent"); tr.inputs["Color"].default_value = srgb("#F3F8F6")
    gl = N.new("ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value = 0.025; gl.inputs["Color"].default_value = srgb("#DCE4F2")
    fr = N.new("ShaderNodeFresnel"); fr.inputs["IOR"].default_value = 1.52
    # thin sheet: no refraction, so a back face must not see total internal reflection; the top face carries both surfaces' share
    gm = N.new("ShaderNodeNewGeometry"); inv = N.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.inputs[0].default_value = 1.0
    L.new(gm.outputs["Backfacing"], inv.inputs[1])
    k2 = N.new("ShaderNodeMath"); k2.operation = "MULTIPLY"; k2.inputs[1].default_value = 1.15; L.new(fr.outputs[0], k2.inputs[0])
    fac = N.new("ShaderNodeMath"); fac.operation = "MULTIPLY"; fac.use_clamp = True; L.new(k2.outputs[0], fac.inputs[0]); L.new(inv.outputs[0], fac.inputs[1])
    mx = N.new("ShaderNodeMixShader")
    L.new(fac.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(gl.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], out.inputs["Surface"])
    return m

def glass_edge():
    m, nt, out = mat("glass_edge"); N, L = nt.nodes, nt.links
    tr = N.new("ShaderNodeBsdfTransparent"); tr.inputs["Color"].default_value = srgb("#7FB79A")
    p = principled(nt, "#3E7F62", rough=0.08, spec=0.6)
    mx = N.new("ShaderNodeMixShader"); mx.inputs[0].default_value = 0.6
    L.new(tr.outputs[0], mx.inputs[1]); L.new(p.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs["Surface"])
    return m

def sheet_eva():
    """0.45 mm EVA: milky translucent sheet (mostly see-through, a white scatter, a soft sheen)."""
    m, nt, out = mat("eva"); N, L = nt.nodes, nt.links
    tr = N.new("ShaderNodeBsdfTransparent"); tr.inputs["Color"].default_value = srgb("#F4F4F0")
    tl = N.new("ShaderNodeBsdfTranslucent"); tl.inputs["Color"].default_value = srgb("#F2F1EC")
    df = N.new("ShaderNodeBsdfDiffuse"); df.inputs["Color"].default_value = srgb("#F4F3EE")
    gl = N.new("ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value = 0.6
    m1 = N.new("ShaderNodeMixShader"); m1.inputs[0].default_value = 0.5
    L.new(tl.outputs[0], m1.inputs[1]); L.new(df.outputs[0], m1.inputs[2])
    m2 = N.new("ShaderNodeMixShader"); m2.inputs[0].default_value = 0.11          # 0.89 see-through
    L.new(tr.outputs[0], m2.inputs[1]); L.new(m1.outputs[0], m2.inputs[2])
    lw = N.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.25
    m3 = N.new("ShaderNodeMixShader")
    mm = N.new("ShaderNodeMath"); mm.operation = "MULTIPLY"; mm.inputs[1].default_value = 0.3
    gm = N.new("ShaderNodeNewGeometry"); inv = N.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.inputs[0].default_value = 1.0
    L.new(gm.outputs["Backfacing"], inv.inputs[1])
    mb = N.new("ShaderNodeMath"); mb.operation = "MULTIPLY"; L.new(mm.outputs[0], mb.inputs[0]); L.new(inv.outputs[0], mb.inputs[1])
    L.new(lw.outputs["Fresnel"], mm.inputs[0]); L.new(mb.outputs[0], m3.inputs[0])
    L.new(m2.outputs[0], m3.inputs[1]); L.new(gl.outputs[0], m3.inputs[2]); L.new(m3.outputs[0], out.inputs["Surface"])
    return m

def cell_mat():
    """Mono cell: dark blue SiNx AR coat whose thin-film colour depends on the view direction in the panel's own frame
    (tilt from the normal + azimuth to the cell texture), so it shifts as the panel turns; 9 silver busbars, fine fingers."""
    m, nt, out = mat("cell"); N, L = nt.nodes, nt.links
    def math_(op, a=None, b=None):
        n = N.new("ShaderNodeMath"); n.operation = op
        if a is not None: L.new(a, n.inputs[0])
        if b is not None:
            if isinstance(b, (int, float)): n.inputs[1].default_value = b
            else: L.new(b, n.inputs[1])
        return n
    geo = N.new("ShaderNodeNewGeometry")
    vt = N.new("ShaderNodeVectorTransform"); vt.vector_type = "VECTOR"; vt.convert_from = "WORLD"; vt.convert_to = "OBJECT"
    L.new(geo.outputs["Incoming"], vt.inputs[0])
    nrm = N.new("ShaderNodeVectorMath"); nrm.operation = "NORMALIZE"; L.new(vt.outputs[0], nrm.inputs[0])
    sx = N.new("ShaderNodeSeparateXYZ"); L.new(nrm.outputs[0], sx.inputs[0])
    tilt = math_("SUBTRACT"); tilt.inputs[0].default_value = 1.0; L.new(sx.outputs["Z"], tilt.inputs[1])      # 1 - cos(theta)
    az = math_("ARCTAN2", sx.outputs["Y"], sx.outputs["X"])
    az2 = math_("MULTIPLY", az.outputs[0], 4.0); azc = math_("COSINE", az2.outputs[0])   # the (100) pyramids are 4-fold
    tco = N.new("ShaderNodeTexCoord")                                       # wafers differ a little: a broad noise
    nz = N.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 1.6; nz.inputs["Detail"].default_value = 1.0
    L.new(tco.outputs["Object"], nz.inputs["Vector"])
    t1 = math_("MULTIPLY", tilt.outputs[0], 0.7)
    t2 = math_("MULTIPLY_ADD", azc.outputs[0]); t2.inputs[1].default_value = 0.17; t2.inputs[2].default_value = 0.0
    t3 = math_("MULTIPLY_ADD", nz.outputs["Fac"]); t3.inputs[1].default_value = 0.14; t3.inputs[2].default_value = -0.07
    s1 = math_("ADD", t1.outputs[0], t2.outputs[0]); s2 = math_("ADD", s1.outputs[0], t3.outputs[0])
    s3 = math_("ADD", s2.outputs[0], -0.02)
    ramp = N.new("ShaderNodeValToRGB"); L.new(s3.outputs[0], ramp.inputs["Fac"])
    cr = ramp.color_ramp; cr.interpolation = "EASE"
    stops = [(0.0, "#0B1433"), (0.2, PAL["deep"]), (0.36, PAL["indigo"]), (0.5, PAL["violet"]), (0.64, PAL["teal"]), (0.85, PAL["gold"])]
    cr.elements[0].position, cr.elements[0].color = stops[0][0], srgb(stops[0][1])
    cr.elements[1].position, cr.elements[1].color = stops[-1][0], srgb(stops[-1][1])
    for p_, c_ in stops[1:-1]:
        e = cr.elements.new(p_); e.color = srgb(c_)
    hsv = N.new("ShaderNodeHueSaturation"); hsv.inputs["Value"].default_value = 0.72; hsv.inputs["Saturation"].default_value = 1.15; L.new(ramp.outputs["Color"], hsv.inputs["Color"])
    wafer = principled(nt, "#000000", rough=0.38, spec=0.3)
    L.new(hsv.outputs["Color"], wafer.inputs["Base Color"])
    # busbars: NBUS lines along u (the string direction), ~1.1 mm wide; fingers across them, 2.4 mm pitch, 0.2 mm wide
    uv = N.new("ShaderNodeUVMap"); suv = N.new("ShaderNodeSeparateXYZ"); L.new(uv.outputs["UV"], suv.inputs[0])
    def lines(coord, count, half_w, soft):
        a = math_("MULTIPLY", coord, float(count)); f = math_("FRACT", a.outputs[0])
        d = math_("SUBTRACT", f.outputs[0], 0.5); ad = math_("ABSOLUTE", d.outputs[0])
        dm = math_("MULTIPLY", ad.outputs[0], CELL / count)
        mr_ = N.new("ShaderNodeMapRange"); mr_.interpolation_type = "SMOOTHSTEP"
        mr_.inputs["From Min"].default_value = half_w - soft; mr_.inputs["From Max"].default_value = half_w + soft
        mr_.inputs["To Min"].default_value = 1.0; mr_.inputs["To Max"].default_value = 0.0
        L.new(dm.outputs[0], mr_.inputs["Value"])
        return mr_.outputs["Result"]
    bus = lines(suv.outputs["Y"], NBUS, 0.0008, 0.00015)
    fing = lines(suv.outputs["X"], int(CELL / 0.0024), 0.0001, 0.00005)
    fm = math_("MULTIPLY", fing, 0.45)
    metal = math_("MAXIMUM", bus, fm.outputs[0])
    silver = principled(nt, "#D8DADC", rough=0.3, metal=1.0)
    mx = N.new("ShaderNodeMixShader"); L.new(metal.outputs[0], mx.inputs[0])
    L.new(wafer.outputs[0], mx.inputs[1]); L.new(silver.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs["Surface"])
    return m

M = {
    "glass": sheet_glass(), "glass_edge": glass_edge(), "eva": sheet_eva(), "cell": cell_mat(),
    "ribbon": simple("ribbon", "#BFC3C6", rough=0.35, metal=1.0),
    "backsheet": simple("backsheet", "#F3F3EF", rough=0.85, spec=0.3),
    "backsheet_edge": simple("backsheet_edge", "#E4E4DF", rough=0.85),
    "frame": simple("frame", "#D3D7DB", rough=0.3, metal=0.85),
    "jbox": simple("jbox", "#18191B", rough=0.45, spec=0.45),
    "cable": simple("cable", "#151617", rough=0.55, spec=0.4),
    "mc4": simple("mc4", "#1E1F21", rough=0.4, spec=0.5),
    "mc4_metal": simple("mc4_metal", "#B9B2A0", rough=0.3, metal=1.0),
}

# ------------------------------------------------------------------ geometry helpers
def new_obj(name, bm, mats, parent=None):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m_ in mats: me.materials.append(m_)
    ob = bpy.data.objects.new(name, me); S.collection.objects.link(ob)
    if parent: ob.parent = parent
    return ob

def slab(name, lx, ly, t, top_mat, side_mat=None):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * lx, v.co.y * ly, (v.co.z + 0.5) * t))
    bm.normal_update()
    for f in bm.faces:
        f.material_index = 0 if (abs(f.normal.z) > 0.5 or not side_mat) else 1
    return new_obj(name, bm, [top_mat] + ([side_mat] if side_mat else []))

def sheet(name, lx, ly, t, m_):
    """a 0.45 mm film as its top face only (its edge is 0.2 px on screen; one face = half the stochastic-alpha noise)"""
    bm = bmesh.new()
    bm.faces.new([bm.verts.new((sx * lx / 2, sy * ly / 2, t)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
    return new_obj(name, bm, [m_])

def empty(name, parent=None):
    e_ = bpy.data.objects.new(name, None); S.collection.objects.link(e_)
    if parent: e_.parent = parent
    return e_

# ------------------------------------------------------------------ the panel
ROOT = empty("stack")
Z_BACK = 0.0                                     # closed-panel heights (local z, metres)
Z_EVAB = Z_BACK + T_BACK
Z_CELL = Z_EVAB + T_EVA
Z_EVAF = Z_CELL + T_CELL
Z_GLASS = Z_EVAF + T_EVA
Z_TOP = Z_GLASS + T_GLASS                        # 4.58 mm laminate
CH_FLOOR = 0.0290                                # the frame's channel floor sits 29 mm above its foot
JB_H = 0.022

layers = {}
def layer(key, ob, z):
    holder = empty("L_" + key, ROOT); ob.parent = holder; ob.location.z = z; layers[key] = holder; return holder

layer("glass", slab("glass", LX, LY, T_GLASS, M["glass"], M["glass_edge"]), Z_GLASS)
layer("eva_front", sheet("eva_front", LX, LY, T_EVA, M["eva"]), Z_EVAF)
layer("eva_back", sheet("eva_back", LX, LY, T_EVA, M["eva"]), Z_EVAB)
layer("backsheet", slab("backsheet", LX, LY, T_BACK, M["backsheet"], M["backsheet_edge"]), Z_BACK)

def build_cells():
    """60 pseudo-square wafers, each its own 0..1 UV square (u along x = the string); bus ribbons at the string ends."""
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new("UVMap")
    gx = NX * CELL + (NX - 1) * CGAP; gy = NY * CELL + (NY - 1) * CGAP
    h, c = CELL / 2, CHAMF
    oct_ = [(-h + c, -h), (h - c, -h), (h, -h + c), (h, h - c), (h - c, h), (-h + c, h), (-h, h - c), (-h, -h + c)]
    for i in range(NX):
        for j in range(NY):
            cx = -gx / 2 + h + i * (CELL + CGAP); cy = -gy / 2 + h + j * (CELL + CGAP)
            f = bm.faces.new([bm.verts.new((cx + x, cy + y, T_CELL)) for x, y in oct_]); f.material_index = 0
            for lp in f.loops:
                lp[uvl].uv = ((lp.vert.co.x - cx) / CELL + 0.5, (lp.vert.co.y - cy) / CELL + 0.5)
    def strip(x0, x1, y0, y1, z):
        f = bm.faces.new([bm.verts.new(p) for p in ((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z))]); f.material_index = 1
        for lp in f.loops: lp[uvl].uv = (0, 0)
    for sx in (-1, 1):
        xe = sx * (gx / 2 + 0.012)
        strip(xe - 0.003, xe + 0.003, -gy / 2 + 0.01, gy / 2 - 0.01, T_CELL + 0.0002)      # 6 mm bus ribbon across the strings
        for j in range(NY):                                                             # each string's wires run out to it
            cy = -gy / 2 + h + j * (CELL + CGAP)
            for k in range(NBUS):
                yk = cy - h + (k + 0.5) * CELL / NBUS
                x0, x1 = (gx / 2, xe) if sx > 0 else (xe, -gx / 2)
                strip(x0, x1, yk - 0.0005, yk + 0.0005, T_CELL + 0.0001)
    for yk in (-0.11, -0.035, 0.035, 0.11):                                              # tails to the junction box
        strip(gx / 2 + 0.012, gx / 2 + 0.05, yk - 0.003, yk + 0.003, T_CELL + 0.0002)
    return new_obj("cells", bm, [M["cell"], M["ribbon"]])
layer("cells", build_cells(), Z_CELL)

# frame: one profile swept round the rectangle (each profile vertex becomes an inset rectangle, so the corners are mitred).
# (w inward from the outer wall, h up from the foot): foot flange, wall, the support under the laminate, the channel, the lip.
FRAME_PROFILE = [(0, 0), (0.025, 0), (0.025, 0.0016), (0.0095, 0.0016), (0.0095, 0.0274), (0.013, 0.0274), (0.013, 0.0290),
                 (0.0016, 0.0290), (0.0016, 0.0336), (0.013, 0.0336), (0.013, 0.0350), (0, 0.0350)]
def build_frame():
    bm = bmesh.new(); A, B = FL / 2, FW / 2
    loops = [[bm.verts.new((sx * (A - w), sy * (B - w), hh)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] for w, hh in FRAME_PROFILE]
    n = len(loops)
    for a in range(n):
        la, lb = loops[a], loops[(a + 1) % n]
        for k in range(4):
            bm.faces.new((la[k], la[(k + 1) % 4], lb[(k + 1) % 4], lb[k]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return new_obj("frame", bm, [M["frame"]])
layer("frame", build_frame(), Z_BACK - CH_FLOOR)

# junction box: under the backsheet near the +x short edge; its lid (with the three diode bumps) faces down
JB_X = FL / 2 - 0.075
CABLE_END = [(-0.17, 0.215, -0.04)]
def build_jbox():
    hold = empty("jbox_parts")
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * 0.085, v.co.y * 0.125, (v.co.z - 0.5) * JB_H))
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=0.003, segments=2, affect="EDGES")
    new_obj("jbox", bm, [M["jbox"]], hold)
    for k in (-1, 0, 1):
        bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=0.006, radius2=0.006, depth=0.075)
        bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "Y"))
        for v in bm.verts: v.co.z *= 0.5
        b = new_obj("diode%d" % k, bm, [M["jbox"]], hold); b.location = (0, k * 0.032, -JB_H)
    for sy in (-1, 1):
        cu = bpy.data.curves.new("cable", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.003; cu.bevel_resolution = 3
        sp = cu.splines.new("BEZIER")
        pts = [(0, sy * 0.0625, -0.011), (-0.01, sy * 0.12, -0.016), (-0.07, sy * 0.19, -0.03), (-0.17, sy * 0.215, -0.04)]
        sp.bezier_points.add(len(pts) - 1)
        for bp, p in zip(sp.bezier_points, pts):
            bp.co = p; bp.handle_left_type = bp.handle_right_type = "AUTO"
        cob = bpy.data.objects.new("cable", cu); S.collection.objects.link(cob); cob.parent = hold
        cu.materials.append(M["cable"])
        d = (Vector(pts[-1]) - Vector(pts[-2])).normalized()
        q = d.to_track_quat("Z", "Y")
        def cyl(r, length, off, m_, name):
            bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=20, radius1=r, radius2=r, depth=length)
            o = new_obj(name, bm, [m_], hold); o.rotation_mode = "QUATERNION"; o.rotation_quaternion = q
            o.location = Vector(pts[-1]) + d * (off + length / 2); return o
        cyl(0.0075, 0.050, 0.0, M["mc4"], "mc4_body")
        cyl(0.0100, 0.014, 0.012, M["mc4"], "mc4_nut")
        if sy > 0: cyl(0.0032, 0.012, 0.050, M["mc4_metal"], "mc4_pin")       # male: the contact pin shows
        else: cyl(0.0095, 0.016, 0.050, M["mc4"], "mc4_sleeve")              # female: the wider sleeve
    return hold
jb = build_jbox(); layer("jbox", jb, Z_BACK); jb.location.x = JB_X

for k_ in filter(None, os.environ.get("SP_HIDE", "").split(",")):     # debug: hide layers
    for o_ in layers[k_].children_recursive: o_.hide_render = True

# ------------------------------------------------------------------ motion
ORDER = ["jbox", "backsheet", "eva_back", "cells", "eva_front", "glass"]      # rise: the junction box stays, the rest lift apart
RISE = {"jbox": 0.0}
for i, k in enumerate(ORDER[1:]): RISE[k] = JB_GAP + i * GAP
RISE["frame"] = RISE["glass"]                                              # the frame stays round the glass
Z_MID = (RISE["glass"] + Z_TOP - JB_H) / 2                                 # the exploded stack is centred on the pivot

def ease_out(u): u = min(max(u, 0.0), 1.0); return 1 - (1 - u) ** 3
RANK = {"glass": 0, "frame": 0, "eva_front": 1, "cells": 2, "eva_back": 3, "backsheet": 4, "jbox": 5}
def rise_u(key, f):
    d0 = RANK[key] * 1.5                                                     # top layers lead by 1.5 frames each
    return ease_out((f - 1 - d0) / (F_RISE - 1 - d0))
def yaw(f):
    s = (f - F_RISE - 1) / (F_END - F_RISE - 1)                             # 0 at frame 37, 1 at frame 240, >1 in the handles
    s0 = 0.1
    if s <= 0: g = 0.0
    elif s < s0: g = s * s / (2 * s0) / (1 - s0 / 2)
    else: g = (s - s0 / 2) / (1 - s0 / 2)
    return math.radians(YAW0 + (YAW1 - YAW0) * g)

def pose(f):
    ROOT.rotation_euler = (0, 0, yaw(f))
    for k, h in layers.items():
        h.location.z = RISE[k] * rise_u(k, f) - Z_MID
for f in range(1, F_TOTAL + 1):
    pose(f)
    ROOT.keyframe_insert("rotation_euler", frame=f)
    for h in layers.values(): h.keyframe_insert("location", index=2, frame=f)

# ------------------------------------------------------------------ lights and camera
def look_at(ob, target, axis="-Z"):
    ob.rotation_euler = (Vector(target) - ob.location).to_track_quat(axis, "Y").to_euler()
def area(name, loc, size, energy, color="#FFFFFF", sy=None):
    ld = bpy.data.lights.new(name, "AREA"); ld.energy = energy; ld.color = srgb(color)[:3]
    ld.shape = "RECTANGLE"; ld.size = size; ld.size_y = sy or size
    ob = bpy.data.objects.new(name, ld); S.collection.objects.link(ob); ob.location = loc; look_at(ob, (0, 0, 0))
    return ob
area("key", (-2.6, -2.2, 3.6), 2.2, 800, "#FFFFFF")             # upper left, neutral
area("fill", (3.2, -1.8, 1.2), 3.0, 380, "#F7F8FF")            # soft fill, right
rim = area("rim", (0.5, 3.0, 4.8), 2.5, 160, "#FFFFFF")       # behind and high, separates the edges
rim.visible_glossy = False                                     # (it sits near the mirror direction: no big specular wash)
# a soft box seen only in reflections (an area light, so rough reflections are importance-sampled, no fireflies): the glass,
# frame and cells catch a long highlight behind the panel
sbx = area("softbox", (-0.6, 4.4, 2.4), 6.4, 10, "#FFFFFF", sy=0.8)
sbx.visible_diffuse = False; sbx.visible_transmission = False; sbx.visible_volume_scatter = False

cd = bpy.data.cameras.new("cam"); cd.lens = 70; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 24
CAM = bpy.data.objects.new("cam", cd); S.collection.objects.link(CAM); S.camera = CAM
def place_cam(dist):
    e_ = math.radians(ELEV)
    CAM.location = (0, -dist * math.cos(e_), dist * math.sin(e_))
    look_at(CAM, (0, 0, 0))
    bpy.context.view_layer.update()

def outline_pts(key):
    """the layer's four top corners (local, closed panel): -x-y, +x-y, +x+y, -x+y (+x = the junction-box end)"""
    if key == "jbox":
        return [Vector((JB_X + sx * 0.0425, sy * 0.0625, Z_BACK)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    hx, hy = (FL / 2, FW / 2) if key == "frame" else (LX / 2, LY / 2)
    z = {"glass": Z_TOP, "eva_front": Z_EVAF + T_EVA, "cells": Z_CELL + T_CELL, "eva_back": Z_EVAB + T_EVA,
         "backsheet": Z_BACK + T_BACK, "frame": Z_BACK - CH_FLOOR + 0.035}[key]
    return [Vector((sx * hx, sy * hy, z)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]

def world_pts(key, f, pts=None):
    R = Matrix.Rotation(yaw(f), 4, "Z")
    dz = RISE[key] * rise_u(key, f) - Z_MID
    return [R @ (p + Vector((0, 0, dz))) for p in (pts or outline_pts(key))]

def project(p):
    c = world_to_camera_view(S, CAM, p)
    return (c.x * RES[0], (1 - c.y) * RES[1])

# auto-framing: the union of every frame's silhouette fits the left part of the image (the right ~250 px of the 2x render
# stay clear for the labels drawn in code)
TARGET = (40, 80, RES[0] - 250, RES[1] - 80)
KEYS = ["glass", "eva_front", "cells", "eva_back", "backsheet", "frame", "jbox"]
JB_EXTRA = [Vector((JB_X - 0.24, sy * 0.24, Z_BACK - 0.05)) for sy in (-1, 1)] + [Vector((JB_X, sy * 0.0625, Z_BACK - JB_H)) for sy in (-1, 1)]
def silhouette_bounds():
    xs, ys = [], []
    for f in list(range(1, F_TOTAL + 1, 3)) + [F_TOTAL]:
        for k in KEYS:
            pts = world_pts(k, f) + (world_pts(k, f, JB_EXTRA) if k == "jbox" else [])
            if k == "frame": pts += world_pts(k, f, [p - Vector((0, 0, 0.035)) for p in outline_pts(k)])
            for p in pts:
                x, y = project(p); xs.append(x); ys.append(y)
    return min(xs), min(ys), max(xs), max(ys)
dist = 6.0
for it in range(6):
    place_cam(dist)
    x0, y0, x1, y1 = silhouette_bounds()
    dist *= max((x1 - x0) / (TARGET[2] - TARGET[0]), (y1 - y0) / (TARGET[3] - TARGET[1]))
place_cam(dist)
for it in range(3):                                   # sensor shift (fraction of the larger side) centres the bounds on the target
    x0, y0, x1, y1 = silhouette_bounds()
    cd.shift_x += ((x0 + x1) / 2 - (TARGET[0] + TARGET[2]) / 2) / max(RES)
    cd.shift_y -= ((y0 + y1) / 2 - (TARGET[1] + TARGET[3]) / 2) / max(RES)
    bpy.context.view_layer.update()
x0, y0, x1, y1 = silhouette_bounds()
print("FRAMING dist %.3f m  shift %.3f %.3f  bounds x %.0f-%.0f  y %.0f-%.0f" % (dist, cd.shift_x, cd.shift_y, x0, x1, y0, y1))

# ------------------------------------------------------------------ label json
def write_json():
    data = {"source": "tools/blender/solar_panel.py", "image": list(RES), "fps": 24, "frames_total": F_TOTAL,
            "rise_frames": [1, F_RISE], "turn": {"from_frame": F_RISE + 1, "to_frame": F_END, "deg": YAW1 - YAW0},
            "layers_top_to_bottom": KEYS,
            "note": "x, y in render px (1120 x 1200, y down), frame numbers 1-based as the PNG files. centre = projected centre of "
                    "the layer's top face; corners = its four top corners (local -x-y, +x-y, +x+y, -x+y; +x = junction-box end). "
                    "track[f][layer] = [centre, c0, c1, c2, c3] every track_step frames.",
            "frames": {}, "track_step": 4, "track": {}}
    for f in sorted(set([1, 120, 240, F_TOTAL] + list(range(1, F_TOTAL + 1, 4)))):
        rec = {}
        for k in KEYS:
            wp = world_pts(k, f)
            cs = [project(p) for p in wp]
            cx, cy = project(sum(wp, Vector()) / 4)
            rec[k] = {"centre": [round(cx, 1), round(cy, 1)], "corners": [[round(x, 1), round(y, 1)] for x, y in cs]}
        if f in (1, 120, 240): data["frames"][str(f)] = rec
        data["track"][str(f)] = {k: [rec[k]["centre"]] + rec[k]["corners"] for k in KEYS}
    os.makedirs(OUT, exist_ok=True)
    p = os.path.join(OUT, "solar_panel_layers.json")
    with open(p, "w") as fh: json.dump(data, fh, separators=(",", ":"))
    print("JSON", p)

# ------------------------------------------------------------------ go
def render_still(f, path):
    S.frame_set(f); S.render.filepath = path
    t = time.time(); bpy.ops.render.render(write_still=True)
    print("RENDER frame %d %.1f s -> %s" % (f, time.time() - t, path), flush=True)
if ARGS.json or ARGS.check or ARGS.frames:
    write_json()
if ARGS.check:
    render_still(120, os.path.join(OUT, "solar_panel_check.png"))
for f, p in (ARGS.still or []):
    render_still(int(f), p)
if ARGS.frames:
    d = os.path.join(OUT, "solar_panel"); os.makedirs(d, exist_ok=True)
    t0 = time.time()
    for f in range(ARGS.frames[0], ARGS.frames[1] + 1):
        p = os.path.join(d, "%04d.png" % f)
        if os.path.exists(p) and os.path.getsize(p) > 0: continue
        render_still(f, p)
    print("SEQUENCE done %.1f s" % (time.time() - t0))
