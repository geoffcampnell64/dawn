// Coin emblems v2 (height maps, white = high). Heads: an open hand holding a small sun. Tails: an anatomical skull.
// Relief is built from domed fills (radial gradients) and layered strokes, then softened, so a raking light reads it as struck metal.
const S = 1024, C = S / 2;
const grey = (v: number) => `rgb(${v},${v},${v})`;

// a rounded capsule (finger, bone): layered strokes, wide+low to narrow+high = a domed cross-section
const capsule = (g: CanvasRenderingContext2D, pts: [number, number][], w: number, lo: number, hi: number) => {
  g.lineCap = 'round'; g.lineJoin = 'round';
  for (let k = 0; k <= 10; k++) {
    const t = k / 10;
    g.strokeStyle = grey(lo + (hi - lo) * Math.sqrt(t)); g.lineWidth = w * (1 - 0.92 * t);
    g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); pts.slice(1).forEach(([x, y]) => g.lineTo(x, y)); g.stroke();
  }
};
const dome = (g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, lo: number, hi: number, rot = 0) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(1, ry / rx);
  const gr = g.createRadialGradient(-rx * 0.15, -rx * 0.15, 0, 0, 0, rx);
  gr.addColorStop(0, grey(hi)); gr.addColorStop(0.7, grey((hi * 2 + lo) / 3)); gr.addColorStop(1, grey(lo));
  g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill(); g.restore();
};
const pit = (g: CanvasRenderingContext2D, path: () => void, x: number, y: number, r: number, rim: number, deep: number) => {
  const gr = g.createRadialGradient(x, y + r * 0.15, 0, x, y, r);
  gr.addColorStop(0, grey(deep)); gr.addColorStop(0.75, grey(deep + 15)); gr.addColorStop(1, grey(rim));
  g.fillStyle = gr; g.beginPath(); path(); g.fill();
};

// a tapered capsule: width falls from w0 at the base to w1 at the tip
const taper = (g: CanvasRenderingContext2D, pts: [number, number][], w0: number, w1: number, lo: number, hi: number) => {
  const segs = 24, P = (t: number) => { const n = pts.length - 1, f = Math.min(n - 1e-6, t * n), i = Math.floor(f), u = f - i; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u]; };
  g.lineCap = 'round';
  for (let k = 0; k <= 12; k++) {
    const q = k / 12; g.strokeStyle = grey(lo + (hi - lo) * Math.sqrt(q));
    for (let j = 0; j < segs; j++) {
      const t0 = j / segs, t1 = (j + 1) / segs, [x0, y0] = P(t0), [x1, y1] = P(t1);
      g.lineWidth = (w0 + (w1 - w0) * t0) * (1 - 0.9 * q); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
    }
  }
};

