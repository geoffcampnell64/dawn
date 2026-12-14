// The virtual cell (Review 5, N35/N36): a heart-muscle cell (cardiomyocyte) as a segmented volume, built once in code and drawn
// as a stack of translucent slices (slice-based volume rendering), with an opaque grey "tomogram" plane that sweeps through it.
// Design note: docs/design_p3_virtualcell.md. Grid: x 0.25 um, y 0.25 um, z 0.5 um (anisotropic, like a microscope z-stack).
// Labels: 1 cytosol, 2 membrane, 3 nucleus, 4 nucleolus, 5 myofibril, 6 mitochondrion, 7 lipid droplet. Illustrative geometry
// (real proportions: rod-shaped cell ~90 x 20 x 14 um, two central nuclei, myofibrils with 2 um sarcomeres, mitochondria in rows).
export const NX = 400, NY = 120, NZ = 36;
const ZR = 2;                                                            // z voxel = 2 x the xy voxel
const h3 = (a: number, b: number, c: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35) ^ Math.imul(c + 0x1b873593, 0x27d4eb2f);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return (h >>> 0) / 4294967296; };

// label colours (the machine inks + two pale cool tones) and the drug-effect tint
const COL: Record<number, [number, number, number]> = {1: [60, 96, 120], 2: [150, 228, 255], 3: [150, 110, 255], 4: [196, 170, 255], 5: [120, 152, 205], 6: [25, 227, 161], 7: [212, 240, 0]};
const FX: Record<number, [number, number, number]> = {1: [110, 40, 70], 2: [255, 150, 196], 3: [150, 110, 255], 4: [196, 170, 255], 5: [255, 110, 160], 6: [255, 61, 127], 7: [255, 200, 90]};
export const LABEL_INK = COL;

type Vol = {before: HTMLCanvasElement[]; after: HTMLCanvasElement[]; tomo: HTMLCanvasElement[]; lab: Uint8Array};
let VOL: Vol | null = null;

