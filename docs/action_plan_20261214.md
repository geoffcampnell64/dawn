# Action plan after the family review (14 Dec 2026)

Inputs:
- Geoff's conversation with his wife and brother (12 Dec, weighted most heavily);
- three viewer personas (docs/review_viewer_*.md);
- the story editor (review_story), art director (review_art) and data-viz audit (review_dataviz);
- the font panel (font_options);
- research on AI tells (research_claudisms, research_ai_visual_tells);
- pacing (pacing_eval).

## 1. What the family said (synthesis)
1. **Put the "why" up front.** Say early what the film will argue, like a thesis: the stakes are extremely high, this is one last opportunity, and we have time to act. Viewers give a video a very small window.
2. **Front-load the simple version.** Ask what someone should take away if they leave at minute 10. Basic ideas, simply explained, first; detail can deepen as the film goes on. ("For Leah, what do you want to communicate?")
3. **One thread, repeated like a mantra.** The coin flip is the motif. Flip it at the start; let it recur. At the end it lands, spins on its edge, tips one way, then the other, and the film cuts out before it settles.
4. **Title and thumbnail matter.** Suggested title: "Humanity's Coin Flip", with "The Dawn of the Superintelligence Era" as subtitle, or posted like a film.
5. **Make the call to action carry more weight.** It is a hopeful message: we can act. People need something tangible or they feel defeated. Put it in the description too. (Geoff: two calls to action already exist, one for everyone and one for people in the field.)
6. **Mark the parts clearly**, both visually and in sound. The chapter cards exist; make them land harder.
7. **Reduce visual complexity and on-screen text.** Some graphs are plain, so replace bar charts and up-and-to-the-right curves with something more effective.
8. **Release strategy.** One long film; Geoff's earlier 1 h 15 min video held its audience. Cut one or two shorts afterwards as hooks back to the full film.

## 2. Where the other reviewers agree (and what it adds)
| Family point | Agreement | Extra evidence |
|---|---|---|
| Why up front, first minute | All 3 viewers, story editor | First-minute stay rate ~60/40. The cold open drains by 0:45 (Wells card, Part One card, labour statistics). L3's audio repeats L5's statistics (an error). |
| Simple first, detail later | General viewer, story editor | Method stretch 3:30–5:10 is a likely exit point; dense bursts at 0:42–1:20 and 5:12–5:40. |
| Coin as mantra | Story editor | The "before 2030 / leverage" thread goes silent for about 23 min (15:56–39:32), and Parts Three to Six play as a catalogue: the sag all three viewers felt (about 18:00–34:00). |
| Coin ending | Story editor, art | The film currently ends on the coin's skull face, so the image resolves; it should stay unresolved. The Haldane card follows in v3. |
| Call to action | Policy viewer, story editor | CTA is concrete but gets about 2.5 min of wonder after it; no end card; no URL. |
| Fewer words on screen | Text research, viewers | 20–22 px labels are too small on a phone; captions repeat the narration word for word; mono on every caption is an AI tell. |
| Plain graphs | Data-viz audit | 118 charts: 64 PASS, 46 FIX, 8 REWORK. Five colours for machines, crossover date written three ways. |
| Part markers | Story editor | The cards set the rhythm but don't signpost; suggestion: one plain line under each card title. |

## 3. Decisions for Geoff (script is locked: these need your OK)
1. **D1 Thesis in the cold open.** Add 1-2 sentences after the coin-flip line, saying what the film covers and that it turns on choices made before 2030.
   - Draft: "This film follows three things: how fast machines are passing us, what could go badly wrong in the next few years, and the agreements that would make it go well. Most of it turns on decisions made before 2030." (2 sentences, ≤35 words each, no aphorism, ends on a fact.)
   - Cost: one ElevenLabs line, and an opening re-time; this goes with the L3 re-record we need anyway.
2. **D2 The mantra.** Recommended: mostly visual, with the coin returning at every chapter card (match cuts), so no new narration. Add at most two short spoken callbacks where the thread goes quiet: the end of Part Three and the end of Part Five, each pointing back to "before 2030". Alternative: visual only.
3. **D3 Title.** YouTube title "Humanity's Coin Flip: The Dawn of the Superintelligence Era". On-screen title card: keep, or add "HUMANITY'S COIN FLIP" above it.
4. **D4 The odds.**
   - Picture fix (no OK needed): the survey that sits on screen under the coin-flip line says something different; replace it with the sources the line refers to.
   - Your call: the chart at 38:52 shows the Pact's own simulated failure count, which breaks your "no odds from the model" rule. Remove it, or show it and say it (the policy viewer argues saying it would strengthen the case).
