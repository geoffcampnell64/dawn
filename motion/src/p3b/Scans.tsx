// P3B imaging drawn in code (Review 6, P3B v03 notes: "show imaging"). Each is built once into an offscreen canvas (module cache)
// from simple anatomy + speckle/noise, then drawn with a slow push and live grain, so it reads as a scan, never as a cartoon.
//   EndoScan  (L79 "Endometriosis affects roughly one in ten women ... severe pain"): a transvaginal ultrasound sector, uterus and an
//             ovary with an endometrioma ("chocolate cyst": ground-glass echoes, bright wall, posterior enhancement), calipers.
//   Cytology  (L79 "screening"): a Pap smear field, squamous cells with a cluster of abnormal cells boxed.
//   Angio     (L81 "Heart disease"): a coronary angiogram, contrast-filled arteries on an X-ray ground, one severe narrowing.
//   StrokeCT  (L81 "and stroke"): an axial head CT with a dark (hypodense) territory where the blood supply was cut off.
import {hash} from './kit';

const mk = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rnd = (i: number, j: number) => hash(i, j);
const gauss = (i: number, j: number) => { const u = Math.max(1e-6, rnd(i, j)), v = rnd(j + 7, i + 3); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * v); };
const sm = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---------------- ultrasound ----------------
export const US = {w: 1100, h: 760, ax: 550, ay: 20, R: 720, half: 0.70};   // sector apex and radius in the image
const usCache: HTMLCanvasElement[] = [];
export const ultrasound = (frame: number) => {
  if (!usCache.length) for (let k = 0; k < 2; k++) {
    const {w, h, ax, ay, R, half} = US, c = mk(w, h), ctx = c.getContext('2d')!, id = ctx.createImageData(w, h), d = id.data;
    // lateral-blurred speckle field (rows of correlated noise)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const dx = x - ax, dy = y - ay, r = Math.hypot(dx, dy) / R, th = Math.atan2(dx, dy) / half;
      if (r > 1 || Math.abs(th) > 1 || dy < 0) continue;
      const tx = th, tr = r;
      // tissue echogenicity
      let e = 0.30 * (1 - 0.45 * tr) + 0.12 * (tr < 0.07 ? 1 : 0);
      const ut = ((tx + 0.36) / 0.30) ** 2 + ((tr - 0.46) / 0.17) ** 2;          // uterus
      if (ut < 1) e = 0.46 + 0.42 * Math.exp(-(((tr - 0.46) - 0.18 * (tx + 0.36)) ** 2) / 0.0012);
      const ov = ((tx - 0.42) / 0.26) ** 2 + ((tr - 0.52) / 0.21) ** 2;           // ovary
      if (ov < 1) e = 0.40;
      for (const [fx, fr, fs] of [[0.27, 0.42, 0.035], [0.60, 0.62, 0.03], [0.55, 0.38, 0.025]] as [number, number, number][])
        if (((tx - fx) / fs) ** 2 * 0.36 + ((tr - fr) / fs) ** 2 < 1) e = 0.04;       // follicles: anechoic
      const cy = Math.hypot((tx - 0.44) * 0.62, tr - 0.53);                         // the endometrioma
      if (cy < 0.105) e = 0.34 + 0.02 * Math.sin(tx * 40);
      if (Math.abs(cy - 0.107) < 0.006) e = 0.75;
      if (Math.abs((tx - 0.44) * 0.62) < 0.09 && tr > 0.64 && tr < 0.86) e *= 1.55;   // posterior enhancement
      const sp = Math.abs(gauss(Math.floor(x / 2.2) + k * 977, y)) * 0.55 + Math.abs(gauss(Math.floor(x / 4.5) + k * 31, Math.floor(y / 1.5) + 5)) * 0.45;
      const fine = cy < 0.1 ? 0.55 + 0.35 * sp : sp;                                // ground-glass: fine, even echoes
      const v = Math.min(255, 255 * e * fine * 1.15 * (r > 0.985 ? 0.4 : 1));
      const i = (y * w + x) * 4; d[i] = v; d[i + 1] = v; d[i + 2] = v * 0.98; d[i + 3] = 255;
    }
    ctx.putImageData(id, 0, 0);
    const c2 = mk(w, h), x2 = c2.getContext('2d')!; x2.filter = 'blur(0.8px)'; x2.drawImage(c, 0, 0); usCache.push(c2);
  }
  return {a: usCache[0], b: usCache[1], mix: 0.5 + 0.5 * Math.sin(frame * 0.35)};
};

