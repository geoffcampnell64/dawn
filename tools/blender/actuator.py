"""C2 actuator (L29 "the motors, gearboxes, batteries and sensors"): one humanoid / cobot joint actuator, exploded along its axis
while it turns slowly. Replaces the live three.js model in motion/src/sectionC/Actuator.tsx (review/notes_1214 note 2).

Everything is built in code (no downloads), in the mould of tools/blender/solar_panel.py. Full frame 1920 x 1080, transparent
background (played over black with <OffthreadVideo transparent> in Remotion; the labels are drawn in code and ride the parts
via the json track).

  blender -b --factory-startup -P tools/blender/actuator.py -- --check             # frame 72 -> assets/sectionC/actuator_check.png
  blender -b --factory-startup -P tools/blender/actuator.py -- --json              # assets/sectionC/actuator_layers.json only
  blender -b --factory-startup -P tools/blender/actuator.py -- --frames 1 122      # PNG sequence -> assets/sectionC/actuator/####.png
  options: --samples 20  --pct 100 (resolution %)  --out DIR  --still FRAME PATH  --blend PATH
  python3 tools/blender/actuator.py --alpha-fix assets/sectionC/actuator      # post step (motion-blur alpha), every frame
  ffmpeg -framerate 24 -i assets/sectionC/actuator/%04d.png -c:v prores_ks -profile:v 4444 -pix_fmt yuva444p10le assets/sectionC/actuator.mov

The part stack (real order, ~97 mm housing, strain-wave "cup" gear + frameless torque motor, as in humanoid and cobot joints):
  output flange (6 M3 cap screws) -> cross-roller bearing (inner ring + 40 crossed rollers | outer ring) -> flexspline cup
  (200 teeth, thin wall + diaphragm) -> circular spline (202 internal teeth, 12 bolt holes) -> wave generator (elliptical cam
  + thin flexible ball bearing) -> finned aluminium housing -> frameless motor: 36-slot stator with concentrated copper coils,
  42-magnet rotor on the hollow shaft -> absolute encoder disc (optical, Gray-code tracks + incremental track) -> encoder PCB
  (read head on the disc side; MCU, passives, connector) -> rear cover (connector, 6 M3 cap screws).
  A 21700 Li-ion cell lies apart (the pack is in the torso, not in the joint).
Honest liberties: the wave generator's ellipse is drawn x4 (true radial flex ~ one module, 0.27 mm) so it reads; the input
chain (wave generator, rotor, encoder disc) turns slowly (0.15 rev/s; a real joint motor runs 30-50 rev/s).
Motion (24 fps, shot = 110 frames + 12 handles): hold to 0.2 s; the motor half opens to the right (0.2-1.75 s), the gear half
to the left (0.45-2.05 s), outer parts first; the cell slides in 1.0-2.0 s; a slow spread continues to the end. The assembly
turns 10 deg about the vertical; the camera eases back as the stack opens.
"""
import math, os, sys, json, time, argparse


def alpha_fix(src, dst):
    """Cycles denoises colour but not alpha; motion-blurred edges get speckled alpha at 32 samples. Smooth alpha only inside
    broad semi-transparent areas (thin anti-aliased edges stay sharp), premultiplied-correct (as solar_panel.py)."""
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
from mathutils import Vector, Matrix, Euler
from bpy_extras.object_utils import world_to_camera_view

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ap = argparse.ArgumentParser(prog="actuator.py")
ap.add_argument("--check", action="store_true")
ap.add_argument("--json", action="store_true")
ap.add_argument("--frames", nargs=2, type=int)
ap.add_argument("--still", nargs=2, action="append", metavar=("FRAME", "PATH"))
ap.add_argument("--samples", type=int, default=20)
ap.add_argument("--pct", type=int, default=100)
ap.add_argument("--out", default=None)
ap.add_argument("--blend", default=None, help="save the scene to this .blend (debug)")
ARGS = ap.parse_args(argv)
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = ARGS.out or os.path.join(REPO, "assets", "sectionC")

# ------------------------------------------------------------------ constants
TAU, MM, D2R = 2 * math.pi, 0.001, math.pi / 180
RES = (1920, 1080)
FPS, F_SHOT, F_TOTAL = 24, 110, 122             # the shot is 4.58 s in the cut (L29 "the" -> "and"); +12 handle frames
CHECK_FRAME = 72
E_WG = 1.1                                       # wave-generator ellipse, mm (x4 the true ~0.27 mm flex)
SPIN = 0.15                                      # input chain, rev/s (slowed)
YAW0, YAW1 = 24.0, 34.0                          # angle of the axis out of the picture plane (rear end toward camera), deg
ELEV = 15.0
LENS = 70.0
TARGET = (150, 280, 1770, 840)                   # the opened stack fits this box (px); labels above and below, caption top right


def srgb(h, a=1.0):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    lin = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return (*lin, a)


# ------------------------------------------------------------------ scene
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
S.unit_settings.system = "METRIC"
S.render.fps = FPS
S.frame_start, S.frame_end = 1, F_TOTAL
S.render.resolution_x, S.render.resolution_y = RES
S.render.resolution_percentage = ARGS.pct
S.render.film_transparent = True
S.render.image_settings.file_format = "PNG"
S.render.image_settings.color_mode = "RGBA"
S.render.image_settings.color_depth = "8"
S.render.image_settings.compression = 15
S.view_settings.view_transform = "AgX"
S.view_settings.look = "AgX - Medium High Contrast"
S.view_settings.exposure = 0.0
S.render.engine = "CYCLES"
cy = S.cycles
cy.device = "CPU"
cy.samples = ARGS.samples
cy.use_adaptive_sampling = True
cy.adaptive_threshold = 0.02
cy.use_denoising = True
cy.denoiser = "OPENIMAGEDENOISE"
cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces = 8, 2, 4
cy.transmission_bounces, cy.transparent_max_bounces, cy.volume_bounces = 2, 8, 0
cy.caustics_reflective = cy.caustics_refractive = False
cy.blur_glossy = 1.0
S.render.use_persistent_data = True
S.render.use_motion_blur = True
S.render.motion_blur_shutter = 0.5

