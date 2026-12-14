// P7 L137-L141, what people can do (audit N14, 11 Dec: the mind network replaced outside its signature uses). No minds, no links.
//  Treaty  P7-009a  two rival labs' chip trays under tamper seals; the inspectors cross over and tick each other's chips
//  Lab139  P7-010   a lab in building section (the film's people, abstract/People): one report goes out; the machine hall grows
//                   past what the building can hold; thirteen walk out together
//  Common  P7-011   the group of six bickers (batch 4: clashing, interrupted statements; the camps pull apart), then the
//                   statements as text cards with the group's approvals; pull out to a wall of thousands of cards, read one by one
// Human work = warm (people, papers, ticks, approval), machine work = cool (chips, the machine hall, the AI's card).
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {buildPerson, drawPaper, drawPerson, drawSpeech} from '../abstract/People';
import {Caption, EMB, F_MACHINE, F_NARRATOR, Lab, MIST, STEEL_D, W, H, WHITE, cue, fade, hash, lerp, smooth, snap, u01, useCanvas, useT} from './kit';

const COOL = '#3FA7C9', COOL_HI = '#A6CFDD', COOL_D = '#0E2630';
const PAPER = '#F5E6DE';
const tick = (ctx: CanvasRenderingContext2D, x: number, y: number, s: number, k: number) => {   // an ember tick drawn in, k 0..1
  if (k <= 0) return;
  const a: [number, number] = [x - s * 0.5, y], b: [number, number] = [x - s * 0.12, y + s * 0.38], c: [number, number] = [x + s * 0.55, y - s * 0.45];
  ctx.strokeStyle = EMB.hot; ctx.lineWidth = Math.max(2, s * 0.16); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(a[0], a[1]);
  const k1 = Math.min(1, k * 2.2); ctx.lineTo(lerp(a[0], b[0], k1), lerp(a[1], b[1], k1));
  if (k > 0.45) { const k2 = (k - 0.45) / 0.55; ctx.lineTo(lerp(b[0], c[0], k2), lerp(b[1], c[1], k2)); }
  ctx.stroke();
};

