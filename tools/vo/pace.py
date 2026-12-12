#!/usr/bin/env python3
"""Insert breathing room into a recorded narration line, without re-recording it.

The ElevenLabs takes run sentences together (median gap between sentences ~0.1 s). This cuts the line at sentence ends (from
its word timings) and inserts silence there: a base pause, longer after a sentence that carries a number. It writes the new
audio and a shifted words.json, so cue() timings in the motion code stay correct.

usage: pace.py IN.mp3 IN.words.json OUT.mp3 OUT.words.json [--base 0.45] [--num 0.25] [--max 0.9]
"""
import argparse, json, re, subprocess, sys

NUMW = set('one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen '
           'nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion trillion half percent'.split())

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('inp'); ap.add_argument('words'); ap.add_argument('out'); ap.add_argument('out_words')
    ap.add_argument('--base', type=float, default=0.45); ap.add_argument('--num', type=float, default=0.25)
    ap.add_argument('--max', type=float, default=0.9)
    a = ap.parse_args()
    ws = json.load(open(a.words))
    if isinstance(ws, dict): ws = ws['words']
    # sentence ends: word ending in . ? ! (optionally a closing quote), not the last word
    cuts, sent_has_num, add = [], False, []
    for k, (t, s, e) in enumerate(ws):
        if re.sub(r'[^a-z]', '', t.lower()) in NUMW or re.search(r'\d', t): sent_has_num = True
        if k < len(ws) - 1 and re.search(r'[.?!]["”’]?$', t):
            gap = ws[k + 1][1] - e
            target = min(a.max, a.base + (a.num if sent_has_num else 0.0))
            extra = max(0.0, target - gap)
            if extra > 0.02:
                cut = e + min(gap, 0.06)          # cut just after the word's tail, inside the existing gap
                cuts.append(cut); add.append(extra)
            sent_has_num = False
    # build: segments between cuts, silence after each
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', a.inp]).decode().strip().strip(','))
    edges = [0.0] + cuts + [dur]
    flt, labels = [], []
    for i in range(len(edges) - 1):
        flt.append(f'[0:a]atrim={edges[i]:.4f}:{edges[i+1]:.4f},asetpts=PTS-STARTPTS,aresample=44100,aformat=sample_fmts=fltp:channel_layouts=mono[s{i}]'); labels.append(f'[s{i}]')
        if i < len(add):
            flt.append(f'anullsrc=r=44100:cl=mono,atrim=0:{add[i]:.4f},aformat=sample_fmts=fltp:channel_layouts=mono[z{i}]'); labels.append(f'[z{i}]')
    flt.append(''.join(labels) + f'concat=n={len(labels)}:v=0:a=1,aresample=44100[o]')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a.inp, '-filter_complex', ';'.join(flt), '-map', '[o]',
                    '-c:a', 'libmp3lame', '-b:a', '192k', a.out], check=True)
    # shift words
    out_ws, shift, ci = [], 0.0, 0
    for t, s, e in ws:
        while ci < len(cuts) and s >= cuts[ci]: shift += add[ci]; ci += 1
        out_ws.append([t, round(s + shift, 3), round(e + shift, 3)])
    json.dump(out_ws, open(a.out_words, 'w'))
    print(f'{len(cuts)} pauses added, +{sum(add):.2f} s')

if __name__ == '__main__':
    sys.exit(main())
