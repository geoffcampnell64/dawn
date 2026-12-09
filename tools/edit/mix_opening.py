"""Mix the opening: VO (from the picture render) + score (ducked under the VO) + burst ticks on every burst cut.
Usage: python3 -I tools/edit/mix_opening.py PICTURE.mp4 SCORE.mp3 TICK.mp3 OUT.mp4 [MUSIC_LEAD_S]
MUSIC_LEAD_S trims the score's start so its title hit lands on the cut into the Earth (v3: hit at 33.40 s, cut at 33.125 s -> 0.275)."""
import re, subprocess, sys
from pathlib import Path
pic, score, tick, out = sys.argv[1:5]
LEAD = float(sys.argv[5]) if len(sys.argv) > 5 else 0.0
# timings straight from the picture's source, so the ticks can never drift from the cuts
SRC = Path(__file__).resolve().parents[2] / 'motion' / 'src' / 'open'
burst, full = (SRC / 'OpenBurst.tsx').read_text(), (SRC / 'OpeningFull.tsx').read_text()
HOLDS = [int(x) for x in re.search(r'HOLDS = \[([^\]]*)\]', burst).group(1).split(',')]
L1 = float(re.search(r'export const L1 = ([\d.]+)', full).group(1))
CB = float(re.search(r'burst: ([\d.]+)', full).group(1))
FPS, B0 = 24, round((L1 + CB) * 24)                     # Remotion's Sequence start frame (Math.round)
cuts, f = [], B0
for h in HOLDS: f += h; cuts.append(f / FPS)              # a tick on every change of picture inside the burst
cuts = cuts[:-1]                                         # (the last change is into the Earth: the music's hit, no tick)
n = len(cuts)
ins = ['-i', pic, '-i', score] + sum([['-i', tick] for _ in cuts], [])
fl = ['[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[vo][sc]',
      f'[1:a]atrim=start={LEAD},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume=1.6[mus]',
      '[mus][sc]sidechaincompress=threshold=0.04:ratio=4:attack=20:release=400[duck]']
for i, t in enumerate(cuts):
    g = 0.22 + 0.5 * (i / (n - 1)) ** 1.5                  # subtle at first, more present as the cuts quicken
    fl.append(f'[{i + 2}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume={g:.3f},adelay={int(t * 1000)}:all=1[t{i}]')
fl.append(''.join(f'[t{i}]' for i in range(n)) + f'amix=inputs={n}:normalize=0[ticks]')
fl.append('[vo][duck][ticks]amix=inputs=3:normalize=0,alimiter=limit=0.95[a]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', *ins, '-filter_complex', ';'.join(fl), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-t', subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', pic]).decode().strip(), out], check=True)
print('cuts', [round(c, 2) for c in cuts])
