# L75 malaria — Debug push-back map + gene-drive explainer (design)

Brief (Geoff, 10 Dec): keep the microscope shot; go **much further** on Debug — a visceral, honest
map of mosquito/malaria range today and how we push it back, region by region; and an **intuitive
on-screen gene-drive explainer** as the line is said. Design first. This doc: sources, beat map,
options (2 rounds of critique), recommendation, asset list. Mocks: `review/options/malaria/`
(scratch comps `motion/scratch/malaria/`). No generation yet; nothing in `motion/src` touched.

L75 span on the P3 timeline: starts 201.612 s; frame-0-relative times below are from `vo/P3/words.json`.

---

## 1. Sources (with URLs + licences)

**Burden / range (the map).**
- WHO **World Malaria Report 2025** (deaths 2024 ≈ **610,000**; ~282 M cases; ~95% of deaths in the
  WHO African Region; **~75–76% of African-Region deaths are children under five**).
  who.int/news/item/04-12-2025-… · figures also in WHO GHO.
- Per-country deaths (2024), used for the choropleth: **WHO Global Health Observatory via Our World in
  Data**, "Estimated number of malaria deaths" (dataset id 1242319, last updated 2026-05-22).
  ourworldindata.org/grapher/number-of-deaths-from-malaria-who — **downloadable CSV, OWID + WHO; cite both.**
  (Pulled here: 65 countries, Σ ≈ 609,930. Nigeria ~185k, DRC ~68k, Niger ~35k lead.)
- Historical range retreat (real precedent): **Hay et al. 2004, Lancet Infect Dis 4(6):327–336**,
  "Global distribution and population at risk of malaria" — malarious **land area ~53% → ~27%** of
  Earth over the 20th c.; eliminated from N. America, Europe, Russia, Australia. (Paywall; cite figure.)
- WHO list of **countries certified malaria-free** (47 as of 2025; recent: Egypt & Cabo Verde 2024,
  Georgia, Suriname, Timor-Leste 2025). who.int/teams/global-malaria-programme/elimination/…

**Debug / sterile-male (the mechanism).**
- **Crawford et al. 2020, Nature Biotechnology 38:482–492**, doi:10.1038/s41587-020-0471-x — Verily
  "Debug" Fresno: **14.4 M males across 293 ha (3 neighbourhoods), 2018; −95.5% biting females**
  (95% CI 93.6–96.9; up to −99% in the most isolated area). Automated rearing + sex-sorting.
  (Paywalled PDF; cite. Author correction Aug 2020.)
- Verily Debug Fresno blog results (company-reported): 68% (2017), 95% (2018), 84% (2019).
- Context (Wolbachia / sterile-insect, real releases): **World Mosquito Program AWED trial, Yogyakarta**
  (Utarini et al. 2021, NEJM) **−77% dengue**, −86% hospitalisation; **Singapore Project Wolbachia**;
  **Oxitec "Friendly" Aedes, Brazil**. Use only as corroboration, not on the malaria map.

**Gene drive (the explainer).**
- **Kyrou et al. 2018, Nat Biotechnol 36:1062–1066** — CRISPR *doublesex* drive, caged *A. gambiae*:
  **100% prevalence in 7–11 generations → population collapse**, no resistance seen.
- **Hammond et al. 2021, Nat Commun 12:4589** (open access, CC BY) — large indoor cages, Terni:
  full suppression in **245–311 days (~1 yr)**. **Figures reusable under CC BY.**
- Self-limiting / reversible designs (split drive, daisy-chain, reversal drive) — still **confined to
  labs / large cages**; **Target Malaria** field work was **non-gene-drive** sterile-male releases and
  was **suspended by Burkina Faso in Aug 2025** (sovereignty/ethics). Honest caveat for the explainer.

**Real precedent map (solid, measured history).**
- **New World screwworm eradication by sterile-insect technique** — US declared free **1966**;
  Mexico **1991**; Guatemala/Belize **1994**; El Salvador **1995**; Honduras **1996**; Nicaragua
  **1999**; Costa Rica **2000**; Panama **2006**; held at the **Darién barrier** (COPEG, Pacora
  plant, ~20 M sterile flies/week). **2023– resurgence** pushing north (US human case Aug 2025).
  Sources: **USDA APHIS/ARS**, **ASM "Rise, Fall and Resurgence" 2025**, Nat Geographic. (Sources
  differ on Panama: 2002 vs 2006 — label the uncertainty.)
