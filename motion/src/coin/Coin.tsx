// THE COIN, made in code (three.js inside Remotion). One asset for the whole film.
// Brushed steel, milled edge, raised rim with beads and a legend. Two embossed faces that rhyme:
//   heads = the version that goes well: the sun rising over ploughed fields.
//   tails = the version that does not: the machine's network eclipsing that sun over cracked, empty ground.
// Stark light from screen right (light comes from the future), a faint cool rim from behind-left, no flares, no bloom.
// It turns very slowly end over end: still in the air.
import React, {useLayoutEffect, useMemo, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {hand, skull} from './Emblems';
import * as THREE from 'three';
import {FPS, H, W} from '../lib/theme';
import {rng} from '../abstract/Network';

const S = 1024; // height-map resolution

// ---------- height maps (white = high) ----------
const ring = (g: CanvasRenderingContext2D, r0: number, r1: number, v: number) => {
  g.fillStyle = `rgb(${v},${v},${v})`;
  g.beginPath(); g.arc(S / 2, S / 2, r1, 0, Math.PI * 2); g.arc(S / 2, S / 2, r0, 0, Math.PI * 2, true); g.fill();
};
const legend = (g: CanvasRenderingContext2D, text: string, r: number, bottom: boolean, size: number, v: number) => {
  g.save(); g.translate(S / 2, S / 2);
  g.font = `600 ${size}px "Archivo Variable", sans-serif`;
  g.fillStyle = `rgb(${v},${v},${v})`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const chars = [...text];
  const ws = chars.map((c) => (g.measureText(c).width + size * 0.2) / r);
  const T = ws.reduce((a, b) => a + b, 0);
  let th = bottom ? Math.PI / 2 + T / 2 : -Math.PI / 2 - T / 2;
  chars.forEach((c, i) => {
    const mid = bottom ? th - ws[i] / 2 : th + ws[i] / 2;
    g.save(); g.translate(Math.cos(mid) * r, Math.sin(mid) * r); g.rotate(bottom ? mid - Math.PI / 2 : mid + Math.PI / 2);
    g.fillText(c, 0, 0); g.restore();
    th = bottom ? th - ws[i] : th + ws[i];
  });
  g.restore();
};

export const face = (side: 'good' | 'bad', v = 1) => {
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d')!;
  const r = rng(side === 'good' ? 11 : 29);
  g.fillStyle = 'rgb(70,70,70)'; g.fillRect(0, 0, S, S); // field
  const R = S / 2;
  ring(g, R * 0.9, R, 210); // raised rim
  ring(g, R * 0.885, R * 0.9, 120); // bevel
  for (let i = 0; i < 120; i++) { // beads
    const a = (i / 120) * Math.PI * 2;
    g.fillStyle = 'rgb(175,175,175)'; g.beginPath(); g.arc(S / 2 + Math.cos(a) * R * 0.85, S / 2 + Math.sin(a) * R * 0.85, R * 0.011, 0, Math.PI * 2); g.fill();
  }
  legend(g, side === 'good' ? 'THE VERSION THAT GOES WELL' : 'THE VERSION THAT DOES NOT', R * 0.77, false, 40, 185);
  legend(g, 'MMXL', R * 0.77, true, 40, 185);

  // emblem, clipped to the inner disc
  g.save(); g.beginPath(); g.arc(S / 2, S / 2, R * 0.69, 0, Math.PI * 2); g.clip();
  if (v === 2) { (side === 'good' ? hand : skull)(g, R); g.restore(); return soften(c); }
  const hy = S / 2 + R * 0.12; // horizon
  const sx = S / 2, sr = R * 0.27;
  if (side === 'good') {
    // rays
    for (let i = 0; i < 23; i++) {
      const a = Math.PI + (i + 0.5) * (Math.PI / 23);
      g.fillStyle = 'rgb(140,140,140)'; g.beginPath();
      g.moveTo(sx + Math.cos(a - 0.03) * sr * 1.15, hy + Math.sin(a - 0.03) * sr * 1.15);
      g.lineTo(sx + Math.cos(a) * R * 0.72, hy + Math.sin(a) * R * 0.72);
      g.lineTo(sx + Math.cos(a + 0.03) * sr * 1.15, hy + Math.sin(a + 0.03) * sr * 1.15); g.fill();
    }
    // the sun: a domed half-disc (radial gradient = rounded relief)
    const gr = g.createRadialGradient(sx, hy, 0, sx, hy, sr);
    gr.addColorStop(0, 'rgb(235,235,235)'); gr.addColorStop(0.85, 'rgb(200,200,200)'); gr.addColorStop(1, 'rgb(150,150,150)');
    g.fillStyle = gr; g.beginPath(); g.arc(sx, hy, sr, Math.PI, 0); g.fill();
    // fields: furrows converging on the sun
    g.fillStyle = 'rgb(120,120,120)'; g.fillRect(0, hy, S, S);
    g.strokeStyle = 'rgb(190,190,190)'; g.lineWidth = 7;
    for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(sx + i * 6, hy + 4); g.lineTo(sx + i * 70, S); g.stroke(); }
    // a line of small figures walking toward the sun
    for (let k = 0; k < 5; k++) {
      const fx = sx - 150 + k * 70 + (r() - 0.5) * 10, fy = hy + 90 + k * 6, h = 46;
      g.fillStyle = 'rgb(230,230,230)';
      g.beginPath(); g.arc(fx, fy - h, 8, 0, Math.PI * 2); g.fill();
      g.fillRect(fx - 7, fy - h + 9, 14, h - 18);
      g.fillRect(fx - 7, fy - 10, 5, 22); g.fillRect(fx + 2, fy - 10, 5, 22);
    }
  } else {
    // the same sun, eclipsed: only a thin crescent of rays survives at the edges
    for (let i = 0; i < 23; i++) {
      if (i > 3 && i < 19) continue;
      const a = Math.PI + (i + 0.5) * (Math.PI / 23);
      g.fillStyle = 'rgb(130,130,130)'; g.beginPath();
      g.moveTo(sx + Math.cos(a - 0.03) * sr * 1.15, hy + Math.sin(a - 0.03) * sr * 1.15);
      g.lineTo(sx + Math.cos(a) * R * 0.72, hy + Math.sin(a) * R * 0.72);
      g.lineTo(sx + Math.cos(a + 0.03) * sr * 1.15, hy + Math.sin(a + 0.03) * sr * 1.15); g.fill();
    }
    // the network: a sphere of nodes and links, larger than the sun, sitting on the horizon
    const nr = sr * 1.55, ny = hy - nr * 0.35;
    const pts: [number, number][] = [];
    for (let i = 0; i < 90; i++) {
      const u = r() * 2 - 1, t = r() * Math.PI * 2, s = Math.sqrt(1 - u * u);
      pts.push([sx + s * Math.cos(t) * nr, ny + u * nr]);
    }
    g.strokeStyle = 'rgb(205,205,205)'; g.lineWidth = 6;
    pts.forEach((p, i) => {
      const near = pts.map((q, j) => [Math.hypot(p[0] - q[0], p[1] - q[1]), j]).sort((a, b) => a[0] - b[0]).slice(1, 4);
      near.forEach(([, j]) => { g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(pts[j][0], pts[j][1]); g.stroke(); });
    });
    pts.forEach(([x, y]) => { g.fillStyle = 'rgb(240,240,240)'; g.beginPath(); g.arc(x, y, 11, 0, Math.PI * 2); g.fill(); });
    // ground: flat and empty, broken by deep cracks
    g.fillStyle = 'rgb(105,105,105)'; g.fillRect(0, Math.max(hy, ny + nr * 0.9), S, S);
    g.strokeStyle = 'rgb(20,20,20)'; g.lineWidth = 6;
    for (let k = 0; k < 7; k++) {
      let x = sx + (r() - 0.5) * 520, y = hy + 40 + r() * 200;
      g.beginPath(); g.moveTo(x, y);
      for (let j = 0; j < 7; j++) { x += (r() - 0.5) * 90; y += 18 + r() * 30; g.lineTo(x, y); }
      g.stroke();
    }
  }
  g.restore();
  return soften(c);
};
// round every edge: the relief is struck, not cut
const soften = (c: HTMLCanvasElement) => {
  const out = document.createElement('canvas'); out.width = out.height = S;
  const o = out.getContext('2d')!;
  o.filter = 'blur(5px)'; o.drawImage(c, 0, 0); o.filter = 'none'; o.globalAlpha = 0.5; o.filter = 'blur(1.5px)'; o.drawImage(c, 0, 0);
  return out;
};