# world: a dark studio seen only in reflections (film transparent): a soft bright band overhead, near black below
W = bpy.data.worlds.new("studio"); S.world = W; W.use_nodes = True
wn, wl = W.node_tree.nodes, W.node_tree.links
for n in list(wn): wn.remove(n)
tc = wn.new("ShaderNodeTexCoord"); sep = wn.new("ShaderNodeSeparateXYZ"); ramp = wn.new("ShaderNodeValToRGB")
bg = wn.new("ShaderNodeBackground"); wo = wn.new("ShaderNodeOutputWorld")
wl.new(tc.outputs["Generated"], sep.inputs[0])
mr = wn.new("ShaderNodeMapRange"); mr.inputs["From Min"].default_value = -1; mr.inputs["From Max"].default_value = 1
wl.new(sep.outputs["Z"], mr.inputs["Value"]); wl.new(mr.outputs["Result"], ramp.inputs["Fac"])
cr = ramp.color_ramp; cr.elements[0].position = 0.35; cr.elements[0].color = srgb("#050607")
cr.elements[1].position = 0.9; cr.elements[1].color = srgb("#9AA2AA")
e = cr.elements.new(0.6); e.color = srgb("#2A2F35")
wl.new(ramp.outputs["Color"], bg.inputs["Color"]); bg.inputs["Strength"].default_value = 0.5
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


class NB:
    """tiny node-graph helper for the procedural shaders"""
    def __init__(self, nt): self.nt, self.N, self.L = nt, nt.nodes, nt.links
    def m(self, op, a=None, b=None, c=None, clamp=False):
        n = self.N.new("ShaderNodeMath"); n.operation = op; n.use_clamp = clamp
        for i, x in enumerate((a, b, c)):
            if x is None: continue
            if isinstance(x, (int, float)): n.inputs[i].default_value = x
            else: self.L.new(x, n.inputs[i])
        return n.outputs[0]
    def obj_xyz(self):
        tc_ = self.N.new("ShaderNodeTexCoord"); s = self.N.new("ShaderNodeSeparateXYZ"); self.L.new(tc_.outputs["Object"], s.inputs[0])
        return s.outputs["X"], s.outputs["Y"], s.outputs["Z"]
    def bump(self, height, strength, dist):
        b = self.N.new("ShaderNodeBump"); b.inputs["Strength"].default_value = strength; b.inputs["Distance"].default_value = dist
        self.L.new(height, b.inputs["Height"]); return b.outputs["Normal"]


def turned(name, color, rough, metal=1.0, aniso=0.5, spec=0.5, coat=0.0):
    """machined (turned) metal: anisotropic highlight running round the part's axis (object Z)"""
    m, nt, out = mat(name)
    p = principled(nt, color, rough, metal, spec)
    p.inputs["Anisotropic"].default_value = aniso
    if coat: p.inputs["Coat Weight"].default_value = coat; p.inputs["Coat Roughness"].default_value = 0.25
    tg = nt.nodes.new("ShaderNodeTangent"); tg.direction_type = "RADIAL"; tg.axis = "Z"
    nt.links.new(tg.outputs[0], p.inputs["Tangent"])
    nt.links.new(p.outputs[0], out.inputs["Surface"])
    return m


def simple(name, color, rough=0.5, metal=0.0, spec=0.5, coat=0.0):
    m, nt, out = mat(name)
    p = principled(nt, color, rough, metal, spec)
    if coat: p.inputs["Coat Weight"].default_value = coat; p.inputs["Coat Roughness"].default_value = 0.15
    nt.links.new(p.outputs[0], out.inputs["Surface"])
    return m


def lamination():
    """stator stack: electrical steel, 0.5 mm laminations read as fine lines along the axis"""
    m, nt, out = mat("lamination"); b = NB(nt)
    x, y, z = b.obj_xyz()
    s = b.m("SINE", b.m("MULTIPLY", z, TAU / (0.7 * MM)))
    p = principled(nt, "#5A6068", 0.42, 0.9)
    nt.links.new(b.bump(b.m("ABSOLUTE", s), 0.25, 0.0002), p.inputs["Normal"])
    nt.links.new(p.outputs[0], out.inputs["Surface"]); return m


def copper():
    """enamelled magnet wire: copper under an amber varnish; the turns show as a fine grid (UV: across x radial)"""
    m, nt, out = mat("copper"); b = NB(nt)
    uv = nt.nodes.new("ShaderNodeUVMap"); s = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(uv.outputs["UV"], s.inputs[0])
    h = b.m("ADD", b.m("ABSOLUTE", b.m("SINE", b.m("MULTIPLY", s.outputs["X"], math.pi * 3))),
            b.m("ABSOLUTE", b.m("SINE", b.m("MULTIPLY", s.outputs["Y"], math.pi * 11))))
    p = principled(nt, "#C8743F", 0.3, 1.0)
    p.inputs["Coat Weight"].default_value = 0.6; p.inputs["Coat Roughness"].default_value = 0.12
    p.inputs["Coat Tint"].default_value = srgb("#F2C48A")
    nt.links.new(b.bump(h, 0.5, 0.0003), p.inputs["Normal"])
    nt.links.new(p.outputs[0], out.inputs["Surface"]); return m


def screw_mat():
    """black-oxide cap screw; the thread (0.5 mm pitch) as a bump on the shank only (object z > 3 mm)"""
    m, nt, out = mat("screw"); b = NB(nt)
    x, y, z = b.obj_xyz()
    th = b.m("ABSOLUTE", b.m("SINE", b.m("MULTIPLY", z, TAU / (0.5 * MM))))
    mask = b.m("GREATER_THAN", z, 3.05 * MM)
    p = principled(nt, "#2B2D30", 0.34, 0.85)
    nt.links.new(b.bump(b.m("MULTIPLY", th, mask), 0.6, 0.0002), p.inputs["Normal"])
    nt.links.new(p.outputs[0], out.inputs["Surface"]); return m


def encoder_disc():
    """optical absolute encoder disc (chrome on glass): outer incremental track (180 lines), 6 Gray-code tracks inside"""
    m, nt, out = mat("encoder"); b = NB(nt)
    x, y, z = b.obj_xyz()
    r = b.m("MULTIPLY", b.m("SQRT", b.m("ADD", b.m("MULTIPLY", x, x), b.m("MULTIPLY", y, y))), 1 / MM)    # mm
    t = b.m("ADD", b.m("DIVIDE", b.m("ARCTAN2", y, x), TAU), 0.5)                                       # 0..1 round the disc
    band = lambda r0, r1: b.m("MULTIPLY", b.m("GREATER_THAN", r, r0), b.m("LESS_THAN", r, r1))
    inc = b.m("MULTIPLY", band(23.6, 25.4), b.m("LESS_THAN", b.m("FRACT", b.m("MULTIPLY", t, 180)), 0.5))
    code = None
    for k in range(6):                                   # Gray code: track k is a square wave of period 2^-(k+1), shifted 1/4
        r0 = 22.6 - k * 1.0
        bit = b.m("LESS_THAN", b.m("FRACT", b.m("ADD", b.m("MULTIPLY", t, 2 ** k), 0.25 if k else 0.0)), 0.5)
        tr = b.m("MULTIPLY", band(r0, r0 + 0.75), bit)
        code = tr if code is None else b.m("MAXIMUM", code, tr)
    ring = band(25.7, 25.95)
    chrome_mask = b.m("MAXIMUM", b.m("MAXIMUM", inc, code), ring)
    glass = principled(nt, "#10171D", 0.12, 0.0, 0.5)
    chrome = principled(nt, "#D5DAE0", 0.24, 1.0)
    mx = nt.nodes.new("ShaderNodeMixShader"); nt.links.new(chrome_mask, mx.inputs[0])
    nt.links.new(glass.outputs[0], mx.inputs[1]); nt.links.new(chrome.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs["Surface"]); return m


