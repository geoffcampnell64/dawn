// On-screen credit policy (Geoff, 10 Dec): never show stock-library credits (Pixabay) on screen; they go in the
// video description (docs/description_credits.md). NASA/agency and data sources stay on screen.
// Geoff, 11 Dec: "generated still" never appears on screen.
// A caption is split on " · " / newlines; any segment that mentions Pixabay is dropped (its description too).
export const onScreen = (t: unknown): string => {
  if (typeof t !== 'string') return t as string;
  return t.split(/\s+·\s+|\n/).filter((p) => !/pixabay|supplied footage|generated (still|image|plate)/i.test(p)).join(' · ').trim();
};
