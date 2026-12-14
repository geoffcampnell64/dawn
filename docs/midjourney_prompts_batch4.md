# Midjourney V9 prompts, batch 4: the last five placeholders (14 Dec 2026)

These supersede §8, §9, §10, §15 and §20 of `docs/midjourney_prompts.md` for P4-017, P4-018, P4-019, P5-031 and P7-023.
Each entry has: the narration it plays under (word times in seconds from the start of the line), the reality brief, the layout
(where the subject sits and which corners must stay calm for the labels), the prompt, and what to check before keeping a still.

**How to run them**
- Paste the prompt as one paragraph. Parameters: `--ar 16:9 --style raw --s 50` (assumed to work in V9 as in V6/V7). Low stylize keeps it documentary.
- If V9 has `--no`, put the "Avoid" words there.
- Make 4, pick 1, upscale to at least 2912 x 1632. Labels, the SIMULATION tag and any numbers are added in code: never let the model draw text.
- Send me the pick. I grade it to the Part's look, add the labels and hold it as a plate (no push, house rule), or add a gentle 2.5D move if you ask.

**Frame map (1920 x 1080), used in every layout below**
- Thirds: verticals at x 640 and 1280, horizontals at y 360 and 720.
- Nothing important below y ≈ 880 (players' controls and subtitles).
- **Part Four labels sit bottom-left** (from x 64, lower 40% darkened by a gradient). The SIMULATION tag sits top-right (around x 1600-1860, y 30-110). So in P4 the lower-left quarter must be calm and dark-ish, and the top-right corner simple.
- **Part Five and Part Seven labels sit top-left** (x 110, y 64, about 900 px wide). So the upper-left quarter must be calm: sky, black space or soft shadow.

---

## 1. P4-017 · the giant transformer that takes years to arrive

**Narration (P4 L97, about 4.9 s on screen):** "From@35.0 around twenty thirty, the@36.4 giant@36.6 custom-built@37.1 transformers@37.9 that take years@38.8 to arrive@39.3" (cut on "are"@39.9)
**Label in code:** "large power transformers: years to deliver" / "each one custom-built" (bottom-left).

**Reality brief**
1. **Operation, place:** a road "superload" delivery of a large power transformer (about 300-400 t) to a 400 kV substation. It moves at walking pace on a closed road at night. Examples: National Grid deliveries in England by Collett or ALE; US deliveries on multi-axle trailers.
2. **Equipment:**
   - The transformer travels without its bushings, radiators and conservator. Its tank is a tall, boxy grey steel shell with stiffening ribs, lifting lugs at the top corners and bolted steel blanking plates over the openings. It is sealed and filled with dry air or nitrogen; an impact recorder is bolted to its side.
   - It rides on a long multi-axle hydraulic modular trailer (Goldhofer THP or Scheuerle InterCombi type), many rows of small black tyres, or slung between two bogies in a girder bridge frame. It is chained down, with timber packing under it.
   - A heavy-haul tractor unit (Mercedes Actros SLT or Volvo FH16 class, ballast box behind the cab) **pulls at the front, driving forward**. A second tractor **pushes at the rear**.
3. **People:**
   - Escort crew in orange hi-vis, hard hats and safety boots walk beside the trailer, two to three metres out, one with a torch. Nobody is under, on or touching the load.
   - Police or escort vehicles with amber and blue beacons travel ahead and behind.
4. **Objects:** only the road, the convoy, escort vehicles, verge, hedges or trees, and a few road signs (shapes only, no readable text).
5. **References:** Commons category "Transport of transformers"; Collett & Sons and ALE heavy-haul press photos; National Grid "abnormal load" photos.

**Layout**
- The convoy is a long diagonal from the centre-left to the right edge, **driving to the right**: the front tractor's cab is near x 1500-1750 and faces right, with headlights on.
- The transformer tank is the biggest thing in the frame. It fills about x 760-1350 and y 330-760, so its top edge reaches above the horizon.
- The camera stands on the verge, slightly in front of the load, at about 1.5 m. The view is three-quarter front: we see the tank's long side and the front tractor's face.
- Horizon at y ≈ 400.
- **Lower-left quarter:** dark wet tarmac and verge, out of focus, no people or vehicles (the label sits here).
- **Top-right corner:** dark sky over trees; the beacons stay below y 300.
- **Light:** blue hour just before dawn. Lights: amber beacons, headlights, the escort's torch, reflections on wet tarmac. The tank catches a cool sky light along its top.

**Prompt**
`documentary photograph, blue hour just before dawn, a superload convoy moving to the right along a closed two-lane country road in England, a huge grey steel power transformer tank without bushings or radiators, tall and boxy with welded stiffening ribs, lifting lugs and bolted steel cover plates, chained down on a long multi-axle hydraulic modular trailer with many rows of small black tyres, a heavy-haul tractor unit at the right of the frame facing right and pulling forward with headlights on and amber roof beacons, a second tractor pushing at the far left rear, escort crew in orange hi-vis jackets and white hard hats walking beside the trailer at a safe distance, a police escort car with blue lights ahead in the distance, wet dark tarmac reflecting the amber lights, hedges and bare trees, the transformer is the largest object in the frame, camera on the verge at eye level slightly ahead of the load, three-quarter front view, 35mm lens, natural colour, realistic heavy-haul industry photo --ar 16:9 --style raw --s 50`

**Avoid:** cab facing backwards, the convoy going left, text or logos on the tank or vehicles, people under or on the load, bushings or radiators fitted, flying sparks.
**Check before keeping:**
- Does each tractor face the direction of travel (right)?
- Count the trailer axle lines: they should be many and evenly spaced.
- Do the tyres touch the road?
- Are the chains continuous?
- Is the lower-left quarter calm?

---

## 2. P4-018 · solid-state transformers on ordinary assembly lines

**Narration (P4 L97, about 5.9 s):** "are@39.9 replaced@40.1 by solid-state@40.8 versions,@41.3 built@42.0 from power electronics@42.9 on ordinary@43.5 assembly@44.0 lines.@44.4" (cut on "Robots"@45.9)
**Label in code:** "solid-state transformers" / "power electronics, made on ordinary assembly lines · from around 2030" (bottom-left) + SIMULATION tag (top-right).

**Reality brief**
1. **Operation, place:** series assembly of medium-voltage power-electronics cabinets, as in utility inverter factories (SMA, Niestetal, Germany) and the first solid-state-transformer makers (Amperesand, Singapore; DG Matrix and Heron Power, USA).
2. **Equipment:**
   - A straight, powered roller conveyor carries open grey steel cabinets (about 2 m tall) on flat steel fixture plates from station to station.
   - Inside each cabinet: stacked silicon-carbide power modules on aluminium cold plates, green gate-driver boards, laminated copper busbars, rows of cylindrical film capacitors, a compact medium-frequency transformer with a dark ferrite or nanocrystalline core, and blue coolant hoses with quick-disconnect fittings.
   - At the stations: torque drivers on articulated reaction arms; pick-to-light parts bins; overhead LED strip lights.
   - At the end: a test bay enclosed in yellow mesh, with interlocked gates and a red/green beacon stack.
3. **People:** three or four technicians in blue ESD smocks, safety glasses and ESD shoes, each at their own station working into an open cabinet. Nobody is inside the test cage.
4. **Objects:** grey ESD floor with yellow walkway lines, workbenches, parts racks and cable reels. Screens are turned away or dark. No robots on carts and no pallets on the conveyor.
5. **References:** SMA Solar Technology production photos (sma.de press area); Hitachi Energy power-electronics production photos.

**Layout**
- One-point perspective down the line. The conveyor starts large at lower right (about x 1100-1920, y 620-880) and runs to a vanishing point near x 1000, y 450.
- The nearest open cabinet stands at the right third (x 1150-1600, y 220-820), seen three-quarter so its insides (modules, busbars, capacitors, cooling hoses) are clearly lit.
- A technician works into that cabinet from its left side, face in profile, hands on a torque driver.
- Further cabinets recede down the line, each with a technician; the yellow-mesh test cage is small in the distance.
- **Lower-left quarter:** the calm grey ESD floor with one yellow line, out of focus (the label sits here).
- **Top-right corner:** plain ceiling and light strips, no signs (SIMULATION tag).
- **Light:** bright, even, cool-white factory LEDs, with a warm accent from the copper busbars.

**Prompt**
`documentary photograph inside a clean power electronics factory, one-point perspective down a long straight powered roller conveyor carrying open grey steel electrical cabinets about two metres tall, the nearest cabinet on the right is open and sharply lit showing stacked silicon carbide power modules on aluminium cold plates, green gate driver circuit boards, laminated copper busbars, rows of cylindrical film capacitors, a compact transformer with a dark ferrite core and blue coolant hoses with quick-disconnect fittings, a technician in a blue ESD smock and safety glasses works into it from the left with a torque driver on an articulated arm, more cabinets and technicians recede down the line, pick-to-light parts bins, overhead LED strip lights, grey ESD floor with yellow walkway lines, a small test cage of yellow mesh at the far end, bright even factory light, 35mm lens at chest height, natural colour, realistic manufacturing photo --ar 16:9 --style raw --s 50`

**Avoid:** robots, pallets, glowing parts, sparks, readable screens or signs, a curved line, transformer oil tanks.
**Check before keeping:**
- Is the conveyor straight?
- Are the cabinet edges vertical?
- Are the hands correct, and is the tool in a grip?
- Are the copper busbars flat bars, not cables?
- Is there no text anywhere?

---

## 3. P4-019 · robots string the lines (v2, 14 Dec: no people on the tower, the helicopter visibly unmanned)

**Why v2:** the v1 prompt put lineworkers on the tower and a piloted helicopter, so the picture said "people string the lines" while the narration says "Robots string the lines". The shot is very short (about 1.4 s), so "no human here" has to read at a glance.

**Narration (P4 L97):** "Robots@45.9 string@46.4 the lines,@46.9" (cut on "and high-voltage"@47.3)
**Label in code:** "robots string the lines" (bottom-left) + SIMULATION tag (top-right).

**Reality brief (v2)**
1. **Operation, place:** pulling the pilot rope through stringing blocks on a new 400–500 kV line by helicopter, as utilities do today (BPA, Hydro-Québec; K-MAX and S-64 crews). In this version the aircraft flies itself.
   - Unmanned K-MAX "TITAN" flights are real.
   - Purpose-built pilotless cargo helicopters have no cockpit at all.
2. **Equipment:**
   - **A K-MAX-class heavy-lift helicopter with NO COCKPIT WINDOWS:** an enclosed smooth nose with camera and lidar sensor domes and small antennas, intermeshing twin rotors, a long line from its hook. Same size and lifting power as today's.
   - **Real "helicopter stringing blocks"** with flared guide arms (Sherman+Reilly and others make them so the aircraft can thread the rope without a lineworker at the block).
   - **On a finished span:** a compact line robot riding the conductors on small wheels, installing spacers (Hydro-Québec's LineScout and LineRanger are real).
3. **People:** none in frame. Nobody on the tower, nobody under the rope.
4. **Objects:** towers, insulators, guide-arm blocks, orange pilot rope, the pilotless helicopter, the line robot, hills. No drones (quadcopters), no humanoid robots, nothing invented.
5. **References:** Kaman K-MAX TITAN unmanned photos; Sherman+Reilly helicopter stringing blocks; Hydro-Québec LineScout/LineRanger photos; BPA/WAPA line-construction photos (Flickr, PD/CC BY).

**Layout**
- Low-angle telephoto from a hillside.
- The tower's upper half fills the right-centre: cross-arm across x 880–1500 at y ≈ 380; the tower body runs off the bottom at x 1100–1300.
- The pilotless helicopter at the left third (x 380–760, y 250–420), in clear side view so the windowless sensor nose reads. The orange rope curves from its long line into the guide arms of the nearest block.
- A finished span in the middle ground on the right, with the small line robot sitting on the wires: grey, compact, with two wheels on the conductor.
- **Lower-left quarter:** soft distant hills in haze (label).
- **Top-right corner:** clear pale sky (SIMULATION tag).
- **Light:** clear morning light from the left.

**Prompt**
`documentary telephoto photograph of high-voltage transmission line construction in hilly country on a clear morning, no people anywhere, an unmanned heavy-lift helicopter with intermeshing twin rotors and no cockpit windows, its nose an enclosed smooth fairing with camera and lidar sensor domes and small antennas, seen in clear side view at the left of the frame flying level at cross-arm height and pulling a bright orange pilot rope on a long line, the upper half of a tall galvanised steel lattice transmission tower on the right with wide cross-arms, long insulator strings hanging straight down, each ending in a large yellow helicopter stringing block with flared guide arms that catch the orange rope, on an already strung span of conductors in the middle ground a compact grey line robot riding on the wires on small wheels, hazy blue hills far below, pale clear sky, low angle from a nearby hillside, 300mm lens, natural colour, realistic utility construction photo --ar 16:9 --style raw --s 50`

**Avoid (--no):** people, pilot, cockpit glass, windows, lineworkers, humanoid robots, quadcopter drones, sci-fi robots, text, logos.
**Check before keeping:**
- No person anywhere, including tiny ones on the tower?
- Does the helicopter's nose clearly have no windows?
- Two intermeshing rotors?
- Is the rope continuous into a block's guide arms?
- Insulator strings plumb?
- Lattice members straight?
- If Midjourney keeps adding a cockpit, try "uncrewed cargo helicopter, cockpit replaced by a smooth sensor nose" and lower the image weight of any reference.

**Fallback if it won't drop the people/cockpit:** I can mask the cockpit glazing to a matte sensor fairing in code, or cut the frame to the tower and blocks with only the rope and the rotor shadow from the helicopter.

## 4. P5-031 · a reusable tug refuels at a depot (v2, 14 Dec: must read as a TUG, not a satellite)

**Why v2:** the v1 picture looked like a stock satellite (a box with big solar wings). A tug is a propulsion vehicle that works: big engine, exposed propellant tanks, a robotic arm holding cargo, plugged into a fuel depot, visibly used many times.

**Narration (P5 L119, about 5.4 s):** "Reusable@38.9 tugs,@39.6 refuelled@40.2 at depots@40.8 in space,@41.2 haul@42.0 cargo@42.3 from orbit@42.9 to orbit,@43.5"
**Labels in code:** "a tug refuels at a depot", then on "haul": "cargo, orbit to orbit" (top-left, so the upper-left quarter must stay black space).

**Reality brief (v2)**
1. **What it is:** an orbital transfer vehicle ("space tug").
   - Real ones today: Northrop Grumman's MEV (docked to Intelsat 901 in 2020) and its MRV with robotic arms; Impulse Space Helios; Firefly Elytra; D-Orbit ION.
   - Depots: ULA and NASA cryogenic depot studies, with in-orbit refuelling couplings (NASA OSAM, Orbit Fab RAFTI ports).
2. **The tug's equipment:**
   - **An open truss frame**, so you see the hardware, not a box. Two large propellant tanks (one spherical, one cylindrical) wrapped in worn gold and silver insulation.
   - **One large main engine bell at the rear**, dark metal with heat tint (bronze to blue) from many burns.
   - **Four thruster clusters** at the corners.
   - **A long jointed robotic arm (two booms, an elbow, a wrist, a gripper end-effector)** mounted at the front, holding a boxy cargo module by its grapple fixture.
   - **A docking and refuelling probe** on its side, plugged into the depot.
   - Two compact roll-out solar arrays, small relative to the vehicle.
3. **Signs of reuse:**
   - scuffed and patched insulation, darker in places;
   - the heat-tinted engine;
   - small wear marks around the refuelling port;
   - spare grapple fixtures along the truss.
   Nothing cartoonish, no text.
4. **The depot:** partly in frame at the left middle edge: a long insulated tank with a refuelling boom reaching to the tug's port. Earth's limb below, black space above.
5. **People:** none. Lighting from one sun only.

**Layout**
- The tug fills the centre, x 520–1500, y 300–720, in three-quarter view from slightly above, so the truss, tanks, engine bell (pointing right/back) and arm all read.
- The arm reaches forward and down-right, holding the cargo module at about x 1500–1760, y 520–760.
- The depot enters from the left edge at mid height (y 480–700) with its boom plugged into the tug's side port.
- Earth's daylit limb across the bottom (y 780–1080), blue ocean and white clouds.
- **Upper-left quarter:** black space only (labels).
- **Light:** hard sunlight from the upper right, crisp shadows, warm glints on the gold insulation, the engine's heat tint visible.

**Prompt**
`realistic photograph in low Earth orbit of a reusable orbital tug at work, not a satellite: an open truss-frame spacecraft with two large exposed propellant tanks wrapped in worn, patched gold and silver insulation, one large main engine bell at the rear with dark heat-tinted bronze and blue metal from many burns, four thruster clusters at its corners, a long jointed robotic arm with two booms, an elbow, a wrist and a gripper end-effector reaching forward and holding a boxy cargo module by its grapple fixture, small roll-out solar arrays, the tug plugged by its side refuelling port into a refuelling boom from a long insulated propellant depot entering from the left edge, Earth's daylit curved limb with blue ocean and white clouds across the bottom of the frame, black space above with no stars, hard single sunlight from the upper right with crisp shadows, three-quarter view from slightly above, sharp industrial detail like real photos of the MEV servicing spacecraft docked to Intelsat 901 --ar 16:9 --style raw --s 50`

**Avoid (--no):** satellite dish, big solar wings dominating, boxy satellite bus, stars, engine flames, lens flare, text, flags, logos, people, glowing parts, anything in the top-left.
**Check before keeping:**
- Does it read as a tug at a glance (engine + tanks + arm + cargo), not a satellite?
- Is the arm jointed and actually holding the cargo?
- Is the refuelling boom connected?
- One sun only?
- Upper-left black?
- No text?

## 5. P7-023 · another world's oceans (v2, 14 Dec: must NOT look like Earth)

**Why v2:** v1 came out indistinguishable from Earth. v1's prompt itself said "realism like an astronaut's photograph of Earth", and Midjourney gives the first and most concrete subject the most weight, so it drew Earth. v2 builds the planet from what science expects of the most likely nearby ocean worlds, and keeps the word "Earth" out of the subject.

**The science:** the nearest candidate ocean worlds orbit red dwarfs (Proxima b, TRAPPIST-1e, TOI-700 d). They are likely tidally locked: one side always faces the star.
- Climate models (e.g. Yang, Cowan & Abbot 2013) give these "eyeball planets":
  - a round open ocean (the "pupil") right under the star;
  - a thick bright swirl of storm cloud parked over it;
  - ice everywhere else, deepening into a frozen, dark night side past the terminator.
- The star looks about three times bigger than our Sun and orange-red. The light is ruddy and dim, so the whole world is amber, rust and slate, not blue-white.

**Narration (P7 L145, about 6.7 s):** "…and a telescope@11.3 that first shows us another world's@13.2 oceans@13.5 can one day be followed@15.0 by a probe@15.6 that goes there.@16.6"
**Labels in code:** "another world's oceans", then on "probe": "a probe that goes there" (top-left: keep the upper-left quarter black).

**Layout**
- The planet is a big gibbous disc filling the right two-thirds: centre about x 1180, y 560, radius about 520 px. It is lit from the right by the star (just out of frame, upper right), with a crisp curved terminator on the left third of the disc.
- The open dark ocean "eye", round and about one-third of the disc, sits on the lit side under the star. A bright spiral storm cloud covers part of it.
- Around the eye: a ring of broken sea ice, then smooth white-and-rust ice sheets to the terminator. Past the terminator the night side is dark, with faint ice glint.
- A thin hazy atmosphere glows amber at the limb.
- **Upper-left quarter:** black space with no stars (labels).
- **Light:** warm, low-contrast red-orange starlight, no blue cast.

**Prompt**
`a tidally locked eyeball exoplanet seen from space, a huge gibbous planet filling the right side of the frame, one round dark open ocean under its star like the pupil of an eye, a bright spiral storm of white clouds parked over that ocean, a wide ring of broken sea ice around it, smooth rust-tinted ice sheets covering the rest of the planet, a crisp terminator with the frozen night side fading to black, a thin amber haze at the limb, lit from the right by an unseen red dwarf star, dim ruddy orange light, amber, rust and slate colours, no blue sky colour, photographic realism like a NASA space probe image, black space above with no stars --ar 16:9 --style raw --s 50 --no earth, continents, green land, blue marble, sun-like yellow light, rings, moons, text`

**How to steer Midjourney (I checked these against current guides for V7–V8; V9 should be similar, but confirm in its docs):**
- **Put the distinctive thing first.** The opening words ("a tidally locked eyeball exoplanet…") carry the most weight; generic words like "planet from orbit" pull it toward Earth.
- **Use `--no` for what it keeps drifting back to** (Earth, continents, blue marble). Don't write "not Earth" inside the prompt: naming Earth plants the idea.
- **For variety, add `--chaos 20–30` on the first run**, then drop it once one grid has the right idea and vary from that image.
- **An optional image reference makes it far more reliable.** Use one of NASA/JPL's red-dwarf exoplanet illustrations (e.g. the TRAPPIST-1 or Proxima b concepts, NASA media, generally free to use) as an image prompt at low weight (`--iw 0.5`), or as `--sref` for colour only.
- **Keep `--style raw` and low `--s`** so it stays photographic instead of fantasy-art.

**Avoid:** anything that looks like Earth from orbit (continents, green land, blue oceans with white swirls everywhere), a yellow Sun, rings, multiple moons, glowing fantasy colours, text.
**Check before keeping:**
- Would a viewer mistake it for Earth? If yes, reject.
- Is there clearly a dark round ocean on the lit side?
- Is the light reddish?
- Is the upper-left black?
- Is the planet fully inside the frame on the right (not cut by the top edge)?

If you'd rather keep the earlier "limb from orbit" framing, keep the same subject words and colour rules and use: "…seen from low orbit, the curved limb rising from lower left to right…".

---

## 6. P5-021c · the future coastline lined with greenhouses (satellite)

**Narration (P5 L113):** "At the new price, coastlines from North Africa to the Gulf that are bare sand today can be lined with greenhouses@33:49 growing food all year." (after the real Almería images P5-021a/b)
**Labels in code:** top-left (P5), so the upper-left quarter must be calm. SIMULATION tag top-right.

**Reality brief**
1. **What it is:** a future desert coastline seen from orbit, built out the way Almería (Spain) already is: the "sea of plastic", about 300 km² of greenhouses visible from space (Landsat, Sentinel-2).
2. **What is there:**
   - Thousands of rectangular greenhouses (50–150 m long; white, pale grey and silver roofs) packed in an irregular patchwork along the coast.
   - Narrow access roads between them, a coastal highway, and small green irrigation reservoirs.
   - Every 15–20 km, a seawater desalination plant: a cluster of white rectangular sheds, round tanks, a short pier with an intake.
   - Around them, bare ochre sand and gravel, dry wadis, a few towns.
3. **People:** none visible (orbit).
4. **Objects:** only what a real satellite image would show. No futuristic domes, no glowing structures, no text.
5. **Reference:** NASA Earth Observatory "Greenhouses of Almería" (Landsat) and Copernicus Sentinel-2 true-colour scenes of El Ejido; the Red Sea coast of Saudi Arabia or Egypt for the desert-coast geography.

**Layout (top-down, true-colour, nadir)**
- The coastline runs as a long diagonal from lower-left to upper-right across the whole frame.
- Deep blue-turquoise sea fills the lower-right triangle. Bare ochre desert and a low brown mountain range fill the upper-left. The upper-left quarter stays desert texture only, as calm space for the labels.
- The greenhouse belt (2–5 km wide) hugs the shore along the full diagonal, with two desalination plants on the shoreline at about one-third and two-thirds along.
- The roofs catch the sun as a soft glint. Green crop rows show through a few open greenhouses and the reservoirs.
- Scale: about 60–80 km of coast across the frame, the view of a Landsat or Sentinel-2 scene.

**Prompt**
`true-colour satellite image looking straight down on a desert coastline, the shoreline running diagonally from lower left to upper right across the whole frame, turquoise and deep blue sea in the lower right, bare ochre sand, gravel plains and a low brown mountain ridge in the upper left, a continuous belt two to five kilometres wide of thousands of rectangular greenhouses with white, pale grey and silver plastic roofs packed in an irregular patchwork along the shore like the greenhouses of Almería seen from space, thin access roads between them, small green irrigation reservoirs, two seawater desalination plants on the shore made of white rectangular sheds, round tanks and a short pier, soft sun glint on the greenhouse roofs, a coastal highway, a small town, no clouds, sharp detail like a Landsat or Sentinel-2 scene, natural colour --ar 16:9 --style raw --s 50`

**Avoid:** domes, glowing structures, futuristic buildings, text, map labels, grid lines, clouds over the coast, a curved or circular coastline, green desert.
**Check before keeping:**
- Is the coast one clean diagonal?
- Do the greenhouses read as small rectangles at the right scale (not giant blocks)?
- Is the upper-left desert only?
- Is there no text?
