"""C7a cost share (L31 "The joints alone make up roughly half of what a humanoid costs."): the Apptronik Apollo turning slowly from
a left three-quarter view (facing screen left) through the front to a right three-quarter view (facing screen right, toward the
parts-bill bar), -45 -> +45 deg with an ease-in/ease-out over the shot. Replaces the held c4_hum/0001.png frame in
motion/src/sectionC/CostShare.tsx (Geoff, 15 Dec: "very gently spin ... left 3/4 to right 3/4").

Model: MuJoCo Menagerie apptronik_apollo (assets/models/apptronik_apollo, Apache-2.0). The body tree is parsed from the MJCF
(body pos/quat/euler, hinge joints, <frame> pos/euler/quat, geom pos/quat; compiler angle="radian", eulerseq="zyx"), every visual
mesh geom placed by forward kinematics in a relaxed standing pose (knees a touch soft, arms down and slightly bent), then the
whole robot is dropped so the lowest foot vertex sits on z = 0. Materials follow the MJCF classes (visual_light = white / light-grey
panels, visual_dark = near-black joints), shaded to match the earlier Apollo render (c4_hum): soft key from upper front left, low
fill, a faint rim.

Full frame 1920 x 1080, transparent background (the robot where CostShare puts it: turn axis at x 440, head top ~215 px, feet
~925 px; the right of frame stays empty for the bar and the title). Cycles CPU, low samples + OIDN; render border round the robot.

  blender -b --factory-startup -P tools/blender/apollo_turn.py -- --still 1 /path/a.png --still 48 /path/b.png
  blender -b --factory-startup -P tools/blender/apollo_turn.py -- --json            # joint track json only
  blender -b --factory-startup -P tools/blender/apollo_turn.py -- --frames 1 107    # PNG sequence -> motion/public/sectionC/apollo_turn/
  options: --samples 24  --pct 100  --out DIR  --json-out PATH  --blend PATH

Timing (24 fps): the shot is 95 frames in the cut (C7a: 0.3 s after "expand." -> "Once", section frames 1010-1105), + 12 handle
frames after it = 107. The turn eases (smoothstep) over frames 1-95 and holds at +45 deg through the handles.
"""
import math, os, sys, json, time, argparse
import xml.etree.ElementTree as ET

import bpy
from mathutils import Vector, Matrix, Quaternion
from bpy_extras.object_utils import world_to_camera_view

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ap = argparse.ArgumentParser(prog="apollo_turn.py")
ap.add_argument("--json", action="store_true")
ap.add_argument("--frames", nargs=2, type=int)
ap.add_argument("--still", nargs=2, action="append", metavar=("FRAME", "PATH"))
ap.add_argument("--samples", type=int, default=24)
ap.add_argument("--pct", type=int, default=100)
ap.add_argument("--out", default=None)
ap.add_argument("--json-out", default=None)
ap.add_argument("--blend", default=None)
ARGS = ap.parse_args(argv)
REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MODEL = os.path.join(REPO, "assets", "models", "apptronik_apollo")
OUT = ARGS.out or os.path.join(REPO, "motion", "public", "sectionC", "apollo_turn")
JSON_OUT = ARGS.json_out or os.path.join(REPO, "motion", "src", "sectionC", "apollo_turn_joints.json")

# ------------------------------------------------------------------ constants
RES = (1920, 1080)
FPS, F_SHOT, F_TOTAL = 24, 95, 107               # C7a is 95 frames in the cut; +12 handle frames
YAW0, YAW1 = -45.0, 45.0                          # deg about world z; -45 = left three-quarter (robot faces screen left)
AXIS_X, HEAD_Y, FOOT_Y = 440, 215, 925           # turn axis screen x; head top / sole screen y (CostShare's layout)
LENS = 70.0
CAM_Z, AIM_Z = 1.10, 0.86                         # camera height, aim point height (m): a little above the chest, gently down

