# Part Four: The Engine. Critique and re-plan (L89-L101)

Plan only. Nothing is built, generated or re-recorded without Geoff's yes. "(Pn)" = pattern n in director_notes.md.

## Verdict on the original plan
Too much mood and generated stand-ins: fog, "dark horizon", "dusk, reused dark", generated line workers, a generated sea. It also has two cut-and-returns (P4-003/004 and P4-006/007 as separate shots) and no picture for five spoken claims (the 2% share, AI steering plasma, AI chip layout, the 2x batteries, the decade to approve). Gaps in the data: **the simulation has no solar series** (data/README), so "tenfold" and "nearly half" cannot be charted yet. "Gap Ruler" is not defined anywhere in docs/.

## Shot by shot
Words = the narration each shot plays under. Order follows the script.

| ID | Verdict | Predicted Geoff note | Revised shot |
|---|---|---|---|
| 001 | KEEP | "Fine, same system as the other cards." (P8) | "Part Four. The Engine." The heat-vision Earth card on black space, the limb burning. Code. 5 s. |
| 002 | CHANGE | "Mist again? Towers in fog say 'mood', not 'limit on AI'." (P3, P2) | "Through the 2030s… power plants to run them." **Real**: high-voltage lines feeding a data-campus substation at low sun (Pixabay with AI tags filtered; Commons cat. *Electrical substations*). Slow drift R, hard backlight, no fog. |
| 003+004 | CHANGE: merge | "One idea, one shot. Don't show the terawatt and then cut to an area chart." (P6, P5) | "Today the world's data centres… About a fifth of it goes to AI." **One continuous unit chart**, 1 dot = 1 GW (a large power station). A sliver of ~60 dots (data centres today, ember outline, "≈2%, IEA") → "a terawatt…": 1,000 dots pack into one block, held 2 s → world today ≈3.6 blocks → a year counter runs 2027→2040 off the sim's quarterly series (data/wargame_medoid_quarterly.csv), adding blocks to ≈15, the AI band in ink on top (19-21%). Payoff "≈15 TW · AI ≈ a fifth" held 3 s. Linear: the camera zooms out once. Caption: "2026: IEA estimate. 2027-2040: simulation (median run)." The dots drift slightly at all times (P4). |
| 005 | CHANGE | "Dusk, exhaust lit from below, 'reused dark'? That's the gloomy hall again. Show me the real thing." (P3, P9) | "The early build-out is dirty… doing exactly that." **Real first**: a gas turbine plant at golden hour (Commons cat. *Gas turbine power plants*, Pixabay), or press/editorial of a real on-site plant (xAI Colossus, Memphis; Stargate, Abilene). Fallback: a **new generated still** echoing P1-A14 (the same kind of campus, seen from the turbine side, golden hour, grand scale), after a reality brief. Not the P1-A14 image itself (each image used once). 2.5D push, exhaust heat shimmer in code. Delete "reused dark in the Ending". |
| 006+007 | CHANGE: merge, CUT 007's picture | "A heat field over a dark horizon is mood. Show the forty years and the centuries." (P3, P5, P6) | "The bet is… stays in the air for centuries." **One continuous timeline**, linear: a plant bar built ~2026 runs 40 years to ~2066 (ember) → zoom out: a CO2 bar continues past 2100 into "centuries" (to ~2500, labelled "most of it for centuries; some for millennia, IPCC"). The words land on their steps; payoff held. |
| 008 | KEEP | "Good, if it's real and sharp." (P8) | "In this version… solar leads it." **Real** dawn aerial of a solar field, rows to the vanishing point (Pixabay, NREL image gallery, Commons). Check 4-frame strips for AI uploads. |
| 009 | CHANGE | "Where's the paper? And why does the chart say 'every increase' when it goes up in 2022?" (P5, P10) | "A solar panel is a factory product… there has ever been." Line from data/solar_pv_module_price.csv ($132/W 1975 → $0.12/W 2025, IRENA/Nemet via OWID). It draws forward on a linear axis, then the y-axis rescales into 2010-2025 so the recent fall reads. The 2021-22 rise is shown, not hidden. End label held. Then a **paper beat**: IEA World Energy Outlook 2020, highlighted in yellow: "solar PV is now the cheapest source of electricity in history", with its qualifier ("low-cost financing… high-quality resources") in frame. |
| 010 | CHANGE | "Real bars only until you have the sim numbers." (P10) | "The world's solar fleet passed three terawatts… in 2025." Bars 2010→early 2026 (IRENA Renewable Capacity Statistics / SolarPower Europe GMO); the 2022 bar (~1 TW) and the 3 TW bar light up on "three times". Then one stacked bar, world electricity 2025 (absolute, TWh, Ember), the solar slice <10% labelled. |
| 011 | REPLACE | "Generated crews: no." (P1) | "once robots take over the installation…" **Real** robot installers: AES "Maximo" press b-roll, Charge Robotics, Built Robotics, Terabase (editorial licence to request). Fallback: a generated still of the machine alone, no people, from ref S4 + one HappyWan clip on his yes. |
| 012 | CHANGE (blocked) | "Source?" (P5, P10) | "…supplying nearly half of it." If Geoff supplies the sim's solar series: the 2025 bar from 010 is joined by a much taller 2040 bar (absolute, 14 TW), solar ≈ half, outlined as simulation. Never a fixed 100% bar (P5). If not: real NASA Earth Observatory images of Bhadla or Longyangxia solar parks, a slow push, no number on screen. |
| 013 | CHANGE | "Is it real weather? Make it move all the time." (P2, P4) | "Hour by hour… every second." A **real** AI forecast field (ECMWF AIFS open charts, CC BY 4.0: cloud/solar radiation over Europe) animates over the SimGrid dot map; loads twinkle in ember, supply in cool. Always moving. |
| 014 | CHANGE + add 014b | "A glass battery is a stand-in; show 'through the night'." (P2, P4) | "Cheap sodium batteries… through the night." **Real** grid battery site at dusk into night (NREL gallery, DOE, Commons), then a real sodium-ion cell (CATL Naxtra press image, editorial; fallback a generated object still, look B, with an orbit and light sweep in code). **014b** "By the mid-2030s… a full shift": two bars, Wh/kg of the best cells in production today vs 2x, the second outlined, "simulation". |
| 015 | KEEP, real data | "Real maps or nothing." (P5) | "The grid costs almost as much… where people live." Global Solar Atlas PV potential (World Bank/Solargis, CC BY 4.0) fades in; NASA Black Marble night lights (public domain) appear over it; the gap is held. |
| 016 | CHANGE | "Show me the IEA page." (P8) | "The International Energy Agency estimates… exists now." Paper beat: IEA *Electricity Grids and Secure Energy Transitions* (2023), highlighted line in frame. Then two bars, today's ~80M km and the same again by 2040, the second drawing to equal height, held. |
| 016b | ADD | (gap) | "A single new line can take a decade to approve." Paper beat: the real SunZia Transmission record (BLM EIS, public domain), with the dates 2006 → approval → 2023 construction start highlighted. |
| 017 | KEEP | "Alive, please." (P4) | "Superintelligence goes after… take years." Route draws over real SRTM contours with survey ticks; then a stack of real EIS pages, counting. |
| 018 | CHANGE | "Contrast the old with the new, real first." (P9) | "From around 2030… ordinary assembly lines." **Real**: a giant power transformer on a heavy-haul trailer (Commons/DVIDS). Then a generated SST cabinet on a line, no people, from real prototype photos (reality brief first). |
| 019 | REPLACE | "Generated line workers. Absolutely not." (P1) | "Robots string the lines…" **Real**: Bonneville Power Administration / WAPA public-domain footage of linemen on a tower, plus a real line robot (Hydro-Québec LineRanger/LineScout media; drone pilot-line stringing). A helicopter alone is not a robot (P2). |
| 020 | CHANGE | "Which lines are real?" (P5) | "…into continental supergrids." Map: existing HVDC links solid (Viking Link, NordLink, NorNed; OSM power=line, ODbL), simulated ones dashed; pulses always moving. Preceded by real cable-ship footage (Commons; NKT/Prysmian press). |
| 021 | KEEP, fix data | "Is it 2,000 by 2040 or by 2041?" (P10) | "By 2040… as there is today." Unit blocks, 1 → ≈2,000, accumulating quarterly, zoom-out on a linear axis; payoff held 3 s. Sim: 1,452x at 2040.0 and 2,135x at 2040.75, vs 2027. |
| 022 | KEEP + add | "Where's 'AI lays out chips'?" (P2) | "AI lays out chips… millimetres instead of centimetres." A real die photo (Fritzchens Fritz, CC0) with placement blocks settling in code (labelled "illustrative"), then the P2-026 chip, image-edited into a stack with clear coolant channels (one object). |
| 023 | CHANGE: one shot with 022 | "Not more light streams; show the real part." (P6, P2) | "Light replaces copper… arithmetic with light." Continuous pull-back from the stack to the package: copper links swap to fibre; then a real photonic processor (Lightmatter, Nature 2025, press image). |
| 024 | CHANGE | "What is the Gap Ruler?" (P5) | "Better design… throw away as heat." A logic gate computes forward (heat sheds in ember), then uncomputes and the energy comes back. Labelled "after 2040, speculative". Code, always moving. |
| 025 | REPLACE | "Real sea exists for free." (P9) | "Its fuel comes from seawater and lithium…" Real sea at dawn (Pixabay) → NASA Earth Observatory image of the Atacama lithium ponds. |
| 026 | KEEP, real | "Different from the burst's tokamak." (each image once) | "The hard parts…" Real plasma footage (JET via EUROfusion/UKAEA, MAST-U, KSTAR, W7-X; licences to check), one-point. |
| 026b | ADD | (gap) | "AI already steers plasma…" Paper beat: Degrave et al., *Nature* 2022 (CC BY), yellow highlight. |
| 027 | CHANGE | "Bar on its own means nothing." (P5) | "In the early 2030s… settles the physics." Q bars: JET 1997 ≈0.67 (solid), breakeven Q=1 rule, simulated >10 (outlined). Builds, held. |
| 028 | CHANGE | "No domes; tokamaks don't have them." (P3, P9) | "By 2040… feeding the grid." Real ITER construction aerials (ITER Organization, credit; commercial use to confirm), slow drift. Then the Part ends on transmission lines at golden hour (a new real clip, echoing 002). |

