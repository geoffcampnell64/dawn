// P7 L137, the call to action (batch 4, Geoff; CTA option B re-take 14 Dec): three steps, each its own picture:
//   learn   "Start by learning where the people who represent you stand"   a representative's record, read line by line
//   vote    "Then vote for candidates who back the treaties ..."          a paper ballot, marked (then the treaty, the grid)
//   write   "You might also write to them with one question: ..."         a letter; then (QUESTION_CARD) the question as a clean card
// Every cut is found in vo/P7/words.json by its words (cueAny), so a re-recorded L137 re-times itself, in whatever order it says the
// steps (the takes of 11 Dec (3) and 14 Dec say learn, vote, write). The step strip numbers the steps in narration order.
// 14 Dec take adds a last sentence, "Then talk about it with the people closest to you, because many of them have not heard any of this
// yet." It gets no picture or text of its own: the last shot of the beat (the question card, or the letter with the flag off) holds
// through it to the L139 cut.
// Human work = warm (paper, ink, the reader's marks); nobody real is shown (the representative is a blank placeholder).
import React, {useMemo} from 'react';
import {AbsoluteFill} from 'remotion';
import {Caption, EMB, F_MACHINE, F_NARRATOR, Lab, W7, clauseStart, cueAfter, cueAny, fade, hasCue, lerp, lineStart, smooth, snap, u01, useT} from './kit';

const PAPER = '#F2E6D8', INK = '#2A1E17';
// ---- the schedule (Part seconds) ----
// L137 as re-recorded 14 Dec (CTA option B): "... The time to use your voice is before the laws are written. Start by learning where the
// people who represent you stand. Then vote for candidates who back the treaties ... You might also write to them with one question:
// what is your plan for sharing the gains from AI before 2030? Then talk about it with the people closest to you, ..."
// (15 Dec: the question spliced to "what is your plan for keeping AI under human control, and for sharing its gains before 2030?";
// L137 +2.29 s from the end of the question, L139 on +2.29 s: every cut here and after is on words, so it follows.)
// Each step cuts at the start of the sentence that says it.
// QUESTION_CARD (14 Dec, default ON): the question itself as a clean card (narrator type, P7 card style), cut in just before "what" and
// held through the last sentence. Off: the letter writes the question on its words and holds to the end of the beat (as v11).
export const QUESTION_CARD = true;
const INFORM_WORDS = ['learning', 'learn', 'inform', 'research', 'find'];
const HAS_INFORM = INFORM_WORDS.some((w) => hasCue('L137', w));
const WRITE = cueAny('L137', ['write', 'writing'], W7(58.81));             // fallbacks: old Part seconds, warped
export const ACT = (() => {
  const letter = HAS_INFORM ? clauseStart('L137', WRITE) - 0.15 : cueAny('L137', ['question'], WRITE + 2) - 0.45;
  const inform = HAS_INFORM ? clauseStart('L137', cueAny('L137', INFORM_WORDS, 0)) - 0.3 : clauseStart('L137', WRITE) - 0.1;
  const vote = cueAny('L137', ['vote'], W7(67.05)), ballot = clauseStart('L137', vote) - 0.15;
  const treaties = cueAny('L137', ['treaties', 'treaty'], ballot + 2);
  const treaty = cueAfter('L137', ['that', 'let', 'rivals'], treaties, treaties + 0.5) - 0.25;   // the ballot holds through "back the treaties"
  const grid = cueAny('L137', ['permitting', 'grid'], treaty + 2.8) - 0.4;
  const end = lineStart('L139') - 0.16;                                     // P7-010 (the lab) starts just before L139
  // the question card: just before the question's first word ("what", after "question:"); null when off or the take has no question
  const said = hasCue('L137', 'question') && hasCue('L137', 'gains');
  const card = QUESTION_CARD && said ? cueAfter('L137', ['what'], cueAny('L137', ['question'], letter), letter + 3) - 0.25 : null;
  return {inform, letter, ballot, treaty, grid, card, end};
})();
// the steps in the order the narration says them (for the strip's numbers)
const ORDER = (['inform', 'vote', 'write'] as const).map((k) => ({k, at: k === 'inform' ? ACT.inform : k === 'vote' ? ACT.ballot : ACT.letter})).sort((a, b) => a.at - b.at).map((s) => s.k);
const STEP_NAME = {inform: 'find out where they stand', vote: 'vote', write: 'write to them'};
const Steps: React.FC<{on: 'inform' | 'vote' | 'write'; o: number}> = ({on, o}) => (
  <div style={{position: 'absolute', left: 110, top: 136, display: 'flex', gap: 26, fontFamily: F_MACHINE, fontSize: 21, opacity: o}}>
    {ORDER.map((k, i) => <div key={k} style={{color: k === on ? EMB.hot : '#8A7A6C', borderBottom: `3px solid ${k === on ? EMB.hot : 'transparent'}`, paddingBottom: 4}}>{`${i + 1} · ${STEP_NAME[k]}`}</div>)}
  </div>
);