# relaxed standing pose (rad); MJCF joint names. Arms hang with a soft elbow, knees a touch soft, ankles level the feet.
POSE = {
    "l_shoulder_aa": 0.12, "r_shoulder_aa": -0.12, "l_shoulder_fe": 0.06, "r_shoulder_fe": 0.06,
    "l_elbow_fe": -0.32, "r_elbow_fe": -0.32,
    "l_hip_fe": -0.10, "r_hip_fe": -0.10, "l_knee_fe": 0.20, "r_knee_fe": 0.20, "l_ankle_pd": -0.10, "r_ankle_pd": -0.10,
    "l_hip_aa": 0.02, "r_hip_aa": -0.02,
}

# the joints CostShare marks (same order as its old JOINTS: neck, then pairs screen-left first at the front view = robot's right)
# each: (name, body whose origin is the joint centre, offset in that body's frame, m)
MARKS = [
    ("neck", "neck_yaw_link", (0, 0, 0.07)),
    ("r_shoulder", "r_shoulder_fe_link", (0, 0, 0)), ("l_shoulder", "l_shoulder_fe_link", (0, 0, 0)),
    ("r_elbow", "r_elbow_fe_link", (0, 0, 0)), ("l_elbow", "l_elbow_fe_link", (0, 0, 0)),
    ("r_wrist", "r_wrist_yaw_link", (0, 0, 0)), ("l_wrist", "l_wrist_yaw_link", (0, 0, 0)),
    ("waist", "torso_roll_link", (0, 0, 0)),
    ("r_hip", "r_hip_fe_link", (0, 0, 0)), ("l_hip", "l_hip_fe_link", (0, 0, 0)),
    ("r_knee", "r_knee_fe_link", (0, 0, 0)), ("l_knee", "l_knee_fe_link", (0, 0, 0)),
    ("r_ankle", "r_ankle_ie_link", (0, 0, 0)), ("l_ankle", "l_ankle_ie_link", (0, 0, 0)),
]


def srgb(h, a=1.0):
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return (*[x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c], a)


def ease(u):
    u = min(1.0, max(0.0, u)); return u * u * (3 - 2 * u)


def yaw_at(f):
    """turn angle (deg) at 1-based frame f: smoothstep over frames 1..F_SHOT, held after"""
    return YAW0 + (YAW1 - YAW0) * ease((f - 1) / (F_SHOT - 1))


# ------------------------------------------------------------------ MJCF -> world transforms
def fl(s, n=None):
    v = [float(x) for x in s.split()]
    return v


def euler_zyx(e):
    """MuJoCo euler with eulerseq="zyx" (lower case = intrinsic), radians: R = Rz(e0) Ry(e1) Rx(e2)"""
    return (Matrix.Rotation(e[0], 4, "Z") @ Matrix.Rotation(e[1], 4, "Y") @ Matrix.Rotation(e[2], 4, "X"))


def local(el):
    m = Matrix.Translation(Vector(fl(el.get("pos", "0 0 0"))))
    if el.get("quat"): m = m @ Quaternion(fl(el.get("quat"))).normalized().to_matrix().to_4x4()
    elif el.get("euler"): m = m @ euler_zyx(fl(el.get("euler")))
    return m


root = ET.parse(os.path.join(MODEL, "apptronik_apollo.xml")).getroot()
meshdir = os.path.join(MODEL, root.find("compiler").get("meshdir", "assets"))
MESHFILE = {}
for m in root.find("asset").findall("mesh"):
    f = m.get("file"); MESHFILE[m.get("name") or os.path.splitext(os.path.basename(f))[0]] = os.path.join(meshdir, f)
RGBA = {}
for d in root.iter("default"):
    g = d.find("geom")
    if d.get("class") and g is not None and g.get("rgba"): RGBA[d.get("class")] = fl(g.get("rgba"))

GEOMS = []          # (mesh name, class, world matrix)
BODY = {}           # body name -> world matrix


def walk(el, M):
    for ch in el:
        if ch.tag == "body":
            B = M @ local(ch)
            for j in ch.findall("joint"):
                if j.get("type", "hinge") != "hinge": continue
                q = POSE.get(j.get("name"), 0.0)
                if q:
                    p = Vector(fl(j.get("pos", "0 0 0"))); ax = Vector(fl(j.get("axis", "0 0 1"))).normalized()
                    B = B @ Matrix.Translation(p) @ Matrix.Rotation(q, 4, ax) @ Matrix.Translation(-p)
            BODY[ch.get("name")] = B
            walk(ch, B)
        elif ch.tag == "frame":
            walk(ch, M @ local(ch))
        elif ch.tag == "geom":
            cls = ch.get("class", "")
            if ch.get("mesh") and cls.startswith("visual"):
                GEOMS.append((ch.get("mesh"), cls, M @ local(ch)))