5. **D5 Trim the method stretch** (L19–L21, 3:30–5:10 old), by about 30–40 s. Or keep the words and only make the picture simpler.
6. **D6 Fonts** (docs/font_options_20261212.md, samples in review/fonts/).
   - Default: swap only the data font, IBM Plex Mono → **Chivo Mono** (same width, nothing reflows).
   - Favourite deep cut: **B612** for data plus **Old Standard TT** for quotes (more legible, less "mono everywhere", needs one review pass).
   - Either way, fix the Wells quote, which is set in Inter Tight.
7. **D7 Coin ending.** It lands, spins on its edge, tips one way then the other, and the film cuts to black before it settles, then the Haldane card. It needs a new coin render on your PC (the same coin asset, a new move). I'll write the Blender prompt once you agree.

## 4. Picture-only actions (no script change), in order
| # | Action | Source | Status |
|---|---|---|---|
| 1 | Fill the placeholders with your new material: server aisle (2:30), submarine (P2A card), turbine thermal (P4), robots installing solar (Kling 4 clip), SEZ satellite mosaic (code), chemical plant, lunar launcher (P5), coral, quarry, air-capture fans (P6) | Geoff | in progress |
| 2 | L3 re-record (statistics said twice); check "an hour of ours" (L27, recorded as "hours"?) | story/general | ready |
| 3 | Coin as the chapter thread: match cuts into and out of cards (coin into Parts Two and Three; horizon into Part Six; ruler into Part Four; glow into Part Five; ground to orbit into Part Seven) | family, match-cut agent | prototyping |
| 4 | Each chapter card lands harder: one plain signpost line under the title, plus a sound cue (ElevenLabs SFX, one take reused) | family, story | to do |
| 5 | Cut and shorten on-screen text: remove captions that repeat the narration, raise key labels to ≥28 px, remove AI-writing tells (em dashes, stock words) | family, text audit | audit finishing |
| 6 | Data-viz fixes: P3B sources (one-line bug), solar price ticks, SIMULATION/forecast tags, one "2028" label, two machine colours, legends to direct labels, no dotted lines | data-viz | to do |
| 7 | Replace "plain" charts where a better form exists (8 REWORKs) | family, data-viz | to do |
| 8 | Art fixes: replace the garden meal, avatar heads → pawns, empty chamber for the ending rhyme, "the gap" as the empty port + cube tower, wrong stock shots (endometriosis, weights security, trucks, shipyard, newborn) | art | to do |
| 9 | Hold the CTA question "…before 2030?" on screen, plus an end card with the three actions (people / people in the field) | family, story | to do |
| 10 | AI-look tweaks: varied easing, less glow and cyan, not every still pushed, grain | visual agent | prototyping |
| 11 | Stutter: conform 25/30 fps clips, interpolate slowed clips | stutter agent | measuring |
| 12 | Captions check (burn-in test, phone and desktop) + an accurate SRT for upload | plan | after v4 |
| 13 | Description: thesis, chapters with timestamps, both calls to action, sources, credits | family | to do |
| 14 | After release: 2 shorts as hooks (the coin open, the Riemann proof) | family | later |

## 5. Assets
- Kept as generated (Geoff, 14 Dec): port crane control room, the opening-burst circles, the "country of geniuses" data hall.
- Office shot (S16, "vast office"): Pixabay has nothing at the scale of hundreds of people. The best free options are Coverr's open-plan clips (assets/broll/S16_office_6389.mp4, S16_office_156.mp4), about the same scale as the current shot. For real scale: a Midjourney still from you, then image-to-video (prompt below).
- Rotating solar panel: Blender prompt sent (docs/blender_prompt_solar_panel.md).

### Midjourney prompt: vast office (S16)
`documentary photograph, wide interior of a vast modern open-plan office floor seen from a mezzanine, hundreds of people at long rows of straight desks with dual monitors, glass meeting rooms along the sides, concrete columns receding into the distance, daylight from tall windows mixed with even ceiling light, a few people walking in the aisles, deep perspective, 24mm lens, natural colour, slight film grain --ar 16:9 --style raw --s 50`
Avoid: readable screens, logos, curved desks, glossy CGI look.

## 6. Order of work
1. Placeholders in (agents running), L3 re-record, then render v4.
2. Your decisions D1–D7.
3. Text, data-viz and art fixes plus match cuts and the font swap, in one pass per section, then re-render.
4. Stutter fixes, captions test, full QA, final film.
