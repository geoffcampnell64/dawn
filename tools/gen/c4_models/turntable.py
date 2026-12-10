# C4 turntable loops (Part One Section C): render one baked FK loop (export_fk.py -> .npz) as an RGBA PNG sequence.
# One hard key (sun, 0.5 deg), ambient 0.12, matte (roughness 0.9), EEVEE, film transparent, Standard view transform.
# Camera: tilt 8 deg, target 0.85 m, aimed at the old three.js stage (FOV 18, 170 px/m). cam.data.angle sets the lens from the
# 36 mm sensor width while the fit is vertical (24 mm), so the frame is 1.5x tighter: 255 px/m at the target (512 px = 2.0 m).
# RobotsToday.tsx shows the PNGs at 2/3 size, which gives the chart's 170 px/m (supersampled).
# Usage: [SAMPLES=16] blender -b -P turntable.py -- MODEL.npz OUTDIR KIND(arm|hum) [FRAME | A:B]
import bpy, os, sys, math, json, numpy as np
from mathutils import Matrix, Vector
from bpy_extras.object_utils import world_to_camera_view
a = sys.argv[sys.argv.index('--') + 1:]; npz, out, kind = a[0], a[1], a[2]; rng_ = [int(x) for x in a[3].split(':')] if len(a) > 3 else None   # FRAME or A:B (0-based)
D = np.load(npz); T = D['T']; N, G = T.shape[:2]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
srgb = lambda h: [((int(h[i:i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 if int(h[i:i + 2], 16) / 255 > 0.04045 else int(h[i:i + 2], 16) / 255 / 12.92 for i in (1, 3, 5)] + [1]
def mat(name, hexc):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(hexc); b.inputs['Roughness'].default_value = 0.9; b.inputs['Metallic'].default_value = 0
    b.inputs['Specular IOR Level'].default_value = 0.25; return m
M = {'yellow': mat('yellow', '#E3B30F'), 'light': mat('light', '#C9CED6'), 'dark': mat('dark', '#2A2C30')}
ANG = 60 if kind == 'arm' else 35
lift = 0.0126 if kind == 'hum' else 0.0                     # sit the feet on z = 0
objs = []
for k in range(G):
    v, f = D[f'v{k}'], D[f'f{k}']; me = bpy.data.meshes.new(f'g{k}')
    me.vertices.add(len(v)); me.vertices.foreach_set('co', v.astype(np.float32).ravel())
    me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.astype(np.int32).ravel())
    me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, 3, dtype=np.int32)); me.update(); me.validate()
    me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(ANG))
    o = bpy.data.objects.new(f'g{k}', me); sc.collection.objects.link(o)
    lum = D['rgba'][k][:3].mean()
    o.data.materials.append(M['dark'] if lum < 0.5 else (M['yellow'] if kind == 'arm' else M['light'])); objs.append(o)
def pose(f):
    for k, o in enumerate(objs):
        o.matrix_world = Matrix(T[f % N, k].tolist()); o.location.z += lift
# light, world, camera
w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (1, 1, 1, 1)
w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.12; sc.world = w
sun = bpy.data.objects.new('key', bpy.data.lights.new('key', 'SUN')); sc.collection.objects.link(sun)
sun.data.energy = 4.0; sun.data.angle = math.radians(0.5); sun.data.color = srgb('#F6F4F0')[:3]
kp = Vector((5, -4, 6)); sun.rotation_euler = (-kp).to_track_quat('-Z', 'Y').to_euler()   # three.js key (-4, 6, 5), upper left front
PXM, FOV, TILT, RES = 170, 18, 8, 512; tgt = Vector((0, 0, 0.85)); d = (RES / PXM / 2) / math.tan(math.radians(FOV / 2))
cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.angle = math.radians(FOV); cam.data.sensor_fit = 'VERTICAL'; cam.data.clip_start = 1; cam.data.clip_end = 40
cam.location = tgt + Vector((d * math.cos(math.radians(TILT)), 0, d * math.sin(math.radians(TILT))))
cam.rotation_euler = (tgt - cam.location).to_track_quat('-Z', 'Y').to_euler()
r = sc.render; r.engine = 'BLENDER_EEVEE'; r.resolution_x = r.resolution_y = RES; r.resolution_percentage = 100; r.film_transparent = True
r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '8'
sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
sc.eevee.taa_render_samples = int(os.environ.get('SAMPLES', 16))
try: sc.eevee.use_shadows = True; sc.eevee.shadow_ray_count = 1; sc.eevee.shadow_step_count = 6
except Exception: pass
sc.frame_start, sc.frame_end = 1, N
bpy.context.view_layer.update()
p = world_to_camera_view(sc, cam, Vector((0, 0, 0)))                # base centre on the frame (px from top left)
json.dump({'frames': N, 'size': RES, 'pxm': PXM * 36 / 24, 'base': [p.x * RES, (1 - p.y) * RES]}, open(f'{out}/meta.json', 'w'))
for f in (range(N) if rng_ is None else range(rng_[0], rng_[-1] + 1)):
    pose(f); bpy.context.view_layer.update(); r.filepath = f'{out}/{f + 1:04d}.png'; bpy.ops.render.render(write_still=True)
