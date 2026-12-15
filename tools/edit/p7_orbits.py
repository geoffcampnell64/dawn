"""P7-018 / P7-020 orbital mechanics, baked to motion/src/p7/data/orbits.json (14 Dec notes, item 13).

Heliocentric, ecliptic J2000, two-body (Sun) conics. Units: AU, Julian years (365.25 d), mu_sun = k^2 (Gauss).
  planets      JPL "Approximate Positions of the Planets" (E. M. Standish), Table 1 Keplerian elements + rates, 1800-2050 AD
               (the TS side evaluates the same elements; they are copied into the JSON)
  asteroids    osculating elements at the Lucy encounter epochs / 2023 for (16) Psyche, from the JPL Small-Body Database as
               carried in CelestiaContent data/asteroids.ssc (Psyche, Donaldjohanson, Eurybates, Orus, Patroclus-Menoetius barycentre)
  spacecraft   Lambert arcs (universal variables, zero revolutions, prograde) between the published flyby / arrival dates:
               each leg is the real two-body conic through the real body positions on those dates, so gravity assists show as
               the kinks they are. Electric-propulsion cruise (Psyche) is drawn as the ballistic arc between the same dates.
  Voyagers     straight asymptotes (their present motion is within 0.1 deg of straight): direction from their RA/Dec,
               distance anchors from NASA/JPL mission status (V1 121.6 AU at the heliopause, 25 Aug 2012; V2 119 AU, 5 Nov 2018)
  New Horizons Lambert arc Jupiter flyby (28 Feb 2007) -> Pluto flyby (14 Jul 2015), propagated on (ballistic since)
  forecasts    Dragonfly (direct conic, launch Jul 2028 -> Saturn 2034), Uranus Orbiter and Probe (Jupiter assist, 2032 -> 2044),
               Interstellar Probe (JHU APL: Jupiter assist, launch 2036), the solar-lens test mission and the interstellar fleet
               (solar-sail "sundivers": ballistic fall to a 0.1-0.2 AU perihelion, out on a hyperbola at 15-25 AU/yr;
               Turyshev et al. 2020, NIAC Phase III; Helvajian et al. 2023, J. Spacecraft & Rockets 60(3))
Usage: python3 -I tools/edit/p7_orbits.py ROOT   (prints checks; writes motion/src/p7/data/orbits.json)
"""
import itertools, json, math, sys
from pathlib import Path
import numpy as np
from scipy.optimize import brentq

ROOT = Path(sys.argv[1])
K = 0.01720209895
MU = (K * 365.25) ** 2                         # AU^3 / yr^2 (39.4769)
MU_J, R_J = 1.26686534e17 / 1.495978707e11 ** 3 * (365.25 * 86400) ** 2, 71492e3 / 1.495978707e11
AU_YR_KMS = 1.495978707e8 / (365.25 * 86400)   # 1 AU/yr in km/s (4.7405)
D2R = math.pi / 180

def jd(y, m, d, h=0.0):
    if m <= 2: y, m = y - 1, m + 12
    A = y // 100; B = 2 - A + A // 4
    return int(365.25 * (y + 4716)) + int(30.6001 * (m + 1)) + d + h / 24 + B - 1524.5
def yr(J): return 2000.0 + (J - 2451545.0) / 365.25
def J_of(Y): return 2451545.0 + (Y - 2000.0) * 365.25

