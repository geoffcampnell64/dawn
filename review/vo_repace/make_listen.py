#!/usr/bin/env python3
"""Listening files for the VO re-pace (review only; not film audio).
  review/vo_repace/<P>_new.wav   each Part's staged VO (vo_staging/<P>/ at its new lines.json starts), 16-bit mono
  review/vo_repace/spots.mp3     20 spots: before (vo/, film v4) then after (vo_staging/), 6.5 s each, a short beep between
                                 the two halves of a spot and a double beep between spots
  review/vo_repace/spots.md      what each spot is, its time in spots.mp3, film v4 time and new Part time
Spots: the worst events of review/vo_audit/vo_suspects.csv (largest clipped fragments, tail splits, I. J.), the six TTS
hesitations and P2 L51 / L53, at most 4 per Part.
Usage: python3 review/vo_repace/make_listen.py
"""
import csv, json, re, subprocess, sys
from pathlib import Path
import numpy as np
ROOT = Path('/home/user/Dawn'); OUT = ROOT / 'review/vo_repace'
sys.path.insert(0, str(ROOT / 'tools/vo')); import pace2
SR = 44100


def mix(folder, lines):
    end = max(l['start'] + l['dur'] for l in lines) + 1
    z = np.zeros(int(end * SR), np.float32)
    for l in lines:
        y = pace2.load(folder / l['file']).astype(np.float32); i = int(round(l['start'] * SR))
        z[i:i + len(y)] += y[:len(z) - i]
    return z


def wav(p, x):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', str(p)],
                   input=np.asarray(x, np.float32).tobytes(), check=True)


def beep(n=1):
    t = np.arange(int(0.12 * SR)) / SR; b = 0.1 * np.sin(2 * np.pi * 880 * t) * np.hanning(len(t))
    gap = np.zeros(int(0.08 * SR)); out = [np.zeros(int(0.35 * SR))]
    for _ in range(n): out += [b, gap]
    return np.concatenate(out + [np.zeros(int(0.3 * SR))]).astype(np.float32)


SPECIAL = [('P1', 'L23', 'to', 'finish.', 'TTS hesitation "to finish." (4:40.7)'), ('P2', 'L51', 'touch', 'it.', 'TTS hesitation "touch it." (13:19.1)'),
           ('P2', 'L53', 'at', 'it.', 'TTS hesitation + swallowed "it.": "a real look at it." (13:59.3-14:00.2)'),
           ('P4', 'L95', 'of', 'it.', 'TTS hesitation "of it." (27:28.0)'), ('P6', 'L129', 'a', 'degree.', 'TTS hesitation "a degree." (38:14.3)'),
           ('P6', 'L129', 'come', 'down.', 'TTS hesitation "come down." + run-on into "Superintelligent" (38:21.1)')]