- Historical mosquito eradications: *Anopheles gambiae* eliminated from **Brazil 1940** and **Egypt
  1945** (Soper, Paris green) — a second honest precedent if wanted.

**Footage / stills (free, licence-checked).** Keep the existing shots and captions already in `P3B.tsx`:
red-blood-cell SEM (NIAID, PD); *Anopheles* clip (Dunpharlain, Commons CC BY-SA 4.0); *Aedes* pupae
(CDC, PD) under the sort overlay; embryos (Vanaciass, Commons CC BY 4.0); children to school (Stibej,
Commons CC BY-SA 4.0); community health worker (US PMI, PD). All maps/diagrams = **code only** (open
data). Commons is rate-limited and `thumb.wikimedia.org` is currently network-blocked here — fetch the
few stills on Geoff's PC.

---

## 2. Beat map (phrase → what the viewer sees)

Times = seconds from L75 start (word timings, `vo/P3/words.json`).

| t (s) | Phrase | On screen |
|---|---|---|
| 0.0–3.7 | "Malaria kills around six hundred thousand people a year." | **KEEP** red-blood-cell SEM + `610,000 deaths a year`. |
| 3.8–11.3 | "A single-dose cure ~2030 … vaccine ~90% effective a few years later." | SEM holds; small type beats land `~2030 cure` / `~90% vaccine`. |
| 12.2–15.0 | "Projects like Debug … raise mosquitoes by the million" | Real CDC pupae footage; count ticks up (**mechanism (b) frame 04**). |
| 15.8–17.0 | "sort out the males with machine vision" | Machine-vision scan + boxes `male 0.97 / female 0.98`; females flagged (04). |
| 17.9–21.7 | "release males that produce no offspring, so the population shrinks with every generation." | Generation counter **G0→G4** + falling population curve; `eggs that don't hatch` (**05**). |
| 22.9–30.3 | "Aimed at the mosquitoes that carry malaria … **pushes the disease back one region at a time**." | **The push-back MAP (a)**: today's burden → front recedes edge-inward; `one region` lands on a region clearing (**01→02**). |
| 31.2–38.2 | "**Gene drives**, which spread a trait through a whole wild population, wait until designs that limit themselves or can be reversed have been proven." | **Gene-drive explainer (c)**: normal inheritance → a drive → self-limiting/reversible (**06→07→08**), one idea per clause. |
| 39.2–46.0 | "Because most of those deaths are of small children, every region cleared shows up … as more children reaching school age." | Map's cleared regions bloom warm + `children reaching school age`, cut to real school footage (**09**). |
| 46.8–58.7 | "Tuberculosis follows … universal flu vaccine … first new antibiotics in decades." | **KEEP** TB SEM + `4–6 months → 1–2 months` (unchanged). |

Design principle (house rule, Geoff): **one idea → picture + words together; the graphic changes on
every new spoken clause; no backwards, no cut-and-return** inside a developing idea. The map (22.9–30.3)
and the children bloom (39.2–46.0) are the **same continuous map**, revisited, not re-introduced.

---

## 3. Options + iteration

Two rounds; each critiqued from a **naive viewer** (first time, no background) and a **knowledgeable
viewer** (knows the science / will catch dishonesty).

### (a) The "push-back" map

- **A1 — single malaria map, simulated recession.** Today's burden (heat choropleth) → a dashed front
  recedes region by region, cleared = cool. One map, clearest.
- **A2 — real precedent first, then the sim (RECOMMENDED).** Show the **screwworm** range **really
  pushed back** (US 1966 → Panama 2006, *solid, measured*), then dissolve to the malaria map and run the
  **simulated** future push (dashed, labelled). Earns the right to show a hopeful future by proving the
  method on a real range first.