# Standish Table 1 (J2000 ecliptic): a, e, I, L, varpi, Omega and their rates per Julian century
STANDISH = {
 'Mercury': [0.38709927, 0.20563593, 7.00497902, 252.25032350, 77.45779628, 48.33076593, 0.00000037, 0.00001906, -0.00594749, 149472.67411175, 0.16047689, -0.12534081],
 'Venus':   [0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255, 0.00000390, -0.00004107, -0.00078890, 58517.81538729, 0.00268329, -0.27769418],
 'Earth':   [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0.0, 0.00000562, -0.00004392, -0.01294668, 35999.37244981, 0.32327364, 0.0],
 'Mars':    [1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 0.00001847, 0.00007882, -0.00813131, 19140.30268499, 0.44441088, -0.29257343],
 'Jupiter': [5.20288700, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -0.00011607, -0.00013253, -0.00183714, 3034.74612775, 0.21252668, 0.20469106],
 'Saturn':  [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -0.00125060, -0.00050991, 0.00193609, 1222.49362201, -0.41897216, -0.28867794],
 'Uranus':  [19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.95427630, 74.01692503, -0.00196176, -0.00004397, -0.00242939, 428.48202785, 0.40805281, 0.04240589],
 'Neptune': [30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, 0.00026291, 0.00005105, 0.00035372, 218.45945325, -0.32241464, -0.00508664],
 'Pluto':   [39.48211675, 0.24882730, 17.14001206, 238.92903833, 224.06891629, 110.30393684, -0.00031596, 0.00005170, 0.00004818, 145.20780515, -0.04062942, -0.01183482],
}
# small bodies (JPL SBDB osculating, ecliptic J2000; via CelestiaContent data/asteroids.ssc): epoch JD, a, e, i, Omega, omega, M
SMALL = {
 'Psyche':        [2460200.5, 2.923662128456563, 0.1341931447944021, 3.096815244138823, 150.02696940, 229.4104409693524, 243.1552879097505],
 'Donaldjohanson':[2460786.244736, 2.383211086846854, 0.186953475156367, 4.42555397916343, 262.7769932947548, 212.7955985288054, 36.98377287770851],
 'Eurybates':     [2461629.345245, 5.220172776342067, 0.08996513167619305, 8.049062363711673, 43.55939463204749, 28.76118246169308, 161.1711737864129],
 'Orus':          [2462087.368162, 5.123402434934738, 0.03603636536437799, 8.468655186041673, 258.5489254511374, 181.7509255304257, 173.4557707949972],
 'Patroclus':     [2463660.225801, 5.203228743646149, 0.1386927768261267, 22.06844257385398, 44.3392040756123, 308.3657828220281, 263.6579417545673],
}

def kepler_E(M, e):
    E = M if e < 0.8 else math.pi
    for _ in range(60):
        d = (E - e * math.sin(E) - M) / (1 - e * math.cos(E)); E -= d
        if abs(d) < 1e-13: break
    return E
def elem_state(a, e, i, O, w, M):
    """position, velocity (AU, AU/yr) from elements in degrees"""
    E = kepler_E(math.fmod(M * D2R, 2 * math.pi), e)
    n = math.sqrt(MU / a ** 3)
    xp, yp = a * (math.cos(E) - e), a * math.sqrt(1 - e * e) * math.sin(E)
    Ed = n / (1 - e * math.cos(E)); vxp, vyp = -a * math.sin(E) * Ed, a * math.sqrt(1 - e * e) * math.cos(E) * Ed
    cO, sO, cw, sw, ci, si = math.cos(O * D2R), math.sin(O * D2R), math.cos(w * D2R), math.sin(w * D2R), math.cos(i * D2R), math.sin(i * D2R)
    R = np.array([[cO * cw - sO * sw * ci, -cO * sw - sO * cw * ci], [sO * cw + cO * sw * ci, -sO * sw + cO * cw * ci], [sw * si, cw * si]])
    return R @ np.array([xp, yp]), R @ np.array([vxp, vyp])
def body(name, J):
    if name in STANDISH:
        p = STANDISH[name]; T = (J - 2451545.0) / 36525
        a, e, I, L, wb, O = [p[k] + p[k + 6] * T for k in range(6)]
        return elem_state(a, e, I, O, wb - O, L - wb)
    ep, a, e, i, O, w, M0 = SMALL[name]
    n = math.sqrt(MU / a ** 3) / D2R / 365.25          # deg / day
    return elem_state(a, e, i, O, w, M0 + n * (J - ep))

# ---- universal-variable Kepler propagation and Lambert (Curtis, Orbital Mechanics for Engineering Students, alg. 3.4 / 5.2) ----
def stumpC(z): return (1 - math.cos(math.sqrt(z))) / z if z > 1e-8 else (math.cosh(math.sqrt(-z)) - 1) / -z if z < -1e-8 else 0.5 - z / 24
def stumpS(z):
    if z > 1e-8: s = math.sqrt(z); return (s - math.sin(s)) / s ** 3
    if z < -1e-8: s = math.sqrt(-z); return (math.sinh(s) - s) / s ** 3
    return 1 / 6 - z / 120
