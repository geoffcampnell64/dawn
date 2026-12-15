# Story editor review: "Evidence from scaling agents at Anthropic" (Anthropic Institute, 15 Dec 2026)

Lens: what this source changes in the film's argument, and the cheapest honest way in.

**Exact report lines (full PDF text: docs/research/anthropic_scaling_agents_report.txt; PDF: assets/papers/anthropic_scaling_agents_20261215.pdf). Page numbers are from the page footers.**
- p. 3: "In August, Claude led 26% of our AI R&D, up from under 1% in February."
- p. 3: "Agents now substantially outnumber employees. As of October 2026, our most-used internal agent platform had about 43,000 agents running at any one time, up from about 30,000 in August. By comparison, we had about 5,300 employees this fall."
- p. 2 (key findings): "By October 2026, our most-used internal agent platform had about 43,000 agents running at any one time, compared with about 5,300 employees."
- p. 20: "We calculated that in May 2026, an engineer would need over 10 workweeks to read what their agents write in one workweek."
- Cover: "Evidence from scaling agents at Anthropic" · "Published December 15, 2026".

All figures below come from these lines, so the "verify against the PDF" checks are done. On screen, use the report's own phrase **"running at any one time"**, not "at once". Read: the source notes (all), script parts 00 (L1-L35), 02, 03; sectionA PaperPages.tsx (A10, A12/A12C), Charts.tsx ChartShare (A13), Chips.tsx (A16), p2a/Dec26.tsx (P2-009b READ), p2b/Dec26.tsx, sectionB/Crowd.tsx header (L27).

## Verdict: is it critical? No.

- **The headline is already in the film.** L9 says "Claude now leads about a quarter of its research work, up from almost none at the start of 2026". A13 charts the same series: 26% in Aug 2026, under 1% in Feb 2026, taken from the R&D Automation Index of 17 Sep. The new report repeats those exact figures. It confirms the film and does not overtake it.
- **The speed-up is already in the film.** The AECI "2.2x above trend" is the same finding L9 narrates through METR (Nov) and shows on the AECI chart. The threshold crossing is covered by the AI R&D Risk Update (10 Dec, A12C).
- **The oversight gap is already in the film.** L41 has "Anthropic already says its staff read very little of what its own AI agents do" (P2-009b).
- **Nothing in the report contradicts a line of the film.** The one mild tension is L27, "millions of them can work on one problem without the friction that slows any human organisation". The report measures friction today: λ ranges from 0.38 to 0.91, and one team made 61,435 permission requests in a day. L27 is about superintelligence, though, not 2026 agents, so it stands. Don't put the team-scaling data under it.
- **What is new and vivid** is scale: ~43,000 agents running at once against ~5,300 staff (Oct 2026). This will be the press headline ("agents outnumber employees"). Leaving it out makes nothing in the film wrong. Putting it on screen makes the film look current for almost no cost, because A13 already draws the 5,300 staff bar.

## Ranked options