- **A3 — malaria's own 20th-c retreat.** Range in 1900 (~half the land) receding to today (solid), then
  dashed future. Honest but less visceral than A2's single-species eradication arc.

**Round 1 critique.** Naive: A1's cleared countries looked scattered/random; unclear which way the
"front" moved. Knowledgeable: a *simulated* recession with no real anchor risks reading as a promise;
absolute-deaths choropleth over-weights big countries. → **Fixes:** headers scrim for legibility on
light fills; recession made **coherent (periphery → high-burden core last)** with direction arrows and a
ringed "highest-burden core — last"; honesty stamp `SIMULATION · illustrative, not a forecast`; add the
**screwworm precedent card** as the solid anchor (A2).

**Round 2 critique.** Naive: now reads as "edges clear first, hard core last," with a clear counter
(`23/85`) and an explicit SIM label. Screwworm card reads instantly as a real, pushed-back range.
Knowledgeable: honest — measured history solid (screwworm years + Darién barrier + 2023 resurgence
caveat), future dashed and stamped; Panama date ambiguity disclosed. ✓ Frames **01, 02, 03**.

### (b) The sterile-male mechanism
- **B1** keep the existing `Sorting` overlay (machine-vision boxes on real pupae) — Geoff liked machine
  vision. **B2 (RECOMMENDED)** = B1 **extended** with the two new beats he asked for: a **generation
  counter G0→G4** and a **falling population curve** ending on the **measured** Fresno −95.5%.

**R1 critique.** Naive: the sort reads; but "produce no offspring → shrinks every generation" had no
picture. Knowledgeable: need the real number labelled as measured, not the curve. **R2:** added counter +
curve (warm = population/life, linear axis per house rule); curve illustrative, **endpoint = measured
Fresno 2018**; label fixed (was clipped). ✓ Frames **04, 05**.

### (c) The gene-drive explainer
- **C1 — three-card build (RECOMMENDED):** **normal inheritance** (a trait reaches ~half the offspring
  and **fades** into a big wild population) → **a gene drive** (nearly all offspring carry it → spreads
  through the whole population, G0→G4 grid fills) → **proven safe first** (self-limiting: spreads then
  fades; reversible: a reversal drive restores). Only the term **"gene drive"** appears on screen.
- **C2 — single animated pedigree** morphing between the two rules. Rejected: harder to read the
  ~50% vs ~100% contrast at a glance.

**R1 critique.** Naive: the normal-vs-drive contrast (sparse grid staying sparse vs grid flooding) is
immediately legible; no jargon. Knowledgeable: numbers honest — caged results (Kyrou 100% in 7–11 gens)
cited, "confined to labs/large cages pending proof" stated, matching the script's caution. **R2:** kept;
minor polish (scrims, spacing). ✓ Frames **06, 07, 08**.

**Colour.** Burden/danger = **heat_red/gold** (Look D heat-field; "heat = planet/danger"); cleared =
**cool/steel**; the AI method & machine vision = **machine_cool**; the gene-drive trait = INK lime
(machine accent) on a steel wild population; human payoff (children) = **gold/ember**. Consistent with
the film's warm = human/life, cool = machine axis.

---

## 4. Mock frames (review/options/malaria/)

| # | File | Beat | Honesty |
|---|---|---|---|
| 01 | `01_map_today.png` | burden today | real data (WHO/OWID), labelled |
| 02 | `02_map_pushback_sim.png` | recession, edge→core | **dashed + SIMULATION stamp** |
| 03 | `03_precedent_screwworm.png` | real pushed-back range | **solid = measured**; Panama date caveat |
| 04 | `04_mech_sort.png` | machine-vision sort | illustrative overlay on real footage |
| 05 | `05_mech_curve.png` | generations + pop. curve | curve illustrative, endpoint measured |
| 06 | `06_genedrive_normal.png` | normal inheritance | schematic |
| 07 | `07_genedrive_drive.png` | the drive | schematic, caged result cited |
| 08 | `08_genedrive_safe.png` | self-limiting / reversible | schematic; "confined to labs" |
| 09 | `09_map_children.png` | children reaching school | illustrative → real footage |

