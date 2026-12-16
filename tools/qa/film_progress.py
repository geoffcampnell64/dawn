"""Progress of the running film master encode: which section ffmpeg is reading and how far through it (by file position),
as % of the film's frames, with an ETA in EST from the encode's own speed. Usage: python3 -I tools/qa/film_progress.py"""
import os, re, subprocess, time, datetime
FR = [('OPENING', 1175), ('SECTION-A', 4005), ('SECTION-B', 3075), ('SECTION-C', 2657), ('P2A', 5438), ('P2B', 7498), ('P3A', 5165),
      ('P3B', 6836), ('P4', 6680), ('P5', 7646), ('P6', 6255), ('P7', 6011), ('COIN-END', 342)]
TOTAL = sum(f for _, f in FR)
pid = subprocess.run(['pgrep', '-f', 'Dawn_master_.*mp4'], capture_output=True, text=True).stdout.split()
pid = [p for p in pid if os.path.exists(f'/proc/{p}/fd') and any('ffmpeg' in x for x in open(f'/proc/{p}/cmdline').read().split('\0')[:1])]
if not pid: print('no master encode running'); raise SystemExit
p = pid[0]; frac = {}
for fd in os.listdir(f'/proc/{p}/fd'):
    try: t = os.readlink(f'/proc/{p}/fd/{fd}')
    except OSError: continue
    m = re.search(r'/(OPENING|SECTION-[ABC]|P\d[AB]?|COIN-END)_v\d+[^/]*\.mp4$', t)
    if not m: continue
    pos = int(re.search(r'pos:\s+(\d+)', open(f'/proc/{p}/fdinfo/{fd}').read()).group(1))
    frac[m.group(1)] = min(1.0, pos / os.path.getsize(t))
done = sum(f * frac.get(k, 0) for k, f in FR); pct = 100 * done / TOTAL
el = float(subprocess.run(['ps', '-o', 'etimes=', '-p', p], capture_output=True, text=True).stdout)  # seconds since the encode started
eta = ''
if pct > 1:
    left = el * (100 - pct) / pct
    t_est = datetime.datetime.fromtimestamp(time.time() + left, datetime.timezone(datetime.timedelta(hours=-5)))
    eta = f' | {el / 60:.0f} min in, ~{left / 60:.0f} min left, ETA ~{t_est:%I:%M %p} EST'
cur = next((k for k, f in FR if 0 < frac.get(k, 0) < 0.99), '?')
print(f'master encode: {pct:.0f}% ({done:.0f}/{TOTAL} frames) | now in {cur}{eta}')
