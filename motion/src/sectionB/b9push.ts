// Review 5 N5 (11 Dec): B9 -> B10 is ONE continuous push into the network inside the teal carpet. The push starts in the last
// PUSH_LEAD seconds of B8-cubes (sectionA/CubesB8.tsx: the carpet and its labels fade, the network stays) and carries on, with the
// same position, scale and speed, into the Crowd's first beat (Crowd.tsx), where it snaps into the minds' row on "because".
// u27 = seconds from the start of L27 on the Part One timeline (negative inside B8).
import {FPS} from '../lib/theme';
import {cue, lineStart, lin, smooth} from './kit';

export const PUSH_LEAD = 1.3;                                       // seconds of the push inside B8 (over "doing it now.")
export const PUSH_Z = 3.4;                                          // total scale-up by "because"
const B_START = lineStart('L19'), L27 = lineStart('L27');
/** the Crowd's own u (seconds from L27) on its first frame: its Sequence starts on a whole frame */
export const U0 = B_START + Math.round((L27 - B_START) * FPS) / FPS - L27;
export const BECAUSE = cue('L27', 'because') - L27;
export const pushE = (u27: number) => smooth(lin(u27, -PUSH_LEAD, BECAUSE));
/** the carpet and its labels: gone by the end of B8 */
export const carpetFade = (u27: number) => smooth(lin(u27, -PUSH_LEAD, U0 - 0.1));
/** where a point p of B9's last frame sits at push e (face centre (fx, fy) slides to the frame centre while scaling) */
export const pushMap = (e: number, fx: number, fy: number, W: number, H: number) => {
  const z = Math.exp(Math.log(PUSH_Z) * e), cx = fx + (W / 2 - fx) * e, cy = fy + (H / 2 - fy) * e;
  return {z, cx, cy, P: (p: number[]) => [cx + (p[0] - fx) * z, cy + (p[1] - fy) * z]};
};
