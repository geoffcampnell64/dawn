// Thermal fields: the film's main graphic surface (refs DOG3, DOG4, DOG6, DOG9, DOG11, DOG12).
// A scalar field (0..1) is computed on a low-res grid and mapped through a ramp, then scaled up smoothly.
// The heat IS the image. Marks drawn on top (lines, type, ticks) stay crisp and thin and never get a halo.

export type Stop = [number, string];

// Every stop below is one of the 50 colours sampled from the heat refs (theme/palette_heat.json).
// EMBER (default; DOG5, DOG6, DOG9): dusty black -> ember -> maroon -> red -> orange -> peach -> white crest.
export const EMBER: Stop[] = [
  [0.0, '#080707'], [0.1, '#0F0C0C'], [0.18, '#18110F'], [0.26, '#250E09'], [0.34, '#301C16'], [0.42, '#490E09'],
  [0.5, '#6D241C'], [0.58, '#8C2A1F'], [0.66, '#AE2E1F'], [0.73, '#CD3313'], [0.8, '#DE531E'], [0.86, '#E46C26'],
  [0.91, '#C78953'], [0.95, '#C09972'], [1.0, '#FEFEFE'],
];
// TERRA (MASTER; ref DOG11): dusty brown-black ground -> maroon -> crimson -> red -> orange -> amber -> tan -> khaki -> sage
// -> blotchy dusty indigo body. A cool body whose edge burns. Every stop is sampled from DOG11.
export const TERRA: Stop[] = [
  [0.0, '#33261F'], [0.06, '#362A21'], [0.12, '#3B2E25'], [0.2, '#49231B'], [0.3, '#67261C'], [0.4, '#8C2A1D'], [0.5, '#AF2D1D'],
  [0.58, '#D03A1F'], [0.65, '#D15C29'], [0.71, '#C17B42'], [0.77, '#A8895C'], [0.83, '#88886F'], [0.88, '#697D7C'],
  [0.92, '#576779'], [0.95, '#545B86'], [0.975, '#4D4F7B'], [1.0, '#454964'],
];
export const THERMAL = TERRA;
// SPACE (Part cards, 9 Dec, Geoff: black space, not tan): TERRA's body and burning edge on a near-black ground; the haze
// fades through maroon into black.
export const SPACE: Stop[] = [
  [0.0, '#040404'], [0.06, '#060505'], [0.12, '#0A0707'], [0.2, '#24110D'], [0.3, '#57201A'], ...TERRA.filter(([t]) => t >= 0.4),
];
// Field value for a burning body. sd = signed distance (px), positive inside the body. heat 0..1 = how hard that edge burns.
// heat 0: a crisp cool edge on the ground (DOG11 top). heat 1: the full rim, red at the edge, haze falling off outside.
export const rim = (sd: number, heatIn: number, inner = 110, outer = 70) => {
  const heat = Math.max(0.3, heatIn);
  if (sd >= 0) { const e = 1 - 0.43 * heat; return 1 - (1 - e) * Math.exp(-sd / (inner * (0.4 + 0.6 * heat) + 1)); }
  return 0.57 * heat * Math.exp(sd / outer);
};
// ground: a flat dusty brown-black with very slight variation
export const groundV = (x: number, y: number, t: number) => 0.02 + 0.08 * fbm(x / 420 + t * 0.01, y / 380);
// body blotches (continents): push the interior between slate, indigo and sage
const h2 = (i: number, j: number) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const vn = (x: number, y: number) => {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v);
  const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1);
  return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv;
};
export const fbm = (x: number, y: number) => 0.5 * vn(x, y) + 0.25 * vn(x * 2.1 + 5, y * 2.1 + 3) + 0.125 * vn(x * 4.3 + 9, y * 4.3 + 1) + 0.0625 * vn(x * 8.7, y * 8.7);
const sstep = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// continents: soft lighter slate/sage patches in the indigo body, drifting very slowly
export const blotch = (x: number, y: number, t: number) => -0.075 * sstep(0.45, 0.68, fbm(x / 210 + t * 0.01, y / 190)) - 0.012 * fbm(x / 40, y / 40);
// SLATE (DOG4, DOG11, DOG12): a hot body ringed by a pale rim and a dusty slate halo, on dusty black. Use sparingly.
export const SLATE: Stop[] = [ // haze stays dusty brown (no blue halo); slate and the pale rim live inside the body
  [0.0, '#0C0908'], [0.3, '#302420'], [0.45, '#424961'], [0.55, '#4C5374'], [0.62, '#606C72'], [0.68, '#929690'],
  [0.72, '#AFA287'], [0.76, '#FEFEFE'], [0.82, '#E46C26'], [0.9, '#DE531E'], [0.95, '#CD3313'], [1.0, '#AE2E1F'],
]
// ---- THE SURFACE RIPENS: one ramp per Part, all sampled from the heat refs (theme/palette_heat.json) ----
// P1 night = EMBER (embers on black) · P2 deepest night = DEEP · P3 = SPECTRAL · P4 = TERRA · P5 = SLATE · P6 = FURNACE · Ending = DAWN
export const DEEP: Stop[] = [
  [0.0, '#000000'], [0.15, '#050102'], [0.3, '#160202'], [0.45, '#250E09'], [0.6, '#3D1F19'], [0.72, '#490E09'], [0.84, '#6D241C'], [0.93, '#8C2A1F'], [1.0, '#AE2E1F'],
];
export const FURNACE: Stop[] = [ // DOG9: the most intense; crimson through orange to a white crest
  [0.0, '#000000'], [0.12, '#0F0C0C'], [0.25, '#250E09'], [0.38, '#490E09'], [0.5, '#8C2A1F'], [0.6, '#AE2E1F'], [0.7, '#CD3313'], [0.8, '#DE531E'], [0.88, '#E46C26'], [0.95, '#C78953'], [1.0, '#FEFEFE'],
];
export const DAWN: Stop[] = [ // the ending: dusty dark lifting through sand to lilac and first gold
  [0.0, '#0F0C0C'], [0.25, '#2D1A14'], [0.45, '#784C41'], [0.6, '#8F674D'], [0.72, '#C09972'], [0.84, '#D2C4F2'], [0.93, '#EDEAE3'], [1.0, '#FFE04A'],
];
// One form everywhere (bodies and fields); only the gradient drifts with the hour. Ramps are small shifts of TERRA, never new styles.
// TERRA_DAWN (Ending): the same Terra order, but the ground is lifted (dusty, never black) and the edge runs to amber and sand: morning, not candy.
export const TERRA_DAWN: Stop[] = [
  [0.0, '#3B2E25'], [0.1, '#49352A'], [0.2, '#5B3C41'], [0.3, '#784C41'], [0.4, '#8C2A1D'], [0.5, '#AF2D1D'], [0.58, '#D03A1F'], [0.65, '#D15C29'],
  [0.71, '#C17B42'], [0.77, '#A8895C'], [0.83, '#88886F'], [0.88, '#697D7C'], [0.92, '#576779'], [0.96, '#545B86'], [1.0, '#4D4F7B'],
];
// Text and marks, also from the refs: crest white and warm mist.
export const MARK = {white: '#F5E6DE', mist: '#A8895C', ground: '#33261F'};
// SPECTRAL: the "possibility" surface (refs DOG7, DOG10, DOG13): paper -> lilac -> violet -> pink -> orange -> yellow -> acid lime.
export const SPECTRAL: Stop[] = [
  [0.0, '#EDEAE3'], [0.2, '#D2C4F2'], [0.4, '#7C52FF'], [0.56, '#FF5C9E'], [0.7, '#FF9440'], [0.84, '#FFE04A'], [1.0, '#D6FF3D'],
];

