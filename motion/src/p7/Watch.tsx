// P7-006a · L135 "Their systems would also hold a record of what nearly everyone has said and where they go, and a government that seized
// that record would need little else to run a digital dictatorship." Batch 4 (Geoff): the Utah data-centre still (a building in a valley)
// is replaced by what reads as government surveillance:
//  RecordMap  "a record of what nearly everyone has said and where they go": a city from above (code); every person (ember) leaves a
//             track the system keeps (cool), and what they say flies into one growing record (illustrative).
//  Control    "a government that seized that record ... a digital dictatorship": a real surveillance control room (Pixabay 99048:
//             operators at a video wall); its two blank (green-screen) monitors keyed out and showing that same record (code underlay).
// Machine = cool (the tracks, the record), people = ember.
import React, {useMemo} from 'react';
import {AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {Caption, EMB, F_MACHINE, FPS, H, Label, MIST, Shade, W, W7, WHITE, cue, fade, hash, lerp, smooth, u01, useCanvas, useT} from './kit';

const COOL = '#3FA7C9', COOL_HI = '#A6CFDD';
const BLOCK = 96, NX = 30, NY = 20, NP = 150;
// person i walks the street grid one block at a time; at each corner hash() picks the next street (never straight back)
const DIRS: [number, number][] = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const walk = (i: number, t: number): [number, number] => {
  const v = 0.55 + hash(i, 3) * 0.6;                                        // blocks per second
  let gx = Math.floor(hash(i, 1) * NX) - NX / 2, gy = Math.floor(hash(i, 2) * NY) - NY / 2, d = Math.floor(hash(i, 4) * 4);
  const s = t * v + hash(i, 5) * 3, n = Math.floor(s);
  for (let k = 0; k < n; k++) {
    gx += DIRS[d][0]; gy += DIRS[d][1];
    const r = hash(i * 31 + k, 9); d = r < 0.5 ? d : r < 0.75 ? (d + 1) % 4 : (d + 3) % 4;
    if (Math.abs(gx) > NX / 2 - 1 || Math.abs(gy) > NY / 2 - 1) d = (d + 2) % 4;   // turn back at the edge of the map
  }
  const f = s - n;
  return [(gx + DIRS[d][0] * f) * BLOCK, (gy + DIRS[d][1] * f) * BLOCK];
};
// the city and its people, centred at (cx, cy), zoom k, turned by rot; `say` = speech glyphs flying to the record at (rx, ry)
export const drawRecord = (ctx: CanvasRenderingContext2D, t: number, k: number, cx: number, cy: number, rot: number, trails: number, say: number, rx: number, ry: number, bright = false) => {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(k, k);
  // streets: hairlines, main avenues a little heavier
  ctx.strokeStyle = bright ? '#3A5570' : '#1E2B36';
  for (let i = -NX / 2; i <= NX / 2; i++) { ctx.lineWidth = (i % 4 ? 1.2 : 3) / k; ctx.beginPath(); ctx.moveTo(i * BLOCK, (-NY / 2) * BLOCK); ctx.lineTo(i * BLOCK, (NY / 2) * BLOCK); ctx.stroke(); }
  for (let j = -NY / 2; j <= NY / 2; j++) { ctx.lineWidth = (j % 4 ? 1.2 : 3) / k; ctx.beginPath(); ctx.moveTo((-NX / 2) * BLOCK, j * BLOCK); ctx.lineTo((NX / 2) * BLOCK, j * BLOCK); ctx.stroke(); }
  // blocks: faint fills (buildings)
  ctx.fillStyle = bright ? '#12202C' : '#0D151C';
  for (let i = -NX / 2; i < NX / 2; i++) for (let j = -NY / 2; j < NY / 2; j++) if (hash(i * 7 + 99, j) < 0.8) ctx.fillRect(i * BLOCK + 10, j * BLOCK + 10, BLOCK - 20, BLOCK - 20);
  // tracks: where each person has been (the system's record, cool)
  if (trails > 0) {
    ctx.strokeStyle = COOL_HI; ctx.lineWidth = 4.5 / k; ctx.globalAlpha = 0.85 * trails; ctx.lineJoin = 'round';
    for (let i = 0; i < NP; i++) { ctx.beginPath(); for (let q = 0; q <= 16; q++) { const p = walk(i, t - q * 0.35 * trails); if (q) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); } ctx.stroke(); }
    ctx.globalAlpha = 1;
  }
  // the people
  ctx.fillStyle = EMB.hot;
  for (let i = 0; i < NP; i++) { const p = walk(i, t); ctx.fillRect(p[0] - 7 / k, p[1] - 7 / k, 14 / k, 14 / k); }
  // tags on a few: the system has them (cool brackets)
  if (trails > 0) {
    ctx.strokeStyle = COOL_HI; ctx.lineWidth = 2 / k; ctx.globalAlpha = trails;
    for (let i = 0; i < NP; i += 7) { const p = walk(i, t), r = 17 / k; ctx.strokeRect(p[0] - r, p[1] - r, 2 * r, 2 * r); }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  // what they say: small cool marks lifting off people and flying to the record (screen space)
  if (say > 0) {
    for (let q = 0; q < 46; q++) {
      const i = Math.floor(hash(q, 21) * NP), per = 1.6, ph = (t + hash(q, 22) * per) % per, u = ph / per, t0 = t - ph;
      const p = walk(i, t0), c = Math.cos(rot), s = Math.sin(rot);
      const sx = cx + (p[0] * c - p[1] * s) * k, sy = cy + (p[0] * s + p[1] * c) * k;
      const e = smooth(u), x = lerp(sx, rx, e), y = lerp(sy, ry, e) - Math.sin(Math.PI * u) * 60;
      ctx.globalAlpha = say * (u < 0.1 ? u / 0.1 : 1) * (1 - 0.6 * e); ctx.fillStyle = COOL_HI;
      ctx.fillRect(x - 15, y - 6, 30, 4); ctx.fillRect(x - 15, y + 3, 20, 4);   // a message: two lines of text
    }
    ctx.globalAlpha = 1;
  }
};

export const RecordMap: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({rec: cue('L135', 'record'), said: cue('L135', 'said'), where: cue('L135', 'where'), go: cue('L135', 'go', 1, true)}), []);
  const said = fade(t, C.rec - 0.2, C.rec + 0.6), go = fade(t, C.said - 0.3, C.where + 0.2);
  const k = lerp(1.0, 0.86, smooth(u01(t, at, W7(40.36))));                 // old at + 5 / 4.7 / 4.8: the build ends on "go", warped
  const RX = 1700, RY = 420;
  const n = Math.round(lerp(0, 4.1e9, smooth(u01(t, C.rec - 0.2, W7(40.06)))));
  const canvas = useCanvas((ctx) => {
    drawRecord(ctx, t - at, k, 860, 560, -0.21, go, said, RX, RY);
    // the record: one column, filling
    ctx.fillStyle = '#0B141C'; ctx.fillRect(RX - 70, 260, 140, 460); ctx.strokeStyle = COOL; ctx.lineWidth = 2; ctx.strokeRect(RX - 70, 260, 140, 460);
    const fill = smooth(u01(t, C.rec - 0.2, W7(40.16)));
    ctx.fillStyle = COOL; ctx.globalAlpha = 0.8;
    for (let r = 0; r < Math.floor(42 * fill); r++) ctx.fillRect(RX - 56, 704 - r * 10.5, 112 * (0.55 + 0.45 * hash(r, 3)), 5);
    ctx.globalAlpha = 1;
  }, [t]);
  return <AbsoluteFill style={{background: '#05090D', opacity: fade(t, at, at + 0.3)}}>{canvas}
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.75) 0px, rgba(0,0,0,0.4) 200px, rgba(0,0,0,0) 290px)'}} />
    <Label t="a record of what nearly everyone says, and where they go" size={34} o={fade(t, C.rec - 0.3, C.rec + 0.3)} />
    <div style={{position: 'absolute', left: RX, top: 736, transform: 'translateX(-50%)', textAlign: 'center', fontFamily: F_MACHINE, fontSize: 20, color: COOL_HI, opacity: said, whiteSpace: 'nowrap'}}>
      the record<br /><span style={{color: MIST}}>{n.toLocaleString('en-GB')} people</span></div>
    <div style={{position: 'absolute', left: 110, top: 128, fontFamily: F_MACHINE, fontSize: 20, opacity: go}}>
      <span style={{color: EMB.hot}}>■ people</span><span style={{color: COOL_HI}}>   — where they went · ▬ what they said</span></div>
    <Caption t="Illustrative: a city from above; every track and message kept by the systems that run it" o={fade(t, at + 0.3, at + 0.8)} since={t - at - 0.3} />
  </AbsoluteFill>;
};

export const Control: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const f = useCurrentFrame();
  const C = useMemo(() => ({gov: cue('L135', 'government'), seized: cue('L135', 'seized'), dict: cue('L135', 'dictatorship')}), []);
  // the underlay shows through the keyed monitors only: the record, tighter (k 1.7), tracks on
  const canvas = useCanvas((ctx) => { drawRecord(ctx, t - at + 6, 1.5, 1150, 560, -0.21, 1, 0, 0, 0, true); }, [t], '#0B1620');
  const k = 1.085 + 0.03 * (f / (5.1 * FPS));
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '52% 48%'}}>
      {canvas}
      <OffthreadVideo src={staticFile('p7/control_room_s24.webm')} transparent muted style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
    </AbsoluteFill>
    <Shade />
    <Label t="seized by a government: a digital dictatorship" size={34} o={fade(t, C.seized - 0.2, C.seized + 0.4)} />
    <Caption t="A surveillance control room (Pixabay 99048, JonnyWhatshisface) · on its monitors: the record, illustrative" o={fade(t, at + 0.2, at + 0.7)} since={t - at - 0.2} plate />
  </AbsoluteFill>;
};
