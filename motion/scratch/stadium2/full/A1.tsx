// A1_full: field of 85 stadiums of robot arms (L29 "more than 5 million ... robot arms on production lines") -> one continuous push
// down into the humanoids' mint stadium (H2) for "about sixty thousand" -> [film shots C6 port, Fleet a-b] -> L31 "In the simulation":
// the field again, growing to 477 stadiums (28.6 M, "about thirty million", 2035) and 24,703 (1,482 M, "nearly one and a half
// billion", 2040) as the camera pulls up and away; then people vs robots physical work, 2040.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FPS} from '../../../src/lib/theme';
import {MIST, WHITE} from '../engine';
import {Canvas, Cap, Cut, L, OPEN_SHOTS, L31_SHOTS, PhysBars, Shot, T_MORE, T_SIM, TitleA, Turntable, cue, ease, fadeIn, lin, snap, useT} from './common';
import {CENTER, CamP, GROWTH, H2CAM, HUM, HumOverlay, MINT, N2035, N2040, STOCK, YELLOW, camOf, floorGrid, humStadium, lerpCam, stadiumAt} from './scene';

const FIELD: CamP = {E: [0, -2050, 1250], Tg: [0, 900, -250], f: 1150, cx: 1060, cy: 500};
const SRC_IFR = 'IFR World Robotics 2026: 5.08 million industrial robots in operation (end 2025) · 5.08 M ÷ 60,000 ≈ 85 · generic 60,000-seat stadium · KUKA KR 10 R1420 (recoloured)';

// ---------------- L29 from "more" ----------------
const A1Robots: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  const c5 = cue('L29', '5'), cWork = cue('L29', 'work', 2, true), cNearly = cue('L29', 'nearly'), cArms = cue('L29', 'robot', 3), cLines = cue('L29', 'production');
  const cHum = cue('L29', 'Humanoids'), c60 = cue('L29', '60'), cShip = cue('L29', 'shipped');
  const push = ease(lin(T, cHum - 0.5, c60 - 0.05));
  let cam = lerpCam({...FIELD, f: FIELD.f * (1 + 0.04 * lin(T, T_MORE, cHum))}, H2CAM, push);
  cam = {...cam, f: cam.f * (1 + 0.05 * lin(T, c60, cue('L29', 'robots', 2, true)))};   // the push keeps going, slowly
  const P = camOf(cam);
  const fieldFade = 1 - 0.9 * push;   // the field's lamps go down as we push in to the humanoids' stadium
  const seatFrac = lin(T, c60, cShip);
  const draw = (c: CanvasRenderingContext2D) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080);
    floorGrid(c, P, -6 * 310, 6 * 310, -900, 10 * 280, 310, 0.14 * fieldFade);
    const items = [...STOCK.map(([x, y], i) => ({x, y, i, hum: false})), {x: HUM[0], y: HUM[1], i: -1, hum: true}].map((s) => ({...s, d: P(s.x, s.y, 0)[2]})).sort((a, b) => b.d - a.d);
    for (const s of items) {
      if (s.hum) { humStadium(c, P, seatFrac, snap(lin(T, cHum, c60))); continue; }
      const row = Math.floor(s.i / 9), born = c5 + ((cWork - c5) * row) / 9;
      stadiumAt(c, P, cam.f, s.x, s.y, YELLOW, snap((T - born) / 0.35), Math.max(0.6, Math.min(1, 1.3 - s.d / 5000)) * fieldFade);
    }
  };
  const aField = 1 - snap((T - cHum + 0.5) / 0.5);
  const riseA = snap((T - cNearly) / (cArms - cNearly));
  return <AbsoluteFill style={{background: '#000'}}>
    <Canvas draw={draw} deps={[T]} />
    <div style={{position: 'absolute', inset: 0, opacity: aField}}>
      <TitleA t="Robots at work" sub="1 stadium = 60,000 robots · same scale" a={fadeIn(T, T_MORE, 0.5)} />
      <Turntable dir="c4_arm" x={190} y={560 + 0.25 * 150 * (1 - riseA)} pxm={150} f={(T - cNearly) * FPS + 168} a={fadeIn(T, cNearly, 0.4)} />
      <L x={190} y={580} t="one robot arm · 1.42 m reach" a={riseA} size={20} mono anchor="c" />
      <L x={1520} y={200} t="industrial robots at work" a={fadeIn(T, cue('L29', 'industrial'))} size={30} />
      <L x={1520} y={240} t="more than 5 million" a={fadeIn(T, c5)} size={30} />
      <L x={1520} y={288} t="about 85 stadiums" a={fadeIn(T, cWork - 0.3)} size={22} mono c={YELLOW} />
      <L x={1520} y={318} t="nearly all: robot arms" a={fadeIn(T, cArms)} size={22} mono c={YELLOW} />
      <L x={1520} y={348} t="on production lines" a={fadeIn(T, cLines)} size={22} mono c={YELLOW} />
      <Cap t={SRC_IFR} a={fadeIn(T, c5, 0.5)} />
    </div>
    <HumOverlay T={T} a={1 - aField} title />
  </AbsoluteFill>;
};

