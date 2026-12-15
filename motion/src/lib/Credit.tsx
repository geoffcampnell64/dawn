// v8 credits (Geoff, 15 Dec, option B of docs/v8/credits_audit.md): on-screen credits much more subtle.
// Geoff (later, 15 Dec): "the on-screen credits could have a little bit of a gray background behind them as long as they're in the
// bottom left corner. I still want it to be subtle": the bottom-left <Credit> gets a faint dark plate (55 % black, times the 60 % line
// opacity, so about a third), small padding; the in-place data and paper sources keep no box.
// - Picture credits that stay on screen (photos, clips, agency pictures: "NASA", "DoD photo", "NIH" ...) go in <Credit>:
//   bottom-left (left 64, bottom 40), one line, IBM Plex Mono 15 px at 60 %, a soft text shadow, no box. maxWidth 760, so it
//   ends by about x 830, clear of the YouTube timestamp and controls in the bottom right.
// - Data and paper sources stay where they are (chart footer, top-left, top-right) but take the same faint type: SOURCE_TYPE.
// - Every credit goes through onScreen() (credits.ts): Pixabay, "generated still" and licence credits never reach the screen.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {F_MACHINE, FPS} from './theme';
import {onScreen} from '../credits';

export const CREDIT = {left: 56, bottom: 36, bg: 'rgba(14,14,14,0.55)', pad: '3px 9px 4px 8px', radius: 3, maxWidth: 760, size: 15, opacity: 0.6, color: '#E9E3D9', fadeSec: 0.4,
  shadow: '0 1px 2px rgba(0,0,0,0.8), 0 0 8px rgba(0,0,0,0.45)'};
// the kept data and paper source lines: same faint small type, in place
export const SOURCE_TYPE = {fontFamily: F_MACHINE, fontSize: 16, opacity: CREDIT.opacity, textShadow: CREDIT.shadow};
// v8 (Geoff 15 Dec, paper survey B03/B17 leftovers): a source line that has to sit over a white page gets the bottom-left credit's
// faint dark plate. Over white the credit's own plate (55 % times the 60 % line opacity) reads as light grey under light type, so
// here the plate's alpha is its own (not times the text's) and the type stays at SOURCE_TYPE's 60 %. `a` = 0-1 (the caller's fade).
export const SOURCE_PLATE = (a: number): React.CSSProperties => ({background: `rgba(14,12,10,${(0.74 * a).toFixed(3)})`, padding: CREDIT.pad, borderRadius: CREDIT.radius});
// sources arrive at 60 % and recede to 45 % 3.5-4.5 s after they first appear (E1, gentler now that they start faint)
export const SOURCE_RECEDE = (sec: number) => 1 - 0.25 * (sec <= 3.5 ? 0 : sec >= 4.5 ? 1 : (sec - 3.5) * (sec - 3.5) * (3 - 2 * (sec - 3.5)));

// `since`: seconds since the line first appeared (default: the Sequence's clock); `o`: the caller's own fade
export const Credit: React.FC<{t: string; o?: number; since?: number}> = ({t, o = 1, since}) => {
  const f = useCurrentFrame(), s = since ?? f / FPS, txt = onScreen(t);
  const k = Math.max(0, Math.min(1, s / CREDIT.fadeSec));
  if (!txt || o <= 0) return null;
  return <div style={{position: 'absolute', left: CREDIT.left, bottom: CREDIT.bottom, maxWidth: CREDIT.maxWidth, whiteSpace: 'nowrap', overflow: 'hidden',
    textOverflow: 'ellipsis', fontFamily: F_MACHINE, fontSize: CREDIT.size, lineHeight: 1.3, letterSpacing: '0.02em', color: CREDIT.color,
    opacity: CREDIT.opacity * o * k, textShadow: CREDIT.shadow, background: CREDIT.bg, padding: CREDIT.pad, borderRadius: CREDIT.radius}}>{txt}</div>;
};
