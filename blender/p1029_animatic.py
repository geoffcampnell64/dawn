"""P1-029 animatic: the reveal (docs/blender_brief.md section 1), 480p, 12 fps, 18 s.

Starts at eye height on the human square in pre-dawn shadow, tilts up to the machine
column and cranes up it without a cut: indigo shadow -> a cloud deck passes (~2.5 km)
-> the sunlight line (~8.7 km, the Earth's own shadow, ~3 km soft) -> copper-lit
column -> the 12 km top against the curved limb, limb across the lower frame.

Same world as blender/cubes_tests.py (imported for its builders).

Run headless:
  blender.exe -b --factory-startup -P blender/p1029_animatic.py -- [--frames 1 60 120] [--samples 12]
  blender.exe -b --factory-startup -P blender/p1029_animatic.py -- --encode
Frames go to renders/P1-029_animatic/frames/, the movie to renders/P1-029_animatic/.
"""
import bpy, math, os, sys
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cubes_tests as ct   # builders + constants; its own render loop runs only as __main__

argv = ct.argv
arg = ct.arg

FPS = 12
DURATION = 18.0                     # brief: 18 s, longer than average on purpose
N = int(FPS * DURATION)             # 216 frames
RES = (854, 480)
SAMPLES = int(arg("--samples", default="12"))
OUT = os.path.join(ct.REPO, "renders", "P1-029_animatic")
FRAMES_DIR = os.path.join(OUT, "frames")
VERSION = arg("--suffix", default="v01")

COL_TOP = float(ct.COL_LAYERS)
H0 = 1.6                            # eye height
CLOUD_Z = (2_450.0, 2_620.0)        # two thin noise-textured planes (no volumes)
CLOUD_R = 1_800.0                   # a local bank round the column, so the dawn horizon stays clear from the ground


