# Film-wide continuity and production review (10 Dec 2026)

Sources: shots/film_shots.csv (262 rows, the original plan), script/parts (v10), the ledger, the P1 plans and the director's notes. Plan only. Nothing was generated.

## 0. Flags that need action first
1. **L61 still says the coin aloud:** "...with the coin still in the air." The coin is spoken three times (L1, L61, L147), not two. Either cut those words from L61 (re-record together with L39/L41/L46) or confirm the part file is stale.
2. **New L46 (kill authority) has no shots.** The CSV predates v9. L135's "digital dictatorship" also needs a picture (P7-006 only shows ownership).
3. **Rhymes A, B and C are broken by the Part One changes.** P1-039 (the empty port) and P1-005 (the generated shift change) were both replaced, so P5-004, P2-038 and P7-007 have nothing to rhyme with. P7-027 is a full chamber of generated people, which pattern 1 says will be rejected. Fix: use one real time-lapse (port, dawn to day) cut at three times of day, and real footage of a parliament chamber both empty and in session (European Parliament audiovisual service, Commons).
4. **The P2-011 coin "landings go dark"** breaks "it never lands" and spends a fourth coin appearance. Show the racing-run figure on the SimGrid instead (already liked), with about half the runs lit as failed.
5. **P2-012's "today" line says Nov 2026.** The house rule is Dec 2026.

## 1. Motifs: one evolution each, never repeated as-is
| Motif | Appears (plan) | Evolution rule |
|---|---|---|
| **Coin** | Cold open (P1-004), end of P1 (L35), end of P2 (P2-049), close burst + P7-028 | Light changes, the coin doesn't. P1: hard cold key, tumbling. P2: first sunrise light from screen right, dip to black. Close: full dawn, and the camera leaves the coin while it still turns. Spoken only in L1 and L147 (see flag 1). The ping sound plays at these four moments only. |
| **Earth** | P1-001/002, title, P1 card, P2-034/048 night globe, P6-002 burn, P7-024 dawn | One three.js Earth. Each Part card turns it to that Part's geography, and the heat grows across the film: P2 the Pacific (US/China, the Pact), P3 Africa (malaria, the clinic), P4 the Sahara/sunbelt at dawn (solar), P5 a deepwater coast with the Moon entering the frame, P6 South Asia with the limb burning furthest (this leads into P6-002), Ending: no heat, a true-colour terminator sweeping dawn (P7-024 pays off P1-002). Use the same card layout each time and never the same face. |
| **Cubes** | P1 (one continuous shot), P2-046, P5-010, P7-021 | Each return **continues the last state** and never restarts it. P5-010: the thinking cubes are already ink and the physical cubes ember. P7-021: the physical cubes are matched, at 2041. **Cut P2-046** (PFD dollars next to the hour-cubes mixes units). Other unit grids (P4-021 compute, P4-003 TW) use flat squares, not cubes, so nobody reads them as hours. |
| **Gap Ruler** | 15 rows across the film | Too many (type-card fatigue). Keep about 6: P1 crossovers, P2-040 (laws before 2030), P3-044 (beyond 2041), P4-006 (gas to 2066), P6-025 (to 2290), P7-021 (it closes). Drop the rest or fold them into the charts. |
| **MINDS network** | P2 has 12 abstract C shots, P3 has 4, P7-002/011 | Each Part adds one new behaviour: P2 drift (one cluster's paths bend around the test frame and it never shows), P3 networks entering matter (numerals, cells, an atlas), P4 a physical grid (steel, not inks; it isn't a mind), P7-002 the drift completes. **P7-011, P2-025 and P2-041 are people**, so their dots are ember, not ink. All of them are alive all the time. |
| **Paper beats** | Liked in P1 | 2–3 per Part, always real pages with a yellow highlighter: P2 the joint statement and the CISA/NSA guidance (replace P2-015/016 type), P3 Binder and Macip 2024, P4 the IEA grids report, P6 Hansen 2023 and Raymond 2020, Ending Tessler et al. 2024 (*Science*, AI mediation). Vary the page action so the beats don't repeat. |
| **Bursts** | P1 open, P3-001a, P7-027a | **Cut P3-001a**: it reuses the opening's cells, iris and petri dish and spoils the close. Keep the close reversed, which works only if each circle has appeared as a real shot by then. |