// fine circular brushing for the field (roughness variation)
const brushed = () => {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, 512, 512);
  const r = rng(5);
  for (let i = 0; i < 900; i++) {
    const v = 100 + r() * 60; g.strokeStyle = `rgba(${v},${v},${v},0.35)`; g.lineWidth = 1;
    g.beginPath(); g.arc(256, 256, r() * 256, r() * 6.28, r() * 6.28 + 0.6 + r()); g.stroke();
  }
  return c;
};
const milled = () => {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 16;
  const g = c.getContext('2d')!;
  for (let i = 0; i < 2048; i++) { const v = 128 + 127 * Math.sin((i / 2048) * Math.PI * 2 * 220); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(i, 0, 1, 16); }
  return c;
};

const tex = (c: HTMLCanvasElement, rot = 0) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; t.center.set(0.5, 0.5); t.rotation = rot; return t; };

const build = () => {
  const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true, alpha: false});
  renderer.setSize(W, H, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#0A0807');

  // reflections: a black studio with one tall softbox on screen right and a thin strip overhead
  const env = new THREE.Scene();
  env.background = new THREE.Color('#000000');
  const box = (w: number, h: number, x: number, y: number, z: number, c: string, i: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide}));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m);
  };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({color: new THREE.Color('#3A3430').multiplyScalar(0.35), side: THREE.BackSide}));
  env.add(dome); // the steel never goes dead black
  box(5, 12, 7, 0.5, 3, '#FFF6EC', 1.6); // key softbox, screen right
  box(4, 6, -3, 6, 5, '#FFFFFF', 1.3);
  box(6, 3, 1.5, 3.5, 8, '#FFFFFF', 0.7); // weak frontal card behind camera: faces toward us never go dead // high front-left card so the far phase of the turn still reads
  box(14, 1.0, 0, 7, 1, '#FFFFFF', 1.6); // overhead strip
  box(2, 8, -7, 0, -5, '#B8C4CE', 0.6); // faint kicker, behind left
  const pm = new THREE.PMREMGenerator(renderer);
  const envTex = pm.fromScene(env, 0.02).texture;
  scene.environment = envTex;

  const key = new THREE.DirectionalLight('#FFF4E8', 4.0); key.position.set(7, 0.8, 1.2); // raking: makes the relief read scene.add(key);
  const rimL = new THREE.DirectionalLight('#C8D4E0', 1.2); rimL.position.set(-5, 2, -4); scene.add(rimL);
  const top = new THREE.DirectionalLight('#FFFFFF', 2.2); top.position.set(-2, 6, 2.5); scene.add(top); // raking from above-left for the far phase

  const steel = '#BDB6AC';
  const brush = tex(brushed());
  const faceMat = (side: 'good' | 'bad') => new THREE.MeshStandardMaterial({
    color: steel, metalness: 1, roughness: side === 'good' ? 0.3 : 0.5, roughnessMap: brush,
    bumpMap: tex(face(side), side === 'good' ? -Math.PI / 2 : Math.PI / 2), bumpScale: 9.0, envMapIntensity: 1.0,
  });
  const mill = tex(milled()); mill.wrapS = THREE.RepeatWrapping;
  const edgeMat = new THREE.MeshStandardMaterial({color: steel, metalness: 1, roughness: 0.3, bumpMap: mill, bumpScale: 2.0});
  const geo = new THREE.CylinderGeometry(1, 1, 0.085, 256, 1, false);
  const coin = new THREE.Mesh(geo, [edgeMat, faceMat('good'), faceMat('bad')]);
  const pivot = new THREE.Group(); pivot.add(coin); scene.add(pivot);

  // sparse, crisp stars far behind (no glow): single-pixel points
  const sg = new THREE.BufferGeometry(); const r = rng(77); const sp: number[] = [];
  for (let i = 0; i < 500; i++) sp.push((r() - 0.5) * 60, (r() - 0.5) * 34, -20 - r() * 10);
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sg, new THREE.PointsMaterial({color: '#8C8580', size: 1.2, sizeAttenuation: false})));

  const camera = new THREE.PerspectiveCamera(22, W / H, 0.1, 100); // long lens, 85mm feel
  camera.position.set(0, 0, 7.5);
  return {renderer, scene, camera, coin, pivot};
};

