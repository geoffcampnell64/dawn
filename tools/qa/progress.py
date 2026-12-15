"""v8 render progress: queue, % done by frames, ETA (EST). Usage: python3 -I tools/qa/progress.py"""
import glob, os, re, datetime, subprocess
R = '/home/user/Dawn'; Q = R + '/render_queue'
FR = {'OPENING': 1175, 'SECTION-A': 4005, 'SECTION-B': 3075, 'SECTION-C': 2657, 'P2A': 5438, 'P2B': 7498, 'P3A': 5165, 'P3B': 6836,
      'P4': 6680, 'P5': 7646, 'P6': 6255, 'P7': 6011}
def sec(n): return n.split('_')[1]
done = [os.path.basename(f)[:-3] for f in glob.glob(Q + '/done/b*_*.sh')]
done_secs = {sec(n) for n in done}
running = [os.path.basename(f)[8:-3] for f in glob.glob(Q + '/running_b*_*.sh')]
queued = sorted(os.path.basename(f)[:-3] for f in glob.glob(Q + '/jobs/*.sh'))
cur = 0
for n in running:
    s = sec(n); v = n.split('_v')[-1]
    ch = glob.glob(f'{R}/renders/_chunks/{s}_v{v}-*/c_*.mp4')
    cur += sum(int(re.findall(r'_(\d+)\.mp4', c)[0]) - int(re.findall(r'c_(\d+)_', c)[0]) + 1 for c in ch)
tot = sum(FR.values()); got = sum(FR[s] for s in done_secs if s in FR) + cur
log = open(Q + '/queue.log').read().splitlines()
starts = [l for l in log if ' start b0' in l or ' start b1' in l]
pct = 100 * got / tot
# rate from the finished b-jobs' own start/done times (re-renders included), so downtime doesn't count
st = {}; secs = 0; frs = 0
for l in log:
    m = re.match(r'(\d\d:\d\d:\d\d) (start|done) +(b\S+)', l)
    if not m: continue
    t = datetime.datetime.strptime(m.group(1), '%H:%M:%S')
    if m.group(2) == 'start': st[m.group(3)] = t
    elif m.group(3) in st: secs += (t - st[m.group(3)]).total_seconds() % 86400; frs += FR.get(sec(m.group(3)), 0)
rate = frs / secs if secs else 0
now = datetime.datetime.now(datetime.timezone.utc)
eta = (now + datetime.timedelta(seconds=(tot - got) / rate) - datetime.timedelta(hours=5)).strftime('%-I:%M %p EST') if rate else '?'
print(f'v8 sections: {pct:.0f}% ({got}/{tot} frames) | done: {", ".join(sorted(done_secs))} | rendering: {", ".join(running) or "-"}'
      f'{f" ({cur} fr in chunks)" if cur else ""} | queued: {len(queued)} ({", ".join(sec(q) for q in queued)}) | sections ETA ~{eta}, then film mix + x265 encode (~1.5-2.5 h)')
