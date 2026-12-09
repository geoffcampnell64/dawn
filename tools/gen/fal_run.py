"""Run fal queue jobs in parallel, download the outputs, log each to ledger/generations.csv.
The fal key is injected by the network proxy (no env var needed).
Usage: python3 -I tools/gen/fal_run.py ROOT jobs.json OUTDIR   |   cancel queued jobs: python3 -I tools/gen/fal_run.py ROOT --cancel
jobs.json: [{"shot": "P1-003", "endpoint": "...", "input": {...}, "tag": "short-name", "est_usd": 0.03}]
Reference images (inspo photos, a previous plate): write any input value as "@file:relative/or/absolute/path.jpg" (also inside lists,
e.g. "image_urls": ["@file:refs/originals/I11.jpg"]); it is sent inline as a data URI, resized to <= 2048 px, so no upload host is needed."""
import base64, csv, datetime, io, json, subprocess, sys, time
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
if len(sys.argv) > 2 and sys.argv[2] == '--cancel':   # cancel every recorded request that is still queued
    ROOT = Path(sys.argv[1]); pf = ROOT / 'gen' / 'fal_pending.jsonl'
    for line in (pf.read_text().splitlines() if pf.exists() else []):
        r = json.loads(line)
        if r.get('cancel_url'): print(r['tag'], subprocess.run(['curl', '-sS', '-m', '30', '-X', 'PUT', r['cancel_url']], capture_output=True, text=True).stdout[:200])
    sys.exit(0)
ROOT, JOBS, OUT = Path(sys.argv[1]), json.load(open(sys.argv[2])), Path(sys.argv[3]); OUT.mkdir(parents=True, exist_ok=True)
def inline(v):
    if isinstance(v, str) and v.startswith('@file:'):
        from PIL import Image
        f = Path(v[6:]); f = f if f.is_absolute() else ROOT / f
        im = Image.open(f).convert('RGB'); im.thumbnail((2048, 2048)); b = io.BytesIO(); im.save(b, 'JPEG', quality=92)
        return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
    if isinstance(v, dict): return {k: inline(x) for k, x in v.items()}
    if isinstance(v, list): return [inline(x) for x in v]
    return v
def http(method, url, body=None):
    cmd = ['curl', '-sS', '-m', '120', '-X', method, url, '-H', 'Content-Type: application/json']
    if body is not None: cmd += ['--data-binary', '@-']
    r = subprocess.run(cmd, input=json.dumps(body) if body is not None else None, capture_output=True, text=True)
    try: return json.loads(r.stdout)
    except Exception: return {'_raw': r.stdout[:500], '_err': r.stderr[:300]}
def urls(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if k == 'url' and isinstance(v, str) and v.startswith('http'): yield v
            else: yield from urls(v)
    elif isinstance(o, list):
        for v in o: yield from urls(v)
def run(j):
    t0 = time.time(); sub = http('POST', f"https://queue.fal.run/{j['endpoint']}", inline(j['input']))
    if 'status_url' not in sub: return j, None, f'submit failed: {sub}'
    # record the request at once, so it can be cancelled while queued: python3 -I tools/gen/fal_run.py ROOT --cancel
    with open(ROOT / 'gen' / 'fal_pending.jsonl', 'a') as pf: pf.write(json.dumps({'tag': j['tag'], 'endpoint': j['endpoint'], 'cancel_url': sub.get('cancel_url'), 'status_url': sub['status_url']}) + '\n')
    print('submitted', j['tag'], sub.get('request_id'), flush=True)
    while True:
        st = http('GET', sub['status_url'])
        if st.get('status') == 'COMPLETED': break
        if st.get('status') not in ('IN_QUEUE', 'IN_PROGRESS') or time.time() - t0 > 900: return j, None, f'status: {st}'
        time.sleep(3)
    res = http('GET', sub['response_url']); files = []
    for k, u in enumerate(dict.fromkeys(urls(res))):
        ext = u.split('?')[0].rsplit('.', 1)[-1][:4]; f = OUT / f"{j['shot']}_{j['tag']}_{k}.{ext}"
        subprocess.run(['curl', '-sS', '-m', '300', '-o', str(f), u], check=False); files.append(f.name)
    json.dump({'job': j, 'result': res, 'secs': round(time.time() - t0, 1)}, open(OUT / f"{j['shot']}_{j['tag']}.json", 'w'), indent=1)
    return j, files, round(time.time() - t0, 1)
with ThreadPoolExecutor(4) as ex:
    results = list(ex.map(run, JOBS))
with open(ROOT / 'ledger/generations.csv', 'a', newline='') as f:
    w = csv.writer(f)
    for j, files, info in results:
        print(j['tag'], files, info)
        w.writerow([datetime.date.today().isoformat(), j['shot'], 'fal', j['endpoint'], j['tag'], f"~${j.get('est_usd', '?')}", 'test' if files else 'failed'])
