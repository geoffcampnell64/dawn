// P7-006a · L135 "Their systems would also hold a record of what nearly everyone has said and where they go, and a government that
// seized that record would need little else to run a digital dictatorship."
// 14 Dec notes #12 (D9, Geoff: A, the real archive, into B, the coded record): the stock control room is gone. One shot, cut on the words:
//   "hold a record of what nearly everyone has said"  a REAL photograph: the Stasi Records Archive, Berlin (the "Kupferkessel" stack
//        room, Haus 8 of the former Ministry for State Security; Maximilian Schönherr, Commons, CC BY-SA 4.0, a pinhole view taken from
//        his 360-degree photo: tools/edit/p7_archive_media.py), a slow push down the aisle between the shelved files
//   "and where they go"  the archive's vertical lines (its shelf uprights, measured on the photo: data/archive_lines.json) light up
//        cool, then unravel into the film's record map: a city where every person (ember) leaves a trace the systems keep (cool),
//        hundreds of them and moving. The old record was paper, part of a country, one building; this one is everyone, live.
//   "a government that seized that record"  every trace bends toward one point and runs into a single cool node: one owner. What
//        they say and where they go flows along the traces into it.
//   "digital dictatorship"  everything except the traces goes dark (the streets, the blocks, the people themselves).
// Not a cartoon: no cameras, no screens, no men in a dark room. Machine = cool (the traces, the node), people = ember.
import React, {useMemo} from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import arch from './data/archive_lines.json';
import {CapShade, Caption, EMB, H, W, cue, drift, fade, hash, lerp, smooth, twos, u01, useCanvas, useT} from './kit';

const COOL = '#3FA7C9', COOL_HI = '#A6CFDD';
const BLOCK = 96, NX = 30, NY = 20, NP = 420, Q = 18;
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
// the city on screen: centred at (CXM, CYM), zoom KM, turned by ROT
const CXM = 900, CYM = 540, KM = 0.62, ROT = -0.21;
const toScreen = (p: [number, number]): [number, number] => { const c = Math.cos(ROT), s = Math.sin(ROT); return [CXM + (p[0] * c - p[1] * s) * KM, CYM + (p[0] * s + p[1] * c) * KM]; };
const NODE: [number, number] = [1500, 470];                                // the one owner
// the archive's verticals (shelf uprights and the end panels' joints), normalised to the photo (= the frame: 16:9 cover)
const VERT = (arch as {lines: number[][]}).lines;
const VP: [number, number] = [0.548, 0.5];                                 // the aisle's vanishing point (push origin)