// ======================= P7-009a · "vote for candidates who back the treaties that let rivals check each other's chips" =======================
// Each lab's chips sit in a tray under a numbered tamper seal (cool: machines). On "rivals" the two inspectors (people, ember) cross
// over; on "check" each ticks the other lab's chips one by one and the seal. The treaty = one hairline frame round both.
const TRAY = [{x: 230, lab: 'lab A', seal: 'SEAL A-0417'}, {x: 1030, lab: 'lab B', seal: 'SEAL B-2290'}];
const TY = 290, TW = 660, TH = 430, CS = 64, CG = 30, NC = 6, NR = 4;
export const Treaty: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({treaties: cue('L137', 'treaties'), rivals: cue('L137', 'rivals'), check: cue('L137', 'check'), chips: cue('L137', 'chips')}), []);
  const ppl = useMemo(() => [buildPerson(91), buildPerson(92)], []);
  const ep = Math.floor(t / 0.4);
  const canvas = useCanvas((ctx) => {
    const cross = smooth(u01(t, C.rivals - 0.35, C.check - 0.05));
    TRAY.forEach((tr, side) => {
      const o = fade(t, at + 0.05 + side * 0.1, at + 0.45 + side * 0.1);
      ctx.globalAlpha = o;
      ctx.fillStyle = '#12161C'; ctx.fillRect(tr.x, TY, TW, TH); ctx.strokeStyle = STEEL_D; ctx.lineWidth = 2; ctx.strokeRect(tr.x, TY, TW, TH);
      const x0 = tr.x + (TW - (NC * CS + (NC - 1) * CG)) / 2, y0 = TY + 62;
      for (let j = 0; j < NC * NR; j++) {
        const x = x0 + (j % NC) * (CS + CG), y = y0 + Math.floor(j / NC) * (CS + CG);
        // pins, package, die; the die's location beacon blinks (chips that report where they are)
        ctx.fillStyle = '#4A505A'; for (let p = 0; p < 5; p++) { ctx.fillRect(x + 8 + p * 11, y - 5, 4, 5); ctx.fillRect(x + 8 + p * 11, y + CS, 4, 5); }
        ctx.fillStyle = '#20252D'; ctx.fillRect(x, y, CS, CS);
        ctx.fillStyle = COOL_D; ctx.fillRect(x + 14, y + 14, CS - 28, CS - 28); ctx.strokeStyle = COOL; ctx.lineWidth = 1.5; ctx.strokeRect(x + 14, y + 14, CS - 28, CS - 28);
        if (hash(j + side * 50, ep) < 0.55) { ctx.fillStyle = COOL_HI; ctx.fillRect(x + CS / 2 - 3, y + CS / 2 - 3, 6, 6); }
        // the rival's tick, chip by chip (side 0's chips are ticked by lab B's inspector, and the other way round)
        const tk = u01(t, C.check + 0.05 + j * 0.035 + side * 0.02, C.check + 0.25 + j * 0.035 + side * 0.02);
        ctx.globalAlpha = o; tick(ctx, x + CS - 6, y + 10, 26, tk);
      }
      // the tamper seal: an ivory band over the tray's lip, numbered; ticked last
      const sx = tr.x + TW - 300, sy = TY - 16;
      ctx.fillStyle = PAPER; ctx.fillRect(sx, sy, 250, 32);
      ctx.fillStyle = EMB.red; ctx.fillRect(sx, sy + 26, 250, 6);
      ctx.fillStyle = '#16181C'; ctx.font = `600 17px ${F_MACHINE}`; ctx.fillText(tr.seal, sx + 14, sy + 22);
      tick(ctx, sx + 262, sy + 12, 30, u01(t, C.chips + 0.05 + side * 0.05, C.chips + 0.3 + side * 0.05));
      ctx.globalAlpha = 1;
      // the inspector: starts under their own lab's tray, crosses to the rival's
      const own = tr.x + TW / 2, other = TRAY[1 - side].x + TW / 2;
      const px = lerp(own, other, cross), bob = Math.abs(Math.sin(cross * Math.PI * 5)) * 5 * (cross > 0 && cross < 1 ? 1 : 0);
      drawPerson(ctx, ppl[side], t, px, 950 - bob, 140, {alpha: o, write: t > C.check ? 0.5 : 0, turn: cross > 0.5 ? 0 : side ? -0.5 : 0.5,
        arm: t > C.check ? {x: px + (side ? 70 : -70), y: 860, ext: 0.5 + 0.3 * Math.sin(t * 9 + side)} : undefined});
    });
    // the treaty: one hairline frame drawn round both
    const kf = snap(u01(t, C.treaties - 0.1, C.treaties + 0.5));
    ctx.strokeStyle = WHITE; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.8;
    const per = 2 * (1640 + 860), L = per * kf; ctx.setLineDash([L, per]); ctx.strokeRect(140, 120, 1640, 860); ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }, [t]);
  const lo = fade(t, at + 0.2, at + 0.6);
  return <AbsoluteFill>{canvas}
    <Lab x={160} y={136} t="treaties that let rivals check each other's chips" size={36} o={fade(t, C.treaties, C.treaties + 0.5)} />
    <Lab x={TRAY[0].x} y={TY + TH + 14} t="lab A's chips" size={20} mono c={MIST} o={lo} />
    <Lab x={TRAY[1].x} y={TY + TH + 14} t="lab B's chips" size={20} mono c={MIST} o={lo} />
     <Lab x={W / 2} y={TY - 70} t="inspectors swap sides" size={20} mono c={EMB.hot} center o={fade(t, C.rivals, C.rivals + 0.4)} />
    <Caption t="The Pact (Part Two): chips that prove where they are, checked by rivals · illustrative" o={fade(t, at + 0.2, at + 0.7)} since={t - at - 0.2} left={160} top={186} />
  </AbsoluteFill>;
};

