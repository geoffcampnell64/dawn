// C4 (L29 "more than 5 million industrial robots are at work, nearly all of them robot arms on production lines. Humanoids are the
// newest arrivals, with about 60,000 shipped in 2026, almost all by Chinese companies."), v08: Geoff's picks from the stadium demos
// (docs/stadium_demos_v2.md; full cuts review/watch/robots_A1|A2.mp4): arms = A2 "the endless line", humanoids = H2.
// (1) ArmLine, from "more": a real car body shop (public/sectionC/c04_line.mp4, tools/edit/c04_line_media.py: two shots from the WEF
//     documentary "The Fourth Industrial Revolution", Commons, CC BY 3.0, credited in the description; v08b replaced A2's Pixabay
//     141581, the same clip as C3a) shrinks to a window while the line continues in code: one straight line of KUKA KR 10 R1420 arms, one every 3 m, each under its own hard
//     lamp pool, to the horizon (5.08 M x 3 m = 15,240 km, "longer than the Earth is wide").
//     v08 (Geoff, 11 Dec: "I want all the robots to be moving ... independently, rather than all in some synchronized movement or
//     in some slightly offset pattern"): the arms were stills (three sprites repeated) with a turntable in front. Now every arm
//     works: the nearest 40 are the real KUKA meshes (tools/gen/c4_models/kr10_lod.py -> public/sectionC/kr10/kr10_lod.bin, three
//     levels of detail) posed live in three.js; further arms are drawn from the same kinematics as shaded sticks; only arms under
//     ~3 px are plain marks. Each arm has its own station and task stream seeded by its index (armRig.ts: pick-and-place, machine
//     tending, inspection, process passes, idle waits; own speed, dwells, cycle length and start point), so nothing is in step.
// (2) HumanoidsH2, from "Humanoids" to the C5 cut on "They": the H2 stadium (graphite voxel model in a wire case under one lamp,
//     every seat drawn), seats fill mint on "sixty thousand" .. "shipped"; Apollo turntable at left; "a stadium built for 60,000
//     people" (ember) now lands on "in 2026" (in the A2 cut it waited for "built for people", which is after the C5 cut in v07+).
import React, {useLayoutEffect, useMemo, useRef, useState} from 'react';
import {AbsoluteFill, Img, OffthreadVideo, continueRender, delayRender, staticFile} from 'remotion';
import * as THREE from 'three';
import {toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {F_MACHINE, F_NARRATOR, FPS, H, W} from '../lib/theme';
import {cue, useT} from '../sectionB/kit';
import {fk, poseAt} from './armRig';
import {CamP, EMBER, H2CAM, HUM, MINT, MIST, STEEL_L, WHITE, YELLOW, camOf, floorGrid, humStadium} from './stadium';

const snap = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 4));
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lin = (t: number, a: number, b: number) => (t <= a ? 0 : t >= b ? 1 : (t - a) / (b - a));
const fadeIn = (T: number, at: number, d = 0.3) => snap((T - at) / d);

// ---------------- type (the film's voices) ----------------
const TitleA: React.FC<{t: string; sub: string; a?: number}> = ({t, sub, a = 1}) => a <= 0 ? null : (
  <div style={{position: 'absolute', left: 110, top: 64, opacity: a}}>
    <div style={{fontFamily: F_NARRATOR, fontWeight: 200, fontStretch: '125%', fontSize: 64, color: WHITE, letterSpacing: '-0.01em'}}>{t}</div>
    <div style={{fontFamily: F_MACHINE, fontSize: 24, color: MIST, marginTop: 6}}>{sub}</div>
  </div>);
