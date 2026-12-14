# Chart sparkle plan (all 118 charts)

Geoff, 14 Dec: every chart should have its own sparkle, tied to the real-world thing it measures, within one family. **79 charts already have it (A), 39 are plain (B).** Each B chart below has one proposed upgrade; 9 are prototyped (stills in `sparkle/`, code in `sparkle.diff`, which applies after `text_fixes.diff`; `text_fixes_plus_sparkle.diff` has both and applies to main).

## The chart family

**Shared by every chart (never varies):**
- **Ground:** true black (Part Four's daylight maps and quantity shots keep their paper ground). Photographs and maps sit under a dark grade, never lifted blacks.
- **Type:** the existing pair only: narrator grotesk for titles, big numbers and direct labels; the machine mono for sources, ticks and small notes. Title top-left, source under it, the SIMULATION / EXPERT FORECAST mark top-right.
- **Colour logic:** warm ember and gold = people, human work, the Earth and heat; cool = machines. Within that, each chart keeps its own colours (Geoff, 14 Dec); the film-wide steel and machine-colour rule applies only to non-chart glows.
- **Labelling:** direct labels on the marks, no legends where a direct label fits; linear axes; measured history solid, simulation dashed from the Dec 2026 today line.
- **Readability:** the material never changes a value: no 3D distortion, no decoration over numbers, nothing in the subtitle band (y > ~880). No dotted outlines, no hatching, no clip-art.
- **Motion vocabulary:** slow and restrained. Draw-on with the narration; materials live quietly: drift, rise, shimmer or glint at a few px/s, deterministic per frame (seeded noise, never Math.random); one slow push at most.

**What varies (the sparkle):** the *material* of the marks or the ground, chosen from what the data physically is:
- light and heat (thermal fields, glows, caustics: #16, #47, #92, #98);
- matter (stone, ore, scrap, oil, wafers, paper: #93, #108, #36, #84, #87);
- objects people would recognise (solar cells, ear tags, coins, binders, dishes: #76, #94, #19, #87, #53);
- a real photograph or satellite ground under the chart (#83, #106, #112).
Each chart takes one material, used once and clearly. The prototypes hold to the standard of the solar-panel chart (#76).

## All 118 charts

| # | Chart | Class | Sparkle now (A) / proposed upgrade (B) | Status | Prototype |
|---|---|---|---|---|---|
| 1 | Part cards' gap ruler | A | Gap ruler over the thermal Earth limb (heat-field ground). | keep |  |
| 2 | CubeZone 1800→2026 | A | Voxel cubes of work hours, ember and gold. | keep |  |
| 3 | How long a task AI can finish | B | Fill under METR's trend with stacked 'working-day' strips: one 8-hour slab per working day in pale desk-light paper on black, so 'two working days' reads as two slabs; points stay white. Ties the y unit (a working day of a skilled person) to a physical day of work. | proposed |  |
| 4 | Anthropic capability index | B | Give the index line the film's heat-field treatment: a soft lime glow under the trend that grows brighter after the Oct 2025 break, so 'twice as fast' reads as a hotter run; models as lit chips on the line. The index measures capability rising, a heating rate. | proposed |  |
| 5 | Claude's share of the work | A | Seven-ink minds tiles under the Claude curve; ember headcount bars. | keep |  |
| 6 | One AI researcher, one week | A | Pace dials and the ink stack of AI output. | keep |  |
| 7 | Effective computing power (loop) | A | Loop of living minds under the ×1 million ceiling. | keep |  |
| 8 | This film is a scenario | A | Shot B1: out of scope (being redesigned by another agent). | out of scope (B1) |  |
| 9 | AI computing power, 10,000 runs fan | A | 10,000 hairline runs in outcome colours. | keep |  |
| 10 | Ten thousand runs grid + key | A | Field of 10,000 run dots coloured by outcome. | keep |  |
| 11 | Hall: ≈500 M engineer-equivalents | A | Data-hall of minds, the AGI cluster. | keep |  |
| 12 | Cubes 2028→2040 | A | The 2040 cube of thinking work, a city-sized slab. | keep |  |
| 13 | Robots at work: >5 M | A | Robot arms in a line with real footage. | keep |  |
| 14 | Humanoids shipped in 2026 | A | The 60,000-seat stadium, every seat drawn. | keep |  |
| 15 | What a humanoid costs | A | The humanoid render with its actuators lit. | keep |  |
| 16 | Robots at work (bars) | A | Glowing heat-ramp bars with rising shimmer. | keep |  |
| 17 | Physical work / Two crossovers | B | Two heat fields: people's hours as a warm ember glow under their line, machine hours in the chart's own machine colours as a cool glow under theirs, so a crossover reads as one heat overtaking another (the #16 family). | proposed |  |
| 18 | In the gap: one year, 2035 | A | Live web of machine work in the design bar. | keep |  |
| 19 | The odds | B | The 0-100% axis becomes a strip of 100 small coins (the film's coin, reused), the leaders' 10-25% ranges lit on it, bridge and airliner odds as single coins; the coin is the film's image for odds. | proposed |  |
| 20 | 2027 stretch ruler | B | The 2027 ruler as a steel tape measure (brushed-steel blade, engraved ticks) pulled out year by year; it is a ruler of time being stretched. | proposed |  |
| 21 | Generations and drift | A | Generations of minds drifting. | keep |  |
| 22 | Leaked answer 59% / 17% | A | Paper page plus test icons. | keep |  |
| 23 | Labs and governments race | A | Glowing threads of runs. | keep |  |
| 24 | Command authority HUD | A | Command-console HUD (world-building). | keep |  |
| 25 | Pauses / pace dial | A | Branching capability tree with a pace dial. | keep |  |
| 26 | Next training run calendar | A | Paper page and calendar of the training run. | keep |  |
| 27 | How much later the fastest takeoffs arrive | B | Months as torn-off wall-calendar pages (paper, a hard light, the orange days as pen strokes crossing them off), so a delay reads as pages turned. | proposed |  |
| 28 | Hard to hide | B | Clusters as thermal blooms on a night ground: each supercomputer a soft heat glow sized by chips (they are hard to hide because they burn megawatts), on the same map. | proposed |  |
| 29 | A treaty that rests on evidence | B | Monitoring stations as instruments listening: each a small seismometer mark with a faint slow pulse ring, the network reading as a live listening grid. | proposed |  |
| 30 | Sensors both sides build | A | Server rack, seals and gauges drawn as hardware. | keep |  |
| 31 | About sixty days | B | Days 1-60 on a paper wall calendar under a desk light, each day crossed off with an ember pen stroke; the model boxes as sealed server cabinets. | proposed |  |
| 32 | Pact globe | A | Pact over the Blue Marble globe. | keep |  |
| 33 | Before it arrives | A | Premise box filled with the minds web. Small lift: the Pact bar could glow ember as it fills. | keep |  |
| 34 | While people still have leverage | A | Minds web box under the two shares. Small lift: people's share as a warm ember field, machines' share in their cool, as #17. | keep |  |
| 35 | A national AI dividend | A | Illustrated levy-to-citizen flow. | keep |  |
| 36 | Alaska's dividend | B | The dividend floats on Alaska's oil: crude under the line (near-black, warm brown at depth, lit at the surface) with a thin oil-film sheen just below the line. The fund that pays it is North Slope oil. | prototyped | `sparkle/036_P2B_Pfd.jpg` |
| 37 | A far larger resource | B | Each square a small stamped ingot (brushed metal, one hard light): the Alaska fund in steel, the world's labour income in ember-gold, so money reads as metal counted out. | proposed |  |
| 38 | 2030 thinking work | A | Machine and human voxel slabs. | keep |  |
| 39 | Riemann timeline + 17,000,000 lines | A | 17 million lines of Lean as code rain. | keep |  |
| 40 | The 300 most-studied open problems | A | The river of 300 problems. | keep |  |
| 41 | 12,000 to 35,000 researcher-years | A | Figures of researchers, one per career. | keep |  |
| 42 | The property you want | B | Draw the photon-energy axis as the real spectrum (infrared to violet to UV) under the curve, the absorbed part darkened above the 3.2 eV edge, so 'absorbs above the edge' is visible as light being eaten. | proposed |  |
| 43 | Drug candidates in phase II | A | Vials of drug candidates. | keep |  |
| 44 | Brain map counters | A | Brain sections, cell types coloured. | keep |  |
| 45 | Single-dose cure ~2030 | A | SEM of the parasite. | keep |  |
| 46 | Fresno 2018, measured | B | A swarm of tiny mosquito silhouettes under the untreated line, density = count, drifting slightly; the treated line runs over a near-empty band. The data is a count of biting females. | proposed |  |
| 47 | Where malaria kills today | B | Fever heat: each burden country's heat class glows out into the land and sea around it (blurred, screened), strongest where deaths are highest; the fills keep their exact legend colours. | prototyped | `sparkle/047_P3B_Pushback.jpg` |
| 48 | Pushed back, front by front | B | Same fever glow as #47 under the push-back, the cleared land cooling to its blue as the front passes. | proposed |  |
| 49 | Gene drive | A | DNA helices with the drive allele lit. Small lift: the population curves could carry a faint chromosome-strand texture. | keep |  |
| 50 | Children / every region cleared | B | Cleared land warms to gold with a soft dawn glow (as #47's glow, in gold), the children's gain reading as light. | proposed |  |
| 51 | A cure for tuberculosis | A | SEM bacilli, pill-dot calendar. | keep |  |
| 52 | Universal flu vaccine | A | Flu virion with spikes. | keep |  |
| 53 | New classes of antibiotics | B | Each antibiotic class as a small petri dish (glass rim, amber agar, a white disc with its clear kill zone), the future ones as empty dishes in the cool; the dish test is how an antibiotic is proven. | proposed |  |
| 54 | 11 million health workers short | A | Real footage of a clinic. | keep |  |
| 55 | Fasting glucose, a year | A | Watch and patch render. Small lift: the glucose trace could be drawn as the patch's own lit readout (a soft cyan screen glow). | keep |  |
| 56 | Sensors that read the sewage | A | Sequencer readout and sampling sites. | keep |  |
| 57 | 1 in 10 women | A | Ultrasound drawn from findings. | keep |  |
| 58 | Waiting for a diagnosis | B | The years as pages of a worn appointment diary (paper, ruled lines, the visits as handwritten ember marks), so the 7 to 10 years read as a diary filling up. | proposed |  |
| 59 | Cervical cancer 350,000 | B | Each dot a small warm light, like a candle in a field (very slow flicker), the high-income column in the cooler light; restrained and respectful for a count of deaths. | proposed |  |
| 60 | Heart disease and stroke | A | Angiogram and head CT. | keep |  |
| 61 | High blood pressure under control | A | Blood-pressure readings as cuff-display tiles. | keep |  |
| 62 | Expert forecasts rail | A | Photographic rail of expert forecasts. | keep |  |
| 63 | Deaths averted | A | Ember gradient area. Small lift: the averted area as a warm field of tiny lights, one per 100,000 lives. | keep |  |
| 64 | Life expectancy at birth, world | B | Fill under the life-expectancy line with the stages of a life as soft horizontal bands (childhood, working life, old age) in warm tones, so the line's height reads as how far into a life people get. | proposed |  |
| 65 | Where life expectancy is lowest | B | Choropleth with the #47 heat glow inverted to 'shortness of life': lowest life expectancy glows warmest; same family as the malaria maps. | proposed |  |
| 66 | Very old mice | B | Each lifespan bar as a lit life thread that tapers to its end, with a small mouse silhouette at the treated mark; the data is the rest of a mouse's life. | proposed |  |
| 67 | Retina / reprogramming timeline | A | Particle body resetting younger. | keep |  |
| 68 | Where the larger gains are | B | The life bars as a human life ruler engraved in brass (school, work, milestones as stamped marks), the gains as a cool inlay; the ageing bar visibly stretched. | proposed |  |
| 69 | Chips arrive faster than power | A | Chip icons and a gas plant drawing on paper. Small lift: the gas plant could rise as a photographic turbine-hall silhouette. | keep |  |
| 70 | The world's data centres | A | Blue Marble with data-centre points. | keep |  |
| 71 | A terawatt | A | China's plants over the satellite ground, a terawatt disc. | keep |  |
| 72 | Electricity, end of 2040 | B | Each terawatt disc as a backlit disc of city lights (NASA night lights cropped into the circle), dim for today's grid and cool-lit for AI's share; electricity is light at night. | proposed |  |
| 73 | The bet | B | CO₂ still in the air drawn as a slow charcoal-smoke field on the paper (as #99's gas, in ink), thinning over five centuries; the bet's area as lighter smoke. | proposed |  |
| 74 | The price of a solar panel | A | Iridescent solar-cell line and fill. | keep |  |
| 75 | The price of solar electricity | A | Iridescent solar line. Small lift: the gas and coal band as a faint smoke texture. | keep |  |
| 76 | The world's solar fleet | A | Solar-panel cells (approved look). | approved look built |  |
| 77 | Balancing the grid | A | Weather and grid over the satellite map. | keep |  |
| 78 | Energy packed into a kilogram | A | Battery cell drawn as an object. | keep |  |
| 79 | Sunlight, and people | A | Night lights over the sunlight map. | keep |  |
| 80 | Power lines | A | The Sun and the Earth to scale. | keep |  |
| 81 | A new power line (SunZia) | A | 3D terrain with the line's route. | keep |  |
| 82 | Continental supergrids | B | Night-lights satellite ground; DC links as warm-white glowing cables, the simulated routes in the chart's cool, glowing faintly; the grid is light moving at night. | proposed |  |
| 83 | 1× → 4,500× | A | The wafer photograph behind 4,500×. | keep |  |
| 84 | How it fits | B | Each terawatt disc is a silicon wafer (the Part's wafer photograph), pale when unpowered; AI's share lights its sector in the old cool with the dies showing through. Computing per watt, on the thing that computes. | prototyped | `sparkle/084_P4_Charts.jpg` |
| 85 | Plasma thermometer | A | Tokamak plasma with a thermometer. | keep |  |
| 86 | Fusion gain (Lawson) | A | Lawson contours in violet. Small lift: records as small glowing plasma points rather than flat dots. | keep |  |
| 87 | Afternoon → 4.5 years | B | The 4.5-year wait as a shelf of bound review volumes seen spine-on (grey covers, pale title labels, shadowed edges), the shelf running out with the wait; the delay is literally paperwork. | prototyped | `sparkle/087_P5_Code.jpg` |
| 88 | Machine capacity in the zones | A | Isometric robot halls on the people floor. | keep |  |
| 89 | Humanoid robots built | A | Production lines of walking robots. | keep |  |
| 90 | Gap ruler over footage | A | Gap ruler over real footage. | keep |  |
| 91 | World's steel and cement plants | B | Each plant as a small furnace glow on a night ground (ember for fossil-fired, cool for new processes), sized by capacity; the bar fills like a glowing ingot. | proposed |  |
| 92 | Turning seawater into fresh water | A | Seawater tank with caustics (approved look). | approved look built |  |
| 93 | Critical minerals, late 2030s | A | Ore blocks and recycled bale (approved look). | approved look built |  |
| 94 | Farmed land animals | B | Each mark is a livestock ear tag (the plastic tag every farmed animal wears) in the old cream, swinging slightly; '1 tag = 1 billion animals'. | prototyped | `sparkle/094_P5_Charts.jpg` |
| 95 | Lifting a tonne off the surface | B | Each well holds its world: the space inside darkens from free space down to the body, which lies at the bottom as its own lit surface (Earth's blue limb with an atmosphere glow, the Moon's bare grey). | prototyped | `sparkle/095_P5_Charts.jpg` |
| 96 | 2018 warming globe | A | Warming globe. | keep |  |
| 97 | CO₂ put into the air each year | B | The same rising gas as #99 under the measured record, density following emissions (almost none before 1950). | prototyped | `sparkle/097_P6_Charts.jpg` |
| 98 | Global surface temperature | B | Each year a column of heat from 0 °C to its value, coloured by the anomaly (cool below the 1850-1900 mean, ember above, crest at the records), soft-edged like a thermal image; the line stays the measurement. | prototyped | `sparkle/098_P6_Charts.jpg` |
| 99 | CO₂ emissions, simulation | A | Rising gas haze (approved look). | approved look built |  |
| 100 | Heat the body cannot sweat away | A | Heat map of the body's limit. | keep |  |
| 101 | Delhi neighbourhood heat | A | ECOSTRESS thermal image. | keep |  |
| 102 | Alkalinity added at the coast | A | Coastal cross-section with the water lit. | keep |  |
| 103 | Pinatubo's haze | A | Satellite haze map with the droplet diagram. | keep |  |
| 104 | Holding the temperature | A | The limb photograph and strips. | keep |  |
| 105 | CO₂ emitted + removal | B | Emissions as #99's rising gas; the removal area as crushed-rock texture (the stone of #108), since the removals are rock weathering and capture. | proposed |  |
| 106 | CO₂ over Mauna Loa | A | Keeling curve over the Mauna Loa photograph. | keep |  |
| 107 | One year's rock | A | Globe with the year's rock spread. | keep |  |
| 108 | Mining vs rock bars | A | Stone-textured bars over terrain (contrast lift approved). | approved look built |  |
| 109 | The runs that went badly | A | Threads of the takeoff. Small lift: the failure bars could take the threads' glow (cool loss of control, warm conflict) instead of flat fills. | keep |  |
| 110 | A few megacorporations | B | Owners' territories as tinted night-lights satellite ground (each owner's lights in its colour), so ownership reads as who holds the lit world. | proposed |  |
| 111 | People's leverage | B | People's leverage as a bed of embers (the house colour of human work): hotter at its surface, a slow glowing coal texture inside, a lit top edge; the embers shrink with the data. | prototyped | `sparkle/111_P7_Code.jpg` |
| 112 | About 7,000 languages | A | Relief map with the one-ink languages (brightened, approved). | approved look built |  |
| 113 | New Guinea | B | Land as shaded relief (hillshade), rivers in blue, so the languages sit in the valleys that separate them; terrain is why New Guinea has so many. | proposed |  |
| 114 | Exoplanet spectrum | A | Spectrum over the nebula image. | keep |  |
| 115 | The Sun as a telescope | A | The Sun's lens geometry with glow. | keep |  |
| 116 | Probes / orbits | A | Probe orbits to scale. | keep |  |
| 117 | Physical work, people and machines | B | As #17: people's hours an ember heat field, machines' hours a cool glow in this chart's own colour, the gap closing as heat meets heat. | proposed |  |
| 118 | Carbon dioxide in the air | B | The drawdown range as the stone texture of #108 fading out (rock weathering brings CO₂ down), the measured line over a dim Mauna Loa photograph as in #106. | proposed |  |

## Prototype notes
- All nine were checked at full size: values, axes and labels unchanged and clear; nothing in the subtitle band. #36's oil is deliberately dark (crude on a black ground); the sheen carries it. #47's glow sits under the exact legend fills. #84 keeps the disc sectors exact; the dies show through the colour. #94 changes one word of text: '1 dot' -> '1 tag'.
- Not prototyped, and harder: the map grounds that need a reprojected night-lights texture (#28, #82, #110) and the swarm of #46. The rest are one-component changes like the prototypes.

## #92 money variants (Geoff, 14 Dec: the axis is money per cubic metre)
Behind a flag (`Desal` prop `variant`, or render inputProps `{desalVariant: 'v1' | 'v2' | 'v3'}`; unset = the approved tank). Code in `sparkle.diff`.
- **V1 coins** (`sparkle/092_P5_Charts_v1_coins.jpg`): generic gold coins lie on the tank floor, one per 5 ¢ of the axis (7 / 21, running into the fade / 4), seen through a veil of water and refracted slightly; "1 coin = 5 ¢ of the cost of a cubic metre" above the plot.
- **V2 vessel** (`sparkle/092_P5_Charts_v2_vessel.jpg`): each bar is a full-scale glass measuring vessel with the ¢ scale etched along its top edge (solid marks every 5 ¢, labels at 25¢/50¢/75¢/$1) in place of the axis; the water fills to the price.
- **V3 meter** (`sparkle/092_P5_Charts_v3_gauge.jpg`): a small brass water-meter register at each waterline reads "$ 0.365 /m³", "$ 1.00+ /m³", "$ 0.20 /m³".
- Checks 1.5 s earlier: the same names with `_minus1p5s`.
- **Recommendation: V1.** It reads as money at a glance (coins) and the tank already is the cubic metre. The look stays intact, and the count is exact against the axis. V3 spells out "$ per m³" most literally, but it repeats the price label and is small. V2 is elegant, but the labels sit inside the glass and it says "measurement" more than "money".