def propagate(r0, v0, dt):
    r0n, vr0 = np.linalg.norm(r0), np.dot(r0, v0) / np.linalg.norm(r0)
    alpha = 2 / r0n - np.dot(v0, v0) / MU
    x = math.sqrt(MU) * abs(alpha) * dt if alpha > 0 else math.sqrt(MU) * dt / r0n
    for _ in range(200):
        z = alpha * x * x; C, S = stumpC(z), stumpS(z)
        F = r0n * vr0 / math.sqrt(MU) * x * x * C + (1 - alpha * r0n) * x ** 3 * S + r0n * x - math.sqrt(MU) * dt
        dF = r0n * vr0 / math.sqrt(MU) * x * (1 - alpha * x * x * S) + (1 - alpha * r0n) * x * x * C + r0n
        d = F / dF; x -= d
        if abs(d) < 1e-12: break
    z = alpha * x * x; C, S = stumpC(z), stumpS(z)
    f, g = 1 - x * x / r0n * C, dt - x ** 3 / math.sqrt(MU) * S
    r = f * r0 + g * v0; rn = np.linalg.norm(r)
    fd, gd = math.sqrt(MU) / (rn * r0n) * (alpha * x ** 3 * S - x), 1 - x * x / rn * C
    return r, fd * r0 + gd * v0
def lambert_all(r1, r2, dt, nmax=2):
    """every prograde solution with 0..nmax full revolutions (universal variables; for N >= 1 the time curve has a minimum in
    z in ((2 pi N)^2, (2 pi (N+1))^2) and two roots, the short- and long-period branches)"""
    n1, n2 = np.linalg.norm(r1), np.linalg.norm(r2)
    th = math.acos(max(-1, min(1, np.dot(r1, r2) / (n1 * n2))))
    if np.cross(r1, r2)[2] < 0: th = 2 * math.pi - th          # prograde
    A = math.sin(th) * math.sqrt(n1 * n2 / (1 - math.cos(th)))
    y = lambda z: n1 + n2 + A * (z * stumpS(z) - 1) / math.sqrt(stumpC(z))
    T = lambda z: ((y(z) / stumpC(z)) ** 1.5 * stumpS(z) + A * math.sqrt(y(z))) / math.sqrt(MU)
    def vel(z):
        yz = y(z); f, g, gd = 1 - yz / n1, A * math.sqrt(yz / MU), 1 - yz / n2
        return (r2 - f * r1) / g, (gd * r2 - r1) / g
    sols = []
    lo = -100.0
    while A > 0 and y(lo) < 0: lo += 0.5
    try: sols.append(vel(brentq(lambda z: T(z) - dt, lo, 4 * math.pi ** 2 - 1e-6, xtol=1e-12, maxiter=500)) + ('N0',))
    except ValueError: pass
    from scipy.optimize import minimize_scalar
    for N in range(1, nmax + 1):
        a, b = (2 * math.pi * N) ** 2 + 1e-6, (2 * math.pi * (N + 1)) ** 2 - 1e-6
        ok = lambda z: y(z) > 0
        m = minimize_scalar(lambda z: T(z) if ok(z) else 1e9, bounds=(a, b), method='bounded', options={'xatol': 1e-10})
        if m.fun >= dt: continue
        for (p, q, tag) in ((a, m.x, 'L'), (m.x, b, 'R')):
            try:
                pp = p
                while not ok(pp) and pp < q: pp += (q - p) * 1e-3
                sols.append(vel(brentq(lambda z: (T(z) if ok(z) else 1e9) - dt, pp, q, xtol=1e-12, maxiter=500)) + (f'N{N}{tag}',))
            except ValueError: pass
    return sols
def lambert(r1, r2, dt):
    return lambert_all(r1, r2, dt, 0)[0][:2]

def sample(r0, v0, t0, t1, step):
    """[(year, x, y, z)] along the conic from J t0 to t1"""
    n = max(2, int(math.ceil((t1 - t0) / step)) + 1); h = (t1 - t0) / (n - 1) / 365.25
    out, r, v = [(yr(t0),) + tuple(r0)], r0, v0
    for k in range(1, n):                                        # stepwise from the last state (long hyperbolic spans stay well-conditioned)
        r, v = propagate(r, v, h); out.append((yr(t0 + (t1 - t0) * k / (n - 1)),) + tuple(r))
    return out