// ---------------- L31 from "In the simulation" ----------------
// camera rig: scale S pulls straight up and back about the block's centre (S = 1 is the field framing)
const rig = (S: number): CamP => ({E: [0, CENTER[1] + (FIELD.E[1] - CENTER[1]) * S, FIELD.E[2] * S], Tg: [0, CENTER[1] + (FIELD.Tg[1] - CENTER[1]) * S, FIELD.Tg[2] * S], f: FIELD.f, cx: FIELD.cx, cy: FIELD.cy});
const S35 = 2.1, S40 = 17;
const A1Sim: React.FC<{t0: number}> = ({t0}) => {
  const T = useT(t0);
  const cFleet = cue('L31', 'fleet', 2), c30 = cue('L31', 'thirty'), c35 = cue('L31', '2035', 1, true);
  const c40 = cue('L31', '2040'), cBn = cue('L31', ['one and a half billion', 'billion']), cBnE = cue('L31', 'billion', 1, true);
  const u1 = ease(lin(T, T_SIM, c35 + 0.2)), u2 = ease(lin(T, c40 - 0.2, cBnE + 0.6));
  const S = Math.exp(Math.log(S35) * u1 + (Math.log(S40) - Math.log(S35)) * u2);
  const cam = rig(S), P = camOf(cam);
  const n = Math.round((N2035 - 86) * ease(lin(T, cFleet, c35)) + (N2040 - N2035) * ease(lin(T, c40, cBnE)));
  const draw = (c: CanvasRenderingContext2D) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, 1920, 1080);
    if (S < 3) floorGrid(c, P, -12 * 310, 12 * 310, -2000, 22 * 280, 310, 0.12 * (1 - lin(S, 1.5, 3)));
    const items: {x: number; y: number; col: string; a: number; d: number}[] = [];
    STOCK.forEach(([x, y]) => items.push({x, y, col: YELLOW, a: 1, d: 0}));
    items.push({x: HUM[0], y: HUM[1], col: MINT, a: 1, d: 0});
    for (let i = 0; i < n; i++) items.push({x: GROWTH[i][0], y: GROWTH[i][1], col: MINT, a: 1, d: 0});
    for (const it of items) it.d = P(it.x, it.y, 0)[2];
    items.sort((a, b) => b.d - a.d);
    for (const it of items) stadiumAt(c, P, cam.f, it.x, it.y, it.col, it.a, Math.max(0.35, Math.min(1, 1.25 - it.d / (4200 * S))));
  };
  return <AbsoluteFill style={{background: '#000'}}>
    <Canvas draw={draw} deps={[T]} />
    <TitleA t="Robots at work" sub="1 stadium = 60,000 robots · simulation from today" a={1} />
    <L x={1520} y={200} t="today: more than 5 million" a={1 - fadeIn(T, c30, 0.4)} size={26} c={YELLOW} />
    <L x={1520} y={200} t="2035 · about 30 million" a={fadeIn(T, c30) * (1 - fadeIn(T, c40, 0.4))} size={30} c={MINT} />
    <L x={1520} y={242} t="about 500 stadiums" a={fadeIn(T, c30 + 0.3) * (1 - fadeIn(T, c40, 0.4))} size={22} mono c={WHITE} />
    <L x={1520} y={200} t="2040" a={fadeIn(T, c40)} size={30} c={MINT} />
    <L x={1520} y={240} t="nearly 1.5 billion" a={fadeIn(T, cBn)} size={30} c={MINT} />
    <L x={1520} y={288} t="about 24,700 stadiums" a={fadeIn(T, cBnE)} size={22} mono c={WHITE} />
    <L x={1520} y={318} t="yellow: the robots at work today" a={fadeIn(T, cBnE + 0.4)} size={20} mono c={YELLOW} />
    <PhysBars T={T} x={110} y={780} />
    <Cap t={'simulation (v5, typical good run), all robots, 1 Jan: 28.6 million in 2035 (≈477 stadiums), 1,482 million in 2040 (≈24,700) · today: IFR World Robotics 2026, 5.08 million industrial robots (end 2025) + about 60,000 humanoids · 60,000 robots a stadium'} />
  </AbsoluteFill>;
};

const SHOTS: Shot[] = [...OPEN_SHOTS, ['A1 robots today', T_MORE, A1Robots], ...L31_SHOTS, ['A1 fleet', T_SIM, A1Sim]];
export const A1Full: React.FC = () => <Cut shots={SHOTS} />;
export {MIST};
