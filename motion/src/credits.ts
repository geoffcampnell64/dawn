// On-screen credit policy (Geoff, 10 Dec): never show stock-library credits (Pixabay) on screen; they go in the
// video description (docs/description_credits.md). NASA/agency and data sources stay on screen.
// Geoff, 11 Dec: "generated still" never appears on screen.
// A caption is split on " · " / newlines; any segment that mentions Pixabay is dropped (its description too).
// v8 (Geoff, 15 Dec): photo and footage licence credits go to the description too. Safety net: any segment naming Wikimedia
// Commons, "photo:" or Flickr is dropped, so they cannot come back. Not "CC BY" alone: data sources carry it (Epoch AI, Glottolog).
export const onScreen = (t: unknown): string => {
  if (typeof t !== 'string') return t as string;
  return t.split(/\s+·\s+|\n/).filter((p) => !/pixabay|supplied footage|generated (still|image|plate)|wikimedia commons|\bphoto:|flickr/i.test(p)).join(' · ').trim();
};

// v8 (Geoff 15 Dec): on-screen data sources that several files share. B1 (sectionB/RulerSet.tsx, L19): the film's simulation
// against the AI Futures Project's Q3.5 forecasts (motion/src/data/aif_q35_2026.json: every figure, its URL and date).
export const SRC_AIF_Q35 = 'AI Futures Project, “Q3.5 Timelines Update”, 10 Nov 2026';
export const SRC_B1 = `simulation: the film’s model, typical run that goes well (run 4316) · forecasts: ${SRC_AIF_Q35}, each author’s all-things-considered median, assuming no further deliberate slowdown · linear axes`;
// v8 (Geoff 15 Dec): The Anthropic Institute's report of 15 Dec 2026 (PDF assets/papers/anthropic_scaling_agents_20261215.pdf, text
// docs/research/anthropic_scaling_agents_report.txt; https://www.anthropic.com/institute/scaling-agents). Used by the A13 paper page
// and chart (sectionA/InstitutePage.tsx, Charts.tsx ChartShare) and P2-009b READ (p2a/Dec26.tsx).
export const SRC_SCALING_AGENTS = 'The Anthropic Institute, “Evidence from scaling agents at Anthropic”, 15 Dec 2026';