// ======================= inform: a representative's public record, read row by row (a pen-tip cursor; each row's stance marked)
const ROWS: [string, string][] = [['Treaty: rivals verify each other\'s AI chips', 'for'], ['Permitting and grid reform', 'undecided'], ['Keeping AI under human control', 'no plan stated'], ['Sharing the gains from AI before 2030', 'no plan stated']];   // v8: control row added (Geoff, 15 Dec)
export const Inform: React.FC<{at: number; end: number}> = ({at, end}) => {
  const t = useT(at);
  const span = Math.max(1.6, end - at);
  const row = (i: number) => at + 0.35 + (i * (span - 0.6)) / ROWS.length;   // each row read in turn across the shot
  const k = lerp(1.0, 1.04, u01(t, at, end));
  const cur = Math.min(ROWS.length - 1, Math.floor(u01(t, at + 0.35, end - 0.25) * ROWS.length));
  return <AbsoluteFill style={{background: '#0A0806'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '45% 50%'}}>
      <div style={{position: 'absolute', left: 330, top: 236, width: 1260, height: 620, background: PAPER,   /* QA 12 Dec: 210 -> 236, clear of the source line */ boxShadow: '0 20px 60px rgba(0,0,0,0.7)', opacity: fade(t, at - 0.1, at + 0.25)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 28, padding: '34px 48px 20px', borderBottom: `2px solid #C9B9A6`}}>
          <div style={{width: 96, height: 96, borderRadius: 48, background: '#CBB9A5', position: 'relative', overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 30, top: 16, width: 36, height: 36, borderRadius: 18, background: '#A8927C'}} />
            <div style={{position: 'absolute', left: 14, top: 58, width: 68, height: 60, borderRadius: 34, background: '#A8927C'}} /></div>
          <div><div style={{fontFamily: F_NARRATOR, fontWeight: 400, fontStretch: '118%', fontSize: 44, color: INK}}>Your representative</div>
            <div style={{fontFamily: F_MACHINE, fontSize: 20, color: '#7A6656', marginTop: 4}}>public record · votes and statements</div></div>
        </div>
        {ROWS.map(([q, a], i) => { const r = row(i), shown = fade(t, r, r + 0.3), read = t >= r + 0.15;
          return <div key={q} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 48px', height: ROWS.length > 3 ? 104 : 128, borderBottom: '1px solid #D8CABA',
            background: i === cur ? 'rgba(228,108,38,0.10)' : 'transparent'}}>
            <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '112%', fontSize: 34, color: INK}}>{q}</div>
            <div style={{fontFamily: F_MACHINE, fontSize: 26, color: a === 'for' ? '#2E6B3A' : EMB.red, opacity: read ? shown : 0, border: `2px solid currentColor`, padding: '4px 14px', borderRadius: 4}}>{a}</div>
          </div>; })}
      </div>
      {/* the reader's pen tip, moving down the rows */}
      <div style={{position: 'absolute', left: 1440 + 8 * Math.sin(t * 5), top: 406 + 128 * cur, width: 0, height: 0,
        borderLeft: '14px solid transparent', borderRight: '14px solid transparent', borderTop: `40px solid ${EMB.hot}`, transform: 'rotate(-35deg)', opacity: fade(t, at + 0.2, at + 0.5)}} />
    </AbsoluteFill>
    <Steps on="inform" o={fade(t, at + 0.1, at + 0.5)} />
    <Caption t="Illustrative: a representative's public record (no real person)" top={186} o={fade(t, at + 0.2, at + 0.6)} since={t - at - 0.2} />
  </AbsoluteFill>;
};

