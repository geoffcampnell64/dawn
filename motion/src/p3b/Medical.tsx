// P3B medical imaging, real (Geoff 14 Dec: the code-drawn angiogram, head CT and dot body were "false renderings").
// Media: tools/edit/p3b_medical_media.py -> public/p3b/med/ (originals in assets/stills/medical/, credits in the video description,
// docs/description_credits.md; never on screen beyond the short source line every P3B shot carries).
//   HeartStrokeReal  L81 "Heart disease and stroke are the biggest killers, taking about sixteen million lives a year, and much of
//                    that traces back to high blood pressure": a real coronary angiogram with a narrowed artery, then on "stroke" a
//                    real head CT of an ischaemic stroke; each pushes slowly toward its lesion, a thin ring finds it. Labels,
//                    counts and beats as in Review6 HeartStroke (the code-drawn version, still reachable with heart="old").
//   BodyReal         L87 "Therapies like it entered human trials in 2026, starting with eye disease, and whole-body rejuvenation
//                    trials follow in the mid-2030s": the real fundus photo (NEI) shrinks into the eye of a whole-body image; on
//                    "whole-body" the reset runs from that eye through the body (a geodesic wave: down the neck, arms, legs), the
//                    image's grade turning from "aged" (dim, warm-grey, thin bone) to "young" (clean, cool-white, dense bone).
//                    Options a/b/c (docs: review/p3b_medical/notes.md); the dot body stays reachable with body="old".
import React from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile} from 'remotion';
import {F_MACHINE, F_NARRATOR} from '../lib/theme';
import {EMBER, Head, Lab, MIST, PAPER, ForecastTag, SimTag, Source, fade, smooth, snap, u01, useS} from './kit';
import {w} from './time';
import meta from '../../public/p3b/med/meta.json';

export type BodyOpt = 'old' | 'a' | 'b' | 'c';
export const MedFlags = React.createContext<{heart: 'old' | 'real'; body: BodyOpt}>({heart: 'real', body: 'b'});

const COOL = '#9FE8FF';                                               // as Review6 (the rail's forecast colour)
type BodyMeta = {w: number; h: number; eye: [number, number]; dmax: number; src: string};
const M = meta as unknown as Record<string, BodyMeta & Record<string, unknown>>;

// ---------------------------------------------------------------- image data, loaded once per file
const cache: Record<string, Promise<ImageData>> = {};
const loadData = (file: string) => cache[file] ??= new Promise<ImageData>((ok, bad) => {
  const im = new Image(); im.crossOrigin = 'anonymous';
  im.onload = () => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext('2d', {willReadFrequently: true})!; x.drawImage(im, 0, 0); ok(x.getImageData(0, 0, c.width, c.height)); };
  im.onerror = () => bad(new Error('p3b/Medical: cannot load ' + file)); im.src = staticFile(file);
});
const useData = (files: string[]) => {
  const [h] = React.useState(() => delayRender('p3b med ' + files.join(',')));
  const [d, setD] = React.useState<ImageData[] | null>(null);
  React.useEffect(() => { Promise.all(files.map(loadData)).then((x) => { setD(x); continueRender(h); }); }, []); // eslint-disable-line
  return d;
};