export const hand = (g: CanvasRenderingContext2D, R: number) => {
  const u = R * 0.62, bx = C + u * 0.04, by = C + u * 0.5; // centre of the heel of the palm
  // wrist and forearm from the bottom edge
  taper(g, [[bx + u * 0.04, by + u * 0.42], [bx + u * 0.01, by + u * 0.15], [bx, by]], u * 0.4, u * 0.48, 95, 170);
  // palm: one broad dome, wider at the knuckles
  g.save(); g.translate(bx, by - u * 0.32);
  const gr = g.createRadialGradient(-u * 0.05, -u * 0.05, 0, 0, 0, u * 0.5);
  gr.addColorStop(0, grey(200)); gr.addColorStop(0.75, grey(170)); gr.addColorStop(1, grey(110)); g.fillStyle = gr;
  g.beginPath(); g.moveTo(-u * 0.36, -u * 0.22); g.quadraticCurveTo(0, -u * 0.32, u * 0.36, -u * 0.2);
  g.quadraticCurveTo(u * 0.4, u * 0.18, u * 0.2, u * 0.36); g.quadraticCurveTo(0, u * 0.42, -u * 0.22, u * 0.34);
  g.quadraticCurveTo(-u * 0.42, u * 0.15, -u * 0.36, -u * 0.22); g.fill(); g.restore();
  // fingers: tapered, slightly spread, the tips curling a little toward the sun
  const F: [number, number, number, number][] = [[-0.26, 0.56, -0.12, 0.17], [-0.085, 0.66, -0.04, 0.18], [0.09, 0.63, 0.05, 0.175], [0.255, 0.5, 0.13, 0.155]];
  F.forEach(([dx, L, lean, w]) => {
    const x0 = bx + dx * u, y0 = by - u * 0.56;
    taper(g, [[x0, y0 + u * 0.06], [x0 + lean * u * 0.5, y0 - L * u * 0.5], [x0 + lean * u * 0.85, y0 - L * u * 0.9], [x0 + lean * u * 0.7 - dx * u * 0.12, y0 - L * u]], w * u, w * u * 0.78, 110, 208);
    // a fingernail-side joint shadow, faint
    g.strokeStyle = grey(150); g.lineWidth = 2; const jx = x0 + lean * u * 0.62, jy = y0 - L * u * 0.62;
    g.beginPath(); g.moveTo(jx - w * u * 0.22, jy); g.quadraticCurveTo(jx, jy + 5, jx + w * u * 0.22, jy); g.stroke();
  });
  // thumb: out to the left and up, curling in
  taper(g, [[bx - u * 0.28, by - u * 0.12], [bx - u * 0.5, by - u * 0.34], [bx - u * 0.6, by - u * 0.56], [bx - u * 0.55, by - u * 0.7]], u * 0.19, u * 0.14, 110, 210);
  // thenar pad: the muscle at the base of the thumb
  dome(g, bx - u * 0.2, by - u * 0.18, u * 0.17, u * 0.22, 150, 205, 0.4);
  // the cup of the palm
  pit(g, () => g.ellipse(bx + u * 0.03, by - u * 0.36, u * 0.2, u * 0.15, 0, 0, Math.PI * 2), bx + u * 0.03, by - u * 0.36, u * 0.2, 185, 150);
  // palm creases, fine
  g.strokeStyle = grey(140); g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(bx - u * 0.3, by - u * 0.5); g.quadraticCurveTo(bx, by - u * 0.56, bx + u * 0.33, by - u * 0.48); g.stroke();
  g.beginPath(); g.moveTo(bx - u * 0.06, by - u * 0.52); g.quadraticCurveTo(bx - u * 0.18, by - u * 0.25, bx - u * 0.08, by + u * 0.0); g.stroke();
  // the sun, resting in the cup: the highest point on the coin, with fine rays
  const sx = bx + u * 0.03, sy = by - u * 0.44, sr = u * 0.19;
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2, l = i % 2 ? 1.6 : 2.1;
    g.strokeStyle = grey(232); g.lineWidth = i % 2 ? 3 : 5; g.lineCap = 'round';
    g.beginPath(); g.moveTo(sx + Math.cos(a) * sr * 1.25, sy + Math.sin(a) * sr * 1.25); g.lineTo(sx + Math.cos(a) * sr * l, sy + Math.sin(a) * sr * l); g.stroke();
  }
  dome(g, sx, sy, sr, sr, 210, 255);
};

