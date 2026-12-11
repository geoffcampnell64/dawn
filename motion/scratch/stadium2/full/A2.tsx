// A2_full: the real automotive-parts line (Pixabay 141581, raw 12 s on) shrinks to a window as the same line continues in code: one
// straight line of the KUKA arm, one every 3 m, each under its own hard lamp pool, to the horizon (5.08 M x 3 m = 15,240 km, "longer
// than the Earth is wide") -> cut on "Humanoids" to the H2 mint stadium for "about sixty thousand" -> [film shots C6 port, Fleet a-b]
// -> L31 "In the simulation": the line laid round the Earth (2035: 28.6 M x 3 m = 85,800 km, twice round) then, pulling back, strung
// to the Moon and back (2040: 1,482 M x 3 m = 4.45 M km, 11.6 x the Earth-Moon distance); then people vs robots physical work, 2040.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile} from 'remotion';
import {FPS} from '../../../src/lib/theme';
import {STEEL_L, WHITE, YELLOW, MINT} from '../engine';
import {Canvas, Cap, Cut, L, Lead, L31_SHOTS, OPEN_SHOTS, PhysBars, Shot, T_MORE, T_SIM, TitleA, Turntable, cue, ease, fadeIn, lin, snap, useImgs, useT} from './common';
import {CamP, H2CAM, HUM, HumOverlay, camOf, floorGrid, humStadium} from './scene';

