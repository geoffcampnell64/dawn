// Robust word cues for Part One (vo/P1/words.json mixes transcriptions: old takes write numbers as digits, "2028", "60 ,000";
// the v5 re-takes spell them out, "twenty twenty-eight." / "sixty thousand"). Both the transcript and the query are reduced
// to the same spoken-word stream: lower case, punctuation dropped, hyphens split, numbers written out as said (years as
// "twenty forty", others as "ninety thousand"), and the fillers "a", "and", "one" (before hundred/thousand/...) dropped.
// A query may be a word or a phrase, in digits or in words; the LAST query token may be a prefix ("don" -> "don't").
// Pure: no imports.
export type Word = [string, number, number];
type Tok = {w: string; a: number; b: number};

const ONES = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen',
  'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const under100 = (n: number): string[] => (n < 20 ? [ONES[n]] : n % 10 ? [TENS[Math.floor(n / 10)], ONES[n % 10]] : [TENS[n / 10]]);
const under1000 = (n: number): string[] => {
  const h = Math.floor(n / 100), r = n % 100, out: string[] = [];
  if (h) out.push(ONES[h], 'hundred');
  if (r || !h) out.push(...under100(r));
  return out;
};
const intWords = (n: number): string[] => {
  if (n === 0) return ['zero'];
  const out: string[] = [];
  for (const [v, name] of [[1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']] as [number, string][]) {
    const q = Math.floor(n / v); if (q) { out.push(...under1000(q), name); n -= q * v; }
  }
  if (n) out.push(...under1000(n));
  return out;
};
const numWords = (raw: string): string[] => {
  if (raw === ',000' || raw === '000') return ['thousand'];
  const digits = raw.replace(/,/g, '');
  if (!/^\d+(\.\d+)?$/.test(digits)) return [raw];
  const [ip, fp] = digits.split('.'); const n = parseInt(ip, 10);
  if (!raw.includes(',') && !fp && n >= 1100 && n <= 2099 && n % 100 !== 0) {     // a year, said "twenty forty", "nineteen oh five"
    const hi = Math.floor(n / 100), lo = n % 100;
    return [...under100(hi), ...(lo < 10 ? ['oh', ONES[lo]] : under100(lo))];
  }
  const out = intWords(n);
  if (fp) out.push('point', ...fp.split('').map((d) => ONES[+d]));
  return out;
};
const FILLER = new Set(['a', 'and']);
const SCALE = new Set(['hundred', 'thousand', 'million', 'billion', 'trillion']);
/** reduce one transcript word (or a query word) to spoken tokens */
const spokenOf = (t: string): string[] => {
  const parts = t.toLowerCase().replace(/[’']/g, '').split(/[-\s]+/);
  const out: string[] = [];
  for (const p0 of parts) {
    const p = p0.replace(/[^a-z0-9,.]/g, '').replace(/^[.]+|[.]+$/g, '');
    if (!p || p === ',') continue;
    if (/^[\d,.]+$/.test(p) && /\d/.test(p)) out.push(...numWords(p.replace(/[.,]+$/, '').replace(/^,(?!000)/, '')));
    else out.push(p.replace(/[,.]/g, ''));
  }
  return out;
};
const clean = (ts: string[]): string[] => ts.filter((w, i) => !FILLER.has(w) && !(w === 'one' && SCALE.has(ts[i + 1] ?? '')));

const cache = new WeakMap<Word[], Tok[]>();
const stream = (ws: Word[]): Tok[] => {
  let s = cache.get(ws); if (s) return s;
  const all: Tok[] = [];
  for (const [t, a, b] of ws) for (const w of spokenOf(t)) all.push({w, a, b});
  s = all.filter((k, i) => !FILLER.has(k.w) && !(k.w === 'one' && SCALE.has(all[i + 1]?.w ?? '')));
  // fillers are kept only when the query itself asks for them (single-word queries like "a" or "and")
  cache.set(ws, s); (s as Tok[] & {raw?: Tok[]}).raw = all; return s;
};

/** seconds into the line of the n-th occurrence of `q` (a word or phrase, digits or words); null if absent */
export const findCue = (ws: Word[], q: string, n = 1, end = false): number | null => {
  const qa = spokenOf(q); if (!qa.length) return null;
  const qc = clean(qa), useRaw = qc.length === 0, Q = useRaw ? qa : qc;
  const S = useRaw ? (stream(ws) as Tok[] & {raw?: Tok[]}).raw! : stream(ws);
  let k = 0;
  for (let i = 0; i + Q.length <= S.length; i++) {
    let ok = true;
    for (let j = 0; j < Q.length && ok; j++) ok = j === Q.length - 1 ? S[i + j].w.startsWith(Q[j]) : S[i + j].w === Q[j];
    if (ok && ++k === n) return end ? S[i + Q.length - 1].b : S[i].a;
  }
  return null;
};
/** the first alternative that is found (e.g. ['nearly', 'about'] for a word a re-take may change); throws if none */
export const cueIn = (ws: Word[], label: string, q: string | string[], n = 1, end = false): number => {
  for (const alt of Array.isArray(q) ? q : [q]) { const t = findCue(ws, alt, n, end); if (t !== null) return t; }
  throw new Error(`cue not found: ${label} ${JSON.stringify(q)} ${n}`);
};
