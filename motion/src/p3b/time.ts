// P3B time warp. Every literal time in src/p3b is in "v03 time": seconds from the start of L75 as the VO stood before the 11 Dec
// re-takes (frozen in data/words_v03.json). The live timing is vo/P3/lines.json + vo/P3/<line>.words.json. Words of each line are
// matched old -> new (longest common subsequence), and the matched pairs make a piecewise-linear map, so a re-recorded line
// (L77 on 11 Dec; L81 later if "cheap pills" changes) carries its beats with it. Unchanged lines just shift.
//   toOld(tNew): live P3B seconds -> v03 seconds (components draw in v03 time)
//   toNew(tOld): v03 seconds -> live P3B seconds (shot cuts, Sequence offsets)
//   w(line, word, nth): the live time of a spoken word, expressed in v03 time (use this for any new beat)
import lines from '../../../vo/P3/lines.json';
import v03 from './data/words_v03.json';
import w75 from '../../../vo/P3/L75.words.json';
import w77 from '../../../vo/P3/L77.words.json';
import w79 from '../../../vo/P3/L79.words.json';
import w81 from '../../../vo/P3/L81.words.json';
import w83 from '../../../vo/P3/L83.words.json';
import w85 from '../../../vo/P3/L85.words.json';
import w87 from '../../../vo/P3/L87.words.json';

type Wd = [string, number, number];
const LINES = ['L75', 'L77', 'L79', 'L81', 'L83', 'L85', 'L87'] as const;
const LIVE: Record<string, Wd[]> = {L75: w75 as Wd[], L77: w77 as Wd[], L79: w79 as Wd[], L81: w81 as Wd[], L83: w83 as Wd[], L85: w85 as Wd[], L87: w87 as Wd[]};
const LS = Object.fromEntries((lines.lines as {line: string; start: number; dur: number}[]).map((l) => [l.line, l]));
const T0 = LS.L75.start;
export const liveStart = (line: string) => LS[line].start - T0;
export const LIVE_END = LS.L87.start + LS.L87.dur - T0;                    // end of L87, live P3B seconds
// 14 Dec: L88 ("None of these cures arrives on its own. They come in the runs where the agreements were made before 2030.") follows L87
// as the medicine section's last line. It has no v03 words, so it adds no warp anchors (the warp still ends on L87's words).
export const LAST_END = LS.L88 ? LS.L88.start + LS.L88.dur - T0 : LIVE_END;   // end of the last line (L88), live P3B seconds
const OLD = v03 as unknown as {starts: Record<string, number>; words: Record<string, Wd[]>};
export const OLD_END = 259.18;                                            // end of L87 in v03 time

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9'-]/g, '');
// LCS of two word lists -> matched index pairs
const lcs = (a: string[], b: string[]) => {
  const n = a.length, m = b.length, d = Array.from({length: n + 1}, () => new Int16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) d[i][j] = a[i] === b[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
  const out: [number, number][] = []; let i = 0, j = 0;
  while (i < n && j < m) { if (a[i] === b[j]) { out.push([i, j]); i++; j++; } else if (d[i + 1][j] >= d[i][j + 1]) i++; else j++; }
  return out;
};
// anchors [old, new], both in P3B seconds; word starts and ends
const ANCH: [number, number][] = [[0, 0]];
for (const ln of LINES) {
  const o = OLD.words[ln], nw = LIVE[ln], os = OLD.starts[ln], ns = liveStart(ln);
  for (const [i, j] of lcs(o.map((x) => norm(x[0])), nw.map((x) => norm(x[0])))) {
    ANCH.push([os + o[i][1], ns + nw[j][1]]); ANCH.push([os + o[i][2], ns + nw[j][2]]);
  }
}
ANCH.push([OLD_END + 30, LIVE_END + 30]);
ANCH.sort((p, q) => p[1] - q[1]);
const MONO = ANCH.filter((p, k) => k === 0 || (p[0] > ANCH[k - 1][0] && p[1] > ANCH[k - 1][1]));   // strictly increasing both ways
const interp = (x: number, a: 0 | 1) => {
  const b = (1 - a) as 0 | 1;
  if (x <= MONO[0][a]) return MONO[0][b] + (x - MONO[0][a]);
  for (let k = 1; k < MONO.length; k++) if (x <= MONO[k][a]) { const p = MONO[k - 1], q = MONO[k]; return p[b] + ((x - p[a]) / (q[a] - p[a])) * (q[b] - p[b]); }
  const L = MONO[MONO.length - 1]; return L[b] + (x - L[a]);
};
export const toOld = (tNew: number) => interp(tNew, 1);
export const toNew = (tOld: number) => interp(tOld, 0);
// a live word (nth occurrence, punctuation ignored), in v03 time; `end` = the word's end instead of its start
export const w = (line: string, word: string, nth = 1, end = false) => {
  const ws = LIVE[line]; let c = 0;
  for (const x of ws) if (norm(x[0]) === norm(word) && ++c === nth) return toOld(liveStart(line) + (end ? x[2] : x[1]));
  throw new Error(`p3b/time: no word "${word}" #${nth} in ${line}`);
};
// the same word in LIVE P3B seconds (for beats on words the v03 take never said: the warp squeezes an inserted phrase into a few
// v03 milliseconds, so shots that play under one (L81 "Today ... one person in five", L83 "Expert forecasts ...") run on live time)
export const wl = (line: string, word: string, nth = 1, end = false) => toNew(w(line, word, nth, end));