**Burst payoffs (OpenBurst ORDER, 23 images).** Each must return later as a real shot built from the same image: tokamak→P4-026 · quantum→P3-013 · nozzle→P5-027 Artemis · steel_ladle→P5-015 · solar→P4-008 · jwst→P7-017 · radio_dish→P7-016 · turbine, tower→P4-005/P7-003 · brain→P3-018 · wafer→P2-026/P4-022 · fibre→P4-023 · moon→P5-028 · petri, cells→P3-015 · iris_gold→P3 L87 · lens, sun→P7-019/020. Already paid off: coin_face, actuator (P1 C2); netsphere stays burst-only. **Orphans:** *atlas* (no line about it) and *reactor* (nothing planned; add a shot at L115 or L101, or swap the image).

## 2. Chart system
**Inventory (67 CODE-CHART rows, plus the type diagrams), by type:**
| Type | Charts |
|---|---|
| Line, solid → dashed | P1 METR and both crossovers; P3-020, 034, 038; P4-009; P5-017; P6-003, 004, 015, 018, 024; P7-022 |
| Bars by year | P1 robot fleet; P2-045 PFD; P4-010 solar; P5-007, 008 |
| Two-state / share | P3-016, 032, 035, 039, 041, 042; P4-012, 016, 027; P5-014, 020, 023 |
| Unit grids | cubes, P1 robot squares, P3-008, P4-003, P4-021, P5-025, P7-013 |
| Maps | P2-028, P3-023, 031, P4-015, 017, 020, P6-006, 008, 009, P7-006 |
| Zoom-outs | P3-009, P5-029, P6-025, P7-018 |
| Illustrative | P2-036, P3-023, 030, 031, P5-013, P6-016, SimGrid |

**Shared rules (one kit, motion/src/charts):**
- Colour: ember for human work and people; the inks for machine work and AI compute. Two more roles need Geoff's OK: **heat (look D) = the planet** (emissions, temperature, CO2) and **steel = neutral quantities** (money, TW, price). Without these, climate charts have no rule to follow.
- Linear axes, with stepped zoom-outs as in METR. Measured lines solid; simulation dashed from a "Dec 2026 · today" marker. **Bars:** real bars solid, simulated bars outlined with a dashed stroke. Choose one style for the whole film; P4-010 and the P1 audit currently disagree (outlined vs hatched).
- Every chart builds on its words, holds its payoff for 1–2 s plus a beat, and carries a source caption in the bottom-left in mono. Sims get "Simulation · typical good run · not a forecast". Illustrative charts say "illustrative" on screen.
- Lines are labelled directly. No legends, no fixed 100% bars that imply a claim.

**Duplicates and deception risks:**
| Chart | Issue | Fix |
|---|---|---|
| P3-009 timeline to the pyramids | Binder's 12–35k **researcher-years** drawn as calendar time: deceptive | Show person-years as a stack of units, not a calendar |
| P2-046 PFD beside cubes | Mixed units | Cut |
| P3-020 / P3-034 / P3-038 | Three "deaths falling" lines in one Part | Keep malaria and deaths averted; make cervical cancer a sentence-level bar or cut it |
| P4-010 vs P4-012 | Both say "under a tenth" | Merge; P4-012's source is still pending |
| P6-004 / P6-015 / P6-016 | Three temperature lines; P6-016 illustrative would be appended to measured data | One measured chart (Pinatubo dip annotated, 1.5 °C rule), then a **separate** labelled illustrative panel |
| P6-024 / P7-022 | Same CO2 chart | P7-022 continues it (held), not rebuilt |
| P5-013 income vs dividend | Implies the lines meet | Mark it illustrative or cut it (L109 says "have to", not "do") |
| P4-027, P2-036 | Plasma gain read as plant output; climate share has no number | Label "heating power"; mark P2-036 illustrative |

## 3. Sourcing and budget
| Part | Shots | GEN-STILL | GEN-VIDEO | STOCK + ARCHIVE | CODE (all) | Gen with people (predicted rejects) |
|---|---|---|---|---|---|---|
| P1 (orig.) | 51 | 12 | 1 | 2 | 30 | 4 (all already replaced) |
| P2 | 49 | 10 | 0 | 0 | 39 | 4 (P2-004, 014, 038, 043) |
| P3 | 45 | 11 | 0 | 3 | 30 | 5 (P3-019, 024, 026, 029, 040) |
| P4 | 28 | 7 | 1 | 3 | 17 | 2 (P4-011, 019) |
| P5 | 32 | 16 | 0 | 2 | 13 | 7 (P5-002, 006, 009, 012, 015, 022, 024) |
| P6 | 26 | 10 | 1 | 2 | 13 | 2 (P6-007, 023) |
| P7 | 31 | 14 | 0 | 1 | 14 | 6 (P7-010, 012, 014, 025, 026, 027) |

