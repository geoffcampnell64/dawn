// Coin physics (14 Dec, Geoff: "as physically real as possible"). A rigid steel disk (R 19 mm, T 3 mm, m from steel density)
// dropped onto a hard floor: penalty contact (Hertz-like normal force + damping) at 96 sample points on its two rim edges,
// regularised Coulomb friction, small rolling/air dissipation. Real units, real time; the edit decides playback speed.
// build: gcc -O2 -o coinsim coinsim.c -lm      run: ./coinsim h0 tilt_deg tumble spin vx T_end > out.csv
// out.csv: t, cx, cy, cz, qw, qx, qy, qz, tilt_deg(axis from horizontal: 0 = upright on edge), contacts, ke
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
typedef struct { double x, y, z; } V;
static V v(double x, double y, double z) { V r = {x, y, z}; return r; }
static V add(V a, V b) { return v(a.x + b.x, a.y + b.y, a.z + b.z); }
static V sub(V a, V b) { return v(a.x - b.x, a.y - b.y, a.z - b.z); }
static V mul(V a, double s) { return v(a.x * s, a.y * s, a.z * s); }
static double dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static V cross(V a, V b) { return v(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
typedef struct { double w, x, y, z; } Q;
static Q qmul(Q a, Q b) { Q r = {a.w*b.w - a.x*b.x - a.y*b.y - a.z*b.z, a.w*b.x + a.x*b.w + a.y*b.z - a.z*b.y,
                                 a.w*b.y - a.x*b.z + a.y*b.w + a.z*b.x, a.w*b.z + a.x*b.y - a.y*b.x + a.z*b.w}; return r; }
static Q qnorm(Q q) { double n = sqrt(q.w*q.w + q.x*q.x + q.y*q.y + q.z*q.z); Q r = {q.w/n, q.x/n, q.y/n, q.z/n}; return r; }
static V rot(Q q, V p) { Q pq = {0, p.x, p.y, p.z}; Q c = {q.w, -q.x, -q.y, -q.z}; Q r = qmul(qmul(q, pq), c); return v(r.x, r.y, r.z); }
static V rotinv(Q q, V p) { Q c = {q.w, -q.x, -q.y, -q.z}; return rot(c, p); }

int main(int argc, char **argv) {
  double h0 = argc > 1 ? atof(argv[1]) : 0.05, tilt0 = argc > 2 ? atof(argv[2]) : 25, tumble = argc > 3 ? atof(argv[3]) : 6,
         spin = argc > 4 ? atof(argv[4]) : 30, vx = argc > 5 ? atof(argv[5]) : 0.0, Tend = argc > 6 ? atof(argv[6]) : 14;
  double mu = argc > 7 ? atof(argv[7]) : 0.35, bdamp = argc > 8 ? atof(argv[8]) : 2.2e-7;
  const double R = 0.019, T = 0.003, rho = 7850, g = 9.81;
  const double m = rho * M_PI * R * R * T;
  const double Ia = 0.5 * m * R * R, Id = 0.25 * m * R * R + m * T * T / 12.0;   // body: axis = z
  const double k = 6.0e7, eps = 2e-4; double c = argc > 9 ? atof(argv[9]) : 0.9;                                    // contact stiffness (N/m^1.5), damping, friction regularisation
  const int NS = 48; V pts[2 * 48];
  for (int e = 0; e < 2; e++) for (int i = 0; i < NS; i++) { double a = 2 * M_PI * i / NS; pts[e * NS + i] = v(R * cos(a), R * sin(a), (e ? 1 : -1) * T / 2); }
  // initial state: centre above the floor, axis tilted tilt0 from horizontal (about x), tumbling about x, spinning about world z
  double th = (90 - tilt0) * M_PI / 180;                    // angle between the coin axis and world z
  Q q = {cos(th / 2), sin(th / 2), 0, 0};
  V x = v(0, 0, h0), vel = v(vx, 0, 0), w = v(tumble, 0, spin);   // world-frame angular velocity
  double dt = 5e-6, t = 0, next = 0, outdt = 1.0 / 2400;
  printf("t,cx,cy,cz,qw,qx,qy,qz,tilt,contacts,ke\n");
  while (t < Tend) {
    V F = v(0, -0.0, -m * g), Tq = v(0, 0, 0); int nc = 0;
    // contact points: the exact lowest point of each rim circle (smooth rolling, no polygon bumps), plus the sampled rim
    // only when the coin is nearly flat (to rest on its face), skipping samples next to the exact point
    V n = rot(q, v(0, 0, 1)); V u = sub(v(0, 0, -1), mul(n, -n.z)); double ul = sqrt(dot(u, u));
    V cand[2 + 2 * 48]; int nn = 0;
    if (ul > 1e-9) { u = mul(u, 1 / ul); for (int e = 0; e < 2; e++) cand[nn++] = add(mul(n, (e ? 1 : -1) * T / 2), mul(u, R)); }
    if (ul < 0.25) {
      V ub = rotinv(q, u);
      for (int i = 0; i < 2 * NS; i++) {
        V pb = pts[i]; double cang = (pb.x * ub.x + pb.y * ub.y) / R;
        if (ul > 1e-9 && cang > cos(1.6 * M_PI / NS)) continue;
        cand[nn++] = rot(q, pb);
      }
    }
    for (int i = 0; i < nn; i++) {
      V r = cand[i]; V p = add(x, r);
      if (p.z < 0) {
        double d = -p.z; V vp = add(vel, cross(w, r));
        double fn = k * pow(d, 1.5) * (1 + 1.5 * c * (-vp.z)); if (fn < 0) fn = 0;   // Hunt-Crossley: c = alpha (s/m)
        V vt = v(vp.x, vp.y, 0); double s = sqrt(dot(vt, vt) + eps * eps);
        V f = add(v(0, 0, fn), mul(vt, -mu * fn / s));
        F = add(F, f); Tq = add(Tq, cross(r, f)); nc++;
      }
    }
    // dissipation: rolling resistance + air, as a small torque against the angular velocity and a little linear drag
    Tq = add(Tq, mul(w, -bdamp * (nc ? 1.0 : 0.15)));
    F = add(F, mul(vel, -0.0006));
    // rigid body: angular dynamics in the body frame
    V wb = rotinv(q, w), Lb = v(Id * wb.x, Id * wb.y, Ia * wb.z), Tb = rotinv(q, Tq);
    V dwb = sub(Tb, cross(wb, Lb)); dwb = v(dwb.x / Id, dwb.y / Id, dwb.z / Ia);
    wb = add(wb, mul(dwb, dt)); w = rot(q, wb);
    vel = add(vel, mul(F, dt / m)); x = add(x, mul(vel, dt));
    Q dq = {0, w.x, w.y, w.z}; Q qd = qmul(dq, q); q = qnorm((Q){q.w + 0.5 * dt * qd.w, q.x + 0.5 * dt * qd.x, q.y + 0.5 * dt * qd.y, q.z + 0.5 * dt * qd.z});
    t += dt;
    if (t >= next) {
      V ax = rot(q, v(0, 0, 1)); double tilt = asin(fabs(ax.z)) * 180 / M_PI;   // 0 = axis horizontal = coin upright on its edge
      double ke = 0.5 * m * dot(vel, vel) + 0.5 * (Id * wb.x * wb.x + Id * wb.y * wb.y + Ia * wb.z * wb.z);
      printf("%.5f,%.6f,%.6f,%.6f,%.6f,%.6f,%.6f,%.6f,%.2f,%d,%.6e\n", t, x.x, x.y, x.z, q.w, q.x, q.y, q.z, tilt, nc, ke);
      next += outdt;
      if (x.z < -0.01 || x.z > 1) break;
    }
  }
  return 0;
}
