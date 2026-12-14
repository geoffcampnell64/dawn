#!/usr/bin/env python3
"""Run make_s24.py for every job in s24_jobs.json, sequentially; outputs that exist are skipped. Log: data/s24_results.jsonl"""
import json, subprocess, os, sys
D = '/home/user/Dawn/review/stutter'; P = '/home/user/Dawn/motion/public'
for j in json.load(open(f'{D}/tools/s24_jobs.json')):
    base, ext = os.path.splitext(j['out']); alpha = j['mode'].endswith('-alpha'); mode = j['mode'].replace('-alpha', '')
    out = f'{P}/{base}_s24{".webm" if alpha else ".mp4"}'
    if os.path.exists(out): continue
    src = j['src'] if j['src'].startswith('/') else f'{P}/{j["src"]}'
    cmd = ['python3', '-I', f'{D}/tools/make_s24.py', src, out, '--mode', mode, '--speed', str(j['speed']), '--start', str(j['start'])]
    cmd += (['--alpha'] if alpha else []) + (['--ss', str(j['ss'])] if j['ss'] is not None else []) + (['--t', str(j['t'])] if j['t'] is not None else [])
    cmd += (['--pre', j['pre']] if j['pre'] else [])
    p = subprocess.run(cmd, capture_output=True, text=True, stdin=subprocess.DEVNULL)
    if p.returncode == 0: rec = json.loads(p.stdout.strip().splitlines()[-1]); rec['job'] = j
    else:
        rec = {'job': j, 'error': p.stderr[-800:]}
        if os.path.exists(out): os.remove(out)                     # never leave a half-written file in public
    open(f'{D}/data/s24_results.jsonl', 'a').write(json.dumps(rec) + '\n'); print(j['out'], 'ok' if p.returncode == 0 else 'FAIL', flush=True)
print('all done')
