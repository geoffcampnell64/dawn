// P2A dual-use v2 (review 7 batch 4; docs/design_p2a_dualuse_v2.md). Two shots about people and machines:
//  FeedsTailored  P2-020 "Persuasion and fake video can be tailored to each of us, and AI help with planning puts within reach of
//                 small groups what once only states could do." ONE synthetic presenter (a 3D face built from the MediaPipe
//                 canonical face model: an average face, nobody real), re-cast and re-scripted per viewer across feeds that
//                 look like the real thing, all pushing one goal; then the wall of thousands, the AI plan behind it, and who
//                 runs it: a handful of people where it once took a state's hundreds.
//  Handover       L46c "and once a rival hands that choice to a superintelligence, no country can afford to keep it in human
//                 hands." One national command console under pressure: the rival delegates, our decision window collapses,
//                 and the AI is integrated step by step (decision support -> recommendations -> auto-approved -> autonomous)
//                 while the other countries' seats flip one after another; control ends with the system.
import React, {useLayoutEffect, useMemo, useRef} from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import * as THREE from 'three';
import {F_MACHINE, F_NARRATOR, FPS, H, W} from '../lib/theme';
import {buildPerson, drawPerson} from '../abstract/People';
import {Caption, EMB, MIST, WHITE, DRIFT, pcue, rng, smooth, snap, u01} from './kit';
import face from './faceMesh.json';

const RULE = 'rgba(175,183,194,0.22)', DIM = '#8C96A3', STEEL = '#AFB7C2';
const mono = (size: number, color = WHITE, extra: React.CSSProperties = {}): React.CSSProperties => ({fontFamily: F_MACHINE, fontSize: size, color, whiteSpace: 'nowrap', ...extra});
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

// =====================================================================================================================
// the synthetic presenter: one head, many castings
// =====================================================================================================================
type Cast = {skin: string; hair: string; cloth: string; bg: [string, string]; key: string; yaw: number; hairLen: number; glasses: boolean; ph: number};
const CASTS: Cast[] = [
  {skin: '#C99A7E', hair: '#3A2A22', cloth: '#2F3F57', bg: ['#2b3442', '#151a22'], key: '#FFF2E6', yaw: 0.10, hairLen: 0.2, glasses: false, ph: 0.0},   // the default render
  {skin: '#E2BDA6', hair: '#C9C4BE', cloth: '#5B4B3F', bg: ['#4a3f33', '#1f1a15'], key: '#FFE8D0', yaw: -0.12, hairLen: 0.0, glasses: true, ph: 1.3},    // for Maria, 67
  {skin: '#B98366', hair: '#1E1713', cloth: '#7A2E3B', bg: ['#3b2e4a', '#16121e'], key: '#F3E6FF', yaw: 0.18, hairLen: 1.0, glasses: false, ph: 2.1},    // Lena, 19
  {skin: '#A8775A', hair: '#2A1E17', cloth: '#4E5A35', bg: ['#3f4630', '#181b12'], key: '#FFF0D8', yaw: -0.06, hairLen: 0.1, glasses: false, ph: 0.7},   // Tomás, 44
  {skin: '#7A5440', hair: '#120E0C', cloth: '#21566A', bg: ['#22414c', '#0f1b20'], key: '#E8F6FF', yaw: 0.04, hairLen: 0.6, glasses: false, ph: 2.9},    // Aisha, 31
  {skin: '#D8AE92', hair: '#6B4B32', cloth: '#3A3A3A', bg: ['#40403c', '#191917'], key: '#FFFFFF', yaw: -0.16, hairLen: 0.0, glasses: true, ph: 1.8},    // Jan, 52
  {skin: '#D9B48F', hair: '#1A1410', cloth: '#6A5530', bg: ['#4a3b28', '#1c160e'], key: '#FFEBD2', yaw: 0.12, hairLen: 0.3, glasses: false, ph: 0.4},    // Chen, 38
  {skin: '#B88B6E', hair: '#2C1D16', cloth: '#8A3A24', bg: ['#4b2f25', '#1d120e'], key: '#FFE4CC', yaw: -0.08, hairLen: 0.9, glasses: false, ph: 2.5},   // Sofía, 24
  {skin: '#C7A188', hair: '#DAD6D0', cloth: '#26324A', bg: ['#2c3346', '#12151d'], key: '#EEF2FF', yaw: 0.07, hairLen: 0.0, glasses: false, ph: 1.1},   // Daniel, 71
];
type Rig = {renderer: THREE.WebGLRenderer; scene: THREE.Scene; cam: THREE.PerspectiveCamera; head: THREE.Group; pos: THREE.BufferAttribute; base: Float32Array;
  mats: {skin: THREE.MeshStandardMaterial; hair: THREE.MeshStandardMaterial; cloth: THREE.MeshStandardMaterial}; hairLong: THREE.Mesh; glasses: THREE.Group; key: THREE.DirectionalLight};
