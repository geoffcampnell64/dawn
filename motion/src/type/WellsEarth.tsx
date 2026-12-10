// P1-001 + P1-002 as ONE shot (9 Dec): the Wells passage over the dawn limb, then the same camera drifts round to the
// night side's city lights as the narration begins. The type never moves: the rest of the passage fades out in place,
// the first line stays exactly where it was, the attribution sits small above the quote.
// v10 (Geoff, review 3: "the Earth continuously moving starting from nothing, gradually ramping up, instead of holding
// throughout the whole quote ... the key bit of the quote become bold gradually before the text fades away; the text fade away
// gradually with it, with a shine"). v09 did both too faintly to see (a 1.7 px stroke; a spin foreshortened into the limb).
//   The planet: ONE camera move from frame 0. Its speed eases up from stillness (smoothstep in velocity, so no jolt) over RAMP
//   seconds to a constant, slow rate that is still running at the cut; there is no hold and no settle. Same path and end
//   framing as v09 (dawn limb -> the night side over the Mediterranean, lon 22, sun 150).
//   The quote (Inter Tight Variable, a real weight axis, so the bolding is continuous): the key line sits on its own line, so it
//   can widen as it bolds without reflowing the passage.
//     0.2-1.0  the passage fades in (Light 300)
//     2.4-5.4  the key line bolds 300 -> 620 and lifts a little in tone, slowly enough to watch
//     5.3-6.9  one light sweep crosses it left to right (a crisp highlight + a soft warm halo, clipped to the letters)
//     5.9-8.5  the rest dissolves word by word in reading order, draining away from the key line (each word over 1.2 s)
//     8.5-dur  the key line holds alone (the narration steps on it at 9.0 s), then fades with the attribution over the last 0.9 s
import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import '@fontsource-variable/inter-tight';
import {Earth} from '../earth/Earth';
import {FPS} from '../lib/theme';

const KEEP = 'All this world is heavy with the promise of greater things';
const REST = 'and a day will come, one day in the unending succession of days, when beings, beings who are now latent in our thoughts … shall stand upon this earth as one stands upon a footstool, and shall laugh and reach out their hands amidst the stars.';
const WORDS = REST.split(' ');
const F = '"Inter Tight Variable", "Inter Tight", "Helvetica Neue", Helvetica, Arial, sans-serif';
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const sine = Easing.inOut(Easing.sin);
const k01 = (s: number, a: number, b: number, e = sine) => e(interpolate(s, [a, b], [0, 1], clamp));
const mix = (a: number[], b: number[], u: number) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], u))).join(',')})`;

// the camera move's progress 0..1: velocity is a smoothstep from 0 (frame 0) to V at RAMP, then constant V to the cut
const RAMP = 4.0;
const move = (s: number, dur: number) => {
  const V = 1 / (dur - RAMP / 2), x = Math.max(0, s / RAMP);
  return x < 1 ? V * RAMP * (x ** 3 - x ** 4 / 2) : V * (RAMP / 2 + (s - RAMP));
};

const T = {bold: [2.4, 5.4], shine: [5.3, 6.9], rest0: 5.9, rest1: 7.3, restFade: 1.2, out: 0.9};
const W0 = 300, W1 = 620;
const BASE = [226, 220, 212], LIFT = [236, 230, 222], LIT = [250, 246, 240];   // the light leaves the line a touch brighter

export const WellsEarth: React.FC = () => {
  const f = useCurrentFrame(), s = f / FPS, {durationInFrames} = useVideoConfig(), dur = durationInFrames / FPS;
  const inA = interpolate(s, [0.2, 1.0], [0, 1], clamp);
  const lineA = (1 - k01(s, dur - T.out, dur)) * inA;
  const bold = k01(s, T.bold[0], T.bold[1]);
  const wght = lerp(W0, W1, bold);
  // the sweep: band centre runs -25% -> 125% of the line; its strength rises and falls with it
  const sh = k01(s, T.shine[0], T.shine[1]);
  const p = lerp(-25, 125, sh), shA = Math.sin(Math.PI * Math.min(1, Math.max(0, (s - T.shine[0]) / (T.shine[1] - T.shine[0]))));
  const band = (c: string, w: number) => `linear-gradient(100deg, transparent ${p - w}%, ${c} ${p}%, transparent ${p + w}%)`;
  const after = k01(s, (T.shine[0] + T.shine[1]) / 2, T.shine[1] + 0.4);
  const c1 = BASE.map((v, i) => lerp(v, LIFT[i], bold)), keepC = mix(c1, LIT, after);
  const glowA = 0.1 * k01(s, T.shine[0] + 0.6, T.shine[1] + 0.6);   // the line keeps a faint warmth after the light has passed
  const wordA = (i: number) => {
    const t0 = lerp(T.rest0, T.rest1, i / (WORDS.length - 1));
    return 1 - k01(s, t0, t0 + T.restFade);
  };
  const u = Math.min(1, move(s, dur));
  const keepStyle: React.CSSProperties = {fontWeight: wght, whiteSpace: 'nowrap'};
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Earth lat={lerp(0, 28, u)} lon={lerp(0, 22, u)} alt={lerp(0.6, 0.32, u)} pitch={lerp(53, 56, u)} heading={lerp(90, 10, u)}
        decl={lerp(0, -20, u)} sunLon={lerp(146, 150, u)} dLon={0} dSun={0} grade={lerp(0, 0.15, u)} dawn={1.4} lights={1} />
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
        <div style={{width: 1240, transform: 'translateY(-70px)'}}>
          <p style={{fontFamily: F, fontWeight: 400, fontSize: 26, letterSpacing: '0.04em', color: '#B9B2A8', margin: '0 0 22px 0', opacity: lineA}}>H. G. Wells, 1902</p>
          <p style={{fontFamily: F, fontWeight: W0, fontSize: 40, lineHeight: 1.42, letterSpacing: '-0.005em', color: `rgb(${BASE.join(',')})`, margin: 0, opacity: lineA}}>
            <span style={{position: 'relative', display: 'inline-block'}}>
              <span style={{...keepStyle, color: keepC,
                textShadow: glowA > 0 ? `0 0 18px rgba(255,236,210,${glowA})` : undefined}}>{KEEP}</span>
              {shA > 0.001 && <>
                {/* the halo: the same band, blurred, warm */}
                <span aria-hidden style={{...keepStyle, position: 'absolute', left: 0, top: 0, color: 'transparent', backgroundImage: band(`rgba(255,226,186,${0.75 * shA})`, 16),
                  WebkitBackgroundClip: 'text', backgroundClip: 'text', filter: 'blur(7px)'}}>{KEEP}</span>
                {/* the highlight: crisp, clipped to the letters */}
                <span aria-hidden style={{...keepStyle, position: 'absolute', left: 0, top: 0, color: 'transparent', backgroundImage: band(`rgba(255,251,242,${shA})`, 9),
                  WebkitBackgroundClip: 'text', backgroundClip: 'text'}}>{KEEP}</span>
              </>}
            </span>
            <span style={{opacity: wordA(0)}}>,</span>
            <br />
            {WORDS.map((w, i) => <span key={i} style={{opacity: wordA(i)}}>{w}{i < WORDS.length - 1 ? ' ' : ''}</span>)}
          </p>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