def main():
    sus = list(csv.DictReader(open(ROOT / 'review/vo_audit/vo_suspects.csv')))
    def frag(r):
        m = re.search(r'first (\d+) ms', r['evidence']); return int(m.group(1)) if m else 0
    worst = sorted([r for r in sus if r['type'].startswith(('stutter', 'mid-name')) and r['confidence'] == 'high'],
                   key=lambda r: (-frag(r), r['film_s']))
    data = {}
    for P in pace2.PARTS:
        Lc = json.load(open(ROOT / 'vo' / P / 'lines.json'))['lines']; Ln = json.load(open(ROOT / 'vo_staging' / P / 'lines.json'))['lines']
        data[P] = dict(Lc={l['line']: l for l in Lc}, Ln={l['line']: l for l in Ln}, Wc=json.load(open(ROOT / 'vo' / P / 'words.json')),
                       Wn=json.load(open(ROOT / 'vo_staging' / P / 'words.json')))
        new = mix(ROOT / 'vo_staging' / P, Ln); wav(OUT / f'{P}_new.wav', new); print(P, 'new', round(len(new) / SR, 1), flush=True)
    picks, per = [], {}
    for P, lid, w, w2, why in SPECIAL:
        Wc = data[P]['Wc'][lid]; i = next(k for k in range(len(Wc) - 1) if Wc[k][0] == w and Wc[k + 1][0] == w2)
        picks.append(dict(part=P, line=lid, line_t=Wc[i + 1][1], why=why)); per[P] = per.get(P, 0) + 1
    seen = {(p['part'], p['line'], round(p['line_t'])) for p in picks}
    for r in worst:
        if len(picks) >= 20: break
        P, lid, t = r['part'], r['line'], float(r['line_t'])
        if per.get(P, 0) >= 4 or any(q[0] == P and q[1] == lid and abs(q[2] - t) < 8 for q in seen): continue
        picks.append(dict(part=P, line=lid, line_t=t, why=f"{r['type']}: {r['evidence'][:90]}")); per[P] = per.get(P, 0) + 1
        seen.add((P, lid, round(t)))
    picks.sort(key=lambda p: (pace2.PARTS.index(p['part']), data[p['part']]['Lc'][p['line']]['start'] + p['line_t']))
    cache, parts, rows, pos = {}, [], [], 0.0
    def seg(P, which, t0):
        if (P, which) not in cache:
            for k in [k for k in cache if k[0] != P]: del cache[k]
            folder = ROOT / ('vo' if which == 'b' else 'vo_staging') / P
            cache[(P, which)] = mix(folder, list((data[P]['Lc'] if which == 'b' else data[P]['Ln']).values()))
        z = cache[(P, which)]; return z[max(int(t0 * SR), 0):int((t0 + 6.5) * SR)]
    for n, pk in enumerate(picks, 1):
        P, lid, t = pk['part'], pk['line'], pk['line_t']; d = data[P]
        Wc, Wn = d['Wc'][lid], d['Wn'][lid]
        pairs = pace2.lcs([pace2.norm(w[0]) for w in Wc], [pace2.norm(w[0]) for w in Wn])
        i, j = min(pairs, key=lambda q: abs(Wc[q[0]][1] - t))
        tb = d['Lc'][lid]['start'] + t; ta = d['Ln'][lid]['start'] + Wn[j][1] + (t - Wc[i][1])
        film = re.search(r'\((\d+:\d+\.\d)\)', pk['why'])
        fv4 = next((r['film_mmss'] for r in sus if r['part'] == P and r['line'] == lid and abs(float(r['line_t']) - t) < 0.3), '')
        b = seg(P, 'b', tb - 3.0); a = seg(P, 'a', ta - 3.0)
        rows.append(dict(n=n, at=f'{int(pos // 60)}:{pos % 60:04.1f}', part=P, line=lid, film_v4=fv4 or (film.group(1) if film else ''),
                         part_t_before=round(tb, 2), part_t_after=round(ta, 2), what=pk['why']))
        parts += [b, beep(1), a, beep(2)]; pos += (len(b) + len(beep(1)) + len(a) + len(beep(2))) / SR
    x = np.concatenate(parts)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '160k',
                    str(OUT / 'spots.mp3')], input=x.tobytes(), check=True)
    with open(OUT / 'spots.md', 'w') as f:
        f.write('# VO re-pace: 20 listening spots (`spots.mp3`)\n\nEach spot: 6.5 s BEFORE (film v4 VO), one beep, 6.5 s AFTER (staged), two beeps. '
                'The event sits 3 s into each half.\n\n| # | at (spots.mp3) | Part line | film v4 | Part s before -> after | what |\n|---|---|---|---|---|---|\n')
        for r in rows:
            f.write(f"| {r['n']} | {r['at']} | {r['part']} {r['line']} | {r['film_v4']} | {r['part_t_before']} -> {r['part_t_after']} | {r['what']} |\n")
    print('spots', len(rows), round(len(x) / SR, 1), 's')


if __name__ == '__main__':
    main()