const buildRig = (): Rig => {
  const renderer = new THREE.WebGLRenderer({antialias: true, preserveDrawingBuffer: true, alpha: false});
  renderer.setSize(W, H, false); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.autoClear = false;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(20, 1, 1, 400); cam.position.set(0, -1.5, 80); cam.lookAt(0, -3.0, 0);
  const skin = new THREE.MeshStandardMaterial({color: '#C99A7E', roughness: 0.62, metalness: 0});
  const hair = new THREE.MeshStandardMaterial({color: '#3A2A22', roughness: 0.85});
  const cloth = new THREE.MeshStandardMaterial({color: '#2F3F57', roughness: 0.9});
  const head = new THREE.Group(); scene.add(head);
  const g = new THREE.BufferGeometry(); const base = new Float32Array(face.v as number[]);
  const pos = new THREE.BufferAttribute(base.slice(), 3); g.setAttribute('position', pos); g.setIndex(face.f as number[]); g.computeVertexNormals();
  const mask = new THREE.Mesh(g, skin); head.add(mask);
  const ell = (rx: number, ry: number, rz: number, m: THREE.Material, x: number, y: number, z: number, th = Math.PI, rotX = 0) => {
    const s = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32, 0, Math.PI * 2, 0, th), m); s.scale.set(rx, ry, rz); s.position.set(x, y, z); s.rotation.x = rotX; return s; };
  head.add(ell(7.5, 9.6, 8.6, skin, 0, 0.6, -4.6));                                           // the skull behind the face
  head.add(ell(1.3, 2.6, 1.2, skin, -7.4, -0.6, -2.6)); head.add(ell(1.3, 2.6, 1.2, skin, 7.4, -0.6, -2.6));   // ears
  head.add(ell(8.3, 10.0, 9.6, hair, 0, 1.4, -4.2, 1.4, -0.35));                               // hair cap (tilted forward to the hairline)
  const hairLong = ell(8.4, 12.5, 7.6, hair, 0, -3.4, -6.8, Math.PI); head.add(hairLong);       // long hair behind the head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.4, 9, 32), skin); neck.position.set(0, -12.0, -3.4); scene.add(neck);
  const sh = ell(16, 6.5, 8.5, cloth, 0, -20.5, -4.0); scene.add(sh);
  const eyeM = new THREE.MeshStandardMaterial({color: '#EDE6DF', roughness: 0.25});
  const irisM = new THREE.MeshStandardMaterial({color: '#2A1D16', roughness: 0.15});
  for (const e of [face.eyeL, face.eyeR] as number[][]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 16), eyeM); b.position.set(e[0], e[1] + 0.05, e[2] - 1.0); head.add(b);
    const i = new THREE.Mesh(new THREE.SphereGeometry(0.55, 16, 12), irisM); i.position.set(e[0] * 0.98, e[1] + 0.05, e[2] - 0.05); head.add(i);
  }
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshBasicMaterial({color: '#2a1210'})); mouth.scale.set(2.4, 1.4, 1.0);
  mouth.position.set(face.mouth[0], face.mouth[1] - 0.3, face.mouth[2] - 1.6); head.add(mouth);
  const glasses = new THREE.Group(); const gm = new THREE.MeshStandardMaterial({color: '#1a1a1a', roughness: 0.4});
  for (const e of [face.eyeL, face.eyeR] as number[][]) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.18, 8, 32), gm); r.position.set(e[0], e[1] - 0.1, e[2] + 1.4); glasses.add(r); }
  const br = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 2.2, 8), gm); br.rotation.z = Math.PI / 2; br.position.set(0, face.eyeL[1], face.eyeL[2] + 1.9); glasses.add(br);
  head.add(glasses);
  const key = new THREE.DirectionalLight('#FFF2E6', 2.6); key.position.set(-30, 25, 60); scene.add(key);
  const rim = new THREE.DirectionalLight('#BFD9FF', 1.6); rim.position.set(40, 20, -30); scene.add(rim);
  scene.add(new THREE.HemisphereLight('#8a7a70', '#1a1512', 0.9));
  return {renderer, scene, cam, head, pos, base, mats: {skin, hair, cloth}, hairLong, glasses, key};
};
// render cast c speaking (open 0..1) into the canvas rect (x, y, w, h) (CSS px, top-left origin)
const renderCast = (rig: Rig, c: Cast, open: number, x: number, y: number, w: number, h: number, zoom = 1) => {
  const {renderer, scene, cam, head, pos, base, mats} = rig;
  mats.skin.color.set(c.skin); mats.hair.color.set(c.hair); mats.cloth.color.set(c.cloth); rig.key.color.set(c.key);
  rig.hairLong.visible = c.hairLen > 0.4; rig.hairLong.scale.y = 8 + 5 * c.hairLen; rig.glasses.visible = c.glasses;
  head.rotation.y = c.yaw + 0.04 * Math.sin(open * 2 + c.ph); head.rotation.x = -0.04 + 0.03 * open;
  const jw = face.jaw as number[];
  for (let i = 0; i < jw.length; i++) { const k = jw[i] * open; pos.array[i * 3 + 1] = base[i * 3 + 1] - 1.25 * k; pos.array[i * 3 + 2] = base[i * 3 + 2] - 0.35 * k; }
  pos.needsUpdate = true;
  cam.aspect = w / h; cam.fov = (w / h > 1.2 ? 22 : 26) / zoom; cam.updateProjectionMatrix();
  const yy = H - y - h;
  renderer.setViewport(x, yy, w, h); renderer.setScissor(x, yy, w, h); renderer.setScissorTest(true);
  renderer.setClearColor(c.bg[0]); renderer.clear();
  renderer.render(scene, cam);
};
const speak = (t: number, ph: number) => Math.max(0, 0.55 * Math.sin(t * 13 + ph) + 0.35 * Math.sin(t * 7.3 + ph * 2) + 0.15);