// ---------------- L29 "more" -> "Humanoids": the line ----------------
const Y0 = 8.5, SP = 3, NL = 9000;
const ARMS = ['arm_0169.png', 'arm_0176.png', 'arm_0160.png'];
const A2Line: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  const ims = useImgs(ARMS);
  const c5 = cue('L29', '5'), cInd = cue('L29', 'industrial'), cWork = cue('L29', 'work', 2, true), cNearly = cue('L29', 'nearly'), cArms = cue('L29', 'robot', 3), cLines = cue('L29', 'production');
  const dolly = 0.15 * (T - T_MORE);   // a slow push along the line
  const cam: CamP = {E: [-2.9, dolly, 2.5], Tg: [-2.9, 1000 + dolly, 2.5 - 30], f: 1300, cx: 640, cy: 540};
  const P = camOf(cam);
  const born = (k: number) => c5 + 0.2 + (cWork - c5) * Math.pow(k / NL, 0.33);
  const draw = (c: CanvasRenderingContext2D) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080);
    const [, vh] = P(0, 1e6, 0);
    for (let i = -12; i <= 12; i++) { const [u0, v0] = P(i * 3 - 1.5, dolly + 2, 0), [u1, v1] = P(i * 3 - 1.5, dolly + 260, 0); const g = c.createLinearGradient(u0, v0, u1, v1);
      g.addColorStop(0, 'rgba(175,183,194,0.12)'); g.addColorStop(1, 'rgba(175,183,194,0)'); c.strokeStyle = g; c.lineWidth = 1; c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke(); }
    for (let k = 0; k < 40; k++) { const y = 2 + k * 3; if (y < dolly + 1) continue; const [u0, v0] = P(-40, y, 0), [u1, v1] = P(40, y, 0); c.strokeStyle = `rgba(175,183,194,${0.12 * Math.max(0, 1 - k / 40)})`; c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke(); }
    const hz = c.createLinearGradient(0, 0, 1920, 0); hz.addColorStop(0, 'rgba(175,183,194,0)'); hz.addColorStop(0.33, 'rgba(175,183,194,0.35)'); hz.addColorStop(1, 'rgba(175,183,194,0)');
    c.strokeStyle = hz; c.beginPath(); c.moveTo(0, vh); c.lineTo(1920, vh); c.stroke();
    // the far end of the line grows out toward the horizon
    let far = 0; for (let k = 0; k < NL; k++) if (T >= born(k)) far = k;
    for (const x of [1.3, 2.1]) { const [u0, v0] = P(x, Math.max(dolly + 1, Y0 - 3), 0.75), [u1, v1] = P(x, Y0 + far * SP, 0.75); c.strokeStyle = 'rgba(175,183,194,0.4)'; c.beginPath(); c.moveTo(u0, v0); c.lineTo(u1, v1); c.stroke(); }
    for (let k = far; k >= 0; k--) {
      const y = Y0 + k * SP; const [u, v, d] = P(0, y, 0); if (d < 0.5) continue; const pxm = cam.f / d; const a = snap((T - born(k)) / 0.25);
      if (pxm > 0.4) { c.save(); c.globalAlpha = a; c.translate(u, v); c.scale(1, Math.max(0.05, (2.5 / d) * 1.4)); const rr = pxm * 2.0;
        const g = c.createRadialGradient(0, 0, 0, 0, 0, rr); g.addColorStop(0, 'rgba(200,226,240,0.30)'); g.addColorStop(0.78, 'rgba(200,226,240,0.22)'); g.addColorStop(0.86, 'rgba(200,226,240,0)');
        c.fillStyle = g; c.fillRect(-rr, -rr, 2 * rr, 2 * rr); c.restore(); }
      if (k === 0) continue;                                    // the nearest arm is the turntable (DOM, below)
      c.globalAlpha = a;
      if (pxm > 4 && ims) { const im = ims[k % ims.length], kk = pxm / 255; c.drawImage(im, u - 256 * kk, v - 468 * kk, 512 * kk, 512 * kk); }
      else { const r = Math.max(0.7, pxm * 0.9); c.fillStyle = YELLOW; c.globalAlpha = a * Math.min(1, 0.4 + pxm); c.fillRect(u - r / 2, v - r * 1.4, r, r * 1.4); }
      c.globalAlpha = 1;
    }
  };
  const [bu, bv, bd] = P(0, Y0, 0);
  const p = ease(lin(T, c5 - 0.1, c5 + 1.2));
  const rect = {x: 1190 * p, y: 120 * p, w: 1920 + (640 - 1920) * p, h: 1080 + (360 - 1080) * p};
  return <AbsoluteFill style={{background: '#000'}}>
    <Canvas draw={draw} deps={[T, !!ims]} ready={!!ims} />
    <Turntable dir="c4_arm" x={bu} y={bv} pxm={cam.f / bd} f={(T - T_MORE) * FPS + 168} a={snap((T - born(0)) / 0.3)} />
    <TitleA t="Robots at work" sub="nearly all robot arms on production lines" a={fadeIn(T, c5 + 0.6, 0.5)} />
    <L x={110} y={800} t="industrial robots at work: more than 5 million" a={fadeIn(T, cInd)} size={34} />
    <L x={110} y={852} t="in one line, an arm every 3 m: about 15,000 km" a={fadeIn(T, cWork)} size={26} mono c={YELLOW} />
    <L x={110} y={890} t="longer than the Earth is wide (12,742 km)" a={fadeIn(T, cNearly)} size={22} mono c={WHITE} />
    <L x={bu + 140} y={bv + 10} t="one robot arm · 1.42 m reach" a={fadeIn(T, cArms)} size={20} mono />
    <div style={{position: 'absolute', left: rect.x, top: rect.y, width: rect.w, height: rect.h, overflow: 'hidden', border: p > 0.02 ? `1px solid rgba(175,183,194,${0.6 * p})` : 'none'}}>
      <OffthreadVideo src={staticFile('raw_141581_12s.mp4')} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.08) saturate(0.82) brightness(0.8)'}} />
    </div>
    <L x={1190} y={492} t="a real line · automotive parts" a={fadeIn(T, c5 + 1.2)} size={20} mono c={STEEL_L} />
    <L x={1190} y={522} t="on production lines" a={fadeIn(T, cLines)} size={20} mono c={YELLOW} />
    <Cap t={'IFR World Robotics 2026: 5.08 million industrial robots in operation (end 2025) · 5.08 M × 3 m = 15,240 km (spacing illustrative) · KUKA KR 10 R1420 (recoloured) · footage: automotive-parts line'} a={fadeIn(T, c5 + 1.2, 0.5)} />
  </AbsoluteFill>;
};