// ---------------- Pap smear cytology ----------------
let cyCache: HTMLCanvasElement | null = null;
export const CY = {w: 900, h: 640, box: [560, 300, 190, 150] as [number, number, number, number]};
export const cytology = () => {
  if (cyCache) return cyCache;
  const {w, h} = CY, c = mk(w, h), ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(w / 2, h / 2, 50, w / 2, h / 2, w * 0.7); g.addColorStop(0, '#f3ece8'); g.addColorStop(1, '#d9cfd3');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  // normal superficial and intermediate squamous cells: big, flat, translucent, small nuclei
  for (let i = 0; i < 120; i++) {
    const x = rnd(i, 1) * w, y = rnd(i, 2) * h, r = 34 + rnd(i, 3) * 26, a = rnd(i, 4) * 3.14, pink = rnd(i, 5) < 0.55;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath();
    for (let k = 0; k < 7; k++) { const an = (k / 7) * 6.283, rr = r * (0.8 + 0.35 * rnd(i, 10 + k)); ctx.lineTo(Math.cos(an) * rr * 1.25, Math.sin(an) * rr * 0.85); }
    ctx.closePath(); ctx.fillStyle = pink ? 'rgba(232,150,170,0.38)' : 'rgba(120,190,200,0.34)'; ctx.fill(); ctx.strokeStyle = pink ? 'rgba(190,90,120,0.5)' : 'rgba(70,140,160,0.5)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(r * 0.1, 0, 5.5, 4.5, 0, 0, 6.283); ctx.fillStyle = 'rgba(60,40,90,0.8)'; ctx.fill(); ctx.restore();
  }
  // a cluster of abnormal (high-grade) cells: small cells, large dark irregular nuclei
  const [bx, by, bw, bh] = CY.box;
  for (let i = 0; i < 9; i++) {
    const x = bx + 30 + rnd(i, 21) * (bw - 60), y = by + 30 + rnd(i, 22) * (bh - 60), r = 17 + rnd(i, 23) * 6;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.85, rnd(i, 24) * 3, 0, 6.283); ctx.fillStyle = 'rgba(100,170,190,0.55)'; ctx.fill();
    ctx.beginPath(); for (let k = 0; k < 9; k++) { const an = (k / 9) * 6.283, rr = r * 0.62 * (0.8 + 0.3 * rnd(i, 30 + k)); ctx.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); }
    ctx.closePath(); ctx.fillStyle = 'rgba(40,20,70,0.92)'; ctx.fill();
  }
  ctx.filter = 'blur(0.6px)'; ctx.drawImage(c, 0, 0); ctx.filter = 'none';
  cyCache = c; return c;
};