M = {
    "housing": turned("housing", "#4A4F57", 0.36, 1.0, 0.55),          # graphite hard-anodised aluminium, turned fins
    "alu": turned("alu", "#BAC0C6", 0.3, 1.0, 0.6),                    # clear-anodised aluminium (output flange, hubs)
    "steel": turned("steel", "#A8ADB3", 0.2, 1.0, 0.45),               # ground bearing / gear steel
    "steel_b": simple("steel_b", "#CDD1D5", 0.12, 1.0),                # rollers, balls
    "oxide": turned("oxide", "#2C2F33", 0.33, 0.85, 0.3),              # black-oxide steel (rotor back iron, cam)
    "lam": lamination(),
    "copper": copper(),
    "magnet": simple("magnet", "#C3C6C9", 0.2, 1.0),                   # nickel-plated NdFeB
    "screw": screw_mat(),
    "enc": encoder_disc(),
    "pcb": simple("pcb", "#0E3A28", 0.33, 0.0, 0.3),         # solder mask, dark green
    "fr4": simple("fr4", "#6F6A52", 0.6),
    "gold": simple("gold", "#E2B25A", 0.22, 1.0),
    "chip": simple("chip", "#121315", 0.5, 0.0, 0.4),
    "cap": simple("cap", "#9C8566", 0.5, 0.0, 0.4),
    "plastic": simple("plastic", "#E7E1CF", 0.5),                      # connector housing (JST style)
    "black": simple("black", "#141518", 0.45),
    "wrap": simple("wrap", "#1D3350", 0.32, 0.0, 0.5, coat=0.7),       # 21700 cell, PVC wrap
    "nickel": turned("nickel", "#B7BBBF", 0.36, 1.0, 0.3),
    "insul": simple("insul", "#9EA4A6", 0.5),
}


# ------------------------------------------------------------------ geometry helpers (all dimensions in mm, axis = local Z)
def new_obj(name, bm, mats, parent=None, sharp=32.0):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for m_ in mats: me.materials.append(M[m_] if isinstance(m_, str) else m_)
    me.shade_smooth()
    if sharp: me.set_sharp_from_angle(angle=math.radians(sharp))
    ob = bpy.data.objects.new(name, me); S.collection.objects.link(ob)
    if parent: ob.parent = parent
    return ob


def empty(name, parent=None):
    ob = bpy.data.objects.new(name, None); S.collection.objects.link(ob)
    if parent: ob.parent = parent
    return ob


def lathe(name, prof, mats, parent=None, segs=192, sharp=32.0):
    """revolve a closed (r, z[, material index]) polygon about Z"""
    bm = bmesh.new(); n = len(prof); rings = []
    for k in range(segs):
        a = TAU * k / segs; c, s = math.cos(a), math.sin(a)
        rings.append([bm.verts.new((p[0] * c * MM, p[0] * s * MM, p[1] * MM)) for p in prof])
    for k in range(segs):
        A, B = rings[k], rings[(k + 1) % segs]
        for i in range(n):
            j = (i + 1) % n
            f = bm.faces.new((A[i], A[j], B[j], B[i]))
            f.material_index = prof[i][2] if len(prof[i]) > 2 else 0
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-7)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return new_obj(name, bm, mats, parent, sharp)


def ring_bm(bm, th, ro, ri, z0, z1, closed=True, mi=0):
    """an extruded ring between two star-shaped profiles sampled at the same angles th (radii ro outside, ri inside)"""
    n = len(th)
    P = lambda r, a, z: bm.verts.new((r * math.cos(a) * MM, r * math.sin(a) * MM, z * MM))
    O0 = [P(ro[i], th[i], z0) for i in range(n)]; O1 = [P(ro[i], th[i], z1) for i in range(n)]
    I0 = [P(ri[i], th[i], z0) for i in range(n)]; I1 = [P(ri[i], th[i], z1) for i in range(n)]
    fs = []
    for i in range(n if closed else n - 1):
        j = (i + 1) % n
        fs += [bm.faces.new((O1[i], O1[j], I1[j], I1[i])), bm.faces.new((O0[i], I0[i], I0[j], O0[j])),
               bm.faces.new((O0[i], O0[j], O1[j], O1[i])), bm.faces.new((I0[i], I1[i], I1[j], I0[j]))]
    if not closed:
        fs += [bm.faces.new((O0[0], O1[0], I1[0], I0[0])), bm.faces.new((O0[-1], I0[-1], I1[-1], O1[-1]))]
    for f in fs: f.material_index = mi
    return fs


def ring_obj(name, th, ro, ri, z0, z1, mats, parent=None, sharp=32.0):
    bm = bmesh.new(); ring_bm(bm, th, ro, ri, z0, z1)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return new_obj(name, bm, mats, parent, sharp)


def teeth(N, r_root, r_tip, phase=0.0):
    """trapezoid gear teeth as (angles, radii): root land, flank, tip land, flank"""
    th, r = [], []
    for k in range(N):
        base = phase + TAU * k / N
        for fr, rr in ((0.0, r_root), (0.17, r_root), (0.36, r_tip), (0.64, r_tip), (0.83, r_root)):
            th.append(base + fr * TAU / N); r.append(rr)
    return th, r


def circle_samples(n): return [TAU * i / n for i in range(n)]


def cyl_bm(bm, r, z0, z1, x=0.0, y=0.0, segs=24, hexagon=False):
    ret = bmesh.ops.create_cone(bm, cap_ends=True, segments=6 if hexagon else segs, radius1=r * MM, radius2=r * MM, depth=(z1 - z0) * MM)
    bmesh.ops.translate(bm, verts=ret["verts"], vec=(x * MM, y * MM, (z0 + z1) / 2 * MM))
    return ret