Predicted: **about 26 of the 70 remaining generated shots will go to real footage.** Many unpeopled places are also real and free (Alaska, pumpjacks, Pinatubo/USGS, reef, braided river/Landsat, basalt, open-pit mine, Almería, rail).

**Real sources:** P2 DVIDS (drones, submarines for L45/46), NOAA buoys, EP/Commons chambers and Alaska · P3 NIH/NIAID, CDC PHIL, Commons labs, Debug (licence) · P4 DOE/NREL, Commons grid and solar, EUROfusion (licence) · P5 NASA (Artemis, LRO), Commons Almería, Pixabay ports and steel · P6 NOAA coral, USGS Pinatubo, NASA Earth Observatory · Ending NOAA/CETI whales, NASA, Internet Archive. Pixabay always goes through the AI filter and a 4-frame strip check.

**Money:** fal spend so far is **about $3.01** (73 calls, including about $1.08 of video; 39 of the calls were model tests). The ledger double-logs many calls (an API "~$" row plus a manual "USD" row, and the "burst v2 0.48" row repeats 16 rows), so it should be de-duplicated. Remaining estimate: about 28 generated stills (future objects only: chip, factory cell, SST, lunar base, mass driver, tug, orbital assembly, far-side array, probe, exoplanet, DAC wall, modular chemical units, fusion site) × ~2.5 tries × $0.03 + expands ≈ **$3.5**, plus about 8 videos × 1.5 × $0.125 ≈ **$1.5**. Projected total **≈ $8–9, under the $20 target.** The constraint is Geoff's review time, not money. ElevenLabs is a separate budget: Part One's VO took about 6.7k credits, so the remaining ~5.5k words need about 31k credits plus retakes, and roughly 200 SFX need about 11k.

## 4. Pacing
| Part | Original est. | VO at P1's real rate (2.85 w/s) |
|---|---|---|
| P1 incl. cold open | 9.3 min | 7.0 (actual 6:57) |
| P2 | 8.9 | 7.9 |
| P3 | 8.3 | 7.4 |
| P4 | 5.2 | 4.2 |
| P5 | 6.0 | 5.0 |
| P6 | 4.9 | 4.0 |
| Ending | 5.8 | 4.0 |
| **Total** | **48.4** | **39.5 + about 2.5 of cards, holds and credits ≈ 42 min** |

The original estimates ran about 20% long, so expect about 15% fewer shots per Part.

Risks:
- **P2 is 80% code** (17 type cards, 12 abstract). It needs real footage: DVIDS for L45/46, paper beats for L43, a real chamber, a real fab. Cap type cards at about 6.
- **Dead stills:** P5 (16) and P7 (14). Each needs real motion: live code, a time-lapse, or one video.
- **Montage sameness:** L115/L117, L83 "firsts", L141–143 and the Ending dark mirrors. Give each a different grammar (a split-screen, a single continuous move, the ruler carrying captions). Don't make all of them hard-cut 3 s strings.

**Sound:** effects and music follow picture lock per sequence, as in the sound plan: VO, then lock, then SFX from the sfx/ library (reused), then one ElevenLabs music cue per sequence (2–4 per Part). Arc: P2 tense but bright (organ, ticking pulse), P3 wonder (glassy arpeggios), P4 orchestra + synth ostinato, P5 horns and warm strings, P6 organ heat swells, Ending: the OPEN_score_v3 theme returns, with the coin ping answered at the close. No piano, no drum kit, no minor key.

## 5. Production order
1. **Cross-film kits before any Part:** the chart kit with the colour roles, the Earth Part-card template (all six cards in one pass), network behaviours, the paper-beat template.
2. **VO re-records:** L39, L41, L46, L135, and L61 if the coin is cut. Then words.json.
3. **P2** (the coin and SimGrid decision, plus the rhyme B chamber).
4. **P3**, **P4**, **P5**, **P6**, in that order.
5. **Ending last**: its dark mirrors need P4-005, P5-011 and P5-018, and its burst needs every payoff shot. Those three should be unpeopled generated or real stills that can be regraded to night.
6. **Music and the final mix** per Part as each locks.

**Decisions for Geoff now (to avoid Part One-style rework):** (a) L61 coin words; (b) the coin is not shown in mid-P2 (SimGrid instead); (c) the Earth geography per Part card; (d) the heat/steel chart colour roles and the simulated-bar style; (e) rhymes A–C: real time-lapse and chamber, or drop them; (f) the Gap Ruler cut to about 6; (g) the atlas and reactor burst orphans; (h) the P3 burst cut; (i) generated people are banned up front (real or cut), so no stills are made for those 26 shots.