def smooth(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def lerp(a, b, t):
    return a + (b - a) * t


# ---------------------------------------------------------------- the move
D = ct.look_dir(ct.LOOK_AZ)                  # lens axis: sun 60 deg to screen right
S = ct.look_dir(ct.SUN_AZ)
COL = Vector((ct.COL_CX, ct.COL_CY, 0.0))
SQUARE = Vector((-1.0, 0.0, 0.5))
P_START = SQUARE - D * 7.5                   # still (a) position, 6 m from the square
P_START.z = H0
P_END = COL - D * 32.0 + S * 6.0             # still (c) position
P_END.z = COL_TOP + 1.0


def move(f):
    """Camera state for frame f (1..N)."""
    t = (f - 1) / (N - 1)
    u = smooth((t - 0.10) / 0.82)            # crane progress, after a ~1 s hold on the square
    h = H0 + (P_END.z - H0) * u ** 2         # u^2: slow off the ground, the line lands around t ~ 0.75
    xy = P_START.lerp(P_END, smooth(u))
    pos = Vector((xy.x, xy.y, h))

    w_tilt = smooth((t - 0.05) / 0.14)       # tilt from the square up to the column, mostly before the climb
    w_end = smooth((t - 0.82) / 0.16)        # settle on the horizon: top of the column against the limb
    look_col = Vector((COL.x, COL.y, h + 14.0))
    look_end = pos + D * 100.0 + Vector((0, 0, 100.0 * math.tan(math.radians(1.5))))
    tgt = SQUARE.lerp(look_col, w_tilt).lerp(look_end, w_end)

    lens = 35.0 - 11.0 * smooth((u - 0.05) / 0.25) * (1.0 - w_end)   # 35 mm -> 24 mm on the climb -> 35 mm

    # exposure rides the climb, interpolated in log height between the three approved stills
    pts = [(math.log(H0), 2.4), (math.log(2_500), 1.8), (math.log(8_667), 1.3), (math.log(COL_TOP + 1), 0.2)]
    lh = math.log(max(h, H0))
    exp = pts[-1][1]
    for (x0, e0), (x1, e1) in zip(pts, pts[1:]):
        if lh <= x1:
            exp = lerp(e0, e1, (lh - x0) / (x1 - x0))
            break
    return pos, tgt, lens, exp, h


# ---------------------------------------------------------------- cloud deck
def build_cloud_deck():
    m, n, l = ct.new_mat("CloudDeck")
    n.clear()
    out = n.new("ShaderNodeOutputMaterial")
    bsdf = n.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = (0.72, 0.70, 0.74, 1)
    bsdf.inputs["Roughness"].default_value = 1.0
    bsdf.inputs["Specular IOR Level"].default_value = 0.0
    transp = n.new("ShaderNodeBsdfTransparent")
    mix = n.new("ShaderNodeMixShader")
    tc = n.new("ShaderNodeTexCoord")
    sc = n.new("ShaderNodeVectorMath"); sc.operation = "SCALE"; sc.inputs["Scale"].default_value = 1 / 450.0
    l.new(tc.outputs["Object"], sc.inputs[0])
    noise = n.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 1.0
    noise.inputs["Detail"].default_value = 10; noise.inputs["Roughness"].default_value = 0.6
    l.new(sc.outputs["Vector"], noise.inputs["Vector"])
    ramp = n.new("ShaderNodeMapRange"); ramp.interpolation_type = "SMOOTHSTEP"
    ramp.inputs["From Min"].default_value = 0.47; ramp.inputs["From Max"].default_value = 0.62
    l.new(noise.outputs["Fac"], ramp.inputs["Value"])
    # radial falloff of the bank
    ln = n.new("ShaderNodeVectorMath"); ln.operation = "LENGTH"; l.new(tc.outputs["Object"], ln.inputs[0])
    edge = n.new("ShaderNodeMapRange"); edge.interpolation_type = "SMOOTHSTEP"
    edge.inputs["From Min"].default_value = CLOUD_R; edge.inputs["From Max"].default_value = CLOUD_R * 0.55
    l.new(ln.outputs["Value"], edge.inputs["Value"])
    cov = n.new("ShaderNodeMath"); cov.operation = "MULTIPLY"
    l.new(ramp.outputs[0], cov.inputs[0]); l.new(edge.outputs[0], cov.inputs[1])
    dens = n.new("ShaderNodeMath"); dens.operation = "MULTIPLY"; dens.inputs[1].default_value = 0.85
    l.new(cov.outputs[0], dens.inputs[0])
    l.new(dens.outputs[0], mix.inputs["Fac"])
    l.new(transp.outputs[0], mix.inputs[1]); l.new(bsdf.outputs[0], mix.inputs[2])
    l.new(mix.outputs[0], out.inputs["Surface"])

    for i, z in enumerate(CLOUD_Z):
        bpy.ops.mesh.primitive_circle_add(vertices=96, radius=CLOUD_R, fill_type="NGON", location=(COL.x, COL.y, z))
        ob = bpy.context.active_object
        ob.name = f"CloudDeck_{i}"
        ob.rotation_euler.z = math.radians(37 * i)   # the two layers do not line up
        ob.data.materials.append(m)


# ---------------------------------------------------------------- scene
def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    ct.addon_utils.enable("cycles", default_set=True, persistent=True)
    scene = bpy.context.scene
    ct.scene = scene
    ct.RES, ct.SAMPLES = list(RES), SAMPLES
    ct.setup_render()
    scene.render.fps = FPS
    scene.frame_start, scene.frame_end = 1, N
    scene.render.use_persistent_data = True     # keep the BVH between frames

    ct.build_earth()
    ct.build_human_square()
    mat = ct.machine_material()
    # real bevelled cubes where the camera is close at the start and the end; one box with seam bump between
    ct.column_cubes("Column_base", 0, 300, mat)
    ct.column_box("Column_mid", 300, ct.COL_LAYERS - 300, mat)
    ct.column_cubes("Column_top", ct.COL_LAYERS - 300, 300, mat)
    sky = ct.build_world(H0)
    ct.build_sun()
    build_cloud_deck()

    cd = bpy.data.cameras.new("Cam_P1029"); cd.sensor_width = 36
    cd.clip_start = 0.05; cd.clip_end = 2_000_000
    cam = bpy.data.objects.new("Cam_P1029", cd); scene.collection.objects.link(cam)
    scene.camera = cam

    prev = None
    for f in range(1, N + 1):
        pos, tgt, lens, exp, h = move(f)
        cam.location = pos
        e = (tgt - pos).to_track_quat("-Z", "Y").to_euler("XYZ", prev) if prev else (tgt - pos).to_track_quat("-Z", "Y").to_euler()
        cam.rotation_euler = e
        prev = e.copy()
        cd.lens = lens
        scene.view_settings.exposure = exp
        sky.altitude = min(h, 100_000)
        cam.keyframe_insert("location", frame=f)
        cam.keyframe_insert("rotation_euler", frame=f)
        cd.keyframe_insert("lens", frame=f)
        scene.view_settings.keyframe_insert("exposure", frame=f)
        sky.keyframe_insert("altitude", frame=f)
    for ad in (cam.animation_data, cd.animation_data, scene.animation_data, scene.world.node_tree.animation_data):
        if ad and ad.action:
            for fc in getattr(ad.action, "fcurves", []):
                for kp in fc.keyframe_points:
                    kp.interpolation = "LINEAR"
    return scene


def encode():
    """PNG frames -> H.264 movie with Blender's own ffmpeg (no ffmpeg on PATH)."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    files = sorted(fn for fn in os.listdir(FRAMES_DIR) if fn.endswith(".png"))
    se = scene.sequence_editor_create()
    strips = se.strips if hasattr(se, "strips") else se.sequences   # 'sequences' gone in Blender 5
    st = strips.new_image("frames", os.path.join(FRAMES_DIR, files[0]), 1, 1)
    for fn in files[1:]:
        st.elements.append(fn)
    scene.render.resolution_x, scene.render.resolution_y = RES
    scene.render.resolution_percentage = 100
    scene.render.fps = FPS
    scene.frame_start, scene.frame_end = 1, len(files)
    scene.view_settings.view_transform = "Standard"   # frames are already display-referred
    if hasattr(scene.render.image_settings, "media_type"):   # Blender 5: video is its own media type
        scene.render.image_settings.media_type = "VIDEO"
    scene.render.image_settings.file_format = "FFMPEG"
    scene.render.ffmpeg.format = "MPEG4"
    scene.render.ffmpeg.codec = "H264"
    scene.render.ffmpeg.constant_rate_factor = "HIGH"
    scene.render.use_sequencer = True
    path = os.path.join(OUT, f"P1-029_animatic_{VERSION}.mp4")
    scene.render.filepath = path
    bpy.ops.render.render(animation=True)
    print("[animatic] movie ->", path, flush=True)


if "--encode" in argv:
    encode()
else:
    os.makedirs(FRAMES_DIR, exist_ok=True)
    scene = build()
    frames = [int(v) for v in arg("--frames", n=0, default=[])]
    if frames:   # test frames, checked before the full sequence (brief)
        for f in frames:
            scene.frame_set(f)
            scene.render.filepath = os.path.join(OUT, "tests", f"P1-029_animatic_test_f{f:03d}.png")
            bpy.ops.render.render(write_still=True)
            print(f"[animatic] test frame {f} h={move(f)[4]:.0f} m", flush=True)
    else:
        scene.render.filepath = os.path.join(FRAMES_DIR, "f_####")
        bpy.ops.render.render(animation=True)
        print("[animatic] frames done", flush=True)
