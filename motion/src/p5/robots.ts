// P5-008 (14 Dec notes, item 5): humanoid robot silhouettes for the production lines, in the film's flat style (fills only, no
// outlines; near limbs are cut from the body by a thin gap of the ground colour). Side view, walking right. The proportions of
// today's machines, no brand marks, no faces:
//   0 tall     a tall slim biped: battery backpack, featureless visor head, slim limbs           (Optimus / Figure class)
//   1 compact  a shorter, compact biped: a big round head with a dark face plate, short thick limbs (G1 class)
//   2 broad    a broad-shouldered industrial biped: deep chest, big shoulder actuators, thick limbs (Apollo / Atlas class)
//   3 bird     a reverse-knee biped: boxy torso, long shins, short arms, a flat head with a light bar (Digit class)
//   4 wheel    a wheeled-base humanoid: a drive base on wheels, a column, torso and two arms       (wheeled mobile manipulators)
// The bipeds walk the way robots do: knees never straight, the hip low and level, short steps, feet flat. The gait is driven by
// the distance walked (`dist`, px), so a stance foot never slides. `size` = a reference height in px; each kind is drawn at its
// own height (`H`) of it. Feet at (x, y).
export type RobotKind = 0 | 1 | 2 | 3 | 4;
export const ROBOT_KINDS = 5;
export type RobotPal = {shell: string; limb: string; far: string; dark: string; glow: string; gap: string};

type Spec = {H: number; thigh: number; shin: number; legW: number; foot: number; step: number; reverse?: boolean; wheel?: boolean;
  pelH: number; pelD: number; waistH: number; waistW: number; chestH: number; chestD: number; neckH: number; headH: number; headW: number; headR: number;
  pack: number; upper: number; fore: number; armW: number; shoulderR: number; face: 'visor' | 'plate' | 'slit' | 'bar'};
// lengths are fractions of the robot's own height
const SPECS: Spec[] = [
  {H: 1.0, thigh: 0.255, shin: 0.25, legW: 0.052, foot: 0.115, step: 0.16, pelH: 0.07, pelD: 0.13, waistH: 0.05, waistW: 0.07, chestH: 0.26, chestD: 0.155,
    neckH: 0.035, headH: 0.13, headW: 0.105, headR: 0.045, pack: 0.055, upper: 0.165, fore: 0.165, armW: 0.042, shoulderR: 0.045, face: 'visor'},
  {H: 0.8, thigh: 0.23, shin: 0.225, legW: 0.068, foot: 0.13, step: 0.15, pelH: 0.08, pelD: 0.16, waistH: 0.04, waistW: 0.09, chestH: 0.24, chestD: 0.19,
    neckH: 0.03, headH: 0.19, headW: 0.17, headR: 0.08, pack: 0, upper: 0.16, fore: 0.15, armW: 0.058, shoulderR: 0.058, face: 'plate'},
  {H: 1.0, thigh: 0.245, shin: 0.24, legW: 0.075, foot: 0.125, step: 0.14, pelH: 0.08, pelD: 0.17, waistH: 0.04, waistW: 0.1, chestH: 0.3, chestD: 0.235,
    neckH: 0.03, headH: 0.12, headW: 0.105, headR: 0.04, pack: 0.03, upper: 0.17, fore: 0.17, armW: 0.065, shoulderR: 0.066, face: 'slit'},
  {H: 0.93, thigh: 0.2, shin: 0.33, legW: 0.05, foot: 0.085, step: 0.17, reverse: true, pelH: 0.07, pelD: 0.15, waistH: 0, waistW: 0, chestH: 0.27, chestD: 0.21,
    neckH: 0.025, headH: 0.085, headW: 0.15, headR: 0.03, pack: 0, upper: 0.13, fore: 0.14, armW: 0.045, shoulderR: 0.05, face: 'bar'},
  {H: 0.93, thigh: 0, shin: 0, legW: 0, foot: 0, step: 0, wheel: true, pelH: 0.07, pelD: 0.14, waistH: 0.04, waistW: 0.07, chestH: 0.26, chestD: 0.17,
    neckH: 0.035, headH: 0.12, headW: 0.11, headR: 0.045, pack: 0, upper: 0.17, fore: 0.17, armW: 0.048, shoulderR: 0.05, face: 'visor'},
];

const DUTY = 0.6;                                         // share of the cycle a foot is on the ground (slow, with double support)
// px of travel per gait cycle for a robot drawn at reference height `size`
export const cycleLen = (kind: RobotKind, size: number) => { const sp = SPECS[kind]; return sp.wheel ? 1e9 : (sp.step * size * sp.H) / DUTY; };

const cap = (ctx: CanvasRenderingContext2D, ax: number, ay: number, bx: number, by: number, w: number) => {
  ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke();
};
const disc = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0.3, r), 0, 6.2832); ctx.fill(); };
const rrect = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => {
  r = Math.max(0, Math.min(r, w / 2, h / 2)); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); ctx.fill();
};
// two-link IK: the knee between hip and ankle; fwd = +1 bends the knee forward (+x), -1 backward (reverse knee)
const knee = (hx: number, hy: number, ax: number, ay: number, a: number, b: number, fwd: number): [number, number] => {
  const dx = ax - hx, dy = ay - hy, d = Math.min(a + b - 1e-6, Math.hypot(dx, dy)), c = (a * a + d * d - b * b) / (2 * a * d);
  const t = Math.atan2(dy, dx) - fwd * Math.acos(Math.max(-1, Math.min(1, c)));
  return [hx + a * Math.cos(t), hy + a * Math.sin(t)];
};