// ======================= write: a letter; the question written out on its words (as the old P7-008 card), held to the cut
// v8 (Geoff 15 Dec, letter option 3 + the gains): the letter asks about control as well as the gains. 15 Dec: L137's question
// re-recorded to match (tools/vo/l137_question.py + l137_splice.py): "what is your plan for keeping AI under human control, and for
// sharing its gains before 2030?", so every word is written on its own word (a null cue would be written evenly between the said
// words either side of it).
const Q = ['What', 'is', 'your', 'plan', 'for', 'keeping', 'AI', 'under', 'human', 'control,', 'and', 'for', 'sharing', 'its', 'gains', 'before', '2030?'];
const QCUE: (string | null)[] = ['what', 'is', 'your', 'plan', 'for', 'keeping', 'AI', 'under', 'human', 'control', 'and', 'for', 'sharing', 'its', 'gains', 'before', 'twenty'];
// Part seconds of each word of the question: on its words when the take says the question; otherwise written out evenly over the shot
const qTimes = (at: number, end: number) => { const said = hasCue('L137', 'question') && hasCue('L137', 'gains');
  let t0 = said ? cueAny('L137', ['question'], at) : at;
  const raw = QCUE.map((w, i) => { const even = lerp(at + 0.6, end - 1.2, i / (Q.length - 1)); if (!said || w === null) return said ? NaN : even; const c = cueAfter('L137', [w], t0 + 0.01, even); t0 = c; return c; });
  return raw.map((v, i) => { if (!Number.isNaN(v)) return v; let a = i - 1; while (a >= 0 && Number.isNaN(raw[a])) a--; let b = i + 1; while (b < raw.length && Number.isNaN(raw[b])) b++;
    const ta = a >= 0 ? raw[a] : at, tb = b < raw.length ? raw[b] : ta + 1; return lerp(ta, tb, (i - a) / (b - a)); }); };
export const Letter: React.FC<{at: number; end: number}> = ({at, end}) => {
  const t = useT(at);
  const times = useMemo(() => qTimes(at, end), [at, end]);
  const k = lerp(1.0, 1.035, u01(t, at, end));
  const sign = fade(t, times[Q.length - 1] + 0.4, times[Q.length - 1] + 0.9);
  return <AbsoluteFill style={{background: '#0A0806'}}>
    <AbsoluteFill style={{transform: `scale(${k}) rotate(-0.6deg)`, transformOrigin: '45% 50%'}}>
      <div style={{position: 'absolute', left: 300, top: 200, width: 1320, height: 650, background: PAPER, boxShadow: '0 20px 60px rgba(0,0,0,0.7)', padding: '46px 70px', boxSizing: 'border-box',
        opacity: fade(t, at - 0.1, at + 0.3)}}>
        <div style={{fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '112%', fontSize: 34, color: '#5A4636'}}>Dear representative,</div>
        <div style={{marginTop: 30, fontFamily: F_NARRATOR, fontWeight: 350, fontStretch: '116%', fontSize: 86, lineHeight: 1.12, color: INK, letterSpacing: '-0.01em'}}>
          {Q.map((w, i) => <span key={i} style={{opacity: fade(t, times[i] - 0.05, times[i] + 0.2), color: w === '2030?' ? EMB.red : INK}}>{w}{i < Q.length - 1 ? ' ' : ''}</span>)}
        </div>
        <div style={{position: 'absolute', left: 70, bottom: 46, fontFamily: F_NARRATOR, fontWeight: 300, fontStretch: '112%', fontSize: 30, color: '#5A4636', opacity: sign}}>Yours, a constituent</div>
      </div>
    </AbsoluteFill>
    {/* "one question, to whoever represents you": cut (text audit: the letter shows it) */}
    <Steps on="write" o={fade(t, at + 0.1, at + 0.5)} />
  </AbsoluteFill>;
};

