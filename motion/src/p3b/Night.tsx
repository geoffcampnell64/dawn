// L77 "They're also there at three in the morning, in any language, when a child's fever won't come down."
// Generated still (no people; reality brief in docs/reality_briefs_overnight.md): a bedside at 3 a.m. The phone's screen is drawn
// in code and mapped onto the photographed screen by a homography, so it moves with the slow push. The answer arrives in
// Swahili, then Hindi, then Spanish.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {F_NARRATOR, FPS, easeInOut} from '../lib/theme';
import {fade, useS} from './kit';

// screen corners in the 2560 x 1440 still: top-left, top-right, bottom-right, bottom-left (the notch is on the top edge).
// 14 Dec notes (item 13): refitted. The old hand-set quad sat 14 px high at TL (on the bezel) and 10 px low at BR, so 11 % of the real
// white screen showed along the left edge and the top. Now: lines fitted to the four straight edges of the photographed screen's own
// bright region (threshold 200, middle 60 % of each edge, total least squares), intersected; the quad is grown 3 px outward and then
// CLIPPED by the screen's own mask (p3b/night_screen_mask.png: the bright region with its glyph holes filled and its soft edge kept),
// so the overlay covers every screen pixel, follows the rounded corners, leaves the real notch showing and never reaches the bezel.
const Q_FIT: [number, number][] = [[1317.0, 835.9], [1504.7, 765.5], [1798.0, 960.3], [1601.8, 1046.7]];
const grow = (q: [number, number][], d: number): [number, number][] => {
  const cx = q.reduce((a, p) => a + p[0], 0) / 4, cy = q.reduce((a, p) => a + p[1], 0) / 4;
  return q.map(([x, y]) => { const l = Math.hypot(x - cx, y - cy); return [x + (x - cx) / l * d, y + (y - cy) / l * d]; });
};
const MASK = {x: 1290, y: 740, w: 530, h: 330};                            // night_screen_mask.png covers this box of the still
const Q: [number, number][] = grow(Q_FIT, 3).map(([x, y]) => [x - MASK.x, y - MASK.y]);
const SW = 390, SH = 800;                                                  // the screen's own drawing size (portrait)
// homography that maps (0,0),(SW,0),(SW,SH),(0,SH) onto Q, as a CSS matrix3d
const matrix3d = (q: [number, number][]) => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / det, h = (dx1 * sy - sx * dy1) / det;
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3, c = x0, d = y1 - y0 + g * y1, e = y3 - y0 + h * y3, f = y0;
  // unit square -> quad; then scale the screen size down to the unit square
  const m = [a / SW, d / SW, 0, g / SW, b / SH, e / SH, 0, h / SH, 0, 0, 1, 0, c, f, 0, 1];
  return `matrix3d(${m.join(',')})`;
};
const MSG = [
  {at: 84.1, lang: 'Kiswahili', t: 'Niko hapa. Niambie mtoto wako anaendeleaje.'},
  {at: 84.9, lang: 'हिन्दी', t: 'मैं यहाँ हूँ। बताइए, बच्चे की तबीयत कैसी है?'},
  {at: 85.8, lang: 'Español', t: 'Estoy aquí. Cuéntame cómo está tu hijo.'},
];
// Review 5 N39: the parent's message (warm) with the reading, before the replies
const ASK = {at: 83.6, t: '39.4 °C since last night. It won\'t come down.'};
const FONT = `${F_NARRATOR}, "Noto Sans Devanagari", "Nirmala UI", "FreeSans", sans-serif`;

export const Night: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame(), {durationInFrames} = useVideoConfig(), s = useS(), u = easeInOut(f / Math.max(1, durationInFrames - 1));
  const k = 1.02 + 0.55 * u;                                                // 2560-wide still shown at 1920: push from 1.04x toward the phone
  const ox = 1530, oy = 905;                                                // push origin: the phone
  return <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 2560, height: 1440, transformOrigin: `${ox}px ${oy}px`,
      transform: `translate(${960 - ox}px, ${540 - oy}px) scale(${k})`}}>
      <Img src={staticFile('p3b/night.png')} style={{width: 2560, height: 1440, filter: 'brightness(0.92) contrast(1.06)'}} />
      <div style={{position: 'absolute', left: MASK.x, top: MASK.y, width: MASK.w, height: MASK.h, WebkitMaskImage: `url(${staticFile('p3b/night_screen_mask.png')})`,
        maskImage: `url(${staticFile('p3b/night_screen_mask.png')})`, WebkitMaskSize: '100% 100%', maskSize: '100% 100%'}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: SW, height: SH, transformOrigin: '0 0', transform: matrix3d(Q), background: '#F4F2EE',
          overflow: 'hidden', fontFamily: FONT, color: '#16181C'}}>
          <div style={{position: 'absolute', left: 30, top: 22, fontSize: 22, fontWeight: 600}}>03:12</div>
          <div style={{position: 'absolute', left: 30, top: 62, fontSize: 26, fontWeight: 600}}>Consult</div>
          <div style={{position: 'absolute', right: 26, top: 112, width: 260, padding: '12px 16px', borderRadius: 18, background: '#F6D9C6', fontSize: 26, lineHeight: 1.25, opacity: fade(s, ASK.at, ASK.at + 0.25)}}>{ASK.t}</div>
          {MSG.map((m, i) => { const o = fade(s, m.at, m.at + 0.25);
            return <div key={i} style={{position: 'absolute', left: 26, right: 26, top: 290 + i * 168, opacity: o, transform: `translateY(${(1 - o) * 14}px)`}}>
              <div style={{fontSize: 18, color: '#6B7079', marginBottom: 8}}>{m.lang}</div>
              <div style={{fontSize: 26, lineHeight: 1.25, background: '#E3E6EA', borderRadius: 18, padding: '14px 18px'}}>{m.t}</div>
            </div>; })}
        </div>
      </div>
    </div>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 62% 62%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.45) 100%)'}} />
  </AbsoluteFill>;
};