def drill(ob, holes):
    """boolean-subtract cylinders: holes = [(x, y, r, z0, z1)] in mm"""
    bm = bmesh.new()
    for h in holes: cyl_bm(bm, h[2], h[3], h[4], h[0], h[1], segs=h[5] if len(h) > 5 else 24)
    cme = bpy.data.meshes.new(ob.name + "_cut"); bm.to_mesh(cme); bm.free()
    cut = bpy.data.objects.new(ob.name + "_cut", cme); S.collection.objects.link(cut)
    cut.parent = ob.parent; cut.matrix_parent_inverse = ob.matrix_parent_inverse.copy(); cut.location = ob.location; cut.rotation_euler = ob.rotation_euler
    md = ob.modifiers.new("drill", "BOOLEAN"); md.operation = "DIFFERENCE"; md.solver = "EXACT"; md.object = cut
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    ob.modifiers.remove(md); old = ob.data; ob.data = me
    bpy.data.meshes.remove(old); bpy.data.objects.remove(cut); bpy.data.meshes.remove(cme)
    me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(32))
    return ob


def polar(R, n, a0=0.0, skip=()):
    return [(R * math.cos(a0 + TAU * i / n), R * math.sin(a0 + TAU * i / n)) for i in range(n) if i not in skip]


def box_obj(name, sx, sy, sz, x, y, z, rot, mat_, parent):
    """a box (mm) standing on z (its base), centred on (x, y), turned by rot about Z"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * sx * MM, v.co.y * sy * MM, (v.co.z + 0.5) * sz * MM))
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(rot, 3, "Z"))
    bmesh.ops.translate(bm, verts=bm.verts, vec=(x * MM, y * MM, z * MM))
    ob = new_obj(name, bm, [mat_], parent, sharp=30)
    md = ob.modifiers.new("bevel", "BEVEL"); md.width = min(sx, sy, sz) * 0.12 * MM; md.segments = 2; md.limit_method = "ANGLE"
    return ob


# ------------------------------------------------------------------ the rig: TURN (yaw) -> AX (axis to +X) -> groups
TURN = empty("turn")
AX = empty("axis", TURN); AX.rotation_euler = (0, math.pi / 2, 0)       # local +Z (toward the rear) -> world +X
G, SPINNER, EXT = {}, {}, {}                     # group empties, their spinning children, axial extents (zmin, zmax, rmax)
ORDER = ["scr_out", "out", "brg_in", "brg_out", "fs", "cs", "wg", "hous", "stator", "rotor", "enc", "pcb", "cover", "scr_cov"]
for k in ORDER:
    G[k] = empty("g_" + k, AX); SPINNER[k] = empty("s_" + k, G[k])
P = SPINNER

# --- screws: M3 x 16 socket-head cap screw, head (5.5 x 3) from z 0 to 3, shank z 3..17, 2.5 mm hex socket in the head top (z 0)
def screw_mesh():
    prof = [(0.01, 0.0), (1.2, 0.0), (2.5, 0.0), (2.75, 0.25), (2.75, 2.8), (2.55, 3.0), (1.5, 3.0), (1.5, 16.6), (1.2, 17.0), (0.01, 17.0)]
    ob = lathe("screw_src", prof, ["screw"], None, segs=40, sharp=40)
    drill(ob, [(0, 0, 1.44, -1.0, 1.6, 6)])
    return ob.data
SCREW = screw_mesh(); bpy.data.objects.remove(bpy.data.objects["screw_src"])


def screw(name, parent, x, y, z, flip=False):
    ob = bpy.data.objects.new(name, SCREW); S.collection.objects.link(ob); ob.parent = parent
    ob.location = (x * MM, y * MM, z * MM)
    if flip: ob.rotation_euler = (math.pi, 0, 0)
    return ob

# --- output flange (clear-anodised aluminium): z 0..9, bore r 8, 12 x M4 load holes on r 27, 6 counterbored screw holes on r 12.5
o = lathe("out_flange", [(8, 0.5), (8.5, 0), (32.4, 0), (33, 0.6), (33, 6.4), (32.4, 7), (20.4, 7), (20, 7.4), (20, 8.6), (19.6, 9), (8.5, 9), (8, 8.5)], ["alu"], P["out"], segs=256)
drill(o, [(x, y, 1.7, -1, 10) for x, y in polar(27, 12, TAU / 24)] + [(x, y, 1.7, -1, 10) for x, y in polar(12.5, 6)]
      + [(x, y, 3.05, -1, 3.2) for x, y in polar(12.5, 6)] + [(x, y, 1.5, -1, 10, 16) for x, y in polar(22.5, 2, 0.4)])
EXT["out"] = (0, 9, 33)
for i, (x, y) in enumerate(polar(12.5, 6)): screw("scr_o%d" % i, P["scr_out"], x, y, 0.2)
EXT["scr_out"] = (0.2, 17.2, 15.3)

# --- cross-roller bearing: inner ring (turns with the output) + 40 crossed rollers | outer ring (bolted to the housing)
lathe("brg_inner", [(21, 8.4), (21.4, 8), (29.2, 8), (29.6, 8.4), (29.6, 12), (27.6, 14), (29.6, 16), (29.6, 19.6), (29.2, 20), (21.4, 20), (21, 19.6)], ["steel"], P["brg_in"], segs=192)
def roller_mesh():
    ob = lathe("roller_src", [(0.01, -1.8), (1.5, -1.8), (1.8, -1.5), (1.8, 1.5), (1.5, 1.8), (0.01, 1.8)], ["steel_b"], None, segs=20, sharp=40)
    me = ob.data; bpy.data.objects.remove(ob); return me
ROLLER = roller_mesh()
for i in range(40):
    a = TAU * i / 40
    rb = bpy.data.objects.new("roller%d" % i, ROLLER); S.collection.objects.link(rb); rb.parent = P["brg_in"]
    rb.location = (30.4 * math.cos(a) * MM, 30.4 * math.sin(a) * MM, 14 * MM)
    # roller axis in the plane of the axis and the radius, at +-45 deg (crossed)
    rad, ax = Vector((math.cos(a), math.sin(a), 0)), Vector((0, 0, 1))
    d = (rad + ax * (1 if i % 2 else -1)).normalized()
    rb.rotation_mode = "QUATERNION"; rb.rotation_quaternion = d.to_track_quat("Z", "X")
EXT["brg_in"] = (8, 20, 32.2)
ob = lathe("brg_outer", [(31.6, 8.4), (32, 8), (41.6, 8), (42, 8.4), (42, 19.6), (41.6, 20), (32, 20), (31.6, 19.6), (31.6, 16), (33.6, 14), (31.6, 12)], ["steel"], P["brg_out"], segs=192)
drill(ob, [(x, y, 1.7, 7, 21) for x, y in polar(38, 12, TAU / 24)])
EXT["brg_out"] = (8, 20, 42)

# --- flexspline cup: hub + diaphragm + thin wall (lathe), 200-tooth rim (z 30..37), 6 tapped holes in the hub
ob = lathe("fs_cup", [(8, 12.4), (8.4, 12), (14.6, 12), (15, 12.4), (15, 14.2), (16, 15.0), (24.8, 15.0), (25.8, 15.6), (26.2, 16.8), (26.2, 30.2),
                      (25.6, 30.2), (25.6, 17.2), (25.0, 16.3), (24.4, 15.8), (16, 15.8), (15.2, 16.6), (14.6, 17), (8.4, 17), (8, 16.6)], ["steel"], P["fs"], segs=256)
drill(ob, [(x, y, 1.25, 11, 18) for x, y in polar(12.5, 6)])
th, rt = teeth(200, 26.7, 27.25)
ring_obj("fs_teeth", th, rt, [25.6] * len(th), 30, 37, ["steel"], P["fs"])
EXT["fs"] = (12, 37, 27.25)

# --- circular spline: 202 internal teeth, 12 bolt holes (fixed to the housing)
th, rt = teeth(202, 27.6, 27.05, phase=TAU / 404)
cs = ring_obj("cs_ring", th, [36.0] * len(th), rt, 29, 39, ["steel"], P["cs"])
drill(cs, [(x, y, 1.7, 28, 40) for x, y in polar(32.6, 12, TAU / 24)])
lathe("cs_chamfer", [(35.4, 28.98), (36.02, 28.98), (36.02, 39.02), (35.4, 39.02), (35.4, 38.6), (35.6, 38.6), (35.6, 29.4), (35.4, 29.4)], ["steel"], P["cs"], segs=192)
EXT["cs"] = (29, 39, 36)

# --- wave generator: elliptical cam (black oxide, 6 lightening holes) + thin flexible ball bearing + hub
ell = lambda r: [r + E_WG * math.cos(2 * a) for a in circle_samples(256)]
th = circle_samples(256)
cam = ring_obj("wg_cam", th, ell(21.0), [9.6] * 256, 30, 37, ["oxide"], P["wg"])
drill(cam, [(x, y, 2.5, 29, 38) for x, y in polar(15.5, 6)])
ring_obj("wg_inner_race", th, ell(22.4), ell(21.02), 30.6, 36.4, ["steel"], P["wg"])
ring_obj("wg_outer_race", th, ell(25.1), ell(24.2), 30.6, 36.4, ["steel"], P["wg"])
bm = bmesh.new()
for i in range(30):
    a = TAU * i / 30; r = 23.3 + E_WG * math.cos(2 * a)
    ret = bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=1.45 * MM)
    bmesh.ops.translate(bm, verts=ret["verts"], vec=(r * math.cos(a) * MM, r * math.sin(a) * MM, 33.5 * MM))
new_obj("wg_balls", bm, ["steel_b"], P["wg"], sharp=0)
lathe("wg_hub", [(9.6, 36.6), (13, 36.6), (13, 40.6), (12.6, 41), (10, 41), (9.6, 40.6)], ["steel"], P["wg"], segs=96)
EXT["wg"] = (30, 41, 26.2)

# --- housing: graphite-anodised aluminium, 13 turned fins, CS seat (r 36.2) and stator bore (r 40), 6 tapped holes in the rear face
prof = [(36.6, 20), (48.1, 20), (48.5, 20.4), (48.5, 23.6), (48.1, 24), (44.8, 24)]
z = 24.0
for i in range(13):
    z += 2.2
    prof += [(44.8, z), (47.75, z), (48.0, z + 0.25), (48.0, z + 1.35), (47.75, z + 1.6), (44.8, z + 1.6)]
    z += 1.6
z += 2.2
prof += [(44.8, z), (48.1, z), (48.5, z + 0.4), (48.5, 79.6), (48.1, 80), (40.4, 80), (40, 79.6), (40, 39.5), (36.2, 39.5), (36.2, 20.4)]
hs = lathe("housing", prof, ["housing"], P["hous"], segs=256)
drill(hs, [(x, y, 1.25, 72, 81) for x, y in polar(44.2, 6, TAU / 12)])
# cable exit boss on top (local -X is up): a machined block on the rear band with the motor-lead gland
bx = box_obj("housing_boss", 8, 14, 4.0, 0, 0, 0, 0, "housing", P["hous"])
bx.location = (-47.6 * MM, 0, 75.8 * MM); bx.rotation_euler = (0, -math.pi / 2, 0)
gl = lathe("gland", [(0.01, 0), (3.2, 0), (3.2, 2.2), (2.6, 2.6), (2.0, 2.6), (2.0, 7.0), (0.01, 7.0)], ["black"], P["hous"], segs=32)
gl.location = (-51.4 * MM, 0, 75.8 * MM); gl.rotation_euler = (0, -math.pi / 2, 0)
EXT["hous"] = (20, 80, 48.5)

# --- stator: 36 straight teeth (bore r 28.6), back iron to r 40, stack z 42..60; concentrated copper coil round every tooth
th, ri = teeth(36, 35.5, 28.6, phase=-0.5 * TAU / 36)
ring_obj("stator_core", th, [40.0] * len(th), ri, 42, 60, ["lam"], P["stator"], sharp=30)
def coils():
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new()
    a_in, b_in, rc_in, t = 1.55, 9.25, 0.45, 1.12          # inner loop half sizes (tangential, axial), corner radius, coil build
    r0, r1, zc, K = 29.7, 35.2, 51.0, 6
    def loop(a, b, rc):
        pts = []
        for cx, cy, a0 in ((a - rc, b - rc, 0), (-(a - rc), b - rc, 90), (-(a - rc), -(b - rc), 180), (a - rc, -(b - rc), 270)):
            for j in range(K + 1):
                ang = math.radians(a0 + 90 * j / K); pts.append((cx + rc * math.cos(ang), cy + rc * math.sin(ang)))
        return pts
    Li, Lo = loop(a_in, b_in, rc_in), loop(a_in + t, b_in + t, rc_in + t)
    n = len(Li)
    for k in range(36):
        ang = TAU * k / 36
        tang, rad, ax = Vector((-math.sin(ang), math.cos(ang), 0)), Vector((math.cos(ang), math.sin(ang), 0)), Vector((0, 0, 1))
        V = lambda p, r: bm.verts.new(((tang * p[0] + ax * (p[1] + zc) + rad * r) * MM))
        I0 = [V(p, r0) for p in Li]; I1 = [V(p, r1) for p in Li]; O0 = [V(p, r0) for p in Lo]; O1 = [V(p, r1) for p in Lo]
        for i in range(n):
            j = (i + 1) % n
            for quad, uvs in (((O0[i], O0[j], I0[j], I0[i]), ((1, 0), (1, 0), (0, 0), (0, 0))),          # inner (bore side) face: across
                              ((I1[i], I1[j], O1[j], O1[i]), ((0, 1), (0, 1), (1, 1), (1, 1))),          # outer face
                              ((O1[i], O1[j], O0[j], O0[i]), ((1, 1), (1, 1), (1, 0), (1, 0))),          # outside of the loop: radial
                              ((I0[i], I0[j], I1[j], I1[i]), ((0, 0), (0, 0), (0, 1), (0, 1)))):
                f = bm.faces.new(quad)
                for lp, uv in zip(f.loops, uvs): lp[uvl].uv = uv
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return new_obj("coils", bm, ["copper"], P["stator"], sharp=50)
coils()
EXT["stator"] = (40.6, 61.4, 40)

# --- rotor: black-oxide back iron, 42 nickel-plated arc magnets, aluminium web (6 lightening holes), hollow steel shaft
lathe("rotor_iron", [(22.4, 42.4), (22.8, 42), (25.7, 42), (25.7, 60), (22.8, 60), (22.4, 59.6)], ["oxide"], P["rotor"], segs=192)
bm = bmesh.new()
for i in range(42):
    a0, a1 = TAU * i / 42 + 0.006, TAU * (i + 1) / 42 - 0.006
    th = [a0 + (a1 - a0) * j / 6 for j in range(7)]
    ring_bm(bm, th, [27.9] * 7, [25.72] * 7, 42.3, 59.7, closed=False)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
new_obj("magnets", bm, ["magnet"], P["rotor"], sharp=40)
web = lathe("rotor_web", [(10.8, 48), (22.6, 48), (22.6, 54), (10.8, 54)], ["alu"], P["rotor"], segs=192)
drill(web, [(x, y, 3.2, 47, 55, 32) for x, y in polar(16.7, 6)])
lathe("shaft", [(9.6, 41.4), (10, 41), (10.8, 41), (10.8, 74.6), (10.4, 75), (10, 75), (9.6, 74.6)], ["steel"], P["rotor"], segs=96)
EXT["rotor"] = (41, 75, 27.9)

# --- absolute encoder disc on the shaft end: aluminium hub, 0.8 mm chrome-on-glass disc (tracks face the read head, +z)
lathe("enc_hub", [(10.8, 70), (13.6, 70), (13.6, 72.6), (13.2, 73), (10.8, 73)], ["alu"], P["enc"], segs=96)
lathe("enc_disc", [(11.2, 73), (26, 73), (26, 73.8), (11.2, 73.8)], ["enc"], P["enc"], segs=256, sharp=60)
EXT["enc"] = (70, 73.8, 26)

# --- encoder PCB: ring board (FR-4, dark solder mask), read head on the disc side, MCU, passives and connector on the back
pcb = lathe("pcb", [(14, 75.6), (31.5, 75.6, 1), (31.5, 77.2), (14, 77.2, 1)], ["pcb", "fr4"], P["pcb"], segs=192, sharp=60)
drill(pcb, [(x, y, 1.6, 75, 78, 20) for x, y in polar(29, 3, 0.5)])
for i, (x, y) in enumerate(polar(29, 3, 0.5)):
    g_ = lathe("pad%d" % i, [(1.6, 77.2), (2.6, 77.2), (2.6, 77.27), (1.6, 77.27)], ["gold"], P["pcb"], segs=24, sharp=60); g_.location = (x * MM, y * MM, 0)
def at(R, deg): return R * math.cos(math.radians(deg)), R * math.sin(math.radians(deg))
x, y = at(23.5, 35); box_obj("mcu", 5, 5, 0.9, x, y, 77.2, math.radians(35), "chip", P["pcb"])
for deg in (75, 98): x, y = at(20.5, deg); box_obj("sot%d" % deg, 2.9, 1.6, 1.1, x, y, 77.2, math.radians(deg), "chip", P["pcb"])
x, y = at(26.0, 200); box_obj("conn", 4.6, 10.5, 4.3, x, y, 77.2, math.radians(200), "plastic", P["pcb"])
x, y = at(27.1, 200); box_obj("conn_mouth", 1.4, 9.0, 3.4, x, y, 78.4, math.radians(200), "black", P["pcb"])
rnd = __import__("random").Random(7)
for i in range(26):
    while True:
        deg = rnd.uniform(0, 360); R = rnd.uniform(17.0, 28.5)
        if all(abs(((deg - d0 + 180) % 360) - 180) > dd for d0, dd in ((35, 16), (200, 22), (75, 7), (98, 7), (30, 9), (150, 9), (270, 9))): break
    x, y = at(R, deg); box_obj("passive%d" % i, 1.6, 0.8, 0.5, x, y, 77.2, math.radians(deg + rnd.choice((0, 90))), "cap" if i % 3 else "chip", P["pcb"])
x, y = at(24.8, 140); box_obj("read_head", 5.0, 3.6, 1.2, x, y, 74.4, math.radians(140), "chip", P["pcb"])
EXT["pcb"] = (74.4, 81.5, 31.5)

# --- rear cover: graphite anodised, pilot into the housing bore, central boss, 6 counterbored screws, sealed connector
cov = lathe("cover", [(13.4, 80), (36, 80), (36, 78.4), (36.4, 78), (39.4, 78), (39.8, 78.4), (39.8, 80), (48.1, 80), (48.5, 80.4), (48.5, 83.4), (48.1, 83.8), (40.4, 83.8), (40.0, 84.2), (40.0, 84.5),
                      (19.5, 84.5), (19, 85), (19, 86.1), (18.6, 86.5), (13.4, 86.5), (13, 86.1), (13, 80.4)], ["housing"], P["cover"], segs=256)
drill(cov, [(x, y, 1.7, 77, 86) for x, y in polar(44.2, 6, TAU / 12)] + [(x, y, 3.05, 81.0, 86) for x, y in polar(44.2, 6, TAU / 12)])
cb = box_obj("cov_conn", 9, 13, 3.2, 0, 0, 84.5, 0, "black", P["cover"]); cb.location = (-30 * MM, 0, 0)
cm = box_obj("cov_conn_mouth", 5.5, 10, 0.6, 0, 0, 87.5, 0, "chip", P["cover"]); cm.location = (-30 * MM, 0, 0)
EXT["cover"] = (78, 88.3, 48.5)
for i, (x, y) in enumerate(polar(44.2, 6, TAU / 12)): screw("scr_c%d" % i, P["scr_cov"], x, y, 84.0, flip=True)
EXT["scr_cov"] = (67.0, 84.0, 47)

# --- the 21700 Li-ion cell (21 x 70 mm), lying apart; its own axis along local Z, parented to the turn
CELL = empty("cell", TURN)
CELLP = empty("cell_axis", CELL); CELLP.rotation_euler = (0, math.pi / 2, 0)
lathe("cell_can", [(0.01, -35), (9.6, -35), (10.5, -34.2), (10.5, 34.2), (9.9, 34.9), (9.9, 35.0), (0.01, 35.0)], ["wrap"], CELLP, segs=96, sharp=40)
lathe("cell_top", [(0.01, 34.9), (8.9, 34.9), (8.9, 35.3), (0.01, 35.3)], ["nickel"], CELLP, segs=96)
lathe("cell_insul", [(5.0, 35.25), (9.4, 35.25), (9.4, 35.55), (5.0, 35.55)], ["insul"], CELLP, segs=96)
lathe("cell_button", [(0.01, 35.2), (3.9, 35.2), (3.9, 36.2), (3.5, 36.6), (0.01, 36.6)], ["nickel"], CELLP, segs=64)
lathe("cell_bottom", [(0.01, -35.3), (9.2, -35.3), (9.2, -34.9), (0.01, -34.9)], ["nickel"], CELLP, segs=96)


# ------------------------------------------------------------------ motion
def clamp01(x): return 0.0 if x < 0 else 1.0 if x > 1 else x
def ease_io(x): x = clamp01(x); return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2
def ease_out(x): x = clamp01(x); return 1 - (1 - x) ** 3

# exploded layout: groups placed in order along the axis, each clear of every earlier one by its gap (housing anchored)
GAP = {"scr_out": 10, "out": 14, "brg_in": 22, "brg_out": 14, "fs": 20, "cs": 14, "wg": 34,      # left: gap to the right neighbour
       "stator": 16, "rotor": 16, "enc": 16, "pcb": 26, "cover": 24, "scr_cov": 9}            # right: gap to the left neighbour
# (a part is hidden by its bigger neighbour on the camera side, so the gap before a bigger part is wider)
H = ORDER.index("hous")
DX = {"hous": 0.0}
for i in range(H + 1, len(ORDER)):                                   # to the right (rear)
    k = ORDER[i]; DX[k] = max(DX[j] + EXT[j][1] for j in ORDER[H:i]) + GAP[k] - EXT[k][0]
for i in range(H - 1, -1, -1):                                       # to the left (output side); each sits left of its right neighbour
    k = ORDER[i]; DX[k] = min(DX[j] + EXT[j][0] for j in ORDER[i + 1:H + 1]) - GAP[k] - EXT[k][1]
Z_C = (EXT["scr_out"][0] + EXT["cover"][1]) / 2                     # assembled centre (mm on the axis)

# timing (shot seconds): motor half opens first (on "motors"), gear half next (on "gearboxes"), outer parts lead
EX_R0, EX_L0, EX_DUR, STAG = 0.2, 0.45, 1.3, 0.05
def phase(k, u):
    i = ORDER.index(k)
    if i == H: return 0.0
    rank = (len(ORDER) - 1 - i) if i > H else i                       # 0 = the outermost part on that side
    t0 = (EX_R0 if i > H else EX_L0) + STAG * rank
    return 0.94 * ease_io((u - t0) / EX_DUR) + 0.06 * max(0.0, u - t0) / (F_SHOT / FPS - t0)   # slow spread continues to the end
SHIFT = -(DX["scr_cov"] + DX["scr_out"]) / 2                       # centres the opened stack; eased in once (no back and forth)
def offset(k, u):
    return DX[k] * phase(k, u) + SHIFT * ease_io((u - EX_R0) / 1.8)
def yaw(u):
    s = u / ((F_TOTAL - 1) / FPS)
    return math.radians(YAW0 + (YAW1 - YAW0) * (0.25 * ease_io(s) + 0.75 * s))
def spin(u): return TAU * SPIN * u + 0.6
CAM_K0 = 0.66                                                         # camera starts at 0.66 of its final distance
def cam_k(u): return CAM_K0 + (1 - CAM_K0) * (0.95 * ease_io((u - 0.05) / 2.2) + 0.05 * clamp01(u / 4.5))
CELL_X0 = 0.0                                                        # set by the framing below
def cell_x(u): return CELL_X0 - 0.32 * (1 - ease_out((u - 1.0) / 1.0))

AX.location = (-Z_C * MM, 0, 0)
def pose(f):
    u = (f - 1) / FPS
    TURN.rotation_euler = (0, 0, -yaw(u))
    for k in ORDER: G[k].location = (0, 0, offset(k, u) * MM)
    for k in ("wg", "rotor", "enc"): SPINNER[k].rotation_euler = (0, 0, spin(u))
    for k in ("fs", "brg_in", "out", "scr_out"): SPINNER[k].rotation_euler = (0, 0, -spin(u) / 100)
    CELL.location.x = cell_x(u)

# ------------------------------------------------------------------ lights and camera
def look_at(ob, target, axis="-Z"):
    ob.rotation_euler = (Vector(target) - ob.location).to_track_quat(axis, "Y").to_euler()
def area(name, loc, size, energy, color="#FFFFFF", sy=None, glossy=True, diffuse=True):
    ld = bpy.data.lights.new(name, "AREA"); ld.energy = energy; ld.color = srgb(color)[:3]
    ld.shape = "RECTANGLE"; ld.size = size; ld.size_y = sy or size
    ob = bpy.data.objects.new(name, ld); S.collection.objects.link(ob); ob.location = loc; look_at(ob, (0, 0, 0))
    ob.visible_glossy = glossy; ob.visible_diffuse = diffuse
    return ob
area("key", (0.55, -0.55, 0.75), 0.45, 95, "#F4F6FA")                  # high, camera right: rakes the faces that look at us
area("fill", (-0.9, -0.7, 0.15), 0.9, 14, "#DDE6F2")                    # low soft fill, left
area("rim_l", (-0.7, 0.75, 0.35), 0.25, 60, "#E8F0FF", sy=0.9)          # behind: edges against the black
area("rim_r", (0.75, 0.6, 0.25), 0.25, 45, "#FFFFFF", sy=0.9)
strip = area("strip", (0.05, -0.25, 0.95), 1.6, 9, "#FFFFFF", sy=0.12, diffuse=False)   # long highlight on the metal, reflections only

cd = bpy.data.cameras.new("cam"); cd.lens = LENS; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 24
cd.clip_start = 0.01; cd.clip_end = 20
CAM = bpy.data.objects.new("cam", cd); S.collection.objects.link(CAM); S.camera = CAM
DIST = 1.0
def place_cam(u):
    e_ = math.radians(ELEV); d = DIST * cam_k(u)
    CAM.location = (0, -d * math.cos(e_), d * math.sin(e_)); look_at(CAM, (0, 0, 0))


def project(p):
    c = world_to_camera_view(S, CAM, p)
    return (c.x * RES[0], (1 - c.y) * RES[1])


def rim_pts(k, n=16):
    """points round the group's outer rims (both ends), world space"""
    z0, z1, r = EXT[k]; mw = G[k].matrix_world
    return [mw @ (Vector((r * math.cos(a), r * math.sin(a), z)) * MM) for z in (z0, z1) for a in circle_samples(n)]