// ---------------------------------------------------------------- the wave body
// aged + young grades of one image, a wave map (R,G = 16-bit geodesic distance from the eye, B = silhouette). r = the reset front
// (px of the image), eyeR = the eye's own lit spot before the wave. The front carries a thin cool glow that rides the tissue.
const GLOW = [0.56, 0.89, 1.0];
export const WaveBody: React.FC<{opt: 'a' | 'b' | 'c'; r: number; eyeR: number; glow: number}> = ({opt, r, eyeR, glow}) => {
  const m = M[`body_${opt}`], d = useData([`p3b/med/body_${opt}_aged.png`, `p3b/med/body_${opt}_young.png`, `p3b/med/body_${opt}_wave.png`]);
  const ref = React.useRef<HTMLCanvasElement>(null);
  React.useLayoutEffect(() => {
    if (!d || !ref.current) return;
    const [A, Y, Wv] = d, ctx = ref.current.getContext('2d')!, out = ctx.createImageData(m.w, m.h), o = out.data, a = A.data, y = Y.data, wv = Wv.data;
    const E = 70, GW = 22, R = Math.max(r, 0), dm = m.dmax / 65535;
    for (let i = 0; i < o.length; i += 4) {
      const dist = (wv[i] * 256 + wv[i + 1]) * dm, sil = wv[i + 2] / 255;
      let k = smooth((R + E / 2 - dist) / E);                                  // 1 behind the front
      const ke = eyeR > 0 ? smooth((eyeR - dist) / 16) : 0; if (ke > k) k = ke;
      const g = glow * sil * Math.exp(-(((dist - R) / GW) ** 2)), lum = (y[i] + y[i + 1] + y[i + 2]) / 765;
      const gl = g * (0.1 + 0.6 * lum) * 255;
      o[i] = a[i] + (y[i] - a[i]) * k + gl * GLOW[0]; o[i + 1] = a[i + 1] + (y[i + 1] - a[i + 1]) * k + gl * GLOW[1];
      o[i + 2] = a[i + 2] + (y[i + 2] - a[i + 2]) * k + gl * GLOW[2]; o[i + 3] = 255;
    }
    ctx.putImageData(out, 0, 0);
  }, [d, r, eyeR, glow]); // eslint-disable-line
  return <canvas ref={ref} width={m.w} height={m.h} style={{width: '100%', height: '100%', display: 'block'}} />;
};

// ---------------------------------------------------------------- Body (L87), real imaging
const RAIL: [number, string, string, boolean][] = [[2016, 'old mice, partial reset', 'Ocampo et al., Cell', true], [2020, 'old mice see again', 'Lu et al., Nature', true],
  [2024, 'very old mice live longer', 'Macip et al.', true], [2026, 'first human trial · eye', 'optic nerve', true], [2035, 'whole-body trials', 'mid-2030s · expert forecast', false]];