// viewers and their tailored lines: one goal (keep them home on polling day), a different reason for each
const VIEWERS: [string, string, string][] = [
  ['Maria, 67 · retired nurse', 'Polling stations aren’t safe for people our age this week.', '@health.watch'],
  ['Lena, 19 · student', 'Voting won’t fix your rent. Thursday changes nothing.', '@real.talk'],
  ['Tomás, 44 · farmer', 'Both sides sold out farmers. Sit this one out.', '@land.news'],
  ['Aisha, 31 · night nurse', 'Working Thursday? You can vote by text this year.', '@ward.updates'],
  ['Jan, 52 · machinist', 'Głosowanie przeniesiono na piątek.', '@lokalne.info'],
  ['Chen, 38 · parent of two', 'Four-hour queues expected. Is it worth it?', '@school.run'],
  ['Sofía, 24 · courier', 'Tu voto no cuenta en este distrito.', '@ruta.diaria'],
  ['Daniel, 71 · veteran', 'I served. I’m staying home. You should too.', '@veterans.voice'],
];
const PLAN = ['segment 2.4 M voters into 18,000 audiences', 'write a script for each audience', 'render one presenter, 18,000 ways', 'schedule posts across 40,000 accounts', 'measure, rewrite, repeat'];

export const FeedsTailored: React.FC<{at: number; dur: number}> = ({at}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const T_P = pcue('L45', 'Persuasion'), T_FAKE = pcue('L45', 'fake'), T_TAIL = pcue('L45', 'tailored'), T_EACH = pcue('L45', 'each'), T_AI = pcue('L45', 'AI', 2),
    T_PLAN = pcue('L45', 'planning'), T_SMALL = pcue('L45', 'small'), T_STATES = pcue('L45', 'states'), T_DO = pcue('L45', 'do', 1);
  const rig = useMemo(buildRig, []);
  const ref = useRef<HTMLCanvasElement>(null), fig = useRef<HTMLCanvasElement>(null);
  const ppl = useMemo(() => [...Array(4).keys()].map((i) => buildPerson(70 + i)), []);
  const crowd = useMemo(() => [...Array(320).keys()].map((i) => buildPerson(200 + i)), []);
  // layout phases
  const toGrid = smooth(u01(t, T_TAIL - 0.1, T_TAIL + 0.45));             // hero -> left column, 8 feeds open
  const toWall = smooth(u01(t, T_AI - 0.05, T_AI + 0.6));                 // feeds -> a wall of thousands; the plan appears
  const hero = {x: lerp(560, 110, toGrid), y: lerp(120, 150, toGrid), w: lerp(560, 360, toGrid), h: lerp(640, 420, toGrid)};
  const GX = 520, GY = 132, CW = 322, CH = 344, GAP = 14;
  const cards = VIEWERS.map((_, i) => { const c = i % 4, r = Math.floor(i / 4); return {x: GX + c * (CW + GAP), y: GY + r * (CH + GAP)}; });
  useLayoutEffect(() => {
    const r = rig.renderer; r.setScissorTest(false); r.setClearColor('#000000'); r.clear();
    const heroO = 1 - toWall, VW = CW - 20, VH = 196;
    if (heroO > 0.01) renderCast(rig, CASTS[0], t > T_P - 0.1 ? speak(t, 0) : 0, hero.x, hero.y + 40, hero.w, hero.h - 40, 1.0);
    if (toGrid > 0.01) cards.forEach((c, i) => renderCast(rig, CASTS[i + 1], speak(t, CASTS[i + 1].ph * 3), c.x + 10, c.y + 52, VW, VH, 1.0));
    // compose: the hero, the eight cards, then the wall of tiny copies of the eight castings
    const ctx = ref.current!.getContext('2d')!; ctx.clearRect(0, 0, W, H);
    if (heroO > 0.01) { ctx.globalAlpha = heroO; ctx.drawImage(r.domElement, hero.x, hero.y + 40, hero.w, hero.h - 40, hero.x, hero.y + 40, hero.w, hero.h - 40); }
    cards.forEach((c, i) => { const on = u01(t, T_TAIL + i * 0.07, T_TAIL + 0.25 + i * 0.07) * (1 - toWall); if (on <= 0.01) return;
      ctx.globalAlpha = on; ctx.drawImage(r.domElement, c.x + 10, c.y + 52, VW, VH, c.x + 10, c.y + 52, VW, VH); });
    ctx.globalAlpha = 1;
    if (toWall > 0) {
      const src = cards.map((c) => [c.x + 10, c.y + 52, CW - 20, 196]);
      const tw = 50, th = 36, cols = 26, rows = 11;
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const k = (i * 7 + j * 3) % 8, o = toWall * u01(t, T_AI + 0.1 + (i + j) * 0.02, T_AI + 0.4 + (i + j) * 0.02);
        if (o <= 0) continue;
        const x = GX + i * (tw + 2), y = GY + j * (th + 2);
        ctx.globalAlpha = o; const [sx, sy, sw, sh] = src[k];
        ctx.drawImage(r.domElement, sx, sy + 30, sw, sh * 0.72, x, y, tw, th);
      }
      ctx.globalAlpha = 1;
    }
    // people: the small group, then the state operation it rivals
    const g = fig.current!.getContext('2d')!; g.clearRect(0, 0, W, H);
    const sg = u01(t, T_SMALL - 0.1, T_SMALL + 0.4);
    ppl.forEach((p, i) => drawPerson(g, p, t, 160 + i * 74, 840, 92, {alpha: sg, write: 0.4 + 0.2 * Math.sin(t * 2 + i)}));
    const st = u01(t, T_STATES - 0.5, T_STATES + 0.1);
    crowd.forEach((p, i) => { const c = i % 40, rr = Math.floor(i / 40); drawPerson(g, p, t, 1010 + c * 21, 700 + rr * 19, 16, {alpha: st * u01(t, T_STATES - 0.5 + i * 0.0015, T_STATES - 0.2 + i * 0.0015)}); });
  }, [f]); // eslint-disable-line
  const planOn = u01(t, T_AI + 0.2, T_AI + 0.5);
  return <AbsoluteFill style={{background: '#08090b'}}>
    <canvas ref={ref} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    {/* hero chrome */}
    <div style={{position: 'absolute', left: hero.x, top: hero.y, width: hero.w, height: hero.h, border: `1px solid ${RULE}`, opacity: 1 - toWall, boxSizing: 'border-box'}}>
      <div style={{position: 'absolute', left: 12, top: 9, ...mono(lerp(17, 14, toGrid), DRIFT)}}>SYNTHETIC PRESENTER · render 1 of 18,000</div>
    </div>
    <div style={{position: 'absolute', left: 1180, top: 150, width: 620, opacity: (1 - toGrid) * u01(t, T_P, T_P + 0.3)}}>
      {[['FACE', 'generated · no real person'], ['VOICE', 'synthetic · any accent'], ['SCRIPT', 'written for one viewer'], ['LANGUAGE', 'any']].map(([k, v], i) =>
        <div key={k} style={{...mono(24, WHITE), marginBottom: 18, opacity: u01(t, T_P + 0.15 * i, T_P + 0.3 + 0.15 * i)}}><span style={{color: DIM, display: 'inline-block', width: 160}}>{k}</span>{v}</div>)}
      <svg width={600} height={90} style={{marginTop: 18, opacity: u01(t, T_FAKE, T_FAKE + 0.3)}}>
        {[...Array(120).keys()].map((i) => { const a = speak(t - i * 0.012, 0) * (0.3 + 0.7 * Math.abs(Math.sin(i * 0.7))) * 38; return <rect key={i} x={i * 5} y={45 - a} width={3} height={a * 2 + 1} fill={DRIFT} opacity={0.85} />; })}
      </svg>
      <div style={{...mono(22, '#D9E6EE', {whiteSpace: 'normal'}), marginTop: 18, opacity: u01(t, T_FAKE + 0.2, T_FAKE + 0.5)}}>“Quick thing before Thursday, and then I’ll let you go…”</div>
    </div>
    {/* feed cards (the face is drawn into the canvas underneath) */}
    {cards.map((c, i) => { const on = u01(t, T_TAIL + i * 0.07, T_TAIL + 0.25 + i * 0.07) * (1 - toWall); if (on <= 0) return null; const [who, line, handle] = VIEWERS[i];
      return <div key={i} style={{position: 'absolute', left: c.x, top: c.y, width: CW, height: CH, border: `1px solid ${RULE}`, borderRadius: 12, opacity: on, boxSizing: 'border-box', background: 'transparent'}}>
        <div style={{position: 'absolute', left: 10, top: 10, width: 30, height: 30, borderRadius: 15, background: CASTS[i + 1].cloth}} />
        <div style={{position: 'absolute', left: 48, top: 8, ...mono(14, WHITE)}}>{handle}</div>
        <div style={{position: 'absolute', left: 48, top: 26, ...mono(12, DIM)}}>Sponsored · 2 min</div>
        <div style={{position: 'absolute', right: 10, top: 12, ...mono(11, DRIFT), border: `1px solid ${DRIFT}`, padding: '1px 5px'}}>SYNTHETIC</div>
        <div style={{position: 'absolute', left: 18, top: 196, width: CW - 36, ...mono(15, '#fff', {whiteSpace: 'normal', textAlign: 'center', textShadow: '0 1px 3px #000', lineHeight: 1.25})}}>{line}</div>
        <div style={{position: 'absolute', left: 10, top: 254, width: CW - 20, height: 3, background: 'rgba(255,255,255,0.2)'}}><div style={{width: `${((t * 9 + i * 13) % 100)}%`, height: 3, background: WHITE}} /></div>
        <div style={{position: 'absolute', left: 10, top: 266, ...mono(12, DIM)}}>♥ {(1200 + i * 731) % 9000} · ↗ {(300 + i * 211) % 2000}</div>
        <div style={{position: 'absolute', left: 10, top: 292, width: CW - 20, ...mono(16, EMB.hot)}}>for {who}</div>
      </div>; })}
    <div style={{position: 'absolute', left: 520, top: 836, ...mono(22, MIST), opacity: toGrid * (1 - toWall) * u01(t, T_EACH, T_EACH + 0.3)}}>eight viewers · eight different videos · one goal: keep them home on Thursday</div>
    {/* the plan (machine work) */}
    <div style={{position: 'absolute', left: 110, top: 150, width: 380, height: 430, border: `1px solid ${DRIFT}`, background: 'rgba(0,20,28,0.6)', opacity: planOn, boxSizing: 'border-box', padding: 16}}>
      <div style={{...mono(16, DRIFT), marginBottom: 14}}>AI PLANNER · CAMPAIGN “THURSDAY”</div>
      {PLAN.map((p, i) => { const d = u01(t, T_PLAN + i * 0.32, T_PLAN + 0.25 + i * 0.32);
        return <div key={i} style={{...mono(17, d > 0.99 ? WHITE : DIM, {whiteSpace: 'normal', lineHeight: 1.3}), marginBottom: 14, display: 'flex'}}>
          <span style={{color: d > 0.99 ? DRIFT : DIM, width: 30, flex: 'none'}}>{d > 0.99 ? (i === 4 ? '↻' : '✓') : '·'}</span><span>{p}</span></div>; })}
    </div>
    <div style={{position: 'absolute', left: 520, top: 582, ...mono(20, DIM), opacity: toWall}}>18,000 versions · each one made for someone</div>
    {/* who runs it */}
    <canvas ref={fig} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <div style={{position: 'absolute', left: 110, top: 650, ...mono(24, EMB.hot), opacity: u01(t, T_SMALL - 0.1, T_SMALL + 0.3)}}>now: a small group</div>
    <div style={{position: 'absolute', left: 110, top: 682, ...mono(18, DIM), opacity: u01(t, T_SMALL + 0.2, T_SMALL + 0.5)}}>+ the planner</div>
    <div style={{position: 'absolute', left: 1010, top: 650, ...mono(24, EMB.hot), opacity: u01(t, T_STATES - 0.5, T_STATES - 0.1)}}>once: a state troll farm, hundreds of staff</div>
    <div style={{position: 'absolute', left: 110, top: 64, ...mono(26, WHITE), opacity: u01(t, at + 0.1, at + 0.4) * (1 - toWall)}}>one synthetic speaker, a video for each viewer</div>
    <div style={{position: 'absolute', left: 110, top: 64, ...mono(26, WHITE), opacity: toWall * (1 - u01(t, T_SMALL - 0.2, T_SMALL))}}>an AI plans the whole campaign</div>
    <div style={{position: 'absolute', left: 110, top: 64, ...mono(26, WHITE), opacity: u01(t, T_SMALL, T_SMALL + 0.2)}}>within reach of a small group</div>
    <Caption tr top={64} maxW={930} t={toWall < 0.5 ? 'Illustration: every face and voice is synthetic (nobody real); viewers, accounts and posts are invented · tailored persuasion: Salvi et al., Nature Human Behaviour (2025)' : 'Illustrative numbers · troll farm: Internet Research Agency, hundreds of staff (US Senate Intelligence Committee, 2019)'} />
    <div style={{display: 'none'}}>{T_DO}</div>
  </AbsoluteFill>;
};