// ---------------- L29 "Humanoids" -> end: the H2 stadium ----------------
const A2Hum: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  const cHum = cue('L29', 'Humanoids'), c60 = cue('L29', '60'), cShip = cue('L29', 'shipped');
  const cam: CamP = {...H2CAM, f: H2CAM.f * (0.94 + 0.1 * lin(T, cHum, cue('L29', 'robots', 2, true) + 1))};
  const P = camOf(cam);
  const draw = (c: CanvasRenderingContext2D) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080);
    floorGrid(c, P, HUM[0] - 420, HUM[0] + 420, HUM[1] - 420, HUM[1] + 420, 25, 0.13);
    humStadium(c, P, lin(T, c60, cShip), 1);
  };
  return <AbsoluteFill style={{background: '#000'}}>
    <Canvas draw={draw} deps={[T]} />
    <HumOverlay T={T} a={1} title />
  </AbsoluteFill>;
};

// ---------------- L31 "In the simulation": the line round the Earth, then to the Moon ----------------
const TILT = 0.36, EARTH_KM = 40075, MOON_KM = 384400;
const KM_TODAY = 15240, KM35 = 28.6e6 * 3 / 1000, KM40 = 1482.2e6 * 3 / 1000;
const A2Globe: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  const cFleet = cue('L31', 'fleet', 2), c30 = cue('L31', 'thirty'), c35 = cue('L31', '2035', 1, true);
  const c40 = cue('L31', '2040'), cBn = cue('L31', ['one and a half billion', 'billion']), cBnE = cue('L31', 'billion', 1, true);
  const z = ease(lin(T, c40 - 0.4, cBn + 0.2));
  const R = Math.exp(Math.log(300) + (Math.log(22) - Math.log(300)) * z);
  const cx = 760 + (250 - 760) * z, cy = 560 + (600 - 560) * z;
  const turns = (KM_TODAY + (KM35 - KM_TODAY) * ease(lin(T, cFleet, c35))) / EARTH_KM;
  const trips = (KM40 / MOON_KM) * ease(lin(T, cBn - 0.3, cBnE + 0.8));
  const rot = 0.1 * (T - T_SIM);
  const mx = cx + (MOON_KM / 6371) * R, mR = 0.273 * R;
  const draw = (c: CanvasRenderingContext2D) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080);
    const sphere = (x: number, y: number, r: number) => {
      const g = c.createRadialGradient(x - 0.45 * r, y - 0.45 * r, 0, x - 0.2 * r, y - 0.2 * r, 1.25 * r);
      g.addColorStop(0, '#454b58'); g.addColorStop(0.45, '#1a1d24'); g.addColorStop(0.8, '#050608'); g.addColorStop(1, '#000');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(175,183,194,0.45)'; c.lineWidth = 1; c.stroke();
    };
    sphere(cx, cy, R);
    // graticule (front hemisphere), turning slowly
    const pr = (lat: number, lon: number, r = 1): [number, number, number] => {
      const x = Math.cos(lat) * Math.sin(lon + rot), y = Math.sin(lat), zz = Math.cos(lat) * Math.cos(lon + rot);
      const y2 = y * Math.cos(TILT) - zz * Math.sin(TILT), z2 = y * Math.sin(TILT) + zz * Math.cos(TILT);
      return [cx + x * r * R, cy - y2 * r * R, z2];
    };
    if (R > 40) {
      c.strokeStyle = 'rgba(175,183,194,0.14)'; c.lineWidth = 1;
      for (let lo = 0; lo < 12; lo++) { c.beginPath(); let pen = false; for (let la = -90; la <= 90; la += 3) { const [u, v, zz] = pr((la * Math.PI) / 180, (lo * Math.PI) / 6); if (zz > 0) { pen ? c.lineTo(u, v) : c.moveTo(u, v); pen = true; } else pen = false; } c.stroke(); }
      for (let la = -60; la <= 60; la += 30) { c.beginPath(); let pen = false; for (let lo = 0; lo <= 360; lo += 3) { const [u, v, zz] = pr((la * Math.PI) / 180, (lo * Math.PI) / 180); if (zz > 0) { pen ? c.lineTo(u, v) : c.moveTo(u, v); pen = true; } else pen = false; } c.stroke(); }
    }
    // the line, laid round the equator as a slowly rising coil (today: solid yellow; simulation: dashed mint)
    const coil = (u0: number, u1: number, col: string, dash: boolean, w: number) => {
      c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash ? [9, 6] : []);
      c.beginPath(); let pen = false;
      for (let u = u0; u <= u1 + 1e-6; u += 0.004) {
        const uu = Math.min(u, u1); const lat = (-4 + 4.5 * uu) * Math.PI / 180, lon = -1.2 + uu * 2 * Math.PI;
        const [x, y, zz] = pr(lat, lon, 1.03); const hidden = zz < 0 && Math.hypot(x - cx, y - cy) < R;
        if (!hidden) { pen ? c.lineTo(x, y) : c.moveTo(x, y); pen = true; } else pen = false;
        if (uu === u1) break;
      }
      c.stroke(); c.setLineDash([]);
    };
    const w = Math.max(1, 3 * Math.min(1, R / 300));
    coil(0, KM_TODAY / EARTH_KM, YELLOW, false, w + 0.5);
    if (turns > KM_TODAY / EARTH_KM) coil(KM_TODAY / EARTH_KM, turns, MINT, true, w);
    // the Moon, and the line strung to it and back
    if (mx < 2200) { sphere(mx, cy, Math.max(2.5, mR)); }
    if (trips > 0) {
      c.strokeStyle = MINT; c.lineWidth = 1.4; c.setLineDash([7, 5]);
      const n = Math.ceil(trips);
      for (let i = 0; i < n; i++) {
        const fr = Math.min(1, trips - i), yy = cy + (i - 5.8) * 4, x0 = cx + R * 1.1, x1 = mx - mR * 1.4;
        const a = i % 2 ? x1 : x0, b = i % 2 ? x0 : x1; c.beginPath(); c.moveTo(a, yy); c.lineTo(a + (b - a) * fr, yy); c.stroke();
      }
      c.setLineDash([]);
    }
  };
  const p1 = 1 - fadeIn(T, c40 - 0.2, 0.4);
  return <AbsoluteFill style={{background: '#000'}}>
    <Canvas draw={draw} deps={[T]} />
    <TitleA t="Robots at work" sub="one robot every 3 m · simulation from today" a={1} />
    <L x={1240} y={300} t="today: about 15,000 km" a={p1} size={26} c={YELLOW} />
    <L x={1240} y={340} t="more than 5 million robots" a={p1} size={20} mono c={YELLOW} />
    <L x={1240} y={420} t="2035 · about 30 million robots" a={fadeIn(T, c30) * p1} size={30} c={MINT} />
    <L x={1240} y={462} t="about 86,000 km · twice round the Earth" a={fadeIn(T, c35 - 0.3) * p1} size={22} mono c={WHITE} />
    <L x={1150} y={300} t="2040" a={fadeIn(T, c40)} size={30} c={MINT} />
    <L x={1250} y={300} t="· nearly 1.5 billion robots" a={fadeIn(T, cBn)} size={30} c={MINT} />
    <L x={1150} y={342} t="about 4.4 million km" a={fadeIn(T, cBnE)} size={22} mono c={WHITE} />
    <L x={1150} y={372} t="more than 11 times to the Moon" a={fadeIn(T, cBnE)} size={22} mono c={WHITE} />
    <L x={mx} y={cy + 24} t="the Moon · 384,400 km" a={fadeIn(T, cBn - 0.2) * (mx < 1900 ? 1 : 0)} size={18} mono c={STEEL_L} anchor="c" />
    <L x={cx} y={cy + 30} t="Earth" a={fadeIn(T, cBn) * (R < 60 ? 1 : 0)} size={18} mono c={STEEL_L} anchor="c" />
    <PhysBars T={T} x={1120} y={760} />
    <Cap t={'simulation (v5, typical good run), all robots, 1 Jan: 28.6 million in 2035, 1,482 million in 2040 · one robot every 3 m (illustrative): 85,800 km = 2.1 × the Earth\'s circumference (40,075 km); 4.45 million km = 11.6 × the Earth–Moon distance (384,400 km)'} />
  </AbsoluteFill>;
};

const SHOTS: Shot[] = [...OPEN_SHOTS, ['A2 line', T_MORE, A2Line], ['A2 humanoids', cue('L29', 'Humanoids'), A2Hum], ...L31_SHOTS, ['A2 globe', T_SIM, A2Globe]];
export const A2Full: React.FC = () => <Cut shots={SHOTS} />;
export {Lead};