// v3 faces: relief taken from Geoff's two photos (tools/coin/photo_relief.py): height -> bump, patina -> albedo (dark hollows,
// worn bright high points), polish mask -> the ball of light is mirror-smooth so it catches the key instead of glowing.
const loadImg = (src: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const v3Faces = async (coin: THREE.Mesh) => {
  const [hh, hp, hpol, th, tp] = await Promise.all(['heads_height', 'heads_patina', 'heads_polish', 'tails_height', 'tails_patina'].map((n) => loadImg(staticFile(`coin/${n}.png`))));
  const cv = (img: HTMLImageElement, fn?: (d: Uint8ClampedArray) => void) => {
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const g = c.getContext('2d')!; g.drawImage(img, 0, 0);
    if (fn) { const d = g.getImageData(0, 0, c.width, c.height); fn(d.data); g.putImageData(d, 0, 0); }
    return c;
  };
  const rough = cv(hpol, (d) => { for (let i = 0; i < d.length; i += 4) { const v = d[i] > 127 ? 12 : 130; d[i] = d[i + 1] = d[i + 2] = v; } });
  const mat = (h: HTMLImageElement, p: HTMLImageElement, rot: number, r?: HTMLCanvasElement) => {
    const albedo = tex(cv(p), rot); albedo.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshStandardMaterial({color: '#D2C7B5', metalness: 1, roughness: r ? 1 : 0.5, roughnessMap: r ? tex(r, rot) : undefined,
      map: albedo, bumpMap: tex(cv(h), rot), bumpScale: 10, envMapIntensity: 1.0});
  };
  const mats = coin.material as THREE.Material[];
  coin.material = [mats[0], mat(hh, hp, -Math.PI / 2, rough), mat(th, tp, Math.PI / 2)];
};

export const Coin: React.FC<{dur?: number; faces?: number}> = ({dur = 12, faces = 1}) => {
  const frame = useCurrentFrame();
  const host = useRef<HTMLDivElement>(null);
  const rig = useMemo(build, []);
  const [ready, setReady] = useState(faces !== 3);
  const [handle] = useState(() => (faces === 3 ? delayRender('coin faces v3') : null));
  useLayoutEffect(() => {
    if (faces !== 3) return;
    v3Faces(rig.coin).then(() => setReady(true));
  }, [rig, faces]);
  useLayoutEffect(() => { if (ready && handle !== null) continueRender(handle); }, [ready, handle]);
  useLayoutEffect(() => {
    const el = rig.renderer.domElement;
    el.style.width = '100%'; el.style.height = '100%';
    if (host.current && !host.current.contains(el)) host.current.appendChild(el);
  }, [rig]);
  useLayoutEffect(() => {
    const s = frame / FPS;
    const {coin, pivot, renderer, scene, camera} = rig;
    // the flip: about 0.6 of a turn in 12 s, end over end, a slight precession so the edge never lines up flat
    const u = s / dur;
    coin.rotation.set(Math.PI / 2, Math.PI, 0); // face to camera, emblem upright
    pivot.rotation.set(-0.25 + u * Math.PI * 1.25, 0.5 + 0.1 * Math.sin(u * 2.2), 0.1 * Math.sin(u * 3.1));
    pivot.position.set(0.25 - 0.15 * u, 0.06 * Math.sin(u * 2.4), 0.3 * u); // drifting a little toward us
    renderer.render(scene, camera);
  }, [frame, rig, dur, ready]);
  return <AbsoluteFill style={{background: '#0A0807'}}><div ref={host} style={{position: 'absolute', inset: 0}} /></AbsoluteFill>;
};
