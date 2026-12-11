// EVERY number the voxel cube sequence uses (A03-cubezone = L5 + L7's first sentence; B8-cubes = L25), in one place.
// Switch the whole sequence to another simulation run by changing `CN` at the bottom (and re-recording L25 to match).
//
// The rule (Geoff, review 3; docs/cubes_consistency.md): WHAT YOU HEAR IS WHAT YOU SEE.
//  1. On every beat the picture holds WHOLE cubes, as many as the narrator says (rounded as spoken). A partial cube only
//     exists while a count is running between beats, never on a held beat.
//  2. Big on-screen numbers are the narrator's numbers, in the narrator's words ("nearly 8", "about 120").
//  3. The exact data lives only in the 18 px source line, which states it as the source of the rounded number.
//  `data` = the exact value (source line only). `cubes` = whole cubes shown on the beat. `say` = the on-screen wording.

export type Beat = {data: number; cubes: number; say: string};
export type CubeNumbers = {
  run: string;
  // people, trillion hours a year (= cubes); the opening builds the 1 trillion-hour unit cube (1,000 one-billion-hour voxels)
  y1800: Beat; y1900: Beat;
  today: Beat & {think: number; phys: number; thinkData: number; thinkSay: string; physSay: string};
  people2040: {data: number; think: number; phys: number};
  // the machines (this film's simulation), trillion human-equivalent hours a year (= cubes)
  series: [number, number][];                    // [year, value] log-interpolated between points; the camera and the dates use it
  passSay: string;                               // machines = people's thinking work (whole cubes = today.think)
  y2030: Beat; y2040: Beat;
  ratio: Beat; fullTime: Beat; perPerson: Beat;
  growth?: Beat;                                 // 2030 -> 2040 as a multiple (L25 11 Dec r7 take: "grown more than eight hundred times")
  src: {hist: string; ilo: string; think: string; machines: string; sim: string; ratio: string; fullTime: string};
};

// ---- CURRENT: wargame round 4 (data/wargame_labour_by_year.csv), the run L25 was recorded to ----
const SERIES_V4: [number, number][] = [[2027, 0.0006721], [2028, 0.05713], [2029, 4.984], [2030, 123.0], [2031, 866.9], [2032, 2121], [2033, 3890],
  [2034, 7114], [2035, 11560], [2036, 16990], [2037, 26100], [2038, 42090], [2039, 67330], [2040, 108200]];
export const WARGAME_V4: CubeNumbers = {
  run: 'wargame round 4',
  y1800: {data: 1.293, cubes: 1, say: 'a little over 1'},                  // "a little over one cube"
  y1900: {data: 2.140, cubes: 2, say: 'about 2'},                           // "about two cubes"
  today: {data: 7.745, cubes: 8, say: 'nearly 8', think: 2, phys: 6, thinkData: 1.911,  // "nearly eight trillion hours"
    thinkSay: 'about a quarter', physSay: 'the rest'},                      // "About a quarter of it ... The rest"
  people2040: {data: 9.191, think: 2, phys: 7},                             // 2.298 + 6.893 in the simulation (not spoken)
  series: SERIES_V4,
  passSay: 'late 2028',                                                     // "pass people in thinking work in late 2028"
  y2030: {data: 123.0, cubes: 120, say: 'about 120'},                       // "about 120 cubes"
  y2040: {data: 108200, cubes: 108000, say: '108,000'},                     // "108,000 cubes"
  ratio: {data: 11772, cubes: 0, say: 'nearly 12,000'},                     // "nearly 12,000 times all the work humanity does"
  fullTime: {data: 48.1, cubes: 0, say: '48 trillion'},                     // "about 48 trillion of them working full time"
  perPerson: {data: 5230, cubes: 0, say: 'more than 5,000'},                // "more than 5,000 for every person alive"
  src: {
    hist: '* rough estimate: population × 44% at work × ~3,000 h a year: 1.3 trillion h in 1800 (range 1.0-1.6), 2.1 in 1900 (1.6-2.5) · OWID population; Huberman & Minns hours',
    ilo: 'ILO modelled estimates 2026: 3.64 billion employed × 40.9 h actually worked a week = 7.7 trillion h · unpaid care not counted',
    think: 'thinking work = ISCO groups 1-4 (managers, professionals, technicians, clerical): 24.7% of employment, ILO 2026 = 1.9 of 7.7 trillion h',
    machines: 'machine work in human-equivalent hours · this film\'s simulation',
    sim: 'machine work in human-equivalent hours · this film\'s simulation, typical run: 123 trillion h in 2030, 108,200 in 2040',
    ratio: 'simulation, 2040: 108,200 trillion h ÷ 9.19 trillion h of all human work = 11,800',
    fullTime: '48 trillion = 108,000 trillion h ÷ 2,250 h a year (full-time) · 2040 population 9.2 billion (UN WPP 2024, medium) · simulation',
  },
};

// ---- CURRENT: wargame v5 (data/wargame_labour_by_year.csv: v5 Pact run 4316, the typical run among the good ones; yearly
// rates at 1 Jan), the run L25 was re-recorded to (10 Dec): "in 2028", "by the start of 2030 ... about two hundred cubes",
// "by 2040 ... nearly a hundred and ninety thousand cubes", "roughly twenty thousand times", "more than eighty trillion",
// "about nine thousand for every person alive". Check: docs/wargame_review/V5_RESULTS.md (L25 rows).
const SERIES_V5: [number, number][] = [[2027, 0.006476], [2028, 0.9583], [2029, 40.52], [2030, 224.6], [2031, 718.8], [2032, 2036], [2033, 3921],
  [2034, 7669], [2035, 13450], [2036, 22710], [2037, 39510], [2038, 63930], [2039, 109800], [2040, 187700]];
export const WARGAME_V5: CubeNumbers = {
  ...WARGAME_V4,                                                            // 1800, 1900, today: historical + ILO, unchanged
  run: 'wargame v5',
  people2040: {data: 9.200, think: 2, phys: 7},                             // 2.300 + 6.900 in the simulation (not spoken)
  series: SERIES_V5,
  passSay: '2028',                                                          // "pass people in thinking work in 2028" (2028.18)
  y2030: {data: 224.6, cubes: 200, say: 'about 200'},                       // "about two hundred cubes"
  y2040: {data: 187700, cubes: 190000, say: 'nearly 190,000'},              // "nearly a hundred and ninety thousand cubes"
  ratio: {data: 20400, cubes: 0, say: 'roughly 20,000'},                    // "roughly twenty thousand times all the work humanity does"
  fullTime: {data: 83.4, cubes: 0, say: 'more than 80 trillion'},           // "more than eighty trillion of them working full time"
  perPerson: {data: 9070, cubes: 0, say: 'about 9,000'},                    // "about nine thousand for every person alive"
  growth: {data: 836, cubes: 0, say: '~840×'},                             // 11 Dec r7 take: "By 2040 that has grown more than eight hundred times" (187,700 / 224.6 = 836)
  src: {...WARGAME_V4.src,
    sim: 'machine work in human-equivalent hours · this film\'s simulation, typical run: 225 trillion h a year at the start of 2030, 187,700 in 2040 (×836)',
    ratio: 'simulation, 2040: 187,700 trillion h ÷ 9.2 trillion h of all human work = 20,400',
    fullTime: '83 trillion = 187,700 trillion h ÷ 2,250 h a year (full-time) · ÷ 9.2 billion people in 2040 (UN WPP 2024, medium) = 9,070 each · simulation',
  },
};

export const CN: CubeNumbers = WARGAME_V5;