def set_frame(f):
    pose(f); place_cam((f - 1) / FPS); bpy.context.view_layer.update()


def bounds(frames):
    xs, ys = [], []
    for f in frames:
        set_frame(f)
        for k in ORDER:
            for p in rim_pts(k):
                x, y = project(p); xs.append(x); ys.append(y)
    return min(xs), min(ys), max(xs), max(ys)


FR_FIT = list(range(40, F_SHOT + 1, 4)) + [F_SHOT]      # the opened stack sets the framing; the closed unit starts nearer
for it in range(6):
    x0, y0, x1, y1 = bounds(FR_FIT)
    DIST *= max((x1 - x0) / (TARGET[2] - TARGET[0]), (y1 - y0) / (TARGET[3] - TARGET[1]))
for it in range(3):
    x0, y0, x1, y1 = bounds(FR_FIT)
    cd.shift_x += ((x0 + x1) / 2 - (TARGET[0] + TARGET[2]) / 2) / max(RES)
    cd.shift_y -= ((y0 + y1) / 2 - (TARGET[1] + TARGET[3]) / 2) / max(RES)
x0, y0, x1, y1 = bounds(FR_FIT)
for f_ in (1, 12, 24, 36, 48, 72, 110): print("  f%d bounds %s" % (f_, ["%.0f" % v for v in bounds([f_])]))
print("FRAMING dist %.3f m  shift %.3f %.3f  bounds x %.0f-%.0f  y %.0f-%.0f" % (DIST, cd.shift_x, cd.shift_y, x0, x1, y0, y1))

