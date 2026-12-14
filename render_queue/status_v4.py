"""Film v4 render progress (Geoff, 14 Dec: "tell me what chunks are done and a percentage each check").
python3 render_queue/status_v4.py  -> one row per section: state, chunks done/total, %, and the whole film's % by frames."""
import glob, json, os, re, subprocess
ROOT = '/home/user/Dawn'; os.chdir(ROOT)
CH = 480
# (label, job name, output file)
JOBS = [('Ending', '9a0_COIN-END_v02', 'renders/P7/COIN-END_v02.mp4'), ('Cold open', '9r0_OPENING_v16', 'renders/P1/OPENING_v16.mp4'),
        ('Section A', '9r0_SECTION-A_v16', 'renders/P1/SECTION-A_v16.mp4'), ('Section B', '9r0_SECTION-B_v17', 'renders/P1/SECTION-B_v17.mp4'),
        ('Part 3 end', '9r0_P3B_v10', 'renders/P3/P3B_v10.mp4'), ('Part 7', '9s0_P7_v12', 'renders/P7/P7_v12.mp4'),
        ('Part 2a', '9t0_P2A_v12', 'renders/P2/P2A_v12.mp4'), ('Part 2b', '9t1_P2B_v11', 'renders/P2/P2B_v11.mp4'),
        ('Part 3a', '9t2_P3A_v13', 'renders/P3/P3A_v13.mp4'), ('Part 5', '9t3_P5_v13', 'renders/P5/P5_v13.mp4'),
        ('Part 6', '9t4_P6_v11', 'renders/P6/P6_v11.mp4'), ('Part 4', '9t5_P4_v14', 'renders/P4/P4_v14.mp4'),
        ('Section C', '9u0_SECTION-C_v11', 'renders/P1/SECTION-C_v11.mp4')]
def dur(f):
    try: return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip().strip(','))
    except Exception: return 0.0
def prev_frames(out):   # the previous version's length, for sections not started yet
    base = re.sub(r'_v\d+\.mp4$', '', out); vs = sorted(glob.glob(base + '_v*.mp4'), key=lambda p: int(re.search(r'_v(\d+)', p).group(1)))
    vs = [v for v in vs if '_silent' not in v and '_picture' not in v and v != out]
    return round(dur(vs[-1]) * 24) if vs else 0
rows, tot, got = [], 0, 0
for label, job, out in JOBS:
    if os.path.exists(f'render_queue/done/{job}.sh') and os.path.exists(out):
        n = round(dur(out) * 24); rows.append((label, 'done', '', 100)); tot += n; got += n; continue
    running = os.path.exists(f'render_queue/running_{job}.sh')
    m = re.search(r'_v(\d+)$', job); comp = job.split('_', 1)[1]
    chunks = sorted(glob.glob(f'renders/_chunks/{comp}-*/c_*.mp4'))
    nf = 0
    log = f'render_queue/logs/{job}.log'
    if os.path.exists(log):
        t = open(log, errors='ignore').read()
        mm = re.search(r'frames: (\d+)', t) or re.search(r'(\d+) frames\b', t)
        if mm: nf = int(mm.group(1))
    if not nf: nf = prev_frames(out)
    total = max(1, -(-nf // CH)); done = len(chunks) if running else 0
    pct = round(100 * done / total) if nf else 0
    state = 'RENDERING' if running else ('FAILED' if os.path.exists(f'render_queue/failed/{job}.sh') else 'queued')
    rows.append((label, state, f'{done}/{total}', pct)); tot += nf; got += nf * done / total
film = 'done' if 'done  zz_FILM_v4' in open('render_queue/queue.log').read() else ('assembling' if os.path.exists('render_queue/running_zz_FILM_v4.sh') else 'waiting')
print('| Section | State | Chunks | % |\n|---|---|---|---|')
for r in rows: print(f'| {r[0]} | {r[1]} | {r[2]} | {r[3]}% |')
print(f'\nAll sections: {100 * got / tot:.0f}% of frames rendered · film assembly: {film}')