// ======================= P7-010 · L139 "If you work at a frontier lab, use the whistleblower protections that exist, and if your lab is
// racing past what it can make safe, leave publicly and with colleagues." A lab in building section: three office floors of staff
// (people, ember) over the machine hall (cool racks). "whistleblower protections": one person's report goes out of the building to the
// authorities. "racing past what it can make safe": the hall fills with racks and its cool light rises through the floors, past the
// dashed line of what the lab can make safe. "leave publicly and with colleagues": thirteen walk out together into the open.
const FX = 260, FY = 210, FW = 900, FH = 640, GROUND = FY + FH;            // building outline (same frame as before: labels keep their places)
const FLOORS = [370, 530, 690];                                          // office floor lines (desk bases); the hall is 690 -> 850
const STAIR = FX + FW - 70, DOOR = FX + FW;
export const Lab139: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({lab: cue('L139', 'lab'), whistle: cue('L139', 'whistleblower'), exist: cue('L139', 'exist'), racing: cue('L139', 'racing'), safe: cue('L139', 'safe'),
    leave: cue('L139', 'leave'), publicly: cue('L139', 'publicly'), coll: cue('L139', 'colleagues')}), []);
  const staff = useMemo(() => FLOORS.flatMap((fy, f) => Array.from({length: 7}, (_, i) => ({x: FX + 80 + i * 108 + (f % 2) * 30, y: fy, p: buildPerson(1390 + f * 7 + i), f}))), []);
  // the thirteen (the Right to Warn letter's 13 signatories): every floor contributes
  const leavers = [0, 2, 3, 5, 6, 7, 8, 11, 12, 14, 16, 18, 20];
  const WB = 9;                                                                // the whistleblower (floor 1, a stayer)
  const canvas = useCanvas((ctx) => {
    // ground line, the open to the right
    ctx.strokeStyle = '#6B5546'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(80, GROUND); ctx.lineTo(W - 80, GROUND); ctx.stroke();
    // the machine hall: racks (cool), lights blink; from "racing" more racks crowd in and the blink speeds up
    const race = smooth(u01(t, C.racing - 0.1, C.safe + 0.5));
    const nr = Math.round(lerp(7, 15, race)), rw = (FW - 80) / nr;
    for (let r = 0; r < nr; r++) {
      const x = FX + 40 + r * rw, top = FLOORS[2] + 20;
      ctx.fillStyle = COOL_D; ctx.fillRect(x + 4, top, rw - 8, GROUND - top); ctx.strokeStyle = COOL; ctx.lineWidth = 1.2; ctx.strokeRect(x + 4, top, rw - 8, GROUND - top);
      const ep = Math.floor(t * lerp(3, 12, race));
      for (let k = 0; k < 8; k++) if (hash(r * 13 + k, ep) < 0.5) { ctx.fillStyle = COOL_HI; ctx.fillRect(x + 10, top + 12 + k * 16, Math.max(4, rw - 22), 4); }
    }
    // its light rising through the building past what the lab can make safe (the hall ceiling, dashed)
    const rise = lerp(FLOORS[2], FY + 30, smooth(u01(t, C.racing, C.safe + 0.6)));
    if (rise < FLOORS[2]) { const g = ctx.createLinearGradient(0, FLOORS[2], 0, rise); g.addColorStop(0, 'rgba(63,167,201,0.38)'); g.addColorStop(1, 'rgba(63,167,201,0)');
      ctx.fillStyle = g; ctx.fillRect(FX, rise, FW, FLOORS[2] - rise); }
    ctx.strokeStyle = WHITE; ctx.globalAlpha = 0.7 * fade(t, C.racing - 0.3, C.racing + 0.2); ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(FX - 30, FLOORS[2] + 8); ctx.lineTo(FX + FW + 30, FLOORS[2] + 8); ctx.stroke(); ctx.globalAlpha = 1;
    // the building in section: outline, floor slabs, a stair at the right, the door to the open
    ctx.strokeStyle = WHITE; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.moveTo(DOOR, GROUND - 120); ctx.lineTo(DOOR, FY); ctx.lineTo(FX, FY); ctx.lineTo(FX, GROUND); ctx.stroke();
    FLOORS.forEach((fy) => { ctx.fillStyle = '#3A322C'; ctx.fillRect(FX, fy + 8, FW, 8); });
    // the stair: one stepped profile per storey
    ctx.strokeStyle = 'rgba(245,230,222,0.35)'; ctx.lineWidth = 1.2;
    [FY, ...FLOORS].forEach((y0, f) => { const y1 = f < 3 ? FLOORS[f] + 8 : GROUND; ctx.beginPath(); ctx.moveTo(STAIR - 34, y0 + 16);
      for (let k = 0; k < 8; k++) { const y = y0 + 16 + ((y1 - y0 - 16) * (k + 1)) / 8, x = STAIR - 34 + k * 9; ctx.lineTo(x + 9, y - (y1 - y0 - 16) / 8); ctx.lineTo(x + 9, y); } ctx.stroke(); });
    ctx.globalAlpha = 1;
    // the authorities outside (a hairline box), and the report going out to them
    const ao = fade(t, C.whistle - 0.2, C.whistle + 0.3) * (1 - 0.6 * fade(t, C.racing, C.racing + 0.5));
    ctx.globalAlpha = ao; ctx.strokeStyle = WHITE; ctx.lineWidth = 1.5; ctx.strokeRect(1480, 330, 280, 120); ctx.globalAlpha = 1;
    const wb = staff[WB], rk = smooth(u01(t, C.whistle + 0.1, C.exist + 0.2));
    if (rk > 0 && rk < 1) drawPaper(ctx, lerp(wb.x + 40, 1620, rk), lerp(wb.y - 60, 410, rk) - Math.sin(Math.PI * rk) * 90, 1.6, 1, ao);
    if (rk >= 1) drawPaper(ctx, 1620, 410, 1.6, 1, ao);
    // staff at their desks; the thirteen walk to the stair, down, and out of the door together
    staff.forEach((s, i) => {
      // desk
      ctx.fillStyle = '#1A1512'; ctx.fillRect(s.x - 40, s.y - 4, 80, 8);
      const li = leavers.indexOf(i);
      let x = s.x, y = s.y, walking = false;
      if (li >= 0) {
        const t0 = C.leave - 0.15 + li * 0.07, d = u01(t, t0, C.coll + 0.75);
        if (d > 0) {
          walking = d < 1;
          const gx = 1250 + li * 36;
          const a = Math.abs(STAIR - s.x), b = GROUND - s.y, c = Math.abs(gx - STAIR), tot = a + b + c, dd = smooth(d) * tot;
          if (dd < a) { x = s.x + Math.sign(STAIR - s.x) * dd; y = s.y; }
          else if (dd < a + b) { x = STAIR; y = s.y + (dd - a); }
          else { x = STAIR + (dd - a - b) * Math.sign(gx - STAIR); y = GROUND; }
        }
      }
      const bob = walking ? Math.abs(Math.sin(t * 9 + i)) * 4 : 0;
      const isWB = i === WB, reach = isWB ? Math.sin(Math.PI * u01(t, C.whistle, C.whistle + 0.6)) : 0;
      drawPerson(ctx, s.p, t, x, y - bob, 96, {write: walking ? 0 : 0.4 + 0.3 * Math.sin(t * 0.8 + i), turn: walking ? 0.5 : Math.sin(t * 0.4 + i) * 0.3,
        arm: reach > 0.02 ? {x: x + 70, y: y - 70, ext: reach} : undefined});
    });
  }, [t]);
  return <AbsoluteFill>{canvas}
    <Lab x={FX} y={FY - 56} t="a frontier lab" size={30} o={fade(t, at, at + 0.5)} />
    <Lab x={1480} y={290} t="the authorities" size={22} mono c={MIST} o={fade(t, C.whistle, C.whistle + 0.4) * (1 - 0.6 * fade(t, C.racing, C.racing + 0.5))} />
    <Lab x={1480} y={470} t="whistleblower protections" size={30} o={fade(t, C.whistle + 0.2, C.exist) * (1 - fade(t, C.racing - 0.3, C.racing))} />
    <Lab x={FX} y={FY + FH + 24} t="racing past what it can make safe" size={30} c={WHITE} o={fade(t, C.racing, C.safe) * (1 - fade(t, C.leave - 0.2, C.leave + 0.2))} />
    <Lab x={1330} y={600} t="leave publicly, together" size={34} o={fade(t, C.publicly, C.coll)} />
    <Caption t="California SB 53 (2025) protects frontier-lab employees who report catastrophic risks · 'A Right to Warn about Advanced Artificial Intelligence', open letter by 13 current and former lab employees, June 2024" o={fade(t, at + 0.4, at + 1.0)} since={t - at - 0.4} top={92} />
  </AbsoluteFill>;
};