Mocks use DejaVu as a stand-in for Archivo/IBM Plex and a plain equirectangular projection; **final** is
rendered in Remotion with the house fonts and the existing `d3-geo` equal-earth projection + `world-atlas`
geometry (already a dependency; see `src/p2b/Map.tsx`).

---

## 5. Recommendation

- **Map:** option **A2** — screwworm precedent (solid) **then** malaria push-back (dashed). Most visceral
  *and* most honest; the real eradication earns the simulated future.
- **Mechanism:** **B2** — keep the liked machine-vision sort, add generation counter + falling curve.
- **Gene drive:** **C1** — three-card build; only "gene drive" on screen.
- Keep every KEEP shot (SEM open, TB, school footage). One continuous map, revisited for the children beat.

**Open questions for Geoff:** (1) screwworm as the precedent, or malaria's own 20th-c retreat (A3), or
both? (2) Is the dashed future push acceptable as clearly-illustrative, or cut it and lean only on the
real precedent + Debug mechanism? (3) Keep the children-bloom on the map, or go straight to the real
school footage?

---

## 6. Asset list

**Code (open data, CPU):** world map (`world-atlas` + `d3-geo`, already deps); WHO/OWID deaths CSV
(cache under `data/`); screwworm clearance years + Darién barrier (hard-coded from USDA/ASM, cited);
generation counter + population curve; gene-drive grids. New component would live at
`src/p3b/Pushback.tsx` + `GeneDrive.tsx` (**not built — awaiting Geoff's picks**).

**Footage/stills (free, licence-checked; fetch on Geoff's PC — Commons blocked here):** existing P3B
assets (SEM, *Anopheles*, pupae, embryos, school, health worker) — all already captioned in `P3B.tsx`.
Optional Hammond 2021 gene-drive cage **figure (CC BY)** if a real reference is wanted.

**No paid generation.** Everything above is code + existing free footage.

---

## 7. Built (11 Dec, Geoff's decisions)

Screwworm NOT shown (only the model for the drawing: front from the edges, barrier zone, region by region). Built in
`motion/src/p3b/` (house fonts, d3-geo equal-earth + world-atlas 50m), every L75 phrase changes the picture:

| t (s) | Phrase | Picture |
|---|---|---|
| 0–12.1 | deaths / cure ~2030 / vaccine ~90% | SEM (kept), three number lines, one per phrase |
| 12.1–15.7 | "raise mosquitoes by the million" | supplied factory footage F09a (pupae, adult emerging) → F09b (cage of millions) + count to 14,400,000 (Debug, Fresno 2018) |
| 15.7–17.85 | "sort out the males with machine vision" | CDC pupae + machine-vision boxes (illustrative); females drop, males tagged release |
| 17.85–19.75 | "release males that produce no offspring" | supplied F09c release tube (slowed 0.8×); "their eggs never hatch" |
| 19.8–22.7 | "the population shrinks with every generation" | generation counter 1→6 + dashed falling curve; endpoint **−95.5% measured, Fresno 2018** |
| 22.7–27.4 | "Aimed at the mosquitoes … rearing to release" | WHO/OWID 2024 deaths per country (measured), then AI-run release sites |
| 27.4–31.0 | "pushes the disease back one region at a time" | SIMULATION: dashed release fronts + hatched barrier, 11 regions edge → core, counter, camera onto Africa |
| 31.0–39.0 | gene drive clauses | 4-row build: normal trait (~half) → gene drive floods → limits itself / reversed; "today: confined to labs and indoor cages" |
| 39.0–42.9 | "most deaths are small children, every region cleared" | the same map, simulation further on; 3 in 4 under five (WHO); cleared land warms |
| 42.9–46.7 | "more children reaching school age" | real footage, Pixabay 292155 (credit in the description only) |

Files: `Sorting.tsx` (mechanism), `Pushback.tsx` (map, parts a/b), `GeneDrive.tsx`, data `data/malaria2024.json`
(`tools/data/export_malaria_map.py`). Anopheles clip and embryos still now unused. F09a/b/c = Geoff's supplied clips (fair use per Geoff; source TBC, captioned so on screen until known).