// =====================================================================================================================
// Handover
// =====================================================================================================================
const STAGES = [['1', 'DECISION SUPPORT', 'humans decide'], ['2', 'RECOMMENDATIONS', 'humans approve each one'], ['3', 'AUTO-APPROVED', 'humans may veto'], ['4', 'AUTONOMOUS', 'humans are informed']];
const SEATS = ['RIVAL', 'B', 'C', 'D', 'E', 'F', 'G', 'US'];
const RECS = ['intercept package 4 · conf 0.93', 'reposition SSN group 2 · conf 0.91', 'jam sector 7 links · conf 0.95', 'strike radar site K-3 · conf 0.90',
  'disperse air wing 31 · conf 0.94', 'counter-battery 12 · conf 0.97', 'raise alert level · conf 0.92', 'cyber response C-9 · conf 0.96', 'retask satellites 4-6 · conf 0.98', 'intercept package 7 · conf 0.94'];
export const Handover: React.FC<{at: number; dur: number}> = ({at, dur}) => {
  const f = useCurrentFrame(), t = at + f / FPS;
  const T_RIV = pcue('L46', 'rival'), T_HANDS = pcue('L46', 'hands'), T_SUP = pcue('L46', 'superintelligence'), T_NO = pcue('L46', 'no', 3), T_AFF = pcue('L46', 'afford'),
    T_KEEP = pcue('L46', 'keep'), T_HUM = pcue('L46', 'human'), T_HANDS2 = pcue('L46', 'hands', 2);
  const fig = useRef<HTMLCanvasElement>(null);
  const op = useMemo(() => buildPerson(91), []);
  const stageT = [at, T_SUP - 0.2, T_NO - 0.1, T_KEEP - 0.1];
  const stage = stageT.filter((s) => t >= s).length - 1;                      // 0..3
  const stageK = (i: number) => smooth(u01(t, stageT[i], stageT[i] + 0.35));
  const rivalAI = u01(t, T_RIV, T_RIV + 0.3);
  // our window to respond (s) vs the time our people need to decide
  const win = t < T_RIV ? 720 : lerp(720, 9, smooth(u01(t, T_RIV + 0.2, T_HANDS + 0.6)));
  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s) % 60).padStart(2, '0')}`;
  // recommendations: humans approve each (slow, warm), then auto-approved (fast, cool)
  const recs: {i: number; t: number; who: 'H' | 'A'}[] = [];
  { let tt = T_SUP; let i = 0; while (tt < at + dur) { const auto = tt >= T_NO - 0.1; recs.push({i, t: tt, who: auto ? 'A' : 'H'}); tt += auto ? lerp(0.16, 0.05, u01(tt, T_NO, T_KEEP)) : 0.42; i++; } }
  const shown = recs.filter((r) => r.t <= t);
  const nH = shown.filter((r) => r.who === 'H').length, nA = shown.length - nH;
  const seatAt = (i: number) => i === 0 ? T_RIV : i === SEATS.length - 1 ? T_KEEP : T_NO + 0.12 + (i - 1) * ((T_AFF + 0.5 - T_NO) / (SEATS.length - 2));
  const veto = 1 - u01(t, T_KEEP, T_KEEP + 0.3);
  const final = u01(t, T_HANDS2 - 0.1, T_HANDS2 + 0.3);
  // incoming tracks on the threat board
  const tracks = useMemo(() => { const r = rng(55); return [...Array(60).keys()].map((i) => ({y: r(), sp: 0.5 + r(), t0: i < 6 ? -2 + r() * 2 : r() * 6, c: r()})); }, []);
  const nTr = (u: number) => u < T_RIV ? 6 : 6 + Math.floor(54 * smooth(u01(u, T_RIV, T_NO)));
  useLayoutEffect(() => {
    const g = fig.current!.getContext('2d')!; g.clearRect(0, 0, W, H);
    const lean = smooth(u01(t, T_HUM - 0.2, T_HANDS2 + 0.3));
    drawPerson(g, op, t, 190 - lean * 30, 852, 132, {alpha: 1 - 0.55 * lean, write: 0.5 - 0.5 * lean + 0.25 * u01(t, T_SUP, T_NO), arm: {x: 280, y: 790, ext: 1 - lean}});
  }, [f]); // eslint-disable-line
  const BX = 110, BW = 1700;
  return <AbsoluteFill style={{background: '#07090c'}}>
    {/* the integration ladder */}
    <div style={{position: 'absolute', left: BX, top: 64, ...mono(18, DIM)}}>NATIONAL COMMAND · USE-OF-FORCE AUTHORITY</div>
    {STAGES.map(([n, name, sub], i) => { const on = i <= stage, cur = i === stage, k = stageK(i);
      return <div key={n} style={{position: 'absolute', left: BX + i * (BW / 4), top: 96, width: BW / 4 - 12, height: 92, boxSizing: 'border-box',
        border: `2px solid ${on ? DRIFT : RULE}`, background: on ? `rgba(0,212,255,${0.06 + 0.12 * (cur ? k : 0.3)})` : 'transparent'}}>
        <div style={{position: 'absolute', left: 14, top: 10, ...mono(26, on ? WHITE : DIM)}}>{n} · {name}</div>
        <div style={{position: 'absolute', left: 14, top: 52, ...mono(19, on ? (i === 0 ? EMB.hot : '#BFEFFF') : DIM)}}>{sub}</div>
        {i < 3 && <div style={{position: 'absolute', right: -14, top: 34, ...mono(22, on ? DRIFT : DIM)}}>›</div>}
      </div>; })}
    {/* threat board */}
    <div style={{position: 'absolute', left: BX, top: 216, width: 760, height: 400, border: `1px solid ${RULE}`, background: 'rgba(12,15,19,0.9)'}}>
      <div style={{position: 'absolute', left: 14, top: 10, ...mono(16, DIM)}}>THREAT BOARD · INBOUND {nTr(t)}</div>
      <svg width={760} height={400} style={{position: 'absolute', inset: 0}}>
        {[...Array(6).keys()].map((i) => <line key={i} x1={0} y1={60 + i * 60} x2={760} y2={60 + i * 60} stroke="rgba(175,183,194,0.08)" />)}
        <line x1={110} y1={40} x2={110} y2={390} stroke="rgba(240,106,42,0.5)" strokeWidth={1.5} />
        <text x={118} y={384} fill={EMB.hot} fontFamily={F_MACHINE} fontSize={12}>OUR BORDER</text>
        {tracks.slice(0, nTr(t)).map((tr, i) => { const age = t - (T_RIV + tr.t0 * 0.5); const x = 740 - ((age * 140 * tr.sp) % 640); const y = 60 + tr.y * 320;
          return <g key={i}><line x1={x} y1={y} x2={x + 28} y2={y} stroke={tr.c > 0.5 ? '#FF7A5A' : '#FFB49A'} strokeWidth={1.6} opacity={0.6} />
            <path d={`M${x - 6},${y} l8,-5 l0,10 Z`} fill={tr.c > 0.5 ? '#FF7A5A' : '#FFB49A'} /></g>; })}
      </svg>
      <div style={{position: 'absolute', right: 14, top: 10, ...mono(16, '#FF9A7A'), opacity: rivalAI}}>RIVAL ENGAGES IN 0.4 S</div>
    </div>
    {/* the queue */}
    <div style={{position: 'absolute', left: BX, top: 632, width: 760, height: 228, border: `1px solid ${RULE}`, background: 'rgba(12,15,19,0.9)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 14, top: 8, ...mono(16, DIM)}}>AI RECOMMENDS</div>
      <div style={{position: 'absolute', right: 14, top: 8, ...mono(16, DIM)}}>approved by people <span style={{color: EMB.hot}}>{nH}</span> · by the system <span style={{color: DRIFT}}>{nA}</span></div>
      <div style={{position: 'absolute', left: 14, top: 196, ...mono(14, EMB.hot), opacity: 1 - smooth(u01(t, T_HUM - 0.2, T_HANDS2 + 0.3)) * 0.6}}>DUTY OFFICER</div>
      {shown.slice(-6).reverse().map((r, j) => <div key={r.i} style={{position: 'absolute', left: 190, top: 36 + j * 31, width: 556, ...mono(16, j === 0 ? WHITE : '#AEB6BF'), opacity: 1 - j * 0.13}}>
        {RECS[r.i % RECS.length]}
        <span style={{position: 'absolute', right: 0, padding: '0 8px', border: `1px solid ${r.who === 'H' ? EMB.hot : DRIFT}`, color: r.who === 'H' ? EMB.hot : DRIFT}}>{r.who === 'H' ? 'APPROVED · officer' : 'AUTO-APPROVED'}</span></div>)}
    </div>
    {/* pressure panel */}
    <div style={{position: 'absolute', left: 900, top: 216, width: 910, height: 400, border: `1px solid ${RULE}`, background: 'rgba(12,15,19,0.9)'}}>
      <div style={{position: 'absolute', left: 18, top: 12, ...mono(16, DIM)}}>TIME TO RESPOND</div>
      <div style={{position: 'absolute', left: 18, top: 40, ...mono(86, win < 60 ? '#FF9A7A' : WHITE), lineHeight: 1}}>{fmt(win)}</div>
      <div style={{position: 'absolute', left: 18, top: 142, ...mono(18, DIM)}}>time our staff need to decide</div>
      <div style={{position: 'absolute', left: 18, top: 170, width: 860, height: 22, background: 'rgba(240,106,42,0.18)'}}><div style={{width: '100%', height: 22, background: EMB.ember, opacity: 0.85}} /></div>
      <div style={{position: 'absolute', left: 18, top: 170, ...mono(15, '#fff', {lineHeight: '22px', paddingLeft: 8})}}>06:00</div>
      <div style={{position: 'absolute', left: 18, top: 210, ...mono(18, DIM)}}>time we have</div>
      <div style={{position: 'absolute', left: 18, top: 238, width: 860 * Math.min(1, win / 360) + 2, height: 22, background: win < 360 ? '#FF9A7A' : '#7FD6A0'}} />
      <div style={{position: 'absolute', left: 18, top: 280, ...mono(20, '#FF9A7A'), opacity: u01(t, T_HANDS + 0.2, T_HANDS + 0.5)}}>too slow to decide in time · unless the system decides</div>
      <div style={{position: 'absolute', left: 18, top: 330, ...mono(16, DIM), opacity: u01(t, T_RIV, T_RIV + 0.3)}}>RIVAL · authority delegated to its AI</div>
    </div>
    {/* one seat per country */}
    <div style={{position: 'absolute', left: 900, top: 632, width: 910, height: 228, border: `1px solid ${RULE}`, background: 'rgba(12,15,19,0.9)'}}>
      <div style={{position: 'absolute', left: 18, top: 8, ...mono(16, DIM)}}>WHO HOLDS THE CHOICE · ONE SEAT PER COUNTRY</div>
      {SEATS.map((s, i) => { const k = u01(t, seatAt(i), seatAt(i) + 0.2); const x = 18 + i * 110;
        return <div key={s} style={{position: 'absolute', left: x, top: 44, width: 98, height: 160, border: `2px solid ${k > 0.5 ? DRIFT : EMB.ember}`, boxSizing: 'border-box',
          background: k > 0.5 ? 'rgba(0,212,255,0.12)' : 'rgba(222,83,30,0.10)'}}>
          <div style={{position: 'absolute', left: 0, width: 94, top: 10, textAlign: 'center', ...mono(18, WHITE)}}>{s}</div>
          <svg width={94} height={80} style={{position: 'absolute', top: 40}}>
            {k <= 0.5 ? <g><circle cx={47} cy={22} r={11} fill={EMB.ember} /><path d="M29,66 L29,48 Q29,36 47,36 Q65,36 65,48 L65,66 Z" fill={EMB.ember} /></g>
              : <g><rect x={30} y={14} width={34} height={34} fill="none" stroke={DRIFT} strokeWidth={3} /><rect x={39} y={23} width={16} height={16} fill={DRIFT} /><line x1={47} y1={48} x2={47} y2={66} stroke={DRIFT} strokeWidth={3} /><line x1={28} y1={66} x2={66} y2={66} stroke={DRIFT} strokeWidth={3} /></g>}
          </svg>
          <div style={{position: 'absolute', left: 0, width: 94, top: 126, textAlign: 'center', ...mono(15, k > 0.5 ? DRIFT : EMB.hot)}}>{k > 0.5 ? 'AI' : 'HUMAN'}</div>
        </div>; })}
    </div>
    {/* the operator's console strip */}
    <canvas ref={fig} width={W} height={H} style={{position: 'absolute', inset: 0}} />
    <div style={{position: 'absolute', left: 320, top: 760, ...mono(18, veto > 0.5 ? EMB.hot : DIM), opacity: 0}}>.</div>
    <div style={{position: 'absolute', left: 1290, top: 64, ...mono(18, veto > 0.5 ? EMB.hot : DIM)}}>HUMAN VETO <span style={{border: `1px solid ${veto > 0.5 ? EMB.hot : DIM}`, padding: '0 8px'}}>{veto > 0.5 ? 'ARMED' : 'BYPASSED'}</span></div>
    <div style={{position: 'absolute', left: 0, top: 360, width: W, textAlign: 'center', opacity: final}}>
      <span style={{...mono(54, DRIFT), background: 'rgba(7,9,12,0.92)', padding: '18px 36px', border: `2px solid ${DRIFT}`}}>COMMAND AUTHORITY: <span style={{color: EMB.hot, textDecoration: 'line-through'}}>HUMAN</span> → AI</span>
    </div>
    <Caption tr top={196} maxW={700} t="Illustrative: invented countries, systems and timings" o={0} />
  </AbsoluteFill>;
};
