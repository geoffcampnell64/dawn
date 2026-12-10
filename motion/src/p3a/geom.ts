// Small 3D kit for the P3A wall: a pinhole camera, quaternion slerp, and plane->screen homographies as CSS matrix3d.
export type V3 = [number, number, number];
export type M3 = number[][];                       // rows
export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const norm = (a: V3): V3 => mul(a, 1 / Math.hypot(...a));
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

// camera: R = world->camera rows (x right, y down, z forward); world is X right, Y up, Z toward the viewer
export type Cam = {R: M3; C: V3; f: number; cx: number; cy: number};
export const lookAt = (eye: V3, target: V3, f: number, roll = 0): Cam => {
  const fw = norm(sub(target, eye));
  let r = norm(cross(fw, [0, 1, 0]));
  let d = cross(fw, r);
  if (roll) { const c = Math.cos(roll), s = Math.sin(roll); const r2 = add(mul(r, c), mul(d, s)); d = cross(fw, r2); r = r2; }
  return {R: [r, d, fw], C: eye, f, cx: 960, cy: 540};
};
export const project = (cam: Cam, p: V3): [number, number, number] => {
  const q = sub(p, cam.C);
  const x = dot(cam.R[0] as V3, q), y = dot(cam.R[1] as V3, q), z = dot(cam.R[2] as V3, q);
  return [cam.f * x / z + cam.cx, cam.f * y / z + cam.cy, z];
};

// quaternions (w, x, y, z) for the rotation matrix R
type Q = [number, number, number, number];
const toQ = (m: M3): Q => {
  const t = m[0][0] + m[1][1] + m[2][2];
  let q: Q;
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [0.25 * s, (m[2][1] - m[1][2]) / s, (m[0][2] - m[2][0]) / s, (m[1][0] - m[0][1]) / s]; }
  else if (m[0][0] > m[1][1] && m[0][0] > m[2][2]) { const s = Math.sqrt(1 + m[0][0] - m[1][1] - m[2][2]) * 2; q = [(m[2][1] - m[1][2]) / s, 0.25 * s, (m[0][1] + m[1][0]) / s, (m[0][2] + m[2][0]) / s]; }
  else if (m[1][1] > m[2][2]) { const s = Math.sqrt(1 + m[1][1] - m[0][0] - m[2][2]) * 2; q = [(m[0][2] - m[2][0]) / s, (m[0][1] + m[1][0]) / s, 0.25 * s, (m[1][2] + m[2][1]) / s]; }
  else { const s = Math.sqrt(1 + m[2][2] - m[0][0] - m[1][1]) * 2; q = [(m[1][0] - m[0][1]) / s, (m[0][2] + m[2][0]) / s, (m[1][2] + m[2][1]) / s, 0.25 * s]; }
  return q;
};
const fromQ = ([w, x, y, z]: Q): M3 => [
  [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
  [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
  [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]];
const slerp = (a: Q, b: Q, u: number): Q => {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  if (d < 0) { b = [-b[0], -b[1], -b[2], -b[3]]; d = -d; }
  if (d > 0.9995) { const r = a.map((v, i) => v + (b[i] - v) * u) as Q; const n = Math.hypot(...r); return r.map((v) => v / n) as Q; }
  const th = Math.acos(d), s = Math.sin(th);
  return a.map((v, i) => (Math.sin((1 - u) * th) * v + Math.sin(u * th) * b[i]) / s) as Q;
};
export const mixCam = (a: Cam, b: Cam, u: number): Cam => ({
  R: fromQ(slerp(toQ(a.R), toQ(b.R), u)), C: lerp3(a.C, b.C, u), f: a.f * Math.pow(b.f / a.f, u), cx: lerp(a.cx, b.cx, u), cy: lerp(a.cy, b.cy, u)});

// homography: rect (0,0)-(w,h) -> quad (TL, TR, BR, BL) on screen, as a 3x3 (row-major, h33 = 1)
export const homography = (w: number, h: number, quad: [number, number][]): number[] => {
  const src: [number, number][] = [[0, 0], [w, 0], [w, h], [0, h]];
  const A: number[][] = [], b: number[] = [];
  src.forEach(([x, y], i) => {
    const [u, v] = quad[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  });
  for (let c = 0; c < 8; c++) {
    let p = c; for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
    [A[c], A[p]] = [A[p], A[c]]; [b[c], b[p]] = [b[p], b[c]];
    for (let r = 0; r < 8; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let k = c; k < 8; k++) A[r][k] -= f * A[c][k]; b[r] -= f * b[c]; }
  }
  const h8 = b.map((v, i) => v / A[i][i]);
  return [h8[0], h8[1], h8[2], h8[3], h8[4], h8[5], h8[6], h8[7], 1];
};
export const css3d = (h: number[]) => `matrix3d(${h[0]},${h[3]},0,${h[6]},${h[1]},${h[4]},0,${h[7]},0,0,1,0,${h[2]},${h[5]},0,1)`;
export const applyH = (h: number[], x: number, y: number): [number, number] => {
  const w = h[6] * x + h[7] * y + h[8];
  return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w];
};
export const invH = (m: number[]): number[] => {
  const [a, b, c, d, e, f, g, h, i] = m;
  const A = e * i - f * h, B = -(d * i - f * g), C = d * h - e * g;
  const det = a * A + b * B + c * C;
  return [A / det, -(b * i - c * h) / det, (b * f - c * e) / det, B / det, (a * i - c * g) / det, -(a * f - c * d) / det, C / det, -(a * h - b * g) / det, (a * e - b * d) / det];
};