const L: React.FC<{x: number; y: number; t: React.ReactNode; a: number; size?: number; c?: string; mono?: boolean; anchor?: 'l' | 'c'}> =
  ({x, y, t, a, size = 28, c = WHITE, mono, anchor = 'l'}) => a <= 0 ? null :
    <div style={{position: 'absolute', left: x, top: y, opacity: a, transform: anchor === 'c' ? 'translateX(-50%)' : undefined,
      fontFamily: mono ? F_MACHINE : F_NARRATOR, fontWeight: mono ? 400 : 300, fontStretch: mono ? undefined : '125%', fontSize: size, color: c, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>{t}</div>;
// QA 12 Dec (G9): the source line is the third line of the title block, top-left (was bottom-left, in the subtitle band); it wraps
// before the footage window (x >= 1190) and the stadium's labels
const Cap: React.FC<{t: string; a?: number}> = ({t, a = 1}) =>
  <div style={{position: 'absolute', left: 110, top: 184, maxWidth: 1040, opacity: a, fontFamily: F_MACHINE, fontSize: 17, lineHeight: 1.35, color: MIST, whiteSpace: 'pre-wrap'}}>{t}</div>;
const Lead: React.FC<{pts: [number, number][]; a: number; dot?: string}> = ({pts, a, dot}) => a <= 0 ? null :
  <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: a}}>
    <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="rgba(245,230,222,0.35)" strokeWidth={1.5} />
    {dot && <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r={4} fill={dot} />}
  </svg>;
const Canvas: React.FC<{draw: (c: CanvasRenderingContext2D) => void; deps: unknown[]}> = ({draw, deps}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { const c = ref.current!.getContext('2d')!; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; draw(c); }, deps);
  return <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />;
};
// the C4 Apollo turntable loop (public/sectionC/c4_hum, 192 frames, 512 px, 255 px/m, base (256, 468))
const Turntable: React.FC<{x: number; y: number; pxm: number; f: number; a: number}> = ({x, y, pxm, f, a}) => {
  if (a <= 0) return null;
  const i = ((Math.floor(f) % 192) + 192) % 192, k = pxm / 255;
  return <Img src={staticFile(`sectionC/c4_hum/${String(i + 1).padStart(4, '0')}.png`)} style={{position: 'absolute', left: x - 256 * k, top: y - 468 * k, width: 512 * k, height: 512 * k, opacity: a}} />;
};

// ---------------- the KUKA meshes (three LODs) ----------------
type Lods = THREE.BufferGeometry[][];        // [lod][link]
let LODS: Promise<Lods> | null = null;
const loadLods = () => LODS ??= fetch(staticFile('sectionC/kr10/kr10_lod.bin')).then((r) => r.arrayBuffer()).then((buf) => {
  const hl = new DataView(buf).getUint32(0, true), hdr = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl)));
  const base = 4 + hl, out: Lods = [[], [], []];
  for (const [lod, link, nv, nf, vo, fo] of hdr.meshes as number[][]) {
    const p = new Int16Array(buf, base + vo, nv * 3), pos = new Float32Array(nv * 3);
    for (let i = 0; i < pos.length; i++) pos[i] = p[i] * hdr.scale;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf.slice(base + fo, base + fo + nf * 6)), 1));
    out[lod][link] = toCreasedNormals(g, 0.5);
  }
  return out;
});
const useLods = () => {
  const [l, setL] = useState<Lods | null>(null);
  const [h] = useState(() => delayRender('kr10 meshes'));
  useLayoutEffect(() => { loadLods().then((x) => { setL(x); continueRender(h); }); }, []);
  return l;
};

// ---------------- the line ----------------
const Y0 = 8.5, SP = 3, NL = 9000, N3D = 40, NSTICK = 260;
const lodOf = (k: number) => (k < 4 ? 0 : k < 14 ? 1 : 2);
const ARM_YELLOW = '#E6B412';

const buildRig = (lods: Lods) => {
  const renderer = new THREE.WebGLRenderer({antialias: true, alpha: true, preserveDrawingBuffer: true});
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight('#cfd6de', '#16181c', 0.9));
  const key = new THREE.DirectionalLight('#ffffff', 2.4); key.position.set(-0.65, -0.25, 0.72); scene.add(key);       // from the camera side, high
  const rim = new THREE.DirectionalLight('#b8c4d0', 0.6); rim.position.set(0.5, 0.8, 0.3); scene.add(rim);
  const camera = new THREE.PerspectiveCamera(); camera.up.set(0, 0, 1);
  const box = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);
  const gBody = box(0.08, 0.07, 0.09); gBody.translate(0.04, 0, 0);
  const gFing = box(0.05, 0.014, 0.022); gFing.translate(0.105, 0, 0);
  const arms = Array.from({length: N3D}, (_, k) => {
    const lod = lodOf(k);
    const yel = new THREE.MeshStandardMaterial({color: ARM_YELLOW, roughness: 0.5, metalness: 0.12});
    const dark = new THREE.MeshStandardMaterial({color: '#2a2d33', roughness: 0.6, metalness: 0.2});
    const grip = new THREE.MeshStandardMaterial({color: '#555b63', roughness: 0.45, metalness: 0.5});
    const mk = (g: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(g, m); o.matrixAutoUpdate = false; scene.add(o); return o; };
    const links = lods[lod].map((g, i) => mk(g, i === 0 ? dark : yel));
    const gr = [mk(gBody, grip), mk(gFing, grip), mk(gFing, grip)];
    return {links, gr, mats: [yel, dark, grip]};
  });
  return {renderer, scene, camera, arms};
};
type Rig = ReturnType<typeof buildRig>;
const M = new THREE.Matrix4(), Tm = new THREE.Matrix4();
const setFrame = (o: THREE.Object3D, R: number[], t: number[]) => { o.matrix.set(R[0], R[1], R[2], t[0], R[3], R[4], R[5], t[1], R[6], R[7], R[8], t[2], 0, 0, 0, 1); o.matrixWorldNeedsUpdate = true; };