// ---------------- coronary angiogram ----------------
let anCache: HTMLCanvasElement | null = null;
export const AN = {w: 820, h: 620, sten: [0, 0] as [number, number]};
export const angiogram = () => {
  if (anCache) return anCache;
  const {w, h} = AN, c = mk(w, h), ctx = c.getContext('2d')!, id = ctx.createImageData(w, h), d = id.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {                     // X-ray ground: soft gradient, ribs, quantum noise
    const v = 150 + 40 * Math.cos((x / w - 0.45) * 2.2) - 30 * ((y / h) - 0.5) ** 2 + 14 * Math.sin(y / 38 + x / 300) + 9 * gauss(x, y + 3);
    const i = (y * w + x) * 4; d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255;
  }
  ctx.putImageData(id, 0, 0);
  const sh = ctx.createRadialGradient(470, 380, 60, 470, 380, 330); sh.addColorStop(0, 'rgba(40,40,40,0.35)'); sh.addColorStop(1, 'rgba(40,40,40,0)'); ctx.fillStyle = sh; ctx.fillRect(0, 0, w, h);   // heart shadow
  // vessel tree: the left main splits into the LAD (down the front) and the circumflex (round the side); branches taper
  const seg = (x: number, y: number, a: number, len: number, wd: number, depth: number, seed: number, mark?: boolean) => {
    let px = x, py = y, an = a; const n = Math.round(len / 6);
    for (let k = 0; k < n; k++) {
      an += (rnd(seed, k) - 0.5) * 0.16; const nx = px + Math.cos(an) * 6, ny = py + Math.sin(an) * 6;
      let ww = wd * 1.5 * (1 - 0.55 * k / n);
      if (mark && k > n * 0.3 && k < n * 0.36) { ww *= 0.28; if (!AN.sten[0]) AN.sten = [nx, ny]; }   // the narrowing
      ctx.strokeStyle = `rgba(28,26,24,${0.82})`; ctx.lineWidth = ww; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();
      if (depth > 0 && rnd(seed, k + 99) < 0.16 && k > 3) seg(nx, ny, an + (rnd(seed, k + 7) < 0.5 ? -1 : 1) * (0.5 + 0.4 * rnd(seed, k + 3)), len * 0.45, ww * 0.6, depth - 1, seed * 7 + k);
      px = nx; py = ny;
    }
  };
  ctx.strokeStyle = 'rgba(40,36,34,0.7)'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(120, 60); ctx.lineTo(250, 150); ctx.stroke();   // catheter
  seg(250, 150, 0.15, 120, 12, 0, 3);
  seg(360, 170, 1.05, 470, 10, 2, 11, true);                                     // LAD
  seg(360, 170, 0.25, 330, 8.5, 2, 23);                                          // circumflex
  const c2 = mk(w, h), x2 = c2.getContext('2d')!; x2.filter = 'blur(1.1px)'; x2.drawImage(c, 0, 0);
  anCache = c2; return c2;
};

// ---------------- head CT, ischaemic stroke ----------------
let ctCache: HTMLCanvasElement | null = null;
export const CT = {w: 620, h: 620};
export const strokeCT = () => {
  if (ctCache) return ctCache;
  const {w, h} = CT, c = mk(w, h), ctx = c.getContext('2d')!, id = ctx.createImageData(w, h), d = id.data, cx = w / 2, cy = h / 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const nx = (x - cx) / 235, ny = (y - cy) / 285, r = Math.hypot(nx, ny), an = Math.atan2(ny, nx);
    let v = 0;
    if (r < 1.06 && r >= 0.97) v = 235;                                           // skull
    else if (r < 0.97) {
      v = 112 + 9 * Math.sin(an * 22 + r * 30) * sm(0.75, 0.95, r);               // grey matter folds near the surface
      if (r < 0.78) v = 104;                                                      // white matter slightly darker
      const vx = Math.abs(nx), vy = ny;                                           // lateral ventricles: a dark butterfly
      if ((vx - 0.13) ** 2 / 0.006 + (vy + 0.05) ** 2 / 0.09 < 1 && vx > 0.03) v = 30;
      if (Math.abs(nx) < 0.006) v = 140;                                          // falx
      // the stroke: a wedge of the right image side (the patient's left, MCA territory), darker
      const wedge = nx > 0.25 && Math.abs(Math.atan2(ny, nx)) < 0.62 && r < 0.95;
      if (wedge) v -= 26 * sm(0.25, 0.42, nx) * sm(0.62, 0.45, Math.abs(Math.atan2(ny, nx)));
      if (r < 0.95 && r > 0.8 && Math.abs(Math.sin(an * 31 + 3 * Math.sin(r * 40))) < 0.08) v -= 22;   // sulci
      v += 11 * gauss(x, y);
    }
    const i = (y * w + x) * 4; d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = 255;
  }
  ctx.putImageData(id, 0, 0);
  const c2 = mk(w, h), x2 = c2.getContext('2d')!; x2.filter = 'blur(0.9px)'; x2.drawImage(c, 0, 0);
  ctCache = c2; return c2;
};