def mission(nodes, step=6.0, tail=None, nmax=2):
    """nodes: [(body, JD, label)]; Lambert arcs between consecutive nodes (0..nmax revolutions each: the combination whose
    v-infinity in and out match best at every flyby, i.e. the ballistic gravity-assist chain). tail = (JD end) propagates the
    last arc on. Returns points, events and the flyby check (v-infinity in / out, km/s)."""
    import itertools
    st = [body(b, t) for b, t, _ in nodes]
    legs = [lambert_all(st[k][0], st[k + 1][0], (nodes[k + 1][1] - nodes[k][1]) / 365.25, nmax) for k in range(len(nodes) - 1)]
    def cost(ch):
        c = np.linalg.norm(ch[0][0] - st[0][1]) * 0.05
        for k in range(1, len(ch)): c += abs(np.linalg.norm(ch[k - 1][1] - st[k][1]) - np.linalg.norm(ch[k][0] - st[k][1]))
        return c
    ch = min(itertools.product(*legs), key=cost)
    pts, ev, checks = [], [], []
    for k, (v1, v2, tag) in enumerate(ch):
        (b1, t1, l1), (b2, t2, _) = nodes[k], nodes[k + 1]
        if k: checks.append((l1 + f' [{tag}]', np.linalg.norm(ch[k - 1][1] - st[k][1]) * AU_YR_KMS, np.linalg.norm(v1 - st[k][1]) * AU_YR_KMS))
        else: checks.append((l1 + f' (departure) [{tag}]', None, np.linalg.norm(v1 - st[k][1]) * AU_YR_KMS))
        seg = sample(st[k][0], v1, t1, t2, step); pts += seg if not pts else seg[1:]
    for b, t, lab in nodes: r, _ = body(b, t); ev.append({'y': round(yr(t), 4), 'x': round(r[0], 4), 'yy': round(r[1], 4), 'label': lab})
    if tail: pts += sample(st[-1][0], ch[-1][1], nodes[-1][1], tail, step * 4)[1:]
    return pts, ev, checks

def spiral(nodes, step=6.0):
    """electric propulsion (Psyche): a shape-based low-thrust spiral between the real positions on the real dates. Radius eases
    from r1 to r2 over the swept angle (the angle between them plus whole turns: the count that best fits the time at local
    circular speed); time is then spread along the arc in proportion to dtheta / sqrt(mu / r^3)."""
    pts, ev = [], []
    for k in range(len(nodes) - 1):
        (b1, t1, _), (b2, t2, _) = nodes[k], nodes[k + 1]
        r1, _ = body(b1, t1); r2, _ = body(b2, t2)
        a1, a2, n1, n2 = math.atan2(r1[1], r1[0]), math.atan2(r2[1], r2[0]), np.linalg.norm(r1[:2]), np.linalg.norm(r2[:2])
        d0 = (a2 - a1) % (2 * math.pi)
        def path(dth, m=600):
            u = np.linspace(0, 1, m); rr = n1 + (n2 - n1) * (u * u * (3 - 2 * u)); th = a1 + dth * u
            dt = np.concatenate([[0], np.cumsum(np.diff(th) / np.sqrt(MU / ((rr[1:] + rr[:-1]) / 2) ** 3))])
            return rr, th, dt
        best = min(range(4), key=lambda N: abs(path(d0 + 2 * math.pi * N)[2][-1] - (t2 - t1) / 365.25))
        rr, th, dt = path(d0 + 2 * math.pi * best)
        tt = t1 + (t2 - t1) * dt / dt[-1]
        seg = [(yr(J), r * math.cos(a), r * math.sin(a), 0.0) for J, r, a in zip(tt, rr, th)][::4] + [(yr(t2), r2[0], r2[1], 0.0)]
        pts += seg if not pts else seg[1:]
    for b, t, lab in nodes: r, _ = body(b, t); ev.append({'y': round(yr(t), 4), 'x': round(r[0], 4), 'yy': round(r[1], 4), 'label': lab})
    return pts, ev