export const ArmLine: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0), u = T - t0;
  const lods = useLods();
  const rig = useMemo(() => (lods ? buildRig(lods) : null), [lods]);
  const c5 = cue('L29', '5'), cInd = cue('L29', 'industrial'), cWork = cue('L29', 'work', 2, true), cNearly = cue('L29', 'nearly'), cArms = cue('L29', 'robot', 3), cLines = cue('L29', 'production');
  const dolly = 0.15 * u;                                   // a slow push along the line
  const cam: CamP = {E: [-2.9, dolly, 2.5], Tg: [-2.9, 1000 + dolly, 2.5 - 30], f: 1300, cx: 640, cy: 540};
  const P = camOf(cam);
  const born = (k: number) => c5 + 0.2 + (cWork - c5) * Math.pow(k / NL, 0.33);
  const alpha = (k: number) => snap((T - born(k)) / 0.25);
  const draw = (c: CanvasRenderingContext2D) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    const [, vh] = P(0, 1e6, 0);
    for (let i = -12; i <= 12; i++) { const [u0, v0] = P(i * 3 - 1.5, dolly + 2, 0), [u1, v1] = P(i * 3 - 1.5, dolly + 260, 0); const g = c.createLinearGradient(u0, v0, u1, v1);
      g.addColorStop(0, 'rgba(175,183,194,0.12)'); g.addColorStop(1, 'rgba(175,183,194,0)'); c.strokeStyle = g; c.lineWidth = 1; c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke(); }
    for (let k = 0; k < 40; k++) { const y = 2 + k * 3; if (y < dolly + 1) continue; const [u0, v0] = P(-40, y, 0), [u1, v1] = P(40, y, 0); c.strokeStyle = `rgba(175,183,194,${0.12 * Math.max(0, 1 - k / 40)})`; c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke(); }
    const hz = c.createLinearGradient(0, 0, W, 0); hz.addColorStop(0, 'rgba(175,183,194,0)'); hz.addColorStop(0.33, 'rgba(175,183,194,0.35)'); hz.addColorStop(1, 'rgba(175,183,194,0)');
    c.strokeStyle = hz; c.beginPath(); c.moveTo(0, vh); c.lineTo(W, vh); c.stroke();
    // the far end of the line grows out toward the horizon; the belt's two rails run beside it (x 0.9 / 1.4 m, 0.75 m high)
    let far = 0; for (let k = 0; k < NL; k++) if (T >= born(k)) far = k;
    for (const x of [0.9, 1.4]) { const [u0, v0] = P(x, Math.max(dolly + 1, Y0 - 3), 0.75), [u1, v1] = P(x, Y0 + far * SP, 0.75); c.strokeStyle = 'rgba(175,183,194,0.4)'; c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke(); }
    c.lineCap = 'round';
    for (let k = far; k >= 0; k--) {
      const y = Y0 + k * SP; const [uu, v, d] = P(0, y, 0); if (d < 0.5) continue; const pxm = cam.f / d; const a = alpha(k);
      if (pxm > 0.4) { c.save(); c.globalAlpha = a; c.translate(uu, v); c.scale(1, Math.max(0.05, (2.5 / d) * 1.4)); const rr = pxm * 2.0;
        const g = c.createRadialGradient(0, 0, 0, 0, 0, rr); g.addColorStop(0, 'rgba(200,226,240,0.30)'); g.addColorStop(0.78, 'rgba(200,226,240,0.22)'); g.addColorStop(0.86, 'rgba(200,226,240,0)');
        c.fillStyle = g; c.fillRect(-rr, -rr, 2 * rr, 2 * rr); c.restore(); }
      if (a <= 0) continue;
      c.globalAlpha = a;
      if (k < N3D) {                                          // contact shade under the base; the arm itself is the three.js layer
        c.save(); c.translate(uu, v); c.scale(1, Math.max(0.05, (2.5 / d) * 1.4)); c.fillStyle = 'rgba(0,0,0,0.55)'; c.beginPath(); c.arc(0, 0, pxm * 0.32, 0, 7); c.fill(); c.restore();
      } else if (k < NSTICK && pxm * 1.4 > 3) {               // the same kinematics, drawn as shaded sticks
        const {links, tip} = fk(poseAt(k, u).q, 0, y);
        const pt = (p: number[]) => P(p[0], p[1], p[2]);
        const seg = (p: number[], q: number[], w: number, col: string) => { const [a0, b0] = pt(p), [a1, b1] = pt(q); c.strokeStyle = col; c.lineWidth = Math.max(0.8, w * pxm); c.beginPath(); c.moveTo(a0, b0); c.lineTo(a1, b1); c.stroke(); };
        seg([0, y, 0.02], [0, y, 0.3], 0.3, '#2a2d33');
        seg([0, y, 0.3], links[2].t, 0.24, '#B88E0C');
        seg(links[2].t, links[3].t, 0.17, ARM_YELLOW); seg(links[3].t, links[5].t, 0.13, ARM_YELLOW); seg(links[5].t, tip, 0.07, '#555b63');
      } else {
        const r = Math.max(0.7, pxm * 0.9); c.fillStyle = YELLOW; c.globalAlpha = a * Math.min(1, 0.4 + pxm); c.fillRect(uu - r / 2, v - r * 1.4, r, r * 1.4);
      }
      c.globalAlpha = 1;
    }
    if (rig) {                                                // the nearest arms: real meshes, each on its own task
      const {renderer, scene, camera, arms} = rig;
      camera.position.set(...cam.E); camera.lookAt(...cam.Tg); camera.updateMatrixWorld();
      const n = 0.3, fpx = cam.f; camera.projectionMatrix.makePerspective(-cam.cx * n / fpx, (W - cam.cx) * n / fpx, cam.cy * n / fpx, -(H - cam.cy) * n / fpx, n, 3000);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      arms.forEach((A, k) => {
        const a = alpha(k), vis = a > 0.01;
        A.links.forEach((o) => (o.visible = vis)); A.gr.forEach((o) => (o.visible = vis)); if (!vis) return;
        A.mats.forEach((m) => { m.transparent = a < 0.999; m.opacity = a; });
        const {q, g} = poseAt(k, u), {links} = fk(q, 0, Y0 + k * SP);
        links.forEach((F, i) => setFrame(A.links[i], F.R, F.t));
        const f6 = links[6]; setFrame(A.gr[0], f6.R, f6.t);
        const off = 0.012 + 0.024 * (1 - g);
        [1, -1].forEach((s, i) => { setFrame(A.gr[1 + i], f6.R, f6.t); M.copy(A.gr[1 + i].matrix).multiply(Tm.makeTranslation(0, s * off, 0)); A.gr[1 + i].matrix.copy(M); });
      });
      renderer.render(scene, camera);
      c.drawImage(renderer.domElement, 0, 0, W, H);
    }
  };
  const [bu, bv] = P(0, Y0, 0);
  const p = ease(lin(T, c5 - 0.1, c5 + 1.2));
  const rect = {x: 1190 * p, y: 120 * p, w: 1920 + (640 - 1920) * p, h: 1080 + (360 - 1080) * p};
  return <AbsoluteFill style={{background: '#000'}}>
    <Canvas draw={draw} deps={[T, rig]} />
    <TitleA t="Robots at work" sub="nearly all robot arms on production lines" a={fadeIn(T, c5 + 0.6, 0.5)} />
    <L x={110} y={800} t="industrial robots at work: more than 5 million" a={fadeIn(T, cInd)} size={34} />
    <L x={110} y={852} t="in one line, an arm every 3 m: about 15,000 km" a={fadeIn(T, cWork)} size={26} mono c={YELLOW} />
    <L x={110} y={890} t="longer than the Earth is wide (12,742 km)" a={fadeIn(T, cNearly)} size={22} mono c={WHITE} />
    <L x={bu + 170} y={bv + 10} t="one robot arm · 1.42 m reach" a={fadeIn(T, cArms)} size={20} mono />
    <div style={{position: 'absolute', left: rect.x, top: rect.y, width: rect.w, height: rect.h, overflow: 'hidden', border: p > 0.02 ? `1px solid rgba(175,183,194,${0.6 * p})` : 'none'}}>
      <OffthreadVideo src={staticFile('sectionC/c04_line.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.08) saturate(0.82) brightness(0.8)'}} />
    </div>
    <L x={1190} y={492} t="a real line · car body welding" a={fadeIn(T, c5 + 1.2)} size={20} mono c={STEEL_L} />
    <L x={1190} y={522} t="on production lines" a={fadeIn(T, cLines)} size={20} mono c={YELLOW} />
    <Cap t={'IFR World Robotics 2026: 5.08 million industrial robots in operation (end 2025) · 5.08 M × 3 m = 15,240 km (spacing and stations illustrative) · KUKA KR 10 R1420 (recoloured) · footage: car body shop'} a={fadeIn(T, c5 + 1.2, 0.5)} />
  </AbsoluteFill>;
};

