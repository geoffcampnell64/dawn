"""Summarise a coinsim.c CSV: hops (airborne spells + apex), when the lean passes thresholds, vertical spin rate.
tilt column = axis elevation (0 = coin upright on its edge, 90 = flat)."""
import csv, sys, math
rows = list(csv.DictReader(open(sys.argv[1])))
f = lambda r, k: float(r[k])
hops, air, apex, t0 = [], False, 0, 0
for r in rows:
    nc = int(r['contacts']); z = f(r, 'cz')
    if nc == 0 and not air: air, apex, t0 = True, z, f(r, 't')
    elif nc == 0: apex = max(apex, z)
    elif air:
        air = False
        if f(r, 't') - t0 > 0.004: hops.append((round(t0, 3), round(f(r, 't'), 3), round(apex * 1000, 1)))
print('hops (start, land, apex mm):', hops[:12])
for th in (10, 20, 30, 45, 60, 80, 89):
    hit = next((f(r, 't') for r in rows if f(r, 't') > 0.3 and f(r, 'tilt') > th and all(f(s, 'tilt') > th for s in rows[rows.index(r):rows.index(r) + 240])), None)
    print(f'lean > {th:2d} deg for good from t = {hit}')
# face-up sign flips (which face points up) after the last hop
def axz(r):
    w, x, y, z = (f(r, k) for k in ('qw', 'qx', 'qy', 'qz'))
    return 2 * (x * z + w * y) * 0 + (1 - 2 * (x * x + y * y))   # z of body z axis
last = 0; sign = None; flips = []
for r in rows:
    s = axz(r) > 0
    if sign is not None and s != sign: flips.append(round(f(r, 't'), 3))
    sign = s
print('face-up flips:', len(flips), 'last at', flips[-5:])
for t in (0.5, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12):
    i = min(range(len(rows)), key=lambda i: abs(f(rows[i], 't') - t))
    r = rows[i]; print(f"t {t:5.1f} z {f(r,'cz')*1000:5.1f}mm lean {f(r,'tilt'):5.1f} nc {r['contacts']:>2} ke {f(r,'ke'):.2e} xy {f(r,'cx')*1000:6.1f},{f(r,'cy')*1000:6.1f}")
# how fast the faces sweep past a fixed lens: azimuth of the coin's axis (horizontal part), in turns per second
def az(r):
    w, x, y, z = (f(r, k) for k in ('qw', 'qx', 'qy', 'qz'))
    ax, ay = 2 * (x * z + w * y), 2 * (y * z - w * x)
    return math.atan2(ay, ax)
for t in (0.6, 1.5, 2.5, 3.0, 3.5, 4.0, 4.3, 4.6, 5.0, 5.5):
    i = min(range(len(rows)), key=lambda i: abs(f(rows[i], 't') - t))
    if i + 24 >= len(rows): break
    d = math.atan2(math.sin(az(rows[i + 24]) - az(rows[i])), math.cos(az(rows[i + 24]) - az(rows[i])))
    print(f"t {t:4.1f} lean {f(rows[i],'tilt'):5.1f} axis turns/s {d / (2 * math.pi) * 100:6.1f} xy {f(rows[i],'cx')*1000:6.1f},{f(rows[i],'cy')*1000:6.1f}")