# the cell rests below-left of the stack at the end of the shot: put its centre on the camera ray through CELL_PX at the depth
# of a point 70 mm in front of the axis (in the turn's frame), then slide it in along its own axis
CELL_PX = (300, 925)
set_frame(F_SHOT)
cam_m = CAM.matrix_world; fr = cd.view_frame(scene=S)                # camera-space frame corners at depth -1 (sensor plane)
xs_ = [v.x for v in fr]; ys_ = [v.y for v in fr]; zd = fr[0].z
px, py = CELL_PX[0] / RES[0], 1 - CELL_PX[1] / RES[1]
dir_cam = Vector((min(xs_) + (max(xs_) - min(xs_)) * px, min(ys_) + (max(ys_) - min(ys_)) * py, zd))
ray = (cam_m.to_3x3() @ dir_cam).normalized(); o_ = cam_m.translation
plane_p = TURN.matrix_world @ Vector((0, -0.07, 0)); plane_n = (o_ - plane_p).normalized()
tt = (plane_p - o_).dot(plane_n) / ray.dot(plane_n); hit = o_ + ray * tt
loc = TURN.matrix_world.inverted() @ hit
CELL_X0 = loc.x; CELL.location = loc
CELL_YZ = (loc.y, loc.z)

for f in range(1, F_TOTAL + 1):
    set_frame(f)
    CELL.location = (cell_x((f - 1) / FPS), CELL_YZ[0], CELL_YZ[1])
    TURN.keyframe_insert("rotation_euler", frame=f); CELL.keyframe_insert("location", frame=f)
    for k in ORDER:
        G[k].keyframe_insert("location", frame=f); SPINNER[k].keyframe_insert("rotation_euler", frame=f)
    CAM.keyframe_insert("location", frame=f); CAM.keyframe_insert("rotation_euler", frame=f)