export const drawRobot = (ctx: CanvasRenderingContext2D, kind: RobotKind, x: number, y: number, size: number, dist: number, pal: RobotPal, phase0 = 0) => {
  const sp = SPECS[kind], S = size * sp.H, u = (v: number) => v * S;
  const cyc = sp.wheel ? 0 : dist / cycleLen(kind, size) + phase0, p = cyc - Math.floor(cyc);
  const legL = sp.thigh + sp.shin, ankle = sp.foot * 0.3;
  // hip height: the knees never straighten (0.94 of the leg); a small bob twice a cycle
  const hipH = sp.wheel ? 0.45 : ankle + legL * (sp.reverse ? 0.9 : 0.94) + 0.006 * Math.cos(4 * Math.PI * p);
  const hx = x, hy = y - u(hipH);
  const footAt = (q: number): [number, number] => {              // ankle for a leg at phase q (stance: back along the ground; swing: lift)
    q -= Math.floor(q); const st = sp.step;
    if (q < DUTY) return [hx + u(st / 2 - st * (q / DUTY)), y - u(ankle)];
    const r = (q - DUTY) / (1 - DUTY), e = r * r * (3 - 2 * r);
    return [hx + u(-st / 2 + st * e), y - u(ankle) - u(0.045 * Math.sin(Math.PI * r))];
  };
  const gapW = Math.max(1, u(0.016));
  const leg = (q: number, near: boolean) => {
    const [ax, ay] = footAt(q), [kx, ky] = knee(hx, hy, ax, ay, u(sp.thigh), u(sp.shin), sp.reverse ? -1 : 1);
    const fl = u(sp.foot), fh = u(sp.foot * 0.34), fx = ax - fl * (sp.reverse ? 0.5 : 0.3);
    const parts = (c1: string, c2: string, grow: number) => {
      ctx.strokeStyle = c2; ctx.fillStyle = c2;
      cap(ctx, kx, ky, ax, ay, u(sp.legW * 0.85) + grow);                        // shin
      ctx.strokeStyle = c1; ctx.fillStyle = c1;
      cap(ctx, hx, hy, kx, ky, u(sp.legW * 1.25) + grow);                        // thigh (shell cover)
      ctx.fillStyle = c1; rrect(ctx, fx - grow / 2, ay - fh * 0.15 - grow / 2, fl + grow, fh + grow, fh * 0.4);   // foot plate
    };
    if (near) { parts(pal.gap, pal.gap, gapW * 2); parts(pal.shell, pal.limb, 0); ctx.fillStyle = pal.dark; disc(ctx, kx, ky, u(sp.legW * 0.5)); }
    else { parts(pal.far, pal.far, 0); }
  };
  // body stack (bottom up)
  const pelB = hy + u(sp.pelH * 0.45), pelT = pelB - u(sp.pelH), waistT = pelT - u(sp.waistH), chestT = waistT - u(sp.chestH);
  const neckT = chestT - u(sp.neckH), headT = neckT - u(sp.headH);
  const shX = hx - u(sp.chestD * 0.05), shY = chestT + u(sp.shoulderR * 0.9);
  const arm = (q: number, near: boolean) => {
    // the arm swings against the leg on its own side, small (robots keep their arms close); the wheeled robot's arms hang forward
    const sw = sp.wheel ? 0.25 + 0.06 * Math.sin(2 * Math.PI * dist / (size * 1.3) + (near ? 0 : 1.5)) : -0.3 * (footAt(q)[0] - hx) / u(sp.step / 2) + 0.06;
    const a1 = Math.PI / 2 - sw, ex = shX + u(sp.upper) * Math.cos(a1), ey = shY + u(sp.upper) * Math.sin(a1);
    const a2 = a1 - (sp.wheel ? 0.95 : 0.5 + 0.12 * sw), wx = ex + u(sp.fore) * Math.cos(a2), wy = ey + u(sp.fore) * Math.sin(a2);
    const parts = (c1: string, c2: string, grow: number) => {
      ctx.strokeStyle = c2; cap(ctx, ex, ey, wx, wy, u(sp.armW * 0.85) + grow);  // forearm
      ctx.strokeStyle = c1; cap(ctx, shX, shY, ex, ey, u(sp.armW) + grow);       // upper arm
      ctx.fillStyle = c2; disc(ctx, wx + u(0.006), wy + u(0.01), u(sp.armW * 0.6) + grow / 2);   // gripper
    };
    if (near) { parts(pal.gap, pal.gap, gapW * 2); parts(pal.shell, pal.limb, 0); ctx.fillStyle = pal.dark; disc(ctx, ex, ey, u(sp.armW * 0.42));
      ctx.fillStyle = pal.gap; disc(ctx, shX, shY, u(sp.shoulderR) + gapW); ctx.fillStyle = pal.shell; disc(ctx, shX, shY, u(sp.shoulderR)); }
    else parts(pal.far, pal.far, 0);
  };
  // far side first, then the body, then the near side
  if (!sp.wheel) leg(p + 0.5, false);
  arm(p + 0.5, false);
  if (sp.wheel) {                                                                 // drive base on two wheels, a column up to the hip
    const bw = u(0.38), bh = u(0.13), wr = u(0.06), by = y - wr - bh * 0.5;
    ctx.fillStyle = pal.far; disc(ctx, hx - bw * 0.32, y - wr, wr); disc(ctx, hx + bw * 0.32, y - wr, wr);
    ctx.fillStyle = pal.shell; rrect(ctx, hx - bw / 2, by - bh / 2, bw, bh, u(0.03));
    ctx.fillStyle = pal.dark; disc(ctx, hx - bw * 0.32, y - wr, wr * 0.4); disc(ctx, hx + bw * 0.32, y - wr, wr * 0.4);
    ctx.fillStyle = pal.limb; rrect(ctx, hx - u(0.05), pelB - u(0.01), u(0.1), by - bh / 2 - pelB + u(0.02), u(0.02));   // lifting column
  }
  ctx.fillStyle = pal.shell; rrect(ctx, hx - u(sp.pelD) / 2, pelT, u(sp.pelD), u(sp.pelH), u(0.025));            // pelvis
  if (sp.waistH > 0) { ctx.fillStyle = pal.limb; rrect(ctx, hx - u(sp.waistW) / 2, waistT - u(0.01), u(sp.waistW), u(sp.waistH) + u(0.02), u(0.012)); }   // waist joint
  // chest: deeper at the top, the front a little forward of the hip
  const cD = u(sp.chestD), cx = hx + u(0.005);
  ctx.fillStyle = pal.shell; ctx.beginPath();
  ctx.moveTo(cx - cD * 0.42, waistT + u(0.005)); ctx.lineTo(cx + cD * 0.42, waistT + u(0.005));
  ctx.lineTo(cx + cD * 0.55, chestT + u(sp.chestH * 0.35)); ctx.quadraticCurveTo(cx + cD * 0.56, chestT, cx + cD * 0.3, chestT);
  ctx.lineTo(cx - cD * 0.32, chestT); ctx.quadraticCurveTo(cx - cD * 0.5, chestT, cx - cD * 0.5, chestT + u(0.04)); ctx.closePath(); ctx.fill();
  if (sp.pack > 0) { ctx.fillStyle = pal.limb; rrect(ctx, cx - cD * 0.5 - u(sp.pack) + u(0.012), chestT + u(0.03), u(sp.pack), u(sp.chestH * 0.7), u(0.015)); }   // battery pack
  ctx.fillStyle = pal.dark; ctx.fillRect(cx - cD * 0.05, chestT + u(sp.chestH * 0.55), cD * 0.5, Math.max(0.6, u(0.007)));   // a panel seam
  // neck and head
  ctx.fillStyle = pal.limb; rrect(ctx, cx - u(0.022), neckT - u(0.01), u(0.044), u(sp.neckH) + u(0.02), u(0.01));
  const hw = u(sp.headW), hh = u(sp.headH), hx0 = cx - hw * 0.45;
  ctx.fillStyle = pal.shell; rrect(ctx, hx0, headT, hw, hh, u(sp.headR));
  // faces: no eyes, no mouth. The visor and the face plate are clipped to the head, so they wrap its front
  ctx.save(); ctx.beginPath(); { const r = Math.min(u(sp.headR), hw / 2, hh / 2); ctx.moveTo(hx0 + r, headT); ctx.arcTo(hx0 + hw, headT, hx0 + hw, headT + hh, r);
    ctx.arcTo(hx0 + hw, headT + hh, hx0, headT + hh, r); ctx.arcTo(hx0, headT + hh, hx0, headT, r); ctx.arcTo(hx0, headT, hx0 + hw, headT, r); ctx.closePath(); } ctx.clip();
  ctx.fillStyle = pal.dark;
  if (sp.face === 'visor') ctx.fillRect(hx0 + hw * 0.5, headT + hh * 0.2, hw * 0.6, hh * 0.5);                  // one dark visor across the front
  else if (sp.face === 'plate') ctx.fillRect(hx0 + hw * 0.56, headT + hh * 0.18, hw * 0.5, hh * 0.64);           // a dark face plate
  else if (sp.face === 'slit') ctx.fillRect(hx0 + hw * 0.55, headT + hh * 0.36, hw * 0.5, Math.max(0.8, u(0.018)));
  else { ctx.fillRect(hx0 + hw * 0.4, headT + hh * 0.22, hw * 0.65, hh * 0.52); ctx.fillStyle = pal.glow; ctx.fillRect(hx0 + hw * 0.55, headT + hh * 0.42, hw * 0.5, Math.max(0.7, u(0.012))); }
  ctx.restore();
  if (!sp.wheel) leg(p, true);
  arm(p, true);
};
