"""Mix the opening: VO (from the picture render) + score (ducked under the VO) + burst ticks on every burst cut.
Usage: python3 -I tools/edit/mix_opening.py PICTURE.mp4 SCORE.mp3 TICK.mp3 OUT.mp4"""
import subprocess, sys
pic, score, tick, out = sys.argv[1:5]
FPS, B0, HOLDS = 24, round(28.4 * 24), [12, 11, 10, 9, 8, 7, 6, 5, 4, 4, 3, 3, 3]
cuts, f = [], B0
for h in HOLDS: cuts.append(f / FPS); f += h
n = len(cuts)
ins = ['-i', pic, '-i', score] + sum([['-i', tick] for _ in cuts], [])
fl = ['[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[vo][sc]',
      '[1:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=1.6[mus]',
      '[mus][sc]sidechaincompress=threshold=0.04:ratio=4:attack=20:release=400[duck]']
for i, t in enumerate(cuts):
    g = 0.22 + 0.5 * (i / (n - 1)) ** 1.5                  # subtle at first, more present as the cuts quicken
    fl.append(f'[{i + 2}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={g:.3f},adelay={int(t * 1000)}:all=1[t{i}]')
fl.append(''.join(f'[t{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0[ticks]')
fl.append('[vo][duck][ticks]amix=inputs=3:normalize=0,alimiter=limit=0.95[a]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(fl), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', out], check=True)
print('cuts', [round(c, 2) for c in cuts])