export const RecordMap: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({hold: cue('L135', 'hold'), where: cue('L135', 'where'), go: cue('L135', 'go', 1, true), gov: cue('L135', 'government'),
    seized: cue('L135', 'seized'), rec2: cue('L135', 'record', 2, true), digital: cue('L135', 'digital'), dict: cue('L135', 'dictatorship', 1, true)}), []);
  // the photo: a slow linear push down the aisle (about 1.2 %/s), held to the end of "said"
  const kP = lerp(1.0, 1.06, u01(t, at, C.go + 0.6));
  const glow = fade(twos(t - at) + at, C.where - 0.35, C.where + 0.35);     // the uprights light (drawn on twos)
  const photoO = 1 - 0.75 * fade(t, C.where - 0.2, C.go) - 0.25 * fade(t, C.go - 0.1, C.go + 0.6);
  const unravel = u01(t, C.go - 0.35, C.gov - 0.05);                         // verticals -> traces (staggered per trace)
  const city = fade(t, C.go - 0.1, C.go + 0.9) * (1 - fade(t, C.digital - 0.25, C.dict - 0.1));
  const conv = drift(u01(t, C.gov - 0.1, C.rec2 + 0.25));                    // every trace bends into the node
  const dark = fade(t, C.digital - 0.25, C.dict - 0.1);
  const canvas = useCanvas((ctx) => {
    const tt = t - at;
    // the city: streets and blocks (faint), from "where they go"
    if (city > 0.005) {
      ctx.save(); ctx.globalAlpha = city; ctx.translate(CXM, CYM); ctx.rotate(ROT); ctx.scale(KM, KM);
      ctx.strokeStyle = '#1E2B36';
      for (let i = -NX / 2; i <= NX / 2; i++) { ctx.lineWidth = (i % 4 ? 1.2 : 3) / KM; ctx.beginPath(); ctx.moveTo(i * BLOCK, (-NY / 2) * BLOCK); ctx.lineTo(i * BLOCK, (NY / 2) * BLOCK); ctx.stroke(); }
      for (let j = -NY / 2; j <= NY / 2; j++) { ctx.lineWidth = (j % 4 ? 1.2 : 3) / KM; ctx.beginPath(); ctx.moveTo((-NX / 2) * BLOCK, j * BLOCK); ctx.lineTo((NX / 2) * BLOCK, j * BLOCK); ctx.stroke(); }
      ctx.fillStyle = '#0D151C';
      for (let i = -NX / 2; i < NX / 2; i++) for (let j = -NY / 2; j < NY / 2; j++) if (hash(i * 7 + 99, j) < 0.8) ctx.fillRect(i * BLOCK + 10, j * BLOCK + 10, BLOCK - 20, BLOCK - 20);
      ctx.restore();
    }
    // the archive's verticals in lines of light (photo coordinates under the same push)
    const vx = (x: number) => (VP[0] + (x - VP[0]) * kP) * W, vy = (y: number) => (VP[1] + (y - VP[1]) * kP) * H;
    if (glow > 0 && unravel < 1) {
      ctx.strokeStyle = COOL_HI; ctx.lineCap = 'round';
      VERT.forEach(([x1, y1, x2, y2], k) => { const grow = Math.min(1, glow * 1.4 - (k % 4) * 0.08);
        if (grow <= 0) return; ctx.globalAlpha = (1 - unravel) * 0.95; ctx.lineWidth = 3.5; ctx.shadowColor = COOL; ctx.shadowBlur = 14;
        ctx.beginPath(); ctx.moveTo(vx(x2), vy(y2)); ctx.lineTo(vx(lerp(x2, x1, grow)), vy(lerp(y2, y1, grow))); ctx.stroke(); });
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    }
    // the traces: each person's last Q positions; born on an archive vertical, unravelled into the city, then bent into the node
    if (unravel > 0) {
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      const pts: [number, number][] = new Array(Q + 1);
      for (let i = 0; i < NP; i++) {
        const ui = smooth(u01(unravel, hash(i, 41) * 0.55, hash(i, 41) * 0.55 + 0.45)); if (ui <= 0) continue;
        const [x1, y1, x2, y2] = VERT[i % VERT.length], jx = (hash(i, 42) - 0.5) * 0.006;
        for (let q = 0; q <= Q; q++) {
          const c = toScreen(walk(i, tt - q * 0.33)), f = q / Q;
          const v: [number, number] = [vx(lerp(x2, x1, f) + jx), vy(lerp(y2, y1, f))];
          let x = lerp(v[0], c[0], ui), y = lerp(v[1], c[1], ui);
          // "seized": the trace bends toward the node, its older end first (the record runs from each person into one place)
          const w = conv * smooth(Math.min(1, f * 1.6 + conv * 0.4));
          x = lerp(x, NODE[0], w); y = lerp(y, NODE[1], w);
          pts[q] = [x, y];
        }
        ctx.strokeStyle = COOL_HI; ctx.lineWidth = 2.2; ctx.globalAlpha = 0.62 * (0.4 + 0.6 * ui) * (1 - 0.15 * dark);
        ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let q = 1; q <= Q; q++) ctx.lineTo(pts[q][0], pts[q][1]); ctx.stroke();
        // what they say and where they go, flowing along the trace into the node once it is seized
        if (conv > 0.05 && i % 3 === 0) { const ph = ((tt * 0.9 + hash(i, 43)) % 1) * Q, q0 = Math.floor(ph), fr = ph - q0;
          const px = lerp(pts[q0][0], pts[Math.min(Q, q0 + 1)][0], fr), py = lerp(pts[q0][1], pts[Math.min(Q, q0 + 1)][1], fr);
          ctx.globalAlpha = conv; ctx.fillStyle = COOL_HI; ctx.fillRect(px - 2.5, py - 2.5, 5, 5); }
        // the person (ember), at the trace's head: gone dark at the end like everything that is not the record
        ctx.globalAlpha = ui * (1 - dark); ctx.fillStyle = EMB.hot; ctx.fillRect(pts[0][0] - 4.5, pts[0][1] - 4.5, 9, 9);
      }
      ctx.globalAlpha = 1;
    }
    // the node: one owner
    if (conv > 0) {
      const r = 7 + 9 * conv, g = ctx.createRadialGradient(NODE[0], NODE[1], 0, NODE[0], NODE[1], r * 5);
      g.addColorStop(0, `rgba(166,207,221,${0.55 * conv})`); g.addColorStop(1, 'rgba(166,207,221,0)');
      ctx.fillStyle = g; ctx.fillRect(NODE[0] - r * 5, NODE[1] - r * 5, r * 10, r * 10);
      ctx.fillStyle = '#E4F2F7'; ctx.globalAlpha = conv; ctx.beginPath(); ctx.arc(NODE[0], NODE[1], r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    }
  }, [t], '');
  const credit = fade(t, at + 0.2, at + 0.7) * (1 - fade(t, C.go, C.go + 0.5));
  return <AbsoluteFill style={{background: '#05090D', overflow: 'hidden'}}>
    <AbsoluteFill style={{opacity: photoO}}>
      <Img src={staticFile('p7/stasi_archive.jpg')} style={{position: 'absolute', inset: 0, width: W, height: H, objectFit: 'cover',
        transformOrigin: `${VP[0] * 100}% ${VP[1] * 100}%`, transform: `scale(${kP})`}} />
      <CapShade />
    </AbsoluteFill>
    {canvas}
    <div style={{position: 'absolute', left: 110, top: 136, fontFamily: '"IBM Plex Mono", monospace', fontSize: 22, color: '#E8DCCB', opacity: credit,
      textShadow: '0 1px 3px rgba(0,0,0,0.95)'}}>Stasi archive, Berlin</div>
    <Caption t="The Stasi Records Archive, Berlin-Lichtenberg: the files of East Germany's secret police (Maximilian Schönherr, Wikimedia Commons, CC BY-SA 4.0; a view from his 360° photograph)"
      o={credit} since={t - at - 0.2} plate />
  </AbsoluteFill>;
};
