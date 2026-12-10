"""Encode an RGBA PNG sequence with Blender's own encoder (no ffmpeg on the PC).
blender -b -P tools/coin/encode_turn.py -- --src renders/coin/COIN-TURN --name COIN-TURN_v01
Writes assets/coin/shots/<name>.mp4 (H.264, over black, 1920x1080) and <name>_alpha.webm (VP9 with alpha, 1920x1080).
Frames smaller than 1920x1080 (e.g. a 75% render) are scaled to fit.
"""
import os, sys, bpy
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def opt(k, d): return args[args.index(k) + 1] if k in args else d
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
src = os.path.join(ROOT, opt('--src', 'renders/coin/COIN-TURN')); name = opt('--name', 'COIN-TURN_v01')
only = opt('--only', '')            # 'mp4' or 'webm' to make just one
files = sorted(f for f in os.listdir(src) if f.endswith('.png'))
dst = os.path.join(ROOT, 'assets', 'coin', 'shots'); os.makedirs(dst, exist_ok=True)

def encode(kind):
    bpy.ops.wm.read_factory_settings(use_empty=True); e = bpy.context.scene
    se = e.sequence_editor_create(); col = se.strips if hasattr(se, 'strips') else se.sequences
    st = col.new_image(name='seq', filepath=os.path.join(src, files[0]), channel=1, frame_start=1, fit_method='FIT')
    for f in files[1:]: st.elements.append(f)
    e.frame_start, e.frame_end = 1, len(files); e.render.fps = 24
    e.render.resolution_x, e.render.resolution_y, e.render.resolution_percentage = 1920, 1080, 100
    e.view_settings.view_transform = 'Standard'; e.render.use_sequencer = True
    im = e.render.image_settings
    if hasattr(im, 'media_type'): im.media_type = 'VIDEO'
    im.file_format = 'FFMPEG'; ff = e.render.ffmpeg
    if kind == 'mp4':
        ff.format = 'MPEG4'; ff.codec = 'H264'; im.color_mode = 'RGB'          # alpha dropped -> over black
        ff.constant_rate_factor = 'PERC_LOSSLESS'; ff.ffmpeg_preset = 'GOOD'
        e.render.film_transparent = False
        e.render.filepath = os.path.join(dst, f'{name}.mp4')
    else:
        ff.format = 'WEBM'; ff.codec = 'WEBM'; im.color_mode = 'RGBA'          # VP9 with alpha
        ff.constant_rate_factor = 'HIGH'; ff.ffmpeg_preset = 'GOOD'
        e.render.filepath = os.path.join(dst, f'{name}_alpha.webm')
    bpy.ops.render.render(animation=True)

for k in ('mp4', 'webm'):
    if not only or only == k: encode(k)