def gravity_assist(v_sc, V_pl, mu_pl, rp, sign):
    """ballistic flyby in the ecliptic plane: v-infinity turned by the angle a periapsis rp allows; sign picks the side"""
    vi = v_sc - V_pl; vin = np.linalg.norm(vi)
    d = 2 * math.asin(1 / (1 + rp * vin * vin / mu_pl)) * sign
    c, s = math.cos(d), math.sin(d)
    vo = np.array([c * vi[0] - s * vi[1], s * vi[0] + c * vi[1], vi[2]])
    return V_pl + vo, d

def sundiver(t_launch, q, vinf, step=4.0, t_end=None):
    """solar-sail sundiver: ballistic fall from Earth (aphelion) to perihelion q, then out on the hyperbola with the same
    perihelion and v-infinity vinf (AU/yr). The sail's thrust near the Sun is lumped into the perihelion switch."""
    rE, _ = body('Earth', t_launch); rE = rE.copy(); rE[2] = 0
    ra = np.linalg.norm(rE); a = (ra + q) / 2
    va = math.sqrt(MU * (2 / ra - 1 / a)); u = rE / ra; tang = np.array([-u[1], u[0], 0])
    v0 = tang * va
    tfall = math.pi * math.sqrt(a ** 3 / MU) * 365.25           # half an orbit, days
    pts = sample(rE, v0, t_launch, t_launch + tfall, step / 4)
    rp, vp_ell = propagate(rE, v0, tfall / 365.25)
    vp = math.sqrt(vinf ** 2 + 2 * MU / q); vdir = vp_ell / np.linalg.norm(vp_ell)
    t2 = t_launch + tfall
    pts += sample(rp, vdir * vp, t2, t_end, step)[1:]
    e = 1 + q * vinf ** 2 / MU
    head = math.atan2(-rE[1], -rE[0]) + math.acos(-1 / e)        # asymptote: perihelion direction + true anomaly at infinity
    return pts, {'perihelion_y': round(yr(t2), 4), 'q': q, 'vinf': vinf, 'heading_deg': round((head / D2R) % 360, 1)}

def pack(pts, every=1):
    return [[round(p[0], 4), round(p[1], 3), round(p[2], 3)] for p in pts[::every]] + ([[round(pts[-1][0], 4), round(pts[-1][1], 3), round(pts[-1][2], 3)]] if (len(pts) - 1) % every else [])

def radec_to_ecl(ra_h, dec_d, eps=23.4392911):
    ra, dec, e = ra_h * 15 * D2R, dec_d * D2R, eps * D2R
    x, y, z = math.cos(dec) * math.cos(ra), math.cos(dec) * math.sin(ra), math.sin(dec)
    return np.array([x, y * math.cos(e) + z * math.sin(e), -y * math.sin(e) + z * math.cos(e)])