// ---------------- "Humanoids" -> the C5 cut: the H2 stadium ----------------
export const HumanoidsH2: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  const cHum = cue('L29', 'Humanoids'), cNew = cue('L29', 'newest'), c60 = cue('L29', '60'), cShip = cue('L29', 'shipped'), cShipE = cue('L29', 'shipped', 1, true), cCh = cue('L29', 'Chinese');
  const cam: CamP = {...H2CAM, f: H2CAM.f * (0.94 + 0.1 * lin(T, cHum, cue('L29', 'They')))};
  const P = camOf(cam);
  const draw = (c: CanvasRenderingContext2D) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
    floorGrid(c, P, HUM[0] - 420, HUM[0] + 420, HUM[1] - 420, HUM[1] + 420, 25, 0.13);
    humStadium(c, P, lin(T, c60, cShip), 1);
  };
  const rise = snap((T - cHum) / (cNew - cHum)), cBuilt = cShipE + 0.5;
  return <AbsoluteFill style={{background: '#000'}}>
    <Canvas draw={draw} deps={[T]} />
    <TitleA t="Humanoids shipped in 2026" sub="1 green block = 1 humanoid" a={fadeIn(T, cHum - 0.2, 0.5)} />
    <Turntable x={200} y={640 + 0.25 * 150 * (1 - rise)} pxm={150} f={(T - cHum) * FPS + 24} a={fadeIn(T, cHum, 0.4)} />
    <L x={200} y={660} t="one humanoid · 1.73 m" a={rise} size={20} mono anchor="c" />
    <Lead pts={[[1416, 250], [1330, 250], [1215, 440]]} a={fadeIn(T, c60)} dot={MINT} />
    <L x={1430} y={230} t="about 60,000 humanoids" a={fadeIn(T, c60)} size={32} c={MINT} />
    <L x={1430} y={272} t="shipped in 2026 (full-year forecast)" a={fadeIn(T, cShip)} size={22} mono c={WHITE} />
    <L x={1430} y={330} t="Chinese companies: over 97%" a={fadeIn(T, cCh)} size={26} />
    <L x={1430} y={366} t="of shipments, first half of 2026" a={fadeIn(T, cCh)} size={20} mono c={STEEL_L} />
    {/* review_dataviz #14: out of the subtitle band, above the stadium */}
    <Lead pts={[[940, 304], [940, 340]]} a={fadeIn(T, cBuilt)} dot={EMBER} />
    <L x={940} y={280} t="a stadium built for 60,000 people" a={fadeIn(T, cBuilt)} size={28} c={EMBER} anchor="c" />
    <Cap t={'humanoids: Smart Analytics Global, Aug 2026 (H1 2026 shipments ≈19,100, >97% by Chinese makers; full-year 2026 forecast ≈60,000) · model of a generic 60,000-seat stadium, every seat drawn · Apptronik Apollo'} a={fadeIn(T, cHum, 0.5)} />
  </AbsoluteFill>;
};