# ------------------------------------------------------------------ label json
ANCH = ["stator", "cs", "fs", "enc", "pcb", "hous", "rotor", "wg", "out", "cover"]
def write_json():
    data = {"source": "tools/blender/actuator.py", "image": list(RES), "fps": FPS, "frames_total": F_TOTAL, "frames_shot": F_SHOT,
            "note": "x, y in render px (1920 x 1080, y down); frame numbers 1-based as the PNG files. track[f][part] = [top, bottom, "
                    "front, centre]: the part's outer rim at mid-length on top (world up), at the bottom, toward the camera, and its axis "
                    "point; for the 'cell': [top, bottom, left end, centre]. Every frame.",
            "parts": ANCH + ["cell"], "track": {}}
    for f in range(1, F_TOTAL + 1):
        set_frame(f); CELL.location = (cell_x((f - 1) / FPS), CELL_YZ[0], CELL_YZ[1]); bpy.context.view_layer.update()
        rec = {}
        for k in ANCH:
            z0, z1, r = EXT[k]; zm = (z0 + z1) / 2; mw = G[k].matrix_world
            if k == "stator": z0, z1, r, zm = 42, 60, 40, 60          # the stator's rear face edge (coils show there)
            pts = [Vector((-r, 0, zm)), Vector((r, 0, zm)), Vector((0, -r, zm)), Vector((0, 0, zm))]   # local -X = up, -Y = camera
            rec[k] = [[round(c, 1) for c in project(mw @ (p * MM))] for p in pts]
        mw = CELLP.matrix_world
        rec["cell"] = [[round(c, 1) for c in project(mw @ (p * MM))] for p in (Vector((-10.5, 0, 0)), Vector((10.5, 0, 0)), Vector((0, 0, -35)), Vector((0, 0, 0)))]
        data["track"][str(f)] = rec
    os.makedirs(OUT, exist_ok=True)
    p = os.path.join(OUT, "actuator_layers.json")
    with open(p, "w") as fh: json.dump(data, fh, separators=(",", ":"))
    print("JSON", p)


def render_still(f, path):
    S.frame_set(f); S.render.filepath = path
    t = time.time(); bpy.ops.render.render(write_still=True)
    print("RENDER frame %d %.1f s -> %s" % (f, time.time() - t, path), flush=True)


if ARGS.blend: bpy.ops.wm.save_as_mainfile(filepath=ARGS.blend)
if ARGS.json or ARGS.check or ARGS.frames:
    write_json()
if ARGS.check:
    render_still(CHECK_FRAME, os.path.join(OUT, "actuator_check.png"))
for f, p in (ARGS.still or []):
    render_still(int(f), p)
if ARGS.frames:
    d = os.path.join(OUT, "actuator"); os.makedirs(d, exist_ok=True)
    t0 = time.time()
    for f in range(ARGS.frames[0], ARGS.frames[1] + 1):
        p = os.path.join(d, "%04d.png" % f)
        if os.path.exists(p) and os.path.getsize(p) > 0: continue
        render_still(f, p)
    print("SEQUENCE done %.1f s" % (time.time() - t0))