## Claims needing a source
| Claim | Best real page | Flag |
|---|---|---|
| Electricity limits AI; plants slower than chips | IEA, *Energy and AI* (2025); turbine backlogs (GE Vernova results) | |
| Data centres <0.1 TW, ~2% | IEA *Energy and AI*: 415 TWh in 2024 ≈ 0.05 TW, ~1.5% | "two percent" is high for 2024; the sim's 2027 AI figure is 1.3% |
| 15 TW, 4x, a fifth by 2040 | the sim's median series | 14.0 TW at 2040.0, 15.2 at end-2040; today ≈3.6 TW (Ember) |
| Gas beside US data centres | IEA *Energy and AI*; Entergy/Meta Hyperion filings; SELC on xAI Memphis | |
| 40-year plants; CO2 for centuries | EIA/IEA plant lifetimes; IPCC AR6 WG1 ch.5 | |
| Cheapest electricity ever | IEA WEO 2020 exec summary | qualified there |
| Module price learning | OWID (IRENA/Nemet) | 2021-22 rise |
| >3 TW early 2026, ~3x four years before | SolarPower Europe GMO 2025-29; BNEF/SPE "1 TW" (2022) | 3 TW date to confirm |
| <10% of electricity 2025 | Ember *Global Electricity Review 2026* | |
| Installs 10x, nearly half by 2040 | none: **no sim series** | blocked |
| AI weather | ECMWF AIFS operational (Feb 2025); Lam et al., *Science* 2023 | |
| Sodium batteries; 2x Wh/kg | CATL Naxtra launch (Apr 2025) | 2x is the sim |
| 80M km | IEA *Electricity Grids and Secure Energy Transitions* (2023) | "pledges", not "targets" |
| Decade to approve; EIS years | IEA grids report; CEQ EIS timeline report (avg 4.5 yrs) | |
| Transformer lead times; SSTs | Wood Mackenzie/NREL lead-time studies; DOE SST programmes | |
| 2,000x compute | the sim | see 021 |
| AI chip layout | Mirhoseini et al., *Nature* 2021 | **disputed** (Nature addendum, critiques) |
| Microfluidic cooling | van Erp et al., *Nature* 2020; Microsoft (2025) | |
| Optics vs copper | NVIDIA co-packaged optics (GTC 2025) | |
| Photonic arithmetic | Ahmed et al. (Lightmatter), *Nature* 2025; Hua et al., *Nature* 2025 | |
| Reversible computing | Landauer 1961; Bennett 1973; Vaire test chip | |
| Fuel, heat, waste | ITER/EUROfusion fusion pages | |
| Q>10 early 2030s | Creely et al., *J. Plasma Phys.* 2020 (SPARC, Q≈11 design) | ITER rebaselined: D-T operation 2039 |