walk(root.find("worldbody"), Matrix.Identity(4))
print("MJCF: %d bodies, %d visual mesh geoms" % (len(BODY), len(GEOMS)))

# ------------------------------------------------------------------ scene
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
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
S.view_settings.look = "AgX - Base Contrast"
S.view_settings.exposure = -0.1
S.render.engine = "CYCLES"
cy = S.cycles
cy.device = "CPU"
cy.samples = ARGS.samples
cy.use_adaptive_sampling = True
cy.adaptive_threshold = 0.03
cy.use_denoising = True
cy.denoiser = "OPENIMAGEDENOISE"
cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces = 6, 3, 2
cy.transmission_bounces, cy.transparent_max_bounces, cy.volume_bounces = 0, 4, 0
cy.caustics_reflective = cy.caustics_refractive = False
S.render.use_persistent_data = True
S.render.use_motion_blur = False

# world: dim neutral studio (only lights the shadows a little; the film is transparent)
W = bpy.data.worlds.new("studio"); S.world = W; W.use_nodes = True
bgn = W.node_tree.nodes.get("Background") or W.node_tree.nodes.new("ShaderNodeBackground")
bgn.inputs["Color"].default_value = (0.03, 0.03, 0.032, 1); bgn.inputs["Strength"].default_value = 1.0


