#!/usr/bin/env python3
"""Run make_s24.py for every job in s24_jobs.json (sequentially), skipping outputs that exist. Log: data/s24_results.jsonl"""
import json, subprocess, os, sys
D = '/home/user/Dawn/review/stutter'; P = '/home/user/Dawn/motion/public'
jobs = json.load(open(f'{D}/tools/{sys.argv[1] if len(sys.argv) > 1 else "s24_jobs.json"}'))
for src, mode, r, st in jobs:
    base, ext = os.path.splitext(src); alpha = mode.endswith('-alpha'); mode = mode.replace('-alpha', '')
    out = f'{P}/{base}_s24{".webm" if alpha else ".mp4"}'
    if os.path.exists(out): continue
    cmd = ['python3', '-I', f'{D}/tools/make_s24.py', f'{P}/{src}', out, '--mode', mode, '--speed', str(r), '--start', str(st)] + (['--alpha'] if alpha else [])
    p = subprocess.run(cmd, capture_output=True, text=True)
    line = p.stdout.strip().splitlines()[-1] if p.returncode == 0 else json.dumps({'src': src, 'error': p.stderr[-800:]})
    open(f'{D}/data/s24_results.jsonl', 'a').write(line + '\n'); print(src, 'ok' if p.returncode == 0 else 'FAIL', flush=True)
print('all done')