export const BodyReal: React.FC<{opt: 'a' | 'b' | 'c'}> = ({opt}) => {
  const s = useS(), m = M[`body_${opt}`];
  const BH = 770, BW = BH * m.w / m.h, BX = 1405 - BW / 2, BY = 92;            // the body on screen (feet clear of the subtitle band)
  const k = 1 + 0.025 * u01(s, 242.9, 249.0);                                    // slow push, held on the eye
  const EX = BX + m.eye[0] * BH / m.h, EY = BY + m.eye[1] * BH / m.h;           // the eye on screen (the push's origin)
  const body = fade(s, 242.9, 243.6), eyeOn = fade(s, 243.4, 243.9), photo = 1 - smooth(u01(s, 243.5, 244.3));
  const wv = u01(s, w('L87', 'whole-body') - 0.05, 248.4), r = smooth(wv) * (m.dmax + 80);
  const glow = fade(s, w('L87', 'whole-body') - 0.05, w('L87', 'whole-body') + 0.3) * (1 - fade(s, 248.1, 248.7));
  // the fundus photo flies into the body's eye as the body appears (it is the same eye: the trial starts there)
  const PX = 560, PY = 395, PR = 185, fly = smooth(u01(s, 243.45, 244.3));
  const fx = PX + (EX - PX) * fly, fy = PY + (EY - PY) * fly, fr = PR + (9 - PR) * fly;
  const X0 = 150, X1 = 1180, rx = (y: number) => X0 + ((y - 2014) / (2040 - 2014)) * (X1 - X0), RY = 840;
  return <AbsoluteFill style={{background: '#000'}}>
    <div style={{position: 'absolute', left: BX, top: BY, width: BW, height: BH, transform: `scale(${k})`, transformOrigin: `${EX - BX}px ${EY - BY}px`, opacity: body}}>
      <WaveBody opt={opt} r={r} eyeR={22 * eyeOn * m.h / BH} glow={glow} /></div>
    {/* the eye trial: the real fundus photo (NEI), then it shrinks into the body's eye */}
    <div style={{position: 'absolute', left: fx - fr, top: fy - fr, width: 2 * fr, height: 2 * fr, borderRadius: '50%', overflow: 'hidden',
      opacity: fade(s, 240.1, 240.4) * (1 - fade(s, 244.05, 244.35))}}>
      <Img src={staticFile('p3b/retina.jpg')} style={{position: 'absolute', left: -fr * 0.23, top: -fr * 0.08, width: fr * 2.45, height: fr * 2.14, objectFit: 'cover'}} /></div>
    <Lab x={780} y={280} t="first human trial, 2026" size={36} o={fade(s, 240.6, 241.0) * photo} />
    <Lab x={782} y={330} t="a cell-reset gene therapy for optic-nerve disease" size={20} mono c={MIST} o={fade(s, 240.8, 241.2) * photo} />
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      <circle cx={EX} cy={EY} r={16 + 10 * (1 - snap((s - 243.9) / 0.4))} fill="none" stroke={COOL} strokeWidth={1.5} opacity={eyeOn * (1 - fade(s, 245.6, 246.0))} />
      <line x1={EX + 22} y1={EY - 6} x2={EX + 70} y2={EY - 30} stroke={COOL} strokeWidth={1.2} opacity={eyeOn * (1 - fade(s, 245.6, 246.0))} />
    </svg>
    <Lab x={EX + 78} y={EY - 48} t="eye: first" size={22} mono c={COOL} o={eyeOn * (1 - fade(s, 245.6, 246.0))} />
    <Lab x={BX - 36} y={BY + 400} right t={<>whole body:<br />cells reset younger</>} size={28} c={COOL} o={fade(s, 247.0, 247.5)} />
    {/* the rail: a real timeline, linear years (unchanged from the dot-body version) */}
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, opacity: fade(s, 240.3, 240.8)}}>
      <line x1={X0} x2={rx(2026.92)} y1={RY} y2={RY} stroke={PAPER} strokeOpacity={0.6} strokeWidth={2} />
      <line x1={rx(2026.92)} x2={X1} y1={RY} y2={RY} stroke={COOL} strokeOpacity={0.7} strokeWidth={3.5} strokeDasharray="14 9" />
      {[2015, 2020, 2025, 2030, 2035, 2040].map((y) => <g key={y}><line x1={rx(y)} x2={rx(y)} y1={RY - 8} y2={RY + 8} stroke={MIST} /><text x={rx(y)} y={RY + 40} textAnchor="middle" fill={MIST} fontFamily={F_MACHINE} fontSize={19}>{y}</text></g>)}
      <line x1={rx(2026.92)} x2={rx(2026.92)} y1={RY - 120} y2={RY + 14} stroke={PAPER} strokeOpacity={0.45} />
      {RAIL.map(([y, t1, t2, meas], i) => { const o = meas ? fade(s, 240.4 + i * 0.25, 240.7 + i * 0.25) : fade(s, 245.0, 245.4), x = rx(y), ly = RY - 58 - (i % 4) * 54;
        return <g key={y} opacity={o}><circle cx={x} cy={RY} r={8} fill={meas ? PAPER : '#000'} stroke={meas ? PAPER : COOL} strokeWidth={2.5} />
          <line x1={x} x2={x} y1={RY - 10} y2={ly + 10} stroke={MIST} strokeWidth={1} />
          <text x={x} y={ly - 16} textAnchor="middle" fill={meas ? PAPER : COOL} fontFamily={F_MACHINE} fontSize={19}>{t1}</text>
          <text x={x} y={ly + 4} textAnchor="middle" fill={MIST} fontFamily={F_MACHINE} fontSize={16}>{y === 2035 ? t2 : `${y} · ${t2}`}</text></g>; })}
    </svg>
    <Head t="Resetting cells to a younger state" sub="measured solid · forecast dashed" o={fade(s, 240.2, 240.6) * (1 - photo)} />
    <ForecastTag at={245.0} />   {/* whole-body trials are an expert forecast (decisions_20261214_text.md §3) */}
    <Source t={`Fundus photograph: National Eye Institute, NIH, public domain · ${m.src} · the reset: illustrative`} under />
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- HeartStroke (L81), real imaging
// Each panel is one real image, cropped by the media script to the panel's 4:3 at 2x, the lesion's panel position in meta.json.
// The push is slow (4% over the shot) and anchored on the lesion, so the ring stays on it.
type Panel = {file: string; lesion: [number, number]; r: number; rx?: number; ry?: number; rot?: number; src: string};
const PW = 800, PHt = 600, HX = 110, SX = 1010, PY0 = 170;
const ScanPanel: React.FC<{p: Panel; x: number; o: number; k: number}> = ({p, x, o, k}) =>
  <div style={{position: 'absolute', left: x, top: PY0, width: PW, height: PHt, overflow: 'hidden', opacity: o, background: '#000'}}>
    <Img src={staticFile(p.file)} style={{width: PW, height: PHt, transform: `scale(${k})`, transformOrigin: `${p.lesion[0]}px ${p.lesion[1]}px`}} />
  </div>;