def material(name, rgba, rough, spec=0.5, coat=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = rgba
    b.inputs["Roughness"].default_value = rough
    if "Specular IOR Level" in b.inputs: b.inputs["Specular IOR Level"].default_value = spec
    if coat and "Coat Weight" in b.inputs:
        b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = 0.35
    return m


MAT = {
    # the panels: warm-neutral white plastic, satin (MJCF visual_light 0.96 0.96 0.95; a touch under so the key does not clip)
    "visual_light": material("panel_white", srgb("#E4E4E1"), 0.42, 0.45, 0.15),
    # the joints / actuator housings: near-black anodised, a little sheen to read the forms (MJCF visual_dark 0.098)
    "visual_dark": material("joint_dark", srgb("#1E1F21"), 0.38, 0.55),
}

TURN = bpy.data.objects.new("TURN", None); S.collection.objects.link(TURN)
ROBOT = bpy.data.objects.new("ROBOT", None); S.collection.objects.link(ROBOT); ROBOT.parent = TURN

MESHDATA = {}


def load_mesh(name):
    if name in MESHDATA: return MESHDATA[name]
    before = set(bpy.data.objects)
    bpy.ops.wm.stl_import(filepath=MESHFILE[name])
    new = [o for o in bpy.data.objects if o not in before]
    me = new[0].data; me.name = name
    for o in new: bpy.data.objects.remove(o)
    for p in me.polygons: p.use_smooth = False
    MESHDATA[name] = me
    return me


t0_ = time.time()
OBJS = []
for i, (mn, cls, M) in enumerate(GEOMS):
    me = load_mesh(mn)
    ob = bpy.data.objects.new("%s_%02d" % (mn, i), me); S.collection.objects.link(ob)
    ob.parent = ROBOT; ob.matrix_parent_inverse = Matrix.Identity(4); ob.matrix_basis = M
    if not ob.material_slots: ob.data.materials.append(None)
    ob.material_slots[0].link = "OBJECT"; ob.material_slots[0].material = MAT[cls]
    # crisp CAD edges but smooth curved panels: auto-smooth by angle
    OBJS.append(ob)
for me in MESHDATA.values():
    try: me.set_sharp_from_angle(angle=math.radians(35))
    except Exception: pass
    for p in me.polygons: p.use_smooth = True
print("meshes: %d unique, %d objects, %.1f s" % (len(MESHDATA), len(OBJS), time.time() - t0_))
bpy.context.view_layer.update()

# drop to the floor and centre the turn axis: the lowest vertex of the feet at z = 0; axis through the midpoint of the hips
# and the midpoint of the ankles (so the turn reads as on the spot)
zmin = min((ob.matrix_world @ v.co).z for ob in OBJS if "foot" in ob.name for v in ob.data.vertices)
hips = (BODY["l_hip_fe_link"].translation + BODY["r_hip_fe_link"].translation) / 2
ank = (BODY["l_ankle_ie_link"].translation + BODY["r_ankle_ie_link"].translation) / 2
cx, cyy = (hips.x + ank.x) / 2, (hips.y + ank.y) / 2
ROBOT.location = (-cx, -cyy, -zmin)
print("floor: zmin %.4f  axis %.3f %.3f" % (zmin, cx, cyy))
bpy.context.view_layer.update()
HEIGHT = max((ob.matrix_world @ v.co).z for ob in OBJS for v in ob.data.vertices)
print("robot height %.3f m" % HEIGHT)

# a sparse vertex cloud for framing (local to ROBOT's parent space via each object's matrix)
CLOUD = []
for ob in OBJS:
    vs = ob.data.vertices; step = max(1, len(vs) // 150)
    mw = ob.matrix_world
    CLOUD += [TURN.matrix_world.inverted() @ (mw @ vs[k].co) for k in range(0, len(vs), step)]

# ------------------------------------------------------------------ camera (robot faces +x; camera on +x looking back)
cd = bpy.data.cameras.new("cam"); cd.lens = LENS; cd.sensor_fit = "HORIZONTAL"; cd.sensor_width = 36
cd.clip_start, cd.clip_end = 0.1, 100
CAM = bpy.data.objects.new("cam", cd); S.collection.objects.link(CAM); S.camera = CAM
DIST = 6.0


def place_cam():
    CAM.location = (DIST, 0, CAM_Z)
    d = Vector((0, 0, AIM_Z)) - CAM.location
    CAM.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def set_frame(f):
    TURN.rotation_euler = (0, 0, math.radians(yaw_at(f)))
    place_cam(); bpy.context.view_layer.update()


def project(p):
    c = world_to_camera_view(S, CAM, p)
    return (c.x * RES[0], (1 - c.y) * RES[1]), c.z


def silhouette(f):
    set_frame(f); mw = TURN.matrix_world
    pts = [project(mw @ p)[0] for p in CLOUD]
    return min(p[0] for p in pts), min(p[1] for p in pts), max(p[0] for p in pts), max(p[1] for p in pts)


# fit: front view (mid frame) height HEAD_Y..FOOT_Y; turn axis at AXIS_X (the axis foot point projected)
FMID = (F_SHOT + 1) // 2
for it in range(8):
    x0, y0, x1, y1 = silhouette(FMID)
    DIST *= (y1 - y0) / (FOOT_Y - HEAD_Y)
    set_frame(FMID)
    ax_px = project(Vector((0, 0, HEIGHT / 2)))[0][0]
    cd.shift_x += (ax_px - AXIS_X) / max(RES)
    cd.shift_y -= ((y0 + y1) / 2 - (HEAD_Y + FOOT_Y) / 2) / max(RES)
x0, y0, x1, y1 = silhouette(FMID)
print("FRAMING dist %.3f m  shift %.4f %.4f  mid bounds x %.0f-%.0f y %.0f-%.0f" % (DIST, cd.shift_x, cd.shift_y, x0, x1, y0, y1))

# render border round everything the robot covers over the shot (+ margin); the rest of the frame is transparent anyway
bx = [silhouette(f) for f in (1, 12, 24, 36, 48, 60, 72, 84, 95)]
BX0 = max(0, min(b[0] for b in bx) - 40); BY0 = max(0, min(b[1] for b in bx) - 40)
BX1 = min(RES[0], max(b[2] for b in bx) + 40); BY1 = min(RES[1], max(b[3] for b in bx) + 40)
for f_, b in zip((1, 12, 24, 36, 48, 60, 72, 84, 95), bx): print("  f%d bounds %s" % (f_, ["%.0f" % v for v in b]))
S.render.use_border = True; S.render.use_crop_to_border = False
S.render.border_min_x, S.render.border_max_x = BX0 / RES[0], BX1 / RES[0]
S.render.border_min_y, S.render.border_max_y = 1 - BY1 / RES[1], 1 - BY0 / RES[1]
print("BORDER px x %.0f-%.0f y %.0f-%.0f" % (BX0, BX1, BY0, BY1))

for f in range(1, F_TOTAL + 1):
    set_frame(f); TURN.keyframe_insert("rotation_euler", frame=f)
for fc in (TURN.animation_data.action.fcurves if hasattr(TURN.animation_data.action, "fcurves") else []):
    for k in fc.keyframe_points: k.interpolation = "LINEAR"

# ------------------------------------------------------------------ lights (soft key upper front left, low fill right, faint rims)
def area(name, loc, energy, size, color=(1, 1, 1)):
    ld = bpy.data.lights.new(name, "AREA"); ld.energy = energy; ld.size = size; ld.color = color
    ld.shape = "DISK"
    ob = bpy.data.objects.new(name, ld); S.collection.objects.link(ob); ob.location = loc
    d = Vector((0, 0, 1.0)) - Vector(loc); ob.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return ob

# camera on +x; screen left = -y. Key from the camera's upper left, fill from the right, rims behind both sides.
area("key", (3.2, -2.6, 3.4), 760, 2.4, (1.0, 0.98, 0.95))
area("fill", (3.0, 3.2, 1.3), 70, 3.0, (0.95, 0.97, 1.0))
area("rimL", (-2.6, -2.2, 2.6), 380, 1.6)
area("rimR", (-2.6, 2.4, 2.2), 260, 1.6)
area("top", (0.2, 0, 4.2), 120, 2.0)


# ------------------------------------------------------------------ joint track json
def write_json():
    data = {"source": "tools/blender/apollo_turn.py", "model": "Apptronik Apollo, MuJoCo Menagerie (Apache-2.0)",
            "image": list(RES), "fps": FPS, "frames_total": F_TOTAL, "frames_shot": F_SHOT, "yaw_deg": [YAW0, YAW1],
            "note": "x, y in render px (1920 x 1080, y down) of each joint centre; frame numbers 1-based as the PNG files. "
                    "track[f][i] = [x, y, depth]; depth = joint distance from the camera minus the turn axis' (m; > 0 = behind the "
                    "axis, i.e. on the far side of the body). Every frame.",
            "joints": [m[0] for m in MARKS], "track": {}}
    for f in range(1, F_TOTAL + 1):
        set_frame(f)
        _, dz0 = project(TURN.matrix_world @ Vector((0, 0, HEIGHT / 2)))
        rec = []
        for name, body, off in MARKS:
            # BODY matrices are in the model frame; ROBOT (parented to TURN) carries the floor/axis offset
            p = ROBOT.matrix_world @ (BODY[body] @ Vector(off))
            (x, y), dz = project(p)
            rec.append([round(x, 1), round(y, 1), round(dz - dz0, 3)])
        data["yaw"] = data.get("yaw", []) + [round(yaw_at(f), 3)]
        data["track"][str(f)] = rec
    os.makedirs(os.path.dirname(JSON_OUT), exist_ok=True)
    with open(JSON_OUT, "w") as fh: json.dump(data, fh, separators=(",", ":"))
    print("JSON", JSON_OUT)


def render_still(f, path):
    S.frame_set(f); S.render.filepath = path
    t = time.time(); bpy.ops.render.render(write_still=True)
    print("RENDER frame %d (yaw %.1f) %.1f s -> %s" % (f, yaw_at(f), time.time() - t, path), flush=True)


if ARGS.blend: bpy.ops.wm.save_as_mainfile(filepath=ARGS.blend)
if ARGS.json or ARGS.frames:
    write_json()
for f, p in (ARGS.still or []):
    render_still(int(f), p)
if ARGS.frames:
    os.makedirs(OUT, exist_ok=True)
    t0 = time.time()
    for f in range(ARGS.frames[0], ARGS.frames[1] + 1):
        p = os.path.join(OUT, "%04d.png" % f)
        if os.path.exists(p) and os.path.getsize(p) > 0: continue
        render_still(f, p)
    print("SEQUENCE done %.1f s" % (time.time() - t0))