## Top 10 predicted objections
1. Generated people in 011 and 019 (P1).
2. Fog, dusk and "dark" mood in 002, 005 and 007 (P3).
3. Cut-and-return between the TW unit and the area chart, and between the timeline and the heat field (P6).
4. Fixed 100% solar bars implying a falsehood (P5).
5. "Nearly half" and "tenfold" have no data (P10).
6. "Every increase made panels cheaper" vs the 2022 uptick on our own chart (P10).
7. "Two percent" vs IEA 1.5%; 15 TW and 2,000x land at the *end* of 2040 (P10).
8. Stills without motion (battery, SST, stacked chip) (P4).
9. Stand-ins: glass battery, generic light streams, a domed "fusion plant" (P2).
10. Five spoken claims with no picture (2%, AI plasma, AI layout, 2x batteries, approval decade) (P2).

## Paid generations (only after real routes fail; stills first, then STOP)
| Shot | Item | Cost |
|---|---|---|
| 005 | campus turbine still (fallback) | $0.03-0.09 |
| 018 | SST still | $0.03-0.09 |
| 022 | chip stack image edit | $0.03 |
| 014 | sodium cell still (fallback) | $0.03 |
| 011 | robot still + 1 HappyWan clip (fallback, on his yes) | $0.16 |

Likely $0.10-0.25; worst case with retries and clips ≈$0.70. Re-recording is ElevenLabs, per line, only if edits are approved.

## Minimal script edits (proposed only; writing guide checked)
1. L95: "so every increase in production has made panels cheaper" → "so rising production has made panels steadily cheaper." (fact: the 2021-22 rise)
2. L95: "and they now make the cheapest electricity…" → "and in sunny places they now make the cheapest electricity there has ever been." (IEA qualifier)
3. L91: "around two percent" → "between one and two percent", unless a 2026 estimate supports 2%.
4. L91/L99: "By 2040" → "By the end of 2040" for 15 TW and 2,000x, or leave as is and the charts end at 2040.75.
5. L99: "AI lays out chips better than human designers can" → "AI helps lay out chips" if Geoff wants present-day truth (the claim is disputed).
