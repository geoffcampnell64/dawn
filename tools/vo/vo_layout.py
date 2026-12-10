"""Lay out a Part's VO lines from the takes on disk: rebuild vo/<Part>/lines.json (start, dur) and vo/<Part>/words.json.
Usage: python3 -I tools/vo/vo_layout.py ROOT PART [--write]     (without --write: print the diff only, change nothing)

dur   = ffprobe duration of vo/<Part>/<file>, rounded to 1 ms.
start = the first line keeps its start; each later line starts after the previous one plus a gap:
  P2-P7 ("exact" chain, as the files were built): gap 2.5 s after a Part title line (script text "Part ..."), else 0.7 s;
        starts are accumulated from the unrounded durations, then rounded.
  P1    (draft layout, kept as built): each line keeps the gap it has in the current lines.json (0.4 s; 1.7 s before
        L15 and 1.101 s before L17); starts are chained from the rounded values.
words.json = {line: words} with each line's words from vo/<Part>/<file stem>.words.json when that file exists, else the
current entry (P1's lines have no per-line words files except the re-recorded ones).
Everything else in lines.json (order, files, holds, credits, notes) is kept."""
import json, re, subprocess, sys
from pathlib import Path


def probe(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)],
                                capture_output=True, text=True, check=True).stdout)


def script_text(root):
    t = {}
    for f in sorted((root / 'script/parts').glob('*.txt')):
        for l in open(f, encoding='utf-8'):
            m = re.match(r'^(L\d+):\s*(.*)', l)
            if m: t[m.group(1)] = m.group(2).strip()
    return t


def layout(root, part):
    vo = root / 'vo' / part
    cur = json.load(open(vo / 'lines.json', encoding='utf-8'))
    L = cur['lines']
    new = json.loads(json.dumps(cur))
    N = new['lines']
    D = [probe(vo / l['file']) for l in L]
    if part == 'P1':
        gaps = [None] + [round(L[i]['start'] - L[i - 1]['start'] - L[i - 1]['dur'], 3) for i in range(1, len(L))]
        s = L[0]['start']
        for i, l in enumerate(N):
            if i: s = round(s + round(D[i - 1], 3) + gaps[i], 3)
            l['start'], l['dur'] = s, round(D[i], 3)
    else:
        txt = script_text(root)
        x = L[0]['start']
        for i, l in enumerate(N):
            if i:
                g = 2.5 if txt.get(L[i - 1]['line'], '').startswith('Part ') else 0.7
                x = x + D[i - 1] + g
            l['start'], l['dur'] = round(x, 3), round(D[i], 3)
    words = json.load(open(vo / 'words.json', encoding='utf-8'))
    W = {}
    for l in N:
        f = vo / (Path(l['file']).stem + '.words.json')
        W[l['line']] = json.load(open(f, encoding='utf-8')) if f.exists() else words[l['line']]
    return cur, new, words, W


def main():
    root, part = Path(sys.argv[1]), sys.argv[2]
    write = '--write' in sys.argv
    cur, new, words, W = layout(root, part)
    old_s = json.dumps(cur, indent=1); new_s = json.dumps(new, indent=1)
    oldw_s = (root / 'vo' / part / 'words.json').read_text(encoding='utf-8'); neww_s = json.dumps(W)
    n = 0
    for a, b in zip(cur['lines'], new['lines']):
        if a['start'] != b['start'] or a['dur'] != b['dur']:
            n += 1
            print(f"{part} {a['line']:5} start {a['start']:9.3f} -> {b['start']:9.3f} ({b['start'] - a['start']:+.3f})"
                  f"  dur {a['dur']:7.3f} -> {b['dur']:7.3f} ({b['dur'] - a['dur']:+.3f})")
    wd = [k for k in W if W[k] != words.get(k)]
    print(f"{part}: lines.json {'identical' if old_s == new_s else f'{n} line(s) differ'}; "
          f"words.json {'identical' if oldw_s == neww_s else 'differs in ' + (', '.join(wd) or 'formatting only')}")
    if write:
        (root / 'vo' / part / 'lines.json').write_text(new_s, encoding='utf-8')
        (root / 'vo' / part / 'words.json').write_text(neww_s, encoding='utf-8')
        print('written')


if __name__ == '__main__':
    main()
