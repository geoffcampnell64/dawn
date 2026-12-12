#!/usr/bin/env python3
"""Middle-ground pacing for the whole film (Geoff, 12 Dec 2026; docs/pacing_eval_20261212.md).

For every Part P1-P7:
  1. back up vo/<P>/lines.json, words.json, every line mp3 and per-line words file into vo/<P>/prepace/ (once; reruns start
     from the backup, so this script is idempotent),
  2. insert sentence pauses with tools/vo/pace.py (0.30 s after a plain sentence, 0.55 s after one that carries a number,
     cap 0.8 s), writing the paced mp3 and words back to the same file names,
  3. re-lay the Part: 1.0 s between lines, 1.6 s before a topic turn (TURNS), 2.5 s after a Part title (as before); Part One
     keeps its opening (L1, L3, L5 starts unchanged, so OPENING and the OPENING->Section A join do not move) and its title/card
     gaps (L13->L15->L17->L19),
  4. write vo/<P>/warp.json: [[old_part_s, new_part_s], ...] control points (line starts, every word start/end, line ends)
     so hard-coded Part times in the motion code can be mapped with a piecewise-linear warp.
Usage: python3 -I tools/vo/pace_all.py ROOT [--write]
"""
import json, re, shutil, subprocess, sys, tempfile
from pathlib import Path

BASE, NUM, MAX = 0.30, 0.55, 0.80
GAP, TURN_GAP, TITLE_GAP = 1.0, 1.6, 2.5
TURNS = {'L29', 'L33', 'L49', 'L57', 'L61', 'L75', 'L87', 'L95', 'L101', 'L109', 'L119', 'L127', 'L131', 'L141', 'L145'}
NO_PACE = {'L1', 'L3', 'L15', 'L17'}          # opening lines (score-synced) and the title/Part One card lines
P1_KEEP_GAP_BEFORE = {'L3', 'L5', 'L15', 'L17', 'L19'}


def probe(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)],
                                capture_output=True, text=True, check=True).stdout.strip().strip(','))


def script_text(root):
    t = {}
    for f in sorted((root / 'script/parts').glob('*.txt')):
        for l in open(f, encoding='utf-8'):
            m = re.match(r'^(L\d+):\s*(.*)', l)
            if m: t[m.group(1)] = m.group(2).strip()
    return t


def part(root, P, write):
    vo = root / 'vo' / P; bk = vo / 'prepace'
    if not bk.exists():
        if not write: print(f'{P}: (dry run, no backup yet)')
        else:
            bk.mkdir()
            shutil.copy2(vo / 'lines.json', bk / 'lines.json'); shutil.copy2(vo / 'words.json', bk / 'words.json')
            for l in json.load(open(vo / 'lines.json'))['lines']:
                shutil.copy2(vo / l['file'], bk / Path(l['file']).name)
                wf = vo / (Path(l['file']).stem + '.words.json')
                if wf.exists(): shutil.copy2(wf, bk / wf.name)
    src = bk if bk.exists() else vo
    cur = json.load(open(src / 'lines.json')); words = json.load(open(src / 'words.json'))
    L = cur['lines']; txt = script_text(root)
    newW, D, tmp = {}, [], Path(tempfile.mkdtemp())
    for l in L:
        name = Path(l['file']).name; a_in = src / name
        if l['line'] in NO_PACE or txt.get(l['line'], '').startswith('Part ') or not words.get(l['line']):
            newW[l['line']] = words[l['line']]; D.append(probe(a_in))
            if write and src != vo: shutil.copy2(a_in, vo / l['file'])
            continue
        wi = tmp / 'w.json'; json.dump(words[l['line']], open(wi, 'w'))
        out = (vo / l['file']) if write else tmp / name
        wo = tmp / 'wo.json'
        r = subprocess.run([sys.executable, '-I', str(root / 'tools/vo/pace.py'), str(a_in), str(wi), str(out), str(wo),
                            '--base', str(BASE), '--num', str(NUM), '--max', str(MAX)], capture_output=True, text=True, check=True)
        newW[l['line']] = json.load(open(wo)); D.append(probe(out))
        if write:
            pl = vo / (Path(l['file']).stem + '.words.json')
            if (src / pl.name).exists(): json.dump(newW[l['line']], open(pl, 'w'))
    # layout
    new = json.loads(json.dumps(cur)); N = new['lines']
    x = L[0]['start']
    for i, l in enumerate(N):
        if i:
            prev, cid = L[i - 1], l['line']
            if txt.get(prev['line'], '').startswith('Part ') and P != 'P1': g = TITLE_GAP
            elif P == 'P1' and cid in P1_KEEP_GAP_BEFORE: g = round(L[i]['start'] - prev['start'] - prev['dur'], 3)
            elif cid in TURNS: g = TURN_GAP
            else: g = GAP
            x = x + D[i - 1] + g
        l['start'], l['dur'] = round(x, 3), round(D[i], 3)
    new['note'] = (cur.get('note', '') + f' | 12 Dec paced (tools/vo/pace_all.py): sentence pauses {BASE}/{NUM} s, '
                   f'{GAP} s between lines, {TURN_GAP} s before topic turns; originals in prepace/.')
    # warp control points
    pts = [(0.0, 0.0)]
    for lo, ln in zip(L, N):
        wo_, wn_ = words[lo['line']], newW[lo['line']]
        pts.append((lo['start'], ln['start']))
        for a, b in zip(wo_, wn_):
            pts.append((lo['start'] + a[1], ln['start'] + b[1])); pts.append((lo['start'] + a[2], ln['start'] + b[2]))
        pts.append((lo['start'] + lo['dur'], ln['start'] + ln['dur']))
    pts = sorted(set((round(a, 3), round(b, 3)) for a, b in pts))
    mono = [pts[0]]
    for a, b in pts[1:]:
        if a > mono[-1][0] and b >= mono[-1][1]: mono.append((a, b))
    old_end = L[-1]['start'] + L[-1]['dur']; new_end = N[-1]['start'] + N[-1]['dur']
    print(f'{P}: {old_end:.1f} s -> {new_end:.1f} s (+{new_end - old_end:.1f})')
    if write:
        json.dump(new, open(vo / 'lines.json', 'w'), indent=1, ensure_ascii=False)
        json.dump(newW, open(vo / 'words.json', 'w'), ensure_ascii=False)
        json.dump([list(p) for p in mono], open(vo / 'warp.json', 'w'))
    return new_end - old_end


if __name__ == '__main__':
    root = Path(sys.argv[1]); write = '--write' in sys.argv
    tot = sum(part(root, P, write) for P in ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7'])
    print(f'total +{tot:.1f} s')