out, log = {'planets': {k: STANDISH[k] for k in ['Venus', 'Earth', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune']}, 'tracks': []}, []
END = J_of(2041.5)
def add(name, kind, pts, ev, extra=None, every=1):
    tr = {'name': name, 'kind': kind, 'pts': pack(pts, every), 'ev': ev}; tr.update(extra or {}); out['tracks'].append(tr)

# --- launched missions (dates: NASA / ESA mission pages) ---
EC = [('Earth', jd(2024, 10, 14, 16.1), 'launch'), ('Mars', jd(2025, 3, 1, 17.95), 'Mars flyby'), ('Earth', jd(2026, 12, 3), 'Earth flyby'), ('Jupiter', jd(2030, 4, 11), 'Jupiter')]
p, e, c = mission(EC); add('Europa Clipper', 'launched', p, e, {'attach': 'Jupiter'}); log.append(('Europa Clipper', c))
JU = [('Earth', jd(2023, 4, 14, 12.2), 'launch'), ('Earth', jd(2024, 8, 20, 21.9), 'Earth-Moon flyby'), ('Venus', jd(2025, 8, 31), 'Venus flyby'),
      ('Earth', jd(2026, 9, 29), 'Earth flyby'), ('Earth', jd(2029, 1, 18), 'Earth flyby'), ('Jupiter', jd(2031, 7, 21), 'Jupiter')]
p, e, c = mission(JU[1:]); add('JUICE', 'launched', p, e, {'attach': 'Jupiter'}); log.append(('JUICE (from the Aug 2024 Earth-Moon flyby)', c))
PS = [('Earth', jd(2023, 10, 13, 14.3), 'launch'), ('Mars', jd(2026, 5, 23), 'Mars flyby'), ('Psyche', jd(2029, 8, 1), 'Psyche')]
p, e = spiral(PS)
p += [(yr(J),) + tuple(body('Psyche', J)[0]) for J in np.arange(PS[-1][1] + 10, END, 10)]   # then in orbit round (16) Psyche
add('Psyche', 'launched', p, e, {'sep': True}); log.append(('Psyche: low-thrust spiral (shape-based)', []))
LU = [('Earth', jd(2024, 12, 12, 16.2), 'Earth flyby'), ('Donaldjohanson', 2460786.244736, 'Donaldjohanson'), ('Eurybates', 2461629.345245, 'Eurybates'),
      ('Orus', 2462087.368162, 'Orus'), ('Earth', jd(2030, 12, 26), 'Earth flyby'), ('Patroclus', 2463660.225801, 'Patroclus-Menoetius')]
p, e, c = mission(LU, tail=END); add('Lucy', 'launched', p, e); log.append(('Lucy (from the Dec 2024 Earth flyby)', c))
NH = [('Jupiter', jd(2007, 2, 28, 5.7), 'Jupiter flyby'), ('Pluto', jd(2015, 7, 14, 11.8), 'Pluto')]
p, e, c = mission(NH, step=20, tail=END); add('New Horizons', 'launched', p, e, every=1); log.append(('New Horizons', c))
nh = [min(p, key=lambda q: abs(q[0] - yr(jd(2021, 4, 17))))]
log.append(('New Horizons check: distance on 17 Apr 2021 (NASA: 50 AU)', [('', None, float(np.linalg.norm(nh[0][1:])))]))
# Voyagers: asymptotic directions (J2000 RA/Dec of their motion) and distance anchors
for nm, ra, dec, r0, t0, v in [('Voyager 1', 17 + 13 / 60, 12.0, 121.6, jd(2012, 8, 25), 16.9 / AU_YR_KMS), ('Voyager 2', 20 + 6 / 60, -57.5, 119.0, jd(2018, 11, 5), 15.2 / AU_YR_KMS)]:
    u = radec_to_ecl(ra, dec); pts = [(yr(t), *(u * (r0 + v * (t - t0) / 365.25))) for t in np.linspace(t0 - 3 * 365.25, END, 120)]
    add(nm, 'launched', pts, [], {'lon': round(math.atan2(u[1], u[0]) / D2R % 360, 1), 'lat': round(math.asin(u[2]) / D2R, 1)})
    log.append((nm + f' lon {math.atan2(u[1], u[0]) / D2R % 360:.1f} lat {math.asin(u[2]) / D2R:.1f}, r(Dec 2026) {r0 + v * (J_of(2026.95) - t0) / 365.25:.1f} AU', []))

# --- forecasts and plans ---
DF = [('Earth', jd(2028, 7, 10), 'launch'), ('Saturn', jd(2034, 12, 1), 'Titan')]
p, e, c = mission(DF); add('Dragonfly', 'planned', p, e, {'attach': 'Saturn'}); log.append(('Dragonfly (direct)', c))
def search_ga(dep_range, fb_range, arr, arr_range, tag):
    best = None
    for td, tf, arr_t in itertools.product(dep_range, fb_range, arr_range):
            rE, VE = body('Earth', td)
            rJ, VJ = body('Jupiter', tf); rA, VA = body(arr, arr_t)
            try: v1, v2 = lambert(rE, rJ, (tf - td) / 365.25); w1, w2 = lambert(rJ, rA, (arr_t - tf) / 365.25)
            except Exception: continue
            vin, vout = np.linalg.norm(v2 - VJ), np.linalg.norm(w1 - VJ)
            cosd = np.dot(v2 - VJ, w1 - VJ) / (vin * vout); dmax = 2 * math.asin(1 / (1 + 1.1 * R_J * vin * vin / MU_J))
            dv = abs(vin - vout) + max(0, math.acos(max(-1, min(1, cosd))) - dmax) * vin
            c3 = (np.linalg.norm(v1 - VE) * AU_YR_KMS) ** 2
            score = dv * AU_YR_KMS + 0.02 * c3
            if best is None or score < best[0]: best = (score, td, tf, dv * AU_YR_KMS, c3, arr_t)
    log.append((f'{tag}: best dates {yr(best[1]):.2f} / {yr(best[2]):.2f} / {yr(best[5]):.2f}, mismatch {best[3]:.2f} km/s, C3 {best[4]:.0f} km2/s2', []))
    return best
b = search_ga(np.arange(J_of(2031.0), J_of(2033.0), 12), np.arange(J_of(2032.5), J_of(2035.5), 20), 'Uranus', np.arange(J_of(2043.5), J_of(2046.0), 60), 'Uranus Orbiter')
UO = [('Earth', b[1], 'launch'), ('Jupiter', b[2], 'Jupiter flyby'), ('Uranus', b[5], 'Uranus')]
p, e, c = mission(UO); add('Uranus Orbiter', 'planned', p, e); log.append(('Uranus Orbiter and Probe', c))
# Interstellar Probe (JHU APL 2021 report): launch 2036, ballistic Jupiter assist, then out. Pick the 2036 launch / flyby pair giving the
# fastest exit with C3 <= 300 km2/s2 (the study's SLS-class launch)
best = None
for td in np.arange(J_of(2036.0), J_of(2037.0), 8):
    rE, VE = body('Earth', td)
    for tof in np.arange(250, 700, 10):
        rJ, VJ = body('Jupiter', td + tof)
        try: v1, v2 = lambert(rE, rJ, tof / 365.25)
        except Exception: continue
        c3 = (np.linalg.norm(v1 - VE) * AU_YR_KMS) ** 2
        if c3 > 300: continue
        for sg in (1, -1):
            vo, _ = gravity_assist(v2, VJ, MU_J, 1.1 * R_J, sg); en = np.dot(vo, vo) / 2 - MU / np.linalg.norm(rJ)
            if en > 0 and (best is None or en > best[0]): best = (en, td, tof, sg, c3)
en, td, tof, sg, c3 = best
rE, VE = body('Earth', td); rJ, VJ = body('Jupiter', td + tof); v1, v2 = lambert(rE, rJ, tof / 365.25)
vo, dturn = gravity_assist(v2, VJ, MU_J, 1.1 * R_J, sg)
pts = sample(rE, v1, td, td + tof, 4) + sample(rJ, vo, td + tof, END, 15)[1:]
vinf = math.sqrt(2 * en)
add('Interstellar Probe', 'forecast', pts, [{'y': round(yr(td), 4), 'label': 'launch'}, {'y': round(yr(td + tof), 4), 'x': round(rJ[0], 4), 'yy': round(rJ[1], 4), 'label': 'Jupiter flyby'}], {'vinf': round(vinf, 2)})
log.append((f'Interstellar Probe: launch {yr(td):.2f}, Jupiter {yr(td + tof):.2f}, C3 {c3:.0f}, turn {dturn / D2R:.0f} deg, exit {vinf:.2f} AU/yr ({vinf * AU_YR_KMS:.1f} km/s)', []))
# the solar-lens test mission (late 2030s) and the fleet (dozens of sundivers, 2036-2040)
p, meta = sundiver(J_of(2038.62), 0.15, 22.0, t_end=END); add('Solar-lens test mission', 'forecast', p, [{'y': 2038.62, 'label': 'launch'}], meta)
log.append(('Solar-lens test mission ' + json.dumps(meta), []))
rng = np.random.default_rng(7)
for i in range(30):
    tl = 2036.0 + 4.0 * (i + rng.uniform(0.1, 0.9)) / 30
    p, meta = sundiver(J_of(tl), float(rng.uniform(0.1, 0.25)), float(rng.uniform(14, 24)), step=8, t_end=END)
    add(f'fleet {i}', 'fleet', p, [{'y': round(tl, 4), 'label': 'launch'}], meta, every=2)

# checks: planet positions vs astronomy-engine are printed by tools/edit/p7_orbits_check.mjs (scratch); flyby v-infinity in/out
for nm, cc in log:
    print(nm); [print(f'   {l:28s} in {"" if a is None else f"{a:5.2f}"}  out {b_:5.2f}') for l, a, b_ in cc]
dst = ROOT / 'motion/src/p7/data/orbits.json'
dst.write_text(json.dumps(out, separators=(',', ':')))
print(dst, round(dst.stat().st_size / 1024), 'KB')