const build = (): Vol => {
  const lab = new Uint8Array(NX * NY * NZ), den = new Float32Array(NX * NY * NZ);
  const I = (x: number, y: number, z: number) => (z * NY + y) * NX + x;
  const NUC = [[166, 61, 18, 30, 12.5, 5.2], [236, 58, 18, 29, 12, 5.0]];
  for (let z = 0; z < NZ; z++) for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
    // the cell: a blunt rod, gently wavy, with stepped ends (intercalated discs)
    const wob = 3 * Math.sin(x * 0.021 + 1.3) + 1.6 * Math.sin(x * 0.067);
    const step = (x < 40 ? (y > 60 ? 10 : -4) : x > 360 ? (y < 56 ? -12 : 5) : 0);
    const X = (x - 200 - step * 0.6) / 184, Y = (y - 60 - wob) / 40, Z = (z - 18 + 0.8 * Math.sin(x * 0.03)) / 13.5;
    const f = Math.pow(Math.abs(X), 8) + Math.pow(Math.abs(Y), 2.6) + Math.pow(Math.abs(Z), 2.6);
    if (f >= 1) continue;
    const i = I(x, y, z); let L = 1, d = 0.5 + 0.5 * h3(x, y, z);
    // nuclei
    for (const [nx, ny, nz, ax, ay, az] of NUC) {
      const q = ((x - nx) / ax) ** 2 + ((y - ny) / ay) ** 2 + ((z - nz) / az) ** 2;
      if (q < 1) { L = 3; d = 0.35 + 0.65 * (h3(x >> 1, y >> 1, z) * 0.6 + h3(x >> 2, y >> 2, z + 7) * 0.4);
        if (((x - nx - 6) / 5) ** 2 + ((y - ny + 3) / 4) ** 2 + ((z - nz) / 2) ** 2 < 1) L = 4; }
    }
    if (L === 1) {
      // myofibrils: a lattice of cylinders along x (y every 7, z every 3), wavy, striated (2 um sarcomere = 8 voxels)
      const ky = Math.round((y - 25 - 1.2 * Math.sin(x * 0.02 + z)) / 7), kz = Math.round((z - 6) / 3);
      const yc = 25 + ky * 7 + 1.2 * Math.sin(x * 0.02 + kz), zc = 6 + kz * 3;
      if (((y - yc) / 2.5) ** 2 + ((z - zc) / 1.15) ** 2 < 1) {
        const ph = ((x + ky * 1.7 + kz * 0.9) % 8 + 8) % 8;
        L = 5; d = ph < 0.9 ? 1 : ph > 2.2 && ph < 5.8 ? 0.72 : 0.3;
      } else {
        // mitochondria in the channels between fibrils: short rods along x, in rows
        const my = Math.round((y - 28.5) / 7), mz = Math.round((z - 7.5) / 3);
        const myc = 28.5 + my * 7 + 1.2 * Math.sin(x * 0.02 + mz), mzc = 7.5 + mz * 3;
        const off = h3(my, mz, 3) * 9.5, k = Math.floor((x + off) / 9.5), p = (x + off) - k * 9.5, len = 5.5 + 3.2 * h3(my, mz, k);
        const taper = Math.min(1, Math.min(p, len - p) / 1.6);
        if (p < len && h3(my, mz, k + 77) < 0.86 && taper > 0 && ((y - myc) / (2.0 * Math.sqrt(taper))) ** 2 + ((z - mzc) / 1.0) ** 2 < 1) { L = 6; d = 0.75 + 0.25 * h3(x, y, z + 3); }
      }
    }
    lab[i] = L; den[i] = d;
  }
  // lipid droplets: a few small spheres in the cytosol
  for (let k = 0; k < 46; k++) {
    const cx = 30 + h3(k, 1, 2) * 340, cy = 30 + h3(k, 3, 4) * 60, cz = 8 + h3(k, 5, 6) * 20;
    for (let z = Math.floor(cz - 1); z <= cz + 1; z++) for (let y = Math.floor(cy - 2); y <= cy + 2; y++) for (let x = Math.floor(cx - 2); x <= cx + 2; x++) {
      if (x < 0 || y < 0 || z < 0 || x >= NX || y >= NY || z >= NZ) continue;
      const i = I(x, y, z); if (lab[i] === 1 && ((x - cx) / 2.1) ** 2 + ((y - cy) / 2.1) ** 2 + ((z - cz) / 1.1) ** 2 < 1) { lab[i] = 7; den[i] = 1; }
    }
  }
  // membrane: inside voxels with an outside neighbour (2 voxels in xy, 1 in z)
  const memb = new Uint8Array(NX * NY * NZ);
  for (let z = 0; z < NZ; z++) for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
    const i = I(x, y, z); if (!lab[i]) continue;
    const out = (a: number, b: number, c: number) => a < 0 || b < 0 || c < 0 || a >= NX || b >= NY || c >= NZ || !lab[I(a, b, c)];
    if (out(x - 2, y, z) || out(x + 2, y, z) || out(x, y - 2, z) || out(x, y + 2, z) || out(x, y, z - 1) || out(x, y, z + 1)) memb[i] = 1;
  }
  for (let i = 0; i < memb.length; i++) if (memb[i]) { lab[i] = 2; den[i] = 0.8 + 0.2 * h3(i, 9, 9); }
  // slices: before / after (drug effect) colour volumes, and the grey tomogram with segmentation contours
  const mk = () => { const c = document.createElement('canvas'); c.width = NX; c.height = NY; return c; };
  const before: HTMLCanvasElement[] = [], after: HTMLCanvasElement[] = [], tomo: HTMLCanvasElement[] = [];
  const A: Record<number, number> = {1: 2.5, 2: 12, 3: 24, 4: 60, 5: 15, 6: 30, 7: 70};   // emission per slice (additive)
  for (let z = 0; z < NZ; z++) {
    const cb = mk(), ca = mk(), ct = mk();
    const ib = cb.getContext('2d')!.createImageData(NX, NY), ia = ca.getContext('2d')!.createImageData(NX, NY), it = ct.getContext('2d')!.createImageData(NX, NY);
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
      const i = I(x, y, z), L = lab[i], d = den[i], o = (y * NX + x) * 4, n = h3(x, y, z + 101);
      if (L) {
        const a = Math.min(255, A[L] * (L === 1 ? 0.6 + 0.8 * n : L === 3 ? 0.4 + 1.2 * d : L === 5 ? 0.25 + 0.95 * d : 1));
        const cB = COL[L], cA = FX[L], k = L === 5 ? 0.55 + 0.45 * d : 1;
        ib.data[o] = cB[0] * k; ib.data[o + 1] = cB[1] * k; ib.data[o + 2] = cB[2] * k; ib.data[o + 3] = a;
        ia.data[o] = cA[0] * k; ia.data[o + 1] = cA[1] * k; ia.data[o + 2] = cA[2] * k; ia.data[o + 3] = a;
      }
      // tomogram: dense = dark, on noisy grey ice; organelle edges outlined in their segmentation colour
      let g = 92 + (n - 0.5) * 46 + (h3(x >> 1, y >> 1, z + 5) - 0.5) * 30;
      if (L === 1) g -= 8; else if (L === 2) g = 34 + n * 20; else if (L === 3) g = 70 - d * 34 + n * 14; else if (L === 4) g = 34 + n * 10;
      else if (L === 5) g = 98 - d * 52 + n * 10; else if (L === 6) g = 40 + n * 22; else if (L === 7) g = 52 + n * 10;
      let r = g, gg = g, b = g + 6;
      // segmentation overlay: a translucent false-colour fill per organelle, and a crisp contour on nuclei and membrane
      const TINT: Record<number, number> = {3: 0.32, 4: 0.5, 5: 0.12, 6: 0.42, 7: 0.6};
      if (TINT[L]) { const c = COL[L], k = TINT[L]; r = r * (1 - k) + c[0] * k; gg = gg * (1 - k) + c[1] * k; b = b * (1 - k) + c[2] * k; }
      if ((L === 3 || L === 2) && x > 0 && y > 0 && x < NX - 1 && y < NY - 1) {
        const e = lab[I(x - 1, y, z)] !== L || lab[I(x + 1, y, z)] !== L || lab[I(x, y - 1, z)] !== L || lab[I(x, y + 1, z)] !== L;
        if (e) { const c = COL[L]; r = c[0]; gg = c[1]; b = c[2]; }
      }
      it.data[o] = r; it.data[o + 1] = gg; it.data[o + 2] = b; it.data[o + 3] = 236;
    }
    cb.getContext('2d')!.putImageData(ib, 0, 0); ca.getContext('2d')!.putImageData(ia, 0, 0); ct.getContext('2d')!.putImageData(it, 0, 0);
    before.push(cb); after.push(ca); tomo.push(ct);
  }
  return {before, after, tomo, lab};
};
export const getVol = () => (VOL ??= build());

