"""V12 master (notes 4 and 5: the music "dips" were the final limiter pumping on a few loud sound-effect peaks). Sums the V12 layers,
applies the +9 dB loudness gain, and wherever a sound effect pushes the sum past what the voice and music alone would reach (and past the
limiter's ceiling), it lowers that EFFECT at that moment. Music and voice are never touched, so the limiter no longer pumps the music.
Usage: python3 -I tools/edit/v12_master.py   (reads renders/FILM/v12_stems/V12_{sec,music,astra_mb,keep,paper,scene_m}.flac)"""
import subprocess, pathlib, numpy as np
D = pathlib.Path('/home/user/Dawn/renders/FILM/v12_stems'); SR = 48000; G = 10 ** (9 / 20); LIM = 0.75 * 0.94   # 0.5 dB under the limiter
def load(n): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(D / n), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                                  capture_output=True, check=True).stdout, np.float32).reshape(-1, 2)
voice = load('V12_sec.flac'); N = len(voice); mus = load('V12_music.flac')[:N]
# The narration's own loud syllables were what the bus limiter caught most (pulling the music down with them). They are now limited on
# the voice alone, 1 dB under the bus ceiling, so the bus limiter has nothing of the voice's to catch.
vl = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', f'volume={G:.6f},alimiter=limit={LIM * 0.89:.4f}:level=false:attack=3:release=60:asc=1:latency=1,volume={1 / G:.6f}',
                     '-f', 'f32le', '-'], input=np.ascontiguousarray(voice).tobytes(), capture_output=True, check=True).stdout
vl = np.frombuffer(vl, np.float32).reshape(-1, 2)[:N]; print(f'voice peaks limited: {np.mean(np.abs(vl[::480, 0] - voice[:len(vl):480, 0]) > 1e-4) * 100:.2f}% of samples changed')
voice = np.pad(vl, ((0, N - len(vl)), (0, 0)))
fx = np.zeros((N, 2), np.float32)
for n in ('V12_astra_mb.flac', 'V12_keep.flac', 'V12_paper.flac', 'V12_scene_m.flac'): x = load(n)[:N]; fx[:len(x)] += x
W = SR // 100; K = N // W
def wpeak(x): return np.abs(x[:K * W]).reshape(K, W * 2).max(1)
def smooth(g):                                        # hold the lowest gain 60 ms around each window, then ease (30 ms)
    h = np.minimum.reduce([np.roll(g, s) for s in range(-6, 7)]); return np.convolve(h, np.ones(3) / 3, 'same')
def apply(x, g):
    env = np.repeat(g, W).astype(np.float32); env = np.pad(env, (0, len(x) - len(env)), constant_values=1); return x * env[:, None]
Pvm = wpeak((voice + mus) * G); tgt = np.maximum(LIM, Pvm)              # the voice and music alone set the ceiling; only effects that
gf = np.ones(K)                                                          # push the sum past it are lowered (two passes, then smoothed)
for _ in range(2):
    P = wpeak((voice + mus + apply(fx, smooth(gf))) * G); over = P > tgt * 1.005
    gf[over] *= np.clip(tgt[over] / P[over], 0, 1) ** 1.6
gf = smooth(gf); fx2 = apply(fx, gf); mus2 = mus
red_f = -20 * np.log10(gf[gf < 0.989]) if (gf < 0.989).any() else np.zeros(1)
print(f'effects lowered in {np.mean(gf < 0.989) * 100:.2f}% of 10 ms windows (median {np.median(red_f):.1f} dB, max {red_f.max():.1f} dB); music and voice untouched')
mix = voice + mus2 + fx2
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'flac', '-sample_fmt', 's32',
                str(D / 'V12_mix_prenorm.flac')], input=np.ascontiguousarray(mix, np.float32).tobytes(), check=True)
np.save(D / 'tame_gain.npy', gf.astype(np.float32))
print('wrote V12_mix_prenorm.flac')