export const HeartStrokeReal: React.FC = () => {
  const s = useS(), H_ = M.heart as unknown as Panel, S_ = M.stroke as unknown as Panel;
  const aO = fade(s, 145.5, 145.85), cO = fade(s, w('L81', 'stroke') - 0.1, w('L81', 'stroke') + 0.25);
  const n = fade(s, w('L81', 'biggest') - 0.1, w('L81', 'biggest') + 0.3), tot = fade(s, w('L81', 'sixteen') - 0.05, w('L81', 'sixteen') + 0.3);
  const bp = fade(s, w('L81', 'high') - 0.1, w('L81', 'high') + 0.3);
  const k1 = 1.0 + 0.06 * smooth(u01(s, 145.5, 154.4)), k2 = 1.0 + 0.06 * smooth(u01(s, w('L81', 'stroke') - 0.1, 154.4));
  const ring = snap((s - 146.0) / 0.4), mark = snap((s - w('L81', 'stroke') - 0.3) / 0.45);
  const [hx, hy] = [HX + H_.lesion[0], PY0 + H_.lesion[1]], [cx, cy] = [SX + S_.lesion[0], PY0 + S_.lesion[1]];
  const crx = (S_.rx ?? S_.r) * k2, cry = (S_.ry ?? S_.r) * k2;
  return <AbsoluteFill style={{background: '#000'}}>
    <ScanPanel p={H_} x={HX} o={aO} k={k1} />
    <ScanPanel p={S_} x={SX} o={cO} k={k2} />
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
      {ring > 0 && <circle cx={hx} cy={hy} r={(H_.r + 20 * (1 - ring)) * k1} fill="none" stroke={EMBER} strokeWidth={2.5} opacity={ring * aO} />}
      {mark > 0 && <ellipse cx={cx} cy={cy} rx={crx + 16 * (1 - mark)} ry={cry + 16 * (1 - mark)} transform={`rotate(${S_.rot ?? 0} ${cx} ${cy})`} fill="none" stroke={EMBER} strokeWidth={2.5} opacity={mark * cO} />}
      <line x1={SX + 222} y1={cy - 6} x2={cx - crx * 0.97} y2={cy - 6} stroke={EMBER} strokeWidth={2} opacity={cO * mark} />
      <rect x={HX} y={PY0} width={PW} height={PHt} fill="none" stroke={`${PAPER}40`} strokeWidth={1.5} opacity={aO} />
      <rect x={SX} y={PY0} width={PW} height={PHt} fill="none" stroke={`${PAPER}40`} strokeWidth={1.5} opacity={cO} />
    </svg>
    <Lab x={HX} y={100} t="Heart disease" size={44} o={aO} />
    <div style={{position: 'absolute', left: hx + (H_.r + 12) * k1, top: hy - 18, padding: '3px 9px', background: 'rgba(0,0,0,0.75)', borderRadius: 4, fontFamily: F_MACHINE, fontSize: 21, color: '#F2A27A', opacity: ring * aO, whiteSpace: 'nowrap'}}>a blocked heart artery</div>
    <Lab x={SX} y={100} t="Stroke" size={44} o={cO} />
    {/* in the CT's own black, left of the head, level with the infarct (the patient's right hemisphere) */}
    <div style={{position: 'absolute', left: SX + 22, top: cy - 36, width: 196, padding: '3px 9px', background: 'rgba(0,0,0,0.75)', borderRadius: 4, fontFamily: F_MACHINE, fontSize: 22, color: EMBER, lineHeight: 1.3,
      opacity: cO * mark}}>brain starved<br />of blood</div>
    <Lab x={HX} y={782} t="9.1 million deaths a year" size={30} c={PAPER} o={n} />
    <Lab x={SX} y={782} t="7.0 million deaths a year" size={30} c={PAPER} o={n} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 818, textAlign: 'center', opacity: tot, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '125%', fontSize: 40, color: PAPER}}>
      16 million a year together: the biggest killers<span style={{fontFamily: F_MACHINE, fontSize: 22, color: EMBER, opacity: bp}}>{'   ·   much of it from high blood pressure'}</span></div>
    <Source t="Real patient images, credits in the description · deaths: WHO Global Health Estimates 2021" />
  </AbsoluteFill>;
};