// ======================= the question card (QUESTION_CARD): the question alone, in the narrator type, left-aligned as the P7 card
// (x 150, Archivo wide, INK; the date in the ember of people's decisions), written on its words, then held through "Then talk about
// it with the people closest to you ..." (no new text). The card breathes (slow push), nothing below y ~720.
export const QuestionCard: React.FC<{at: number; end: number}> = ({at, end}) => {
  const t = useT(at);
  const times = useMemo(() => qTimes(at, end), [at, end]);
  const k = lerp(1.0, 1.03, u01(t, at, end));
  return <AbsoluteFill style={{background: '#000'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '30% 45%'}}>
      <div style={{position: 'absolute', left: 150, top: 330, width: 1560, fontFamily: F_NARRATOR, fontWeight: 250, fontStretch: '118%', fontSize: 104, lineHeight: 1.12,
        color: '#F5E6DE', letterSpacing: '-0.01em'}}>
        {Q.map((w, i) => <span key={i} style={{opacity: fade(t, times[i] - 0.05, times[i] + 0.2), color: w === '2030?' ? EMB.hot : '#F5E6DE'}}>{w}{i < Q.length - 1 ? ' ' : ''}</span>)}
      </div>
    </AbsoluteFill>
  </AbsoluteFill>;
};

// ======================= vote: a paper ballot; the X goes in the box of the candidate who backs the treaties and reforms; folded into the box
const CANDS: [string, string][] = [['Candidate 1', 'no position on AI'], ['Candidate 2', 'backs the chip treaties and grid reform'], ['Candidate 3', 'against the treaties']];
export const Ballot: React.FC<{at: number; end: number}> = ({at, end}) => {
  const t = useT(at);
  const mark = cueAny('L137', ['candidates'], at + 0.9) - 0.1;
  const backs = cueAny('L137', ['back'], mark + 0.6);
  const x = snap(u01(t, mark, mark + 0.45));
  const drop = smooth(u01(t, Math.max(backs + 0.3, end - 0.9), end + 0.2));   // into the box at the end of the shot
  const k = lerp(1.0, 1.03, u01(t, at, end));
  return <AbsoluteFill style={{background: '#0A0806'}}>
    <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '50% 50%'}}>
      {/* the ballot box: a slot at the bottom of frame */}
      <div style={{position: 'absolute', left: 560, top: 800, width: 800, height: 40, background: '#1C1612', border: '2px solid #4A3C32', opacity: fade(t, at, at + 0.3)}} >
        <div style={{position: 'absolute', left: 140, top: 14, width: 520, height: 10, background: '#000'}} /></div>
      <div style={{position: 'absolute', left: 560, top: lerp(232, 560, drop), width: 800, height: 550, background: PAPER, boxShadow: '0 20px 60px rgba(0,0,0,0.7)', padding: '34px 50px', boxSizing: 'border-box',
        opacity: fade(t, at - 0.1, at + 0.25) * (1 - smooth(u01(drop, 0.7, 1))), clipPath: `inset(0 0 ${lerp(0, 40, drop)}% 0)`}}>
        <div style={{fontFamily: F_MACHINE, fontSize: 22, color: '#7A6656', letterSpacing: '0.12em'}}>BALLOT PAPER · VOTE FOR ONE</div>
        {CANDS.map(([n, d], i) => <div key={n} style={{display: 'flex', alignItems: 'center', gap: 34, height: 140, borderBottom: i < 2 ? '1px solid #D8CABA' : 'none'}}>
          <div style={{width: 70, height: 70, border: `3px solid ${INK}`, position: 'relative', flex: 'none'}}>
            {i === 1 && <svg width={70} height={70} style={{position: 'absolute', left: -3, top: -3}}>
              <path d={`M12,12 L${12 + 46 * Math.min(1, x * 2)},${12 + 46 * Math.min(1, x * 2)}`} stroke={EMB.red} strokeWidth={7} strokeLinecap="round" />
              {x > 0.5 && <path d={`M58,12 L${58 - 46 * (x - 0.5) * 2},${12 + 46 * (x - 0.5) * 2}`} stroke={EMB.red} strokeWidth={7} strokeLinecap="round" />}</svg>}
          </div>
          <div><div style={{fontFamily: F_NARRATOR, fontWeight: 400, fontStretch: '115%', fontSize: 40, color: INK}}>{n}</div>
            <div style={{fontFamily: F_MACHINE, fontSize: 21, color: i === 1 ? '#2E6B3A' : '#7A6656', marginTop: 2}}>{d}</div></div>
        </div>)}
      </div>
    </AbsoluteFill>
    {/* "vote for candidates who back the treaties and reforms": cut (text audit: L137 word for word; the ballot shows it) */}
    <Steps on="vote" o={fade(t, at + 0.1, at + 0.5)} />
    <Caption t="Illustrative ballot (no real candidates)" top={186} o={fade(t, at + 0.2, at + 0.6)} since={t - at - 0.2} />
  </AbsoluteFill>;
};