export const skull = (g: CanvasRenderingContext2D, R: number) => {
  const u = R * 0.58, x = C, y = C - u * 0.18; // y = brow line
  // the whole outline as one bone: cranium, temples, cheekbones, jaw
  const outline = () => {
    g.moveTo(x, y - u * 0.78);
    g.bezierCurveTo(x + u * 0.52, y - u * 0.78, x + u * 0.62, y - u * 0.3, x + u * 0.56, y + u * 0.08); // cranium to temple
    g.bezierCurveTo(x + u * 0.6, y + u * 0.2, x + u * 0.56, y + u * 0.36, x + u * 0.46, y + u * 0.44); // cheekbone
    g.bezierCurveTo(x + u * 0.44, y + u * 0.62, x + u * 0.42, y + u * 0.8, x + u * 0.34, y + u * 0.92); // jaw angle
    g.bezierCurveTo(x + u * 0.22, y + u * 1.08, x + u * 0.1, y + u * 1.14, x, y + u * 1.14); // chin
    g.bezierCurveTo(x - u * 0.1, y + u * 1.14, x - u * 0.22, y + u * 1.08, x - u * 0.34, y + u * 0.92);
    g.bezierCurveTo(x - u * 0.42, y + u * 0.8, x - u * 0.44, y + u * 0.62, x - u * 0.46, y + u * 0.44);
    g.bezierCurveTo(x - u * 0.56, y + u * 0.36, x - u * 0.6, y + u * 0.2, x - u * 0.56, y + u * 0.08);
    g.bezierCurveTo(x - u * 0.62, y - u * 0.3, x - u * 0.52, y - u * 0.78, x, y - u * 0.78);
  };
  const gr = g.createRadialGradient(x - u * 0.1, y - u * 0.35, 0, x, y, u * 1.05);
  gr.addColorStop(0, grey(215)); gr.addColorStop(0.6, grey(180)); gr.addColorStop(1, grey(115));
  g.fillStyle = gr; g.beginPath(); outline(); g.fill();
  // temporal hollows and the cheeks under the cheekbones
  [-1, 1].forEach((s) => {
    pit(g, () => g.ellipse(x + s * u * 0.47, y + u * 0.02, u * 0.09, u * 0.2, s * 0.1, 0, Math.PI * 2), x + s * u * 0.47, y + u * 0.02, u * 0.2, 165, 125);
    pit(g, () => g.ellipse(x + s * u * 0.33, y + u * 0.6, u * 0.09, u * 0.13, 0, 0, Math.PI * 2), x + s * u * 0.33, y + u * 0.6, u * 0.13, 170, 130);
    dome(g, x + s * u * 0.4, y + u * 0.34, u * 0.13, u * 0.08, 165, 210, s * 0.35); // zygomatic bone
  });
  // brow ridge
  [-1, 1].forEach((s) => taper(g, [[x + s * u * 0.03, y - u * 0.04], [x + s * u * 0.2, y - u * 0.1], [x + s * u * 0.42, y - u * 0.03]], u * 0.1, u * 0.07, 175, 222));
  // orbits: large, squarish, outer corners lower
  [-1, 1].forEach((s) => {
    const ox = x + s * u * 0.215, oy = y + u * 0.15;
    pit(g, () => { g.save(); g.translate(ox, oy); g.rotate(s * 0.14); g.roundRect(-u * 0.165, -u * 0.14, u * 0.33, u * 0.29, [u * 0.12, u * 0.12, u * 0.09, u * 0.13]); g.restore(); }, ox, oy + u * 0.02, u * 0.2, 150, 18);
  });
  // nasal aperture: a pear, wider below, with the septum
  pit(g, () => { g.moveTo(x, y + u * 0.3); g.bezierCurveTo(x - u * 0.06, y + u * 0.36, x - u * 0.12, y + u * 0.5, x - u * 0.09, y + u * 0.57); g.quadraticCurveTo(x, y + u * 0.61, x + u * 0.09, y + u * 0.57); g.bezierCurveTo(x + u * 0.12, y + u * 0.5, x + u * 0.06, y + u * 0.36, x, y + u * 0.3); }, x, y + u * 0.48, u * 0.14, 150, 22);
  g.fillStyle = grey(120); g.beginPath(); g.moveTo(x, y + u * 0.42); g.lineTo(x - 4, y + u * 0.58); g.lineTo(x + 4, y + u * 0.58); g.fill();
  // teeth: twelve upper, ten lower, small, rounded, close-set
  const tooth = (tx: number, ty: number, tw: number, th: number, lo: number) => dome(g, tx, ty, tw / 2, th / 2, lo, 228);
  g.fillStyle = grey(70); g.beginPath(); g.ellipse(x, y + u * 0.78, u * 0.25, u * 0.1, 0, 0, Math.PI * 2); g.fill();
  for (let i = 0; i < 12; i++) { const t = (i - 5.5) / 5.5, tx = x + t * u * 0.24, w = u * 0.042 * (1 - 0.3 * Math.abs(t)); tooth(tx, y + u * 0.735 - Math.abs(t) ** 2 * u * 0.03, w, u * 0.085, 160); }
  for (let i = 0; i < 10; i++) { const t = (i - 4.5) / 4.5, tx = x + t * u * 0.21, w = u * 0.041 * (1 - 0.3 * Math.abs(t)); tooth(tx, y + u * 0.83 - Math.abs(t) ** 2 * u * 0.03, w, u * 0.075, 150); }
  // mental ridge on the chin
  g.strokeStyle = grey(120); g.lineWidth = 3; g.beginPath(); // mandible: the jaw's edge, from the angle down round the chin
  g.moveTo(x - u * 0.42, y + u * 0.66); g.quadraticCurveTo(x - u * 0.34, y + u * 0.86, x - u * 0.26, y + u * 0.88); g.stroke();
  g.beginPath(); g.moveTo(x + u * 0.42, y + u * 0.66); g.quadraticCurveTo(x + u * 0.34, y + u * 0.86, x + u * 0.26, y + u * 0.88); g.stroke();
  taper(g, [[x - u * 0.14, y + u * 1.04], [x, y + u * 1.07], [x + u * 0.14, y + u * 1.04]], u * 0.05, u * 0.05, 170, 205); // mental ridge
  // coronal suture: a fine irregular line over the crown
  g.strokeStyle = grey(140); g.lineWidth = 2.5; g.beginPath();
  for (let i = 0; i <= 60; i++) { const t = i / 60, a = Math.PI * (1.12 + 0.76 * t), px = x + Math.cos(a) * u * 0.5, py = y - u * 0.28 + Math.sin(a) * u * 0.42 + Math.sin(i * 2.7) * 4 + Math.sin(i * 1.3) * 3; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.stroke();
};