const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const lut = (stops: Stop[]) => {
  const out = new Uint8ClampedArray(1024 * 3);
  for (let i = 0; i < 1024; i++) {
    const t = i / 1023;
    let k = 0;
    while (k < stops.length - 2 && t > stops[k + 1][0]) k++;
    const [t0, c0] = stops[k], [t1, c1] = stops[k + 1];
    const u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0)));
    const a = hex(c0), b = hex(c1);
    for (let j = 0; j < 3; j++) out[i * 3 + j] = a[j] + (b[j] - a[j]) * u;
  }
  return out;
};
export const rampCss = (stops: Stop[]) => `linear-gradient(90deg, ${stops.map(([t, c]) => `${c} ${(t * 100).toFixed(0)}%`).join(', ')})`;

// cheap smooth noise for slow heat shimmer
export const vnoise = (x: number, y: number, t: number) =>
  0.5 * Math.sin(x * 1.7 + t * 0.6 + Math.sin(y * 1.3 - t * 0.4)) * Math.cos(y * 1.1 - t * 0.3 + Math.sin(x * 0.9 + t * 0.2)) +
  0.25 * Math.sin(x * 3.9 - y * 2.7 + t * 0.9);

const pool = new Map<string, HTMLCanvasElement>();
// Paint field f(x, y) (x, y in output pixels) into ctx at full size. `res` = output pixels per field sample.
// radiate (output px): the dusty ground is lit only by the heat. Near a hot body it stays dusty brown-black;
// further away it falls off, slowly, to true black. Not a vignette: the falloff follows the heat, not the frame.
const boxBlur = (a: Float32Array, w: number, h: number, r: number) => {
  const t = new Float32Array(a.length);
  for (let j = 0; j < h; j++) { let acc = 0; const o = j * w;
    for (let i = -r; i <= r; i++) acc += a[o + Math.min(w - 1, Math.max(0, i))];
    for (let i = 0; i < w; i++) { t[o + i] = acc / (2 * r + 1); acc += a[o + Math.min(w - 1, i + r + 1)] - a[o + Math.max(0, i - r)]; } }
  for (let i = 0; i < w; i++) { let acc = 0;
    for (let j = -r; j <= r; j++) acc += t[Math.min(h - 1, Math.max(0, j)) * w + i];
    for (let j = 0; j < h; j++) { a[j * w + i] = acc / (2 * r + 1); acc += t[Math.min(h - 1, j + r + 1) * w + i] - t[Math.max(0, j - r) * w + i]; } }
};
export type Form = 'field' | 'contour' | 'dots';
export type FieldOpts = {radiate?: number; form?: Form; levels?: number; pitch?: number};
export const paintField = (ctx: CanvasRenderingContext2D, w: number, h: number, f: (x: number, y: number) => number, stops: Stop[], res = 6, table?: Uint8ClampedArray, opt: number | FieldOpts = 0) => {
  const o: FieldOpts = typeof opt === 'number' ? {radiate: opt} : opt;
  const radiate = o.radiate ?? 0, form = o.form ?? 'field';
  const gw = Math.ceil(w / res) + 1, gh = Math.ceil(h / res) + 1;
  const key = `${gw}x${gh}`;
  let off = pool.get(key);
  if (!off) { off = document.createElement('canvas'); off.width = gw; off.height = gh; pool.set(key, off); }
  const octx = off.getContext('2d')!;
  const img = octx.createImageData(gw, gh);
  const L = table ?? lut(stops);
  const V = new Float32Array(gw * gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) V[j * gw + i] = Math.min(1, Math.max(0, f(i * res, j * res)));
  let Hm: Float32Array | null = null;
  if (radiate > 0) {
    Hm = new Float32Array(gw * gh);
    for (let p = 0; p < V.length; p++) Hm[p] = sstep(0.16, 0.6, V[p]);
    const r = Math.max(2, Math.round(radiate / res / 2.2));
    boxBlur(Hm, gw, gh, r); boxBlur(Hm, gw, gh, r); boxBlur(Hm, gw, gh, r);
  }
  for (let q = 0; q < V.length; q++) {
    const v = V[q], k = Math.round(v * 1023) * 3, p = q * 4;
    let m = 1;
    if (form === 'contour') { // isotherms: thin lines at even steps; between them the field is a faint ghost
      const lv = (o.levels ?? 14) * v, fr = lv - Math.floor(lv), line = fr < 0.12 || fr > 0.94;
      m = v < 0.12 ? 0 : line ? 1 : 0.13;
    }
    if (Hm && form !== 'contour') { const lit = Math.min(1, Math.sqrt(Hm[q] * 2.2)); const ground = 1 - sstep(0.1, 0.24, v); m = 1 - ground * (1 - (0.06 + 0.94 * lit)); }
    img.data[p] = L[k] * m; img.data[p + 1] = L[k + 1] * m; img.data[p + 2] = L[k + 2] * m; img.data[p + 3] = 255;
  }
  if (form === 'dots') { // a grid of crisp dots: colour and size from the field, nothing between them
    const P = o.pitch ?? 24; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
    for (let y = P / 2; y < h; y += P) for (let x = P / 2; x < w; x += P) {
      const v = V[Math.min(gh - 1, Math.round(y / res)) * gw + Math.min(gw - 1, Math.round(x / res))];
      if (v < 0.08) continue;
      const k = Math.round(v * 1023) * 3; ctx.fillStyle = `rgb(${L[k]},${L[k + 1]},${L[k + 2]})`;
      ctx.beginPath(); ctx.arc(x, y, P * (0.12 + 0.3 * v), 0, Math.PI * 2); ctx.fill();
    }
    return;
  }
  octx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(off, 0, 0, gw, gh, 0, 0, gw * res, gh * res);
};

// film grain on top of a field (fine, monochrome, very low)
export const grain = (ctx: CanvasRenderingContext2D, w: number, h: number, seed: number, amt = 10) => {
  const img = ctx.getImageData(0, 0, w, h);
  let s = seed | 0;
  for (let p = 0; p < img.data.length; p += 4) {
    s = (s * 1664525 + 1013904223) | 0;
    const n = ((s >>> 24) / 255 - 0.5) * amt;
    img.data[p] += n; img.data[p + 1] += n; img.data[p + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
};