### 1. A13 chart: add an "agents at once" bar beside the staff bars (on-screen only, preferred)
- **Attaches to:** A13 `ChartShare` (Charts.tsx), under L9 "...now leads about a quarter of its research work, up from almost none at the start of 2026." The ember staff bars (about 3,800 in early 2026, about 5,300 in Sep 2026) already rise on "its research work".
- **Add:** a third bar in machine ink, rising ~0.7 s after the staff bars (on "up from", before "almost none"). Use the house zoom-out, not a log axis: as the cool bar climbs, the bar scale eases from 0.04 to ~0.0125 px per unit. The two ember bars shrink to ~48 and ~66 px, and the agent bar tops out at ~540 px. The label holds to the end of the shot (~3 s of reading).
  - Bar label: `about 43,000` / `agents running at any one time · Oct 2026` (the report's own wording, p. 3)
  - Group tag: "the team also grew" becomes `people, and agents running at any one time`
  - Caption, line 3 becomes: `staff: about 3,800 early 2026 (Revelio Labs estimate), about 5,300 Sep 2026 (S-1) · agents: about 43,000 running at any one time on the most-used internal agent platform, Oct 2026 (Anthropic Institute, Evidence from scaling agents at Anthropic, 15 Dec 2026, p. 3)`
  - Caption, line 1: append `· the Aug 2026 figure restated by the Anthropic Institute, 15 Dec 2026`
- **Figure:** "~43,000 agents at once vs ~5,300 employees, Oct 2026" (the ratio is about 8 to 1).
- **Why it matters:** it is real, measured evidence for L11's "hire as many copies as your chips can run" and for "many minds in parallel", ten seconds before the film asks the viewer to imagine it. Warm against cool is the film's own grammar.
- **Misreading risk: medium.** An agent is not a researcher-equivalent; many do clerical coordination. Peak concurrency and headcount are different units, and the months differ (Oct against Sep). So:
  - Keep "running at any one time" in the label.
  - Never say "workers" or "researchers".
  - Don't draw a "x8" multiplier.
- **Clutter:** A13 already carries the lead line, the code context and the staff bars in 7.9 s. If it reads crowded, set `SHOW_CODE = false` (the flag exists). The grey code line is context the narration never mentions.
- **Cost:** code only, one re-render of A13, no VO. Both numbers are checked against p. 3 of the PDF.

### 2. P2-009b READ (L41): turn the illustrative stream into a measured one (on-screen only)
- **Attaches to:** `ReadLittle` (p2a/Dec26.tsx), under L41 "Anthropic already says its staff read very little of what its own AI agents do."
- **Change:** replace the mono header over the stream, `what its AI agents do`, with a measured line, so the shot's element count stays the same:
  - `May 2026 · one workweek of an engineer's agents' writing · over 10 workweeks to read`
  - Caption: append `· Anthropic Institute, Evidence from scaling agents at Anthropic, 15 Dec 2026, p. 20`
  - **Variant 2b (paper grammar, more cost):** lay p. 20 beside p. 11 on the table and light "an engineer would need over 10 workweeks to read what their agents write in one workweek" on "agents do". Only take this if the beat can hold two lit lines; it is ~4.5 s and already holds the one lift-out the film keeps, so I prefer the label.
- **Figure (exact, p. 20):** "in May 2026, an engineer would need over 10 workweeks to read what their agents write in one workweek".
- **Why it matters:** it is the strongest number in the report for the "losing control" strand. It turns "very little" into a measured ratio, and it supports L41's next beat ("approval is a formality"). It is from May, before agent counts more than tripled, so the real gap today is likely wider.
- **Misreading risk: low to medium.**
  - Don't phrase it as "staff read under 10%". The report measures reading time, not the share actually read.
  - Keep "illustrative" in the caption for the stream and the reader.
  - Leave out "a third of agent output goes to checking work". Its meaning cuts both ways (agents policing agents), and it would muddy the beat.
- **Cost:** code only. Don't add a second paper page here; the existing lift-out stays the beat's one emphasis (Geoff's v8 paper rule).

### 3. A13 caption-only update (fallback if option 1 is judged too busy)
- **Attaches to:** A13, same shot.
- **Change:** only the caption line-1 append from option 1 (`the Aug 2026 figure restated by the Anthropic Institute, 15 Dec 2026`).
- **Figure:** "Claude led 26% of Anthropic's AI R&D in August, up from under 1% in February".
- **Why it matters:** it shows the film's L9 number is the latest published figure on release day. "Now leads" in L9 stays defensible, because a report from mid-December still gives August as the latest month.
- **Misreading risk:** none. **Cost:** one caption string.

### 4. Narration pickup at the end of L9 (small narration change, ~1.8 s; only if Geoff wants it spoken)
- **Attaches to:** after L9's last sentence ("...up from almost none at the start of 2026."), before L11 ("AI research happens almost entirely on computers...").
- **Wording:** "Its agents already outnumber its staff." (six words, about 1.8 s, no numbers, ends on a fact). It paraphrases the report's own headline line, "Agents now substantially outnumber employees." (p. 3). Pair it with option 1, so the cool bar lands on "outnumber".
- **Why it matters:** it bridges straight into L11's "as many copies as your chips can run". It is the one line from this report a viewer is likely to have heard in the news.
- **Misreading risk: low.** "Outnumber" is exactly what the report claims (agents at once against employees). The numbers live on screen, not in the voice.
- **Cost:**
  - one ElevenLabs pickup, matched to the L9 take;
  - extend A13 by ~2 s;
  - shift everything after it in Section A (timeline.json) and the film total.
- **Recommendation:** skip it for a final cut. Option 1 already says this visually.

### 5. Paper page of the report (only together with option 4; otherwise not recommended)
- **Attaches to:** either of two places.
  - **(a)** A cut from A12C into the report before A13, with p. 3's "In August, Claude led 26% of our AI R&D, up from under 1% in February." lit on "a quarter".
  - **(b)** If the option 4 pickup is recorded: p. 3 under "Its agents already outnumber its staff.", with "Agents now substantially outnumber employees." lit on "outnumber". The cover's title and "Published December 15, 2026" are in frame first, per Geoff's rule that the title and date must read.
- **Why (b) works:** it matches the film's L9 grammar, where the narrator's claim is followed by the real lit line. The line is the report's headline, and the page carries its date, which signals currency.
- **Why (a) does not:** A13's word timing starts exactly on "Anthropic says". A page there takes time from the chart, which already shows the same 26%. L9 already holds two paper beats and one chart in 29 s.
- **Cost of (b):** rasterise pp. 1 and 3 at 1800 px (as with tools/edit/p2_dec26_pages.py), take the boxes from pdftotext -bbox, and build one new `Beat` in PaperPages.tsx, plus option 4's VO and timeline shift.

## Do not use (high misreading risk)
- **"October's agent work ~200x March's".** The report itself warns this is volume, not capability. Viewers would hear "AI got 200 times better".
- **"Workweek-or-more work went from 4% to ~70% of agent output".** It sits beside L7's METR "more than two working days" and would look like a contradiction, or like the film is behind. They measure different things: Sonnet-estimated person-time of agent-team output, against one model's 50% task horizon. Keep METR as the measure.
- **Team scaling (λ, "100 agents ~10x faster than 10 to reach 95%") under L27.** The evidence is mixed: the gain from 8 to 32 microscope agents was only ~20%, and there was permission spam. Placed under L27, it invites a challenge to "without the friction". Better left out.
- **"Better models make the same team better" (1.08x, 1.4x, 2.2x) on the A17 loop.** The loop is labelled illustrative. Mixing in a real measurement blurs the house split between measured and illustrative.

## Checks before any on-screen use
- Done: 43,000, 5,300, "October 2026", 26% (Aug) / under 1% (Feb) and "May 2026, over 10 workweeks" all match the report text (pp. 2, 3, 20).
- Wording: on screen say "running at any one time" (the report's phrase). "Fall" headcount (5,300) and A13's existing "Sep 2026 (S-1)" agree.
- Keep the source's title and date on screen in the house caption style (data and paper sources stay on screen, faint, with no box).
