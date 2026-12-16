"""Grade the real toss frames (renders/coin/TOSS_thumb: frame 12 = tails square, 18 = edge-on, 24 = heads square, 15 deg apart)
with the same look as coin_grade.py: frames showing tails in steel, the edge and heads frames in gold, glint on heads square.
Usage: python3 -I tools/packaging/toss_grade.py SRC_DIR OUT_DIR   (writes toss_12_g.png ... toss_24_g.png)"""
import sys, pathlib, shutil
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import coin_grade as cg
src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
cg.SRC, cg.OUT = out, out
for i in range(12, 25):
    shutil.copy(src / f'{i}.png', out / f'toss_{i}.png')
    # tilted faces catch less of the key, so they get a gentler curve than the square ones
    if i < 18: cg.grade(f'toss_{i}', cg.STEEL, False, 1.5 if i == 12 else 1.1)
    else: cg.grade(f'toss_{i}', cg.GOLD, i == 24, 1.12 if i in (18, 19, 24) else 1.45)
