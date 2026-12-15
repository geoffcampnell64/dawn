# Real-ESRGAN on the CPU without torch: official .pth weights (restricted unpickler) -> ONNX graph -> ONNX Runtime.
# Weights: github.com/xinntao/Real-ESRGAN releases v0.2.5.0 (realesr-general-x4v3.pth, realesr-general-wdn-x4v3.pth), v0.2.1 (RealESRGAN_x2plus.pth).
# Used 15 Dec for p4/gm_sodium_cell.jpg v2: see tools/edit/v8_fixes4_media.sh.
# usage: esrgan_cpu.py compact <x4v3.pth> <wdn.pth> <dni_alpha> <in.png> <out.png>
#        esrgan_cpu.py rrdb2   <x2plus.pth> <in.png> <out.png>
import sys, zipfile, pickle, collections, numpy as np
import os; sys.path.insert(0, os.environ.get('ONNX_PYLIB', ''))   # 'pip install --target <dir> onnx' if onnx is missing
import onnx, onnxruntime as ort
from onnx import helper, TensorProto, numpy_helper
from PIL import Image

def load(pth):
    z = zipfile.ZipFile(pth); root = z.namelist()[0].split('/')[0]
    def rebuild(storage, offset, size, stride, *a):
        arr = np.frombuffer(z.read(f'{root}/data/{storage[1]}'), dtype=np.float32)
        return np.lib.stride_tricks.as_strided(arr[offset:], shape=size, strides=[s*4 for s in stride]).copy()
    class U(pickle.Unpickler):
        def find_class(s, mod, name):
            if (mod, name) == ('collections', 'OrderedDict'): return collections.OrderedDict
            if (mod, name) == ('torch._utils', '_rebuild_tensor_v2'): return rebuild
            if (mod, name) == ('torch', 'FloatStorage'): return 'f32'
            raise pickle.UnpicklingError(f'blocked {mod}.{name}')
        def persistent_load(s, pid): return (pid[1], pid[2])
    sd = U(z.open(f'{root}/data.pkl')).load()
    for k in ('params_ema', 'params'):
        if k in sd: return sd[k]
    return sd

class G:
    def __init__(s): s.nodes, s.inits, s.n = [], [], 0
    def t(s): s.n += 1; return f't{s.n}'
    def P(s, arr, dt=np.float32):
        name = s.t(); s.inits.append(numpy_helper.from_array(np.asarray(arr).astype(dt), name)); return name
    def op(s, typ, ins, **kw): o = s.t(); s.nodes.append(helper.make_node(typ, ins, [o], **kw)); return o
    def conv(s, x, sd, k): return s.op('Conv', [x, s.P(sd[k+'.weight']), s.P(sd[k+'.bias'])], pads=[1,1,1,1], kernel_shape=[3,3])
    def lrelu(s, x): return s.op('LeakyRelu', [x], alpha=0.2)
    def up(s, x, f): return s.op('Resize', [x, '', s.P([1,1,f,f])], mode='nearest', coordinate_transformation_mode='asymmetric', nearest_mode='floor')
    def model(s, out, shape):
        g = helper.make_graph(s.nodes, 'esr', [helper.make_tensor_value_info('input', TensorProto.FLOAT, shape)],
                              [helper.make_tensor_value_info(out, TensorProto.FLOAT, [1,3,None,None])], s.inits)
        m = helper.make_model(g, opset_imports=[helper.make_opsetid('', 17)]); m.ir_version = 8; onnx.checker.check_model(m); return m

def compact(sd, shape):
    g = G(); cur = 'input'
    for j in sorted({int(k.split('.')[1]) for k in sd}):
        b = sd.get(f'body.{j}.bias')
        cur = g.conv(cur, sd, f'body.{j}') if b is not None else g.op('PRelu', [cur, g.P(sd[f'body.{j}.weight'].reshape(-1,1,1))])
    ps = g.op('DepthToSpace', [cur], blocksize=4, mode='CRD')
    return g.model(g.op('Add', [ps, g.up('input', 4)]), shape)

def rrdb2(sd, shape):
    g = G(); _, C, H, W = shape
    x = g.op('Reshape', ['input', g.P([1, C, H//2, 2, W//2, 2], np.int64)])
    x = g.op('Transpose', [x], perm=[0,1,3,5,2,4]); x = g.op('Reshape', [x, g.P([1, C*4, H//2, W//2], np.int64)])
    feat = g.conv(x, sd, 'conv_first'); body = feat
    nb = len({k.split('.')[1] for k in sd if k.startswith('body.')})
    for i in range(nb):
        inp = body
        for r in (1, 2, 3):
            p = f'body.{i}.rdb{r}'; xs = [inp]
            for c in range(1, 5): xs.append(g.lrelu(g.conv(g.op('Concat', xs, axis=1) if len(xs) > 1 else xs[0], sd, f'{p}.conv{c}')))
            x5 = g.conv(g.op('Concat', xs, axis=1), sd, f'{p}.conv5')
            inp = g.op('Add', [g.op('Mul', [x5, g.P(0.2)]), inp])
        body = g.op('Add', [g.op('Mul', [inp, g.P(0.2)]), body])
    feat = g.op('Add', [feat, g.conv(body, sd, 'conv_body')])
    feat = g.lrelu(g.conv(g.up(feat, 2), sd, 'conv_up1')); feat = g.lrelu(g.conv(g.up(feat, 2), sd, 'conv_up2'))
    return g.model(g.conv(g.lrelu(g.conv(feat, sd, 'conv_hr')), sd, 'conv_last'), shape)

mode = sys.argv[1]
if mode == 'compact':
    a, b, alpha = load(sys.argv[2]), load(sys.argv[3]), float(sys.argv[4]); fin, fout = sys.argv[5:7]
    sd = {k: alpha*a[k] + (1-alpha)*b[k] for k in a}   # DNI, as inference_realesrgan.py -dn
else:
    sd = load(sys.argv[2]); fin, fout = sys.argv[3:5]
img = np.asarray(Image.open(fin).convert('RGB'), np.float32) / 255.
x = img.transpose(2, 0, 1)[None].copy()
m = (compact if mode == 'compact' else rrdb2)(sd, list(x.shape))
so = ort.SessionOptions(); so.intra_op_num_threads = 4
sess = ort.InferenceSession(m.SerializeToString(), so, providers=['CPUExecutionProvider'])
y = sess.run(None, {'input': x})[0][0]
Image.fromarray((np.clip(y.transpose(1, 2, 0), 0, 1) * 255. + 0.5).astype(np.uint8)).save(fout); print(fout, y.shape)