// ======================= P7-011 · L141 common ground (one continuous shot) =======================
// "make life richer": six people at one table, talking (speech between neighbours). "a divided group": they pull apart into two camps.
// "find common ground, writing statements": the AI's statement (cool card) is written between them; "the group liked better than ones a
// human mediator wrote": the mediator's statement (paper card) beside it; each card carries the six members' approvals (ember discs).
// "hear millions of people one by one": pull out: the two cards are two of a wall of thousands, each read in turn (cool) and its approvals marked.
const CARD_W = 520, CARD_H = 300, CELL_X = 560, CELL_Y = 340;
const AI_TXT = 'Most of us want a calmer, safer centre, and some of us depend on driving in. Close it to cars at weekends first, with exemptions for disabled drivers and deliveries, and review it after a year.';
const HM_TXT = 'We discussed closing the town centre to cars. Views differed: some support it for safety, others worry about access. Further consultation is needed.';
const AI_YES = [1, 1, 1, 0, 1, 1], HM_YES = [0, 1, 0, 1, 0, 0];             // the six members' approval of each statement
// batch 4 (Geoff): before the common ground, the group visibly bickers. Speaker (0-2 one camp, 3-5 the other), start as a fraction of
// the bickering window, text; `cut` = the fraction of the text said before the next speaker cuts in (then it breaks off with a dash)
const BICKER: [number, number, string, number?][] = [
  [1, 0.00, 'Close the centre to cars. It isn\'t safe.'],
  [4, 0.13, 'Some of us have to drive in to work!', 0.62],
  [0, 0.25, 'Children can\'t even cross the high street —', 0.55],
  [5, 0.38, 'The shops will close. Then what?'],
  [2, 0.52, 'We all voted for cleaner air!', 0.6],
  [3, 0.62, 'You never listen to us.'],
  [1, 0.76, 'That is not what I —', 0.7],
  [4, 0.84, 'Every single time!'],
];
export const Common: React.FC<{at: number}> = ({at}) => {
  const t = useT(at);
  const C = useMemo(() => ({beyond: cue('L141', 'Beyond'), study: cue('L141', 'study'), richer: cue('L141', 'richer'), divided: cue('L141', 'divided'), common: cue('L141', 'common'), writing: cue('L141', 'writing'),
    statements: cue('L141', 'statements'), liked: cue('L141', 'liked'), human: cue('L141', 'human'), tools: cue('L141', 'Tools'), hear: cue('L141', 'hear'), millions: cue('L141', 'millions'), one: cue('L141', 'by')}), []);
  const ppl = useMemo(() => Array.from({length: 6}, (_, i) => buildPerson(1411 + i)), []);
  // camera: world (0,0) at screen (960, 470); k = zoom
  const k = Math.exp(lerp(0, Math.log(0.028), smooth(u01(t, C.tools - 0.2, C.one + 0.6))));
  const sx = (x: number) => 960 + x * k, sy = (y: number) => 470 + y * k;
  const B0 = C.richer - 0.3, B1 = C.common - 0.15;                                // the bickering: "... richer. A 2024 study ... a divided group"
  const split = smooth(u01(t, B0 + 0.6, C.divided + 0.6)), gather = smooth(u01(t, C.liked + 0.3, C.human + 0.6));
  const heat = fade(t, B0, B0 + 0.5) * (1 - fade(t, B1, B1 + 0.5));               // 0..1 while they argue
  const ai = fade(t, C.common - 0.1, C.common + 0.3), hm = fade(t, C.statements - 0.1, C.statements + 0.3);
  const votes = u01(t, C.liked - 0.2, C.liked + 0.9);
  const typed = Math.round(AI_TXT.length * u01(t, C.common, C.writing + 0.9)), typedH = Math.round(HM_TXT.length * u01(t, C.statements, C.liked + 0.4));
  const canvas = useCanvas((ctx) => {
    // the wall: every cell but the two main cards; fades in as we pull out; each card read in turn (cool frame), then its approvals show
    const wo = fade(t, C.tools, C.tools + 1.2);
    if (wo > 0) {
      const hearing = u01(t, C.hear - 0.2, C.one + 0.9);
      const nx = Math.ceil(W / (CELL_X * k) / 2) + 1, ny = Math.ceil(H / (CELL_Y * k) * 0.6) + 2;   // the camera centre sits above mid-frame
      const cw = CARD_W * k, ch = CARD_H * k;
      for (let j = -ny; j <= ny; j++) for (let i = -nx; i <= nx; i++) {
        if (j === 0 && (i === -1 || i === 0)) continue;
        const cx = sx(i * CELL_X + CELL_X / 2), cy = sy(j * CELL_Y - 40);
        if (cx < -cw || cx > W + cw || cy < -ch || cy > H + ch) continue;
        const r = Math.hypot(i / nx, j / ny) / 1.42, read = r * 0.85 + hash(i * 977, j) * 0.15 < hearing;
        // a card: dark ground, a few lines of the person's own statement (paper), then (once read) their approval bar (ember)
        ctx.globalAlpha = wo; ctx.fillStyle = '#1E1915'; ctx.fillRect(cx - cw / 2, cy - ch / 2, cw, ch);
        ctx.fillStyle = PAPER; ctx.globalAlpha = wo * (0.35 + 0.2 * hash(i, j));
        const nl = cw > 40 ? 4 : cw > 14 ? 2 : 1;
        for (let l = 0; l < nl; l++) ctx.fillRect(cx - cw * 0.42, cy - ch * 0.36 + l * ch * (0.5 / nl), cw * (l === nl - 1 ? 0.45 + 0.3 * hash(i + l, j) : 0.84), Math.max(0.8, ch * 0.05));
        if (read) { ctx.globalAlpha = wo * 0.95; ctx.fillStyle = EMB.hot; const r = Math.max(1.7, ch * 0.08), na = 1 + Math.floor(hash(j, i) * 6);
          for (let a = 0; a < (cw > 24 ? na : 1); a++) { ctx.beginPath(); ctx.arc(cx - cw * 0.38 + a * r * 3, cy + ch * 0.3, r, 0, 6.283); ctx.fill(); } }
        const just = read && hash(i * 977, j) * 0.15 + r * 0.85 > hearing - 0.04;
        if (just && cw > 18) { ctx.globalAlpha = wo; ctx.strokeStyle = COOL_HI; ctx.lineWidth = 2; ctx.strokeRect(cx - cw / 2 - 1.5, cy - ch / 2 - 1.5, cw + 3, ch + 3); }
      }
      ctx.globalAlpha = 1;
    }
    // the table and the six (people fade into the wall as we pull out)
    const po = fade(t, at, at + 0.4) * (1 - fade(t, C.tools + 0.3, C.hear));
    if (po > 0) {
      const ty = 380;                                                             // table line (world)
      ctx.globalAlpha = po; ctx.fillStyle = '#1A1512'; ctx.fillRect(sx(-620), sy(ty - 4), 1240 * k, Math.max(1, 12 * k)); ctx.globalAlpha = 1;
      const xs = ppl.map((_, i) => { const side = i < 3 ? -1 : 1, base = (i - 2.5) * 190, camp = base + side * 140, near = base * 0.9;
        return lerp(lerp(base, camp, split), near, gather); });
      ppl.forEach((p, i) => {
        const side = i < 3 ? -1 : 1;
        // while they argue each faces the other camp (turned inward) and the speaker jabs an arm across; after, they settle
        const speaking = heat > 0 && BICKER.some(([who, u0]) => who === i && t >= lerp(B0, B1, u0) && t < lerp(B0, B1, u0) + 0.9);
        const turn = heat > 0.05 ? -side * 0.85 * heat + side * 0.8 * split * (1 - gather) * (1 - heat) : split * (1 - gather) * side * 0.8 + (1 - split) * Math.sin(t * 0.5 + i) * 0.3;
        const jab = speaking ? 0.6 + 0.4 * Math.abs(Math.sin(t * 7 + i)) : 0;
        const bob = heat * (speaking ? Math.abs(Math.sin(t * 9 + i)) * 6 : 0);
        drawPerson(ctx, p, t, sx(xs[i]), sy(ty) - bob, 200 * k, {alpha: po, turn, write: t > C.common ? 0.3 : 0,
          arm: jab > 0 ? {x: sx(xs[i] - side * 180), y: sy(ty - 150), ext: jab} : undefined});
      });
      // talk before the split and again once the cards are up (speech: three dots between neighbours)
      const talk = (a: number, b: number, t0: number) => drawSpeech(ctx, sx(xs[a]), sy(ty - 220), sx(xs[b]), sy(ty - 220), t - t0, 1.4 * k);
      if (t < B0) for (let n = 0; n < 2; n++) { const q = Math.floor((t - at) / 0.55) - n; if (q < 0) continue;
        const a = (q * 3) % 5; if (q % 2) talk(a + 1, a, at + q * 0.55); else talk(a, a + 1, at + q * 0.55); }
    }
  }, [t]);
  // the two main cards (DOM: crisp text), drawn in world space; discs under the text = the six members' approvals
  const card = (cx: number, o: number, head: string, txt: string, n: number, yes: number[], cool: boolean) => o > 0 && <div style={{position: 'absolute', left: sx(cx - CARD_W / 2), top: sy(-CARD_H / 2 - 40),
    width: CARD_W, height: CARD_H, transform: `scale(${k})`, transformOrigin: '0 0', opacity: o, background: cool ? '#0C1B22' : '#1E1915', border: `2px solid ${cool ? COOL : MIST}`, boxSizing: 'border-box', padding: '18px 22px'}}>
    <div style={{fontFamily: F_MACHINE, fontSize: 17, color: cool ? COOL_HI : MIST, marginBottom: 8}}>{head}</div>
    <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '110%', fontSize: 19, lineHeight: 1.32, color: PAPER, height: 152}}>{txt.slice(0, n)}</div>
    <div style={{display: 'flex', gap: 16, alignItems: 'center', height: 52, marginTop: 4}}>
      {yes.map((v, i) => { const on = v && votes > i / 6 + 0.02; return <div key={i} style={{width: 30, height: 30, borderRadius: 15, background: on ? EMB.hot : '#3A2A22'}} />; })}
      <div style={{fontFamily: F_MACHINE, fontSize: 16, color: MIST, marginLeft: 6, opacity: votes > 0 ? 1 : 0}}>{`${yes.filter((v, i) => v && votes > i / 6 + 0.02).length} of 6 approve`}</div>
    </div>
  </div>;
  const lo = 1 - fade(t, C.tools - 0.4, C.tools);
  // the argument: speech bubbles over the speakers, typed at speaking pace; an interruption cuts one off mid-word and the next lands
  // half over it; the bubbles shake while the camps pull apart
  const xsW = (i: number) => { const side = i < 3 ? -1 : 1, base = (i - 2.5) * 190; return lerp(base, base + side * 140, split); };
  const bubbles = heat > 0.01 ? BICKER.map(([who, u0, txt, cut], j) => {
    const a = lerp(B0, B1, u0), next = j < BICKER.length - 1 ? lerp(B0, B1, BICKER[j + 1][1]) : B1 + 0.4;
    const n = cut ? Math.round(txt.length * cut) : txt.length, said = Math.min(n, Math.max(0, Math.round((t - a) * 30)));
    const life = (cut ? next + 0.35 : a + 1.6);
    const o = fade(t, a - 0.02, a + 0.12) * (1 - fade(t, life, life + 0.3)) * heat;
    if (o <= 0.01) return null;
    const side = who < 3 ? -1 : 1, shake = cut && t > next ? Math.sin(t * 60) * 4 * (1 - u01(t, next, next + 0.3)) : 0;
    if (said < 2) return null;
    const x = sx(xsW(who)) + shake, y = sy(380 - 200) - 40 - (j % 3) * 70;           // just over the speaker's head, stacked a little
    return <div key={j} style={{position: 'absolute', left: x, top: y, transform: `translate(${side < 0 ? '-88%' : '-12%'}, -100%) scale(${lerp(0.9, 1, fade(t, a, a + 0.15))})`,
      maxWidth: 400, padding: '10px 18px', background: PAPER, color: '#2A1E17', fontFamily: F_NARRATOR, fontWeight: 400, fontStretch: '108%', fontSize: 30, lineHeight: 1.15,
      border: `3px solid ${EMB.red}`, borderRadius: 14, opacity: o, boxShadow: '0 6px 18px rgba(0,0,0,0.6)', zIndex: j, whiteSpace: 'normal', width: 'max-content'}}>
      {txt.slice(0, said)}{cut && t > next ? <span style={{color: EMB.red}}> —</span> : ''}
      <div style={{position: 'absolute', [side < 0 ? 'right' : 'left']: 22, bottom: -11, width: 18, height: 18, background: PAPER, borderRight: `3px solid ${EMB.red}`, borderBottom: `3px solid ${EMB.red}`, transform: 'rotate(45deg)'}} /></div>;
  }) : null;
  return <AbsoluteFill>{canvas}
    {bubbles}
    {card(CELL_X / 2, ai, "AI mediator's statement", AI_TXT, typed, AI_YES, true)}
    {card(-CELL_X / 2, hm, "human mediator's statement", HM_TXT, typedH, HM_YES, false)}
    <Lab x={110} y={80} t="a divided group" size={40} o={fade(t, C.divided, C.divided + 0.5) * (1 - fade(t, C.common - 0.3, C.common)) * lo} />
    <Lab x={110} y={80} t="statements, and the group's approval" size={40} o={fade(t, C.statements, C.statements + 0.5) * lo} />
    <Lab x={110} y={136} t="the group liked the AI's better" size={30} o={fade(t, C.liked, C.liked + 0.5) * lo} />
    <Lab x={110} y={80} t="millions of people, one by one" size={40} o={fade(t, C.millions, C.millions + 0.6)} />
    <Caption t={t < C.tools ? 'Tessler et al., "AI can help humans find common ground in democratic deliberation", Science (2024): groups of UK participants preferred the AI\'s statements to human mediators\' 56% of the time · statement text and approvals illustrative' : 'Illustrative'} o={fade(t, C.study - 0.2, C.study + 0.4)} since={t < C.tools ? t - C.study + 0.2 : t - C.tools} />
  </AbsoluteFill>;
};