export type View = {cx: number; cy: number; S: number; yaw: number; elev: number};
// voxel (x, y, z) -> screen, orthographic: yaw about the vertical, then a camera elevation (90 deg = straight down)
export const proj = (v: View, x: number, y: number, z: number): [number, number] => {
  const c = Math.cos(v.yaw), s = Math.sin(v.yaw), X = x - NX / 2, Y = y - NY / 2;
  return [v.cx + v.S * (c * X - s * Y), v.cy + v.S * Math.sin(v.elev) * (s * X + c * Y) - v.S * ZR * Math.cos(v.elev) * (z - NZ / 2)];
};

export type CellDraw = View & {
  built?: number;            // 0..1: how much of the stack has been reconstructed (bottom up)
  scanZ?: number | null;     // the tomogram plane (slice units), or null
  fx?: {x: number; y: number; z: number; r: number} | null;   // drug effect: a sphere of radius r voxels around (x, y, z)
  alpha?: number; box?: number;
  glow?: number;             // visual tells (B1/B3, 14 Dec): scales the additive ('lighter') emission; Science.tsx Cell (19:08) passes 0.6
  frame?: string;            // the tomogram plane's outline (default the old cyan, kept for the chart #43 thumbnail)
};
export const drawCell = (ctx: CanvasRenderingContext2D, d: CellDraw) => {
  const V = getVol(), {S, yaw, elev} = d, built = d.built ?? 1, alpha = d.alpha ?? 1, glow = d.glow ?? 1;
  const c = Math.cos(yaw), s = Math.sin(yaw), se = Math.sin(elev);
  const a = S * c, b = S * se * s, cc = -S * s, dd = S * se * c;
  const zTop = built * NZ;
  ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  // bounding box (the acquisition volume): bottom rectangle, verticals, top rectangle; solid hairlines
  if ((d.box ?? 1) > 0) {
    const P = (x: number, y: number, z: number) => proj(d, x, y, z);
    ctx.strokeStyle = 'rgba(150,200,230,0.32)'; ctx.lineWidth = 1; ctx.globalAlpha = alpha * (d.box ?? 1);
    const corners = [[0, 0], [NX, 0], [NX, NY], [0, NY]];
    for (const z of [0, NZ]) { ctx.beginPath(); corners.forEach(([x, y], k) => { const p = P(x, y, z); k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.closePath(); ctx.stroke(); }
    ctx.beginPath(); for (const [x, y] of corners) { const p = P(x, y, 0), q = P(x, y, NZ); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); } ctx.stroke();
  }
  for (let z = 0; z < NZ; z++) {
    if (z > zTop) break;
    const o = proj(d, 0, 0, z);
    ctx.setTransform(a, b, cc, dd, o[0], o[1]);
    const above = d.scanZ != null && z > d.scanZ ? 0.85 : 1;
    const edge = Math.min(1, zTop - z);                                   // the newest slice fades in
    ctx.globalAlpha = alpha * above * edge * glow; ctx.globalCompositeOperation = 'lighter';   // emission: dense structures glow, the volume stays see-through
    const dz = d.fx ? (z - d.fx.z) * ZR : 0, rz = d.fx && d.fx.r > 0 ? d.fx.r * d.fx.r - dz * dz : 0;
    if (rz > 0) {                                                         // inside the effect sphere the "after" colours replace the "before"
      const r = Math.sqrt(rz);
      ctx.save(); ctx.beginPath(); ctx.rect(-10, -10, NX + 20, NY + 20); ctx.ellipse(d.fx!.x, d.fx!.y, r, r, 0, 0, 7); ctx.clip('evenodd'); ctx.drawImage(V.before[z], 0, 0); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.ellipse(d.fx!.x, d.fx!.y, r, r, 0, 0, 7); ctx.clip(); ctx.drawImage(V.after[z], 0, 0); ctx.restore();
    } else ctx.drawImage(V.before[z], 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    if (d.scanZ != null && z === Math.floor(d.scanZ)) {
      ctx.globalAlpha = alpha * 0.86; ctx.drawImage(V.tomo[z], 0, 0);
      ctx.globalAlpha = alpha; ctx.strokeStyle = d.frame ?? '#9FE8FF'; ctx.lineWidth = 2.2 / S; ctx.strokeRect(0, 0, NX, NY);
    }
  }
  ctx.restore();
};
