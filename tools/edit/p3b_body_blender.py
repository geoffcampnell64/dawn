# P3B Body (L87), options b and c: the BodyParts3D whole-body anatomy (DBCLS, CC BY-SA 2.1 JP; meshes as simplified in the
# "human-body" atlas by A. Parrón, CC BY-SA 4.0, models/*.js decoded to GLB in assets/stills/medical/bodyparts3d/) seen front-on
# through an orthographic camera (1.78 m frame height, 800 x 1600 px), written to assets/stills/medical/body_bp3d/:
#   <tissue>.exr     a "thickness" pass per tissue class (skin, bone, cart, lung, heart, organ, brain, eye): an emission-only volume
#                    inside that tissue's meshes, so the pixel grows with the path through it -> option (b), a projection radiograph
#   cut_<y0>.npz     the meshes cut by the coronal plane y = y0 (bmesh bisect): 2D segments per tissue and structure -> option (c),
#                    a coronal MRI-like section (even-odd filled in tools/edit/p3b_medical_media.py)
# Run niced, one Blender at a time (CPU, Cycles at 24 samples, < 1 min):
#   nice -n 15 /opt/blender-5.3.1-linux-x64/blender -b --factory-startup -P tools/edit/p3b_body_blender.py -- ROOT
import bpy, bmesh, json, sys
from pathlib import Path
import numpy as np
ROOT = Path(sys.argv[sys.argv.index('--') + 1]); SRC = ROOT / 'assets/stills/medical/bodyparts3d'; OUT = ROOT / 'assets/stills/medical/body_bp3d'
OUT.mkdir(parents=True, exist_ok=True)
CUTS = [-0.155, -0.130, -0.120, -0.090, -0.060, -0.040]           # coronal planes (m; the body faces -y, eyes at y = -0.16)
bpy.ops.wm.read_factory_settings(use_empty=True)
t = (SRC / 'anatomia.js').read_text(); j = json.loads(t[t.index('{'):t.rindex('}') + 1])
EN = {p['id']: p['en'] for p in j['parts']}
GUT = ('intestine', 'colon', 'stomach', 'duodenum', 'jejunum', 'ileum', 'cecum', 'rectum', 'esophagus')
def tissue(sys_, nm):
    if sys_ == 'teg': return 'skin' if nm == 'skin' else None
    if sys_ == 'esq': return 'cart' if ('cartilage' in nm or 'disc' in nm) else 'bone'
    if sys_ == 'mus': return 'muscle'
    if sys_ == 'res': return 'lung' if ('lung' in nm or 'trachea' in nm or 'bronch' in nm) else 'organ'
    if sys_ == 'car': return 'heart'
    if sys_ == 'dig': return 'gut' if any(k in nm for k in GUT) else 'organ'
    if sys_ == 'uri': return 'organ'
    if sys_ == 'ner': return 'eye' if nm == 'eyeball' else ('csf' if ('ventric' in nm or 'choroid' in nm or 'aqueduct' in nm) else 'brain')
objs = []
for s in ['teg', 'esq', 'mus', 'res', 'car', 'dig', 'uri', 'ner']:
    before = set(bpy.data.objects.keys()); bpy.ops.import_scene.gltf(filepath=str(SRC / f'{s}.glb')); new = set(bpy.data.objects.keys()) - before
    for n in sorted(new):
        o = bpy.data.objects[n]
        if o.type != 'MESH': continue
        nm = EN.get(n) or EN.get(o.parent.name if o.parent else '', '?'); g = tissue(s, nm)
        if g: objs.append((g, nm, o))
        else: o.hide_render = True
# ---- (c) coronal cuts
for y0 in CUTS:
    segs = {}
    for i, (g, nm, o) in enumerate(objs):
        bm = bmesh.new(); bm.from_mesh(o.data); bm.transform(o.matrix_world)
        r = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, y0, 0), plane_no=(0, 1, 0), dist=1e-6)
        cut = [e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
        if cut: segs[f'{i}|{g}|{nm}'] = np.array([[e.verts[0].co.x, e.verts[0].co.z, e.verts[1].co.x, e.verts[1].co.z] for e in cut], np.float32)
        bm.free()
    np.savez_compressed(OUT / f'cut_{y0:+.3f}.npz', **segs); print('CUT', y0, len(segs))
# ---- (b) thickness passes (the muscles are left out: the skin volume carries the soft tissue)
mat = bpy.data.materials.new('vol'); mat.use_nodes = True; nt = mat.node_tree; nt.nodes.clear()
out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); nt.links.new(em.outputs[0], out.inputs['Volume'])
groups = {}
for g, nm, o in objs:
    o.data.materials.clear(); o.data.materials.append(mat)
    if g == 'muscle': o.hide_render = True; continue
    groups.setdefault({'gut': 'organ', 'csf': 'brain'}.get(g, g), []).append(o)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = False
sc.cycles.max_bounces = 0; sc.cycles.volume_bounces = 0; sc.cycles.transparent_max_bounces = 64; sc.render.threads = 3
w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0; sc.world = w
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = 800, 1600, 100
sc.render.image_settings.file_format = 'OPEN_EXR'; sc.render.image_settings.color_depth = '32'; sc.render.image_settings.color_mode = 'RGB'
sc.view_settings.view_transform = 'Standard'
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 1.78; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
co.location = (0, -5, 0.83); co.rotation_euler = (1.5707963, 0, 0)
for g in groups:
    for k, v in groups.items():
        for o in v: o.hide_render = (k != g)
    sc.render.filepath = str(OUT / f'{g}.exr'); bpy.ops.render.render(write_still=True); print('PASS', g)
