# Thumbnail round 2: six vivid, positive technology concepts, Midjourney V9 prompts (15 Dec 2026)

For Geoff. Round 2 answers your notes on round 1: no bridge, and "vivid depictions of tech in a positive light". Every concept below is a photograph of a technology the film actually shows, at golden dawn, built to win at 168 to 360 px.

**Inputs read:** docs/packaging/brief.md (with your notes), docs/packaging/r1_thumbnails.md, docs/midjourney_prompts_batch4.md, CLAUDE.md, the script lines each concept cites (script/parts/03 to 07), and single frames of `Dawn_20261215_0711_720p.mp4` at 640 px (1560, 1700, 1760, 1830, 1930, 2000, 2060, 2150, 2420, 2500 s).

**What the frames told me about the film's look:** real documentary footage in natural colour (an electrolyser plant, a water lab, a lineman against blue sky, the DSCOVR Earth), and code graphics on black or paper where colour carries meaning: machine work cool cyan, people's work warm orange, fusion violet. So a natural-colour photograph with a warm/cool split and one meaningful accent is an honest promise of what the viewer gets.

---

## 1. Summary

| | |
|---|---|
| Render first (top 3) | **A. Robots build robots** (a robot factory at sunrise) · **B. The desert blooms** (greenhouses and desalination on a desert coast) · **C. Building a star** (a fusion plant under construction) |
| The coin | Only concept **F** (a solar farm at dawn, the coin hanging in the western sky) is built to carry it. A to E carry no coin. |
| Why these three | Together they span the film's three big promises (machines that build, clean water and food, clean energy), each reads as one shape at 168 px, and they differ enough in colour and subject to make a useful YouTube Test & Compare set of three. |
| The type | Unchanged from round 1 (section 6.3 there): Archivo, wide and heavy, all caps, 2 to 4 words, paper white with one word in human gold, left zone only. |
| One new idea | Title "AI Will Out-Think Us 12 Years Before It Out-Builds Us" is neutral to anxious; its thumbnail should add the optimism ("THE BEST CASE"). The other three titles already say "good" or "right", so their thumbnails should add the concrete thing instead ("ROBOTS BUILD ROBOTS", "FOOD FROM SEAWATER"). Details in section 5. |

---

## 2. What carries over from round 1, and what changes

Round 1's research (section 2), legibility checklist (3.1 to 3.6), shared settings (4), typography plan (6.3) and run steps (7) all still apply. Read them there; they are not repeated here. Changes for round 2:

| Item | Round 1 | Round 2 | Why |
|---|---|---|---|
| Lead image | Metaphor (bridge) and the coin | Real technology from the film, in its best-case form | Your note |
| Stylize | `--s 75` | `--s 100` | You asked for vivid and saturated. Keep `--style raw` so it stays photographic; drop to 75 if a grid looks glossy or plastic. |
| Light | Varied | Golden dawn in every concept (white sun on the Moon and in orbit, where there is no air to warm it); warm light on people and the sun side, cool light on machines | Your note; the film's colour rule |
| Colour words | "natural colour" | "rich saturated natural colour" | More punch in the feed without the teal-and-orange grade |
| Banned light words | "cinematic", "epic", "volumetric" | Same, plus `--no light rays, fog, haze` | God rays and fog are the strongest "Midjourney look" tells; we describe the light instead ("a long patch of warm sunlight across the floor") |
| Thinking mode | On for 2, 5, 6, 7 | On for A, B, C, E (several elements in set positions); off for D and F | |
| Coin | Two of eight concepts | One of six (F), as a plate with the coin composited from the Blender asset | Your note; house rule: Midjourney never draws the coin |

Frame map, unchanged (percent of width x and height y, from top-left): **type zone x 6 to 46%, y 10 to 62%**; focal zone x 40 to 85%, y 10 to 72%; nothing meaningful bottom-right (x 75 to 100%, y 78 to 100%, the "43:34" badge) or top-right (hover icons); 5% margin on every edge.

Every prompt follows the batch-4 rules you liked: the distinctive subject first, positions stated in plain words, a real-world reference named ("like ... photographs of ..."), and what we don't want in `--no` rather than "not a ..." in the prompt. None uses "poster", "thumbnail", "cover" or "title", which summon lettering.

---

## 3. The six concepts

### A. Robots build robots (a robot factory at sunrise) **(rank 1)**

| | |
|---|---|
| **Idea** | In a vast new factory at sunrise, a white industrial robot arm lowers a part onto another robot it is building, while the low sun pours in through open doors at the end of the hall. |
| **In the film** | Part Five, The Hands, L105 to L107: "By the early 2030s a factory cell can make a copy of itself ... while people set the goals and check the work." The second crossover, physical work, is the film's hook. |
| **Why it earns the click honestly** | It is the literal picture of "out-builds us" and of the film's best case (housing and infrastructure 30 to 50% cheaper). Real factories already do this today (FANUC robots build robots), so it is a believable step, not science fiction. No humanoid, no glowing brain: it avoids the AI-video clichés. |
| **Focal point** | The big white robot arm, right of centre: its body x 52 to 80%, y 14 to 74%, the arm reaching down-left to the half-built robot on its fixture at about x 50%, y 60%. |
| **Scale** | Identical cells recede down a long straight hall to the open doors (vanishing point about x 42%, y 46%); one engineer, small (about 8% of frame height), stands in the warm light outside a cell fence at about x 60%, seen from behind. |
| **Light** | The low sun, outside the far doors, throws warm gold stripes along a pale polished floor and a warm rim on the arm's edges; the rest of the hall is cool white LED light. Human warm, machine cool, in one frame. |
| **Colour** | White and steel-blue machines, golden floor light, a small accent of yellow safety mesh. |
| **Type zone** | Left third: a pale concrete wall and floor in soft cool shade, out of focus (x 6 to 44%, y 10 to 60%). |
| **At 168 px** | A big bright white diagonal shape (the arm) against a warm glowing far end. Reads as "robot, factory, morning". The engineer is a single dark stroke in the light, which adds scale even when tiny. |
| **Risks** | Midjourney may add humanoid robots, sparks or welding flashes, fake signage on the fences, or put the person inside a cell. The "robot building a robot" may come out as a generic part; that is acceptable as long as it reads "robot arm at work". |

**Reality brief**
1. FANUC's factory at Oshino, Yamanashi, Japan, where robots assemble robots and lines run unattended for long stretches; also BYD and other gigafactories with long rows of identical cells.
2. Six-axis arms are bolted to the floor (or ride a floor track), each in a cell fenced with mesh or light curtains; parts arrive on conveyors or fixtures, and arms grip them with tooling, never free-hand.
3. People stay outside fenced cells while robots run, in safety shoes and glasses; their job is supervising and inspecting, which is the film's "people set the goals and check the work".

**Prompt**
`documentary photograph inside a vast new robot factory at sunrise, in the foreground right of centre a large white six-axis industrial robot arm bolted to the concrete floor lowers a freshly machined grey robot forearm casting onto a half-built robot arm standing on a steel assembly fixture, robots building robots, behind it identical assembly cells recede in a long straight row down the hall, each with white robot arms at work inside low yellow mesh safety fences, the far end of the hall is a wall of tall open doors where the low rising sun lays long bright stripes of warm golden light across the polished pale grey floor, the robots lit by cool white overhead LED light with a crisp warm rim of sunrise on their edges, one engineer small in the middle distance standing outside a safety fence in the warm light, seen from behind in silhouette, the left third of the frame is a calm out-of-focus pale concrete wall and floor in soft cool shade, rich saturated natural colour, 35mm lens at waist height, the far hall softly out of focus, large-format documentary photograph --ar 16:9 --style raw --s 100 --chaos 15 --no text, letters, words, numbers, logo, brand, watermark, signage, screens, humanoid robots, robot faces, faces, sparks, welding, glowing parts, light rays, fog, haze, carts, people inside the fence`

**Variation (robots build homes: warm timber against cool machines)**
`documentary photograph inside a bright modern factory at sunrise where white industrial robot arms on long floor tracks build timber-frame house wall panels, in the foreground right of centre a large white robot arm places a pale wooden stud into a long wall panel lying flat on a steel assembly table, a finished stack of panels with window openings beside it, more robot stations recede down a long straight hall to tall open doors where the low rising sun spills warm golden light across the floor and makes the fresh wood glow honey gold, the robots lit by cool white overhead light, one worker small in the distance in the warm light, seen from behind, the left third of the frame is a calm out-of-focus pale wall in soft shade, rich saturated natural colour, 35mm lens at waist height, large-format documentary photograph --ar 16:9 --style raw --s 100 --chaos 15 --no text, letters, words, numbers, logo, brand, watermark, signage, screens, humanoid robots, faces, sparks, light rays, fog, haze, people inside the robot area`
(The film: "By the mid-2030s housing and infrastructure cost thirty to fifty percent less to build." Robotic timber-framing lines are real today, for example Weinmann and House of Design.)

---

### B. The desert blooms (greenhouses and desalination on a desert coast) **(rank 2)**

| | |
|---|---|
| **Idea** | Low aerial at sunrise along a desert coast: on the left, bare ochre dunes; on the right, a vivid belt of glass greenhouses full of green crops, fed by a white desalination plant on a turquoise sea. |
| **In the film** | Part Five, L113: AI-designed membranes and cheap solar bring desalination down to about twenty cents a cubic metre, and "coastlines from North Africa to the Gulf that are bare sand today can be lined with greenhouses growing food all year". The film's own plate P5-021c shows this from orbit; this is the same promise up close. |
| **Why it earns the click honestly** | It is the most unexpected optimistic image in an AI feed: not a robot or a screen, but what the technology is for. Every element exists today (Almería's greenhouses, seawater-fed farms in Australia and the Gulf); the film only makes it cheap and common. |
| **Focal point** | The green edge: the sharp line where the green greenhouse belt begins, running from about x 46%, y 72% up to x 70%, y 30%, with the white desalination plant on the shore at about x 74%, y 40%. |
| **Scale** | Thousands of greenhouse roofs and a coastal plant read as kilometres of change; no person needed. |
| **Light** | The sun just risen over the sea, out of frame right: warm side light across the dunes, gold glints running along the glass roofs, long shadows. |
| **Colour** | Three bands no other AI thumbnail has: ochre sand, vivid leaf green with gold glints, turquoise sea, under a pale gold to soft blue sky. |
| **Type zone** | The untouched dunes on the left, x 6 to 44%, y 12 to 62%: warm, mid-tone and calm, with gentle ripples (a light 25% scrim behind the type will be enough). |
| **At 168 px** | Three clear colour bands, with the bright green band in the middle as the hero. Mid-tone on every edge, so it holds its outline on both dark and light themes, the best of the six. It does not say "AI" by itself; the title and type must. |
| **Risks** | Midjourney may invent domes, glowing structures or a sci-fi city; may make the greenhouses giant blocks; may cover the land in haze. Too much green (fields everywhere) would make it look like farmland, not a desert turning green: the bare dunes on the left are essential. |

**Reality brief**
1. Almería, Spain: about 30,000 hectares of greenhouses visible from space, partly irrigated with desalinated seawater; Sundrop Farms at Port Augusta, South Australia, grows tomatoes with seawater and solar power.
2. A seawater reverse-osmosis plant (for example Sorek in Israel or Taweelah in the UAE) is a set of white rectangular halls, round pre-treatment tanks and pipes to an offshore intake, often beside a solar field.
3. Modern glass greenhouses are low (5 to 7 m), long and rectangular with ridged clear roofs, in a regular grid with access roads; the crops inside show green through the glass from the air.

**Prompt**
`aerial documentary photograph at sunrise of a desert coastline coming to life, a wide belt of modern glass greenhouses filled with lush bright green crops runs along the shore from the middle of the frame to the right, their ridged clear roofs catching the low golden sun in long glinting rows, on the shore beside them a seawater desalination plant of white rectangular halls, round white tanks and a field of solar panels, a calm turquoise sea along the right edge with soft lines of surf, the left third of the frame is untouched bare ochre sand dunes in warm side light with gentle ripples and long shadows, a sharp clean edge where the green begins and the bare sand ends, the sun just out of frame to the right over the sea, a clear sky at the top graded from pale gold at the horizon to soft blue, rich saturated natural colour, oblique aerial view from about 300 metres, 35mm lens, crisp detail like a high-end drone photograph of the greenhouses of Almería --ar 16:9 --style raw --s 100 --chaos 15 --no text, letters, words, numbers, logo, watermark, signage, people, domes, glowing structures, futuristic buildings, skyscrapers, artificial islands, clouds over the land, haze, fog`

**Variation (straight down: half desert, half green)**
`top-down aerial photograph at sunrise of a desert coast, a bold diagonal line from the lower middle to the upper right splits the frame, to the left of the line untouched bare ochre sand dunes with long morning shadows and wind ripples, to the right of the line a dense regular grid of glass greenhouses full of vivid green crops with thin pale access roads between them, gold glints on the roofs, a white seawater desalination plant with round tanks at the upper right on the edge of a turquoise sea, the left half of the frame is calm sand texture only, rich saturated natural colour, crisp detail like a drone photograph looking straight down --ar 16:9 --style raw --s 100 --chaos 15 --no text, letters, words, numbers, logo, watermark, map labels, grid lines, people, domes, glowing structures, clouds, haze`
(Stronger as a graphic at 168 px, weaker on scale and wonder. Try it if the oblique view comes out busy.)

---

### C. Building a star (a fusion power plant under construction) **(rank 3)**

| | |
|---|---|
| **Idea** | A colossal ring of steel fusion magnets rises in an assembly hall at dawn; one engineer stands small at its foot in a patch of warm sunlight from the open door. |
| **In the film** | Part Four, The Engine, L101: superintelligence designs the magnets, materials and controls; in the early 2030s an experimental reactor releases more than ten times the heating power, and "by 2040 the first fusion power plants are under construction". |
| **Why it earns the click honestly** | Fusion is the most exciting energy image there is, and the film shows exactly this stage: plants being built by 2040, not running. "Under construction" keeps the image a forecast, not a claim. Scale and wonder come from a real person beside a real-sized machine. |
| **Focal point** | The magnet ring, centre-right: x 42 to 92%, y 8 to 78%, its top running out of frame so it feels bigger than the picture. |
| **Scale** | The engineer at the foot, about x 60%, y 68 to 78% (about 10% of frame height): a 17 m machine against a 1.8 m person. |
| **Light** | A tall roller door open to the dawn on the right throws a long patch of warm gold across the pale floor and up the lower steel; the rest of the machine in cool white high-bay light. The person stands in the warm patch. |
| **Colour** | Polished steel and silver pipework (cool), copper busbars and gold floor light (warm), orange scaffold rails as a small accent. |
| **Type zone** | A pale grey hall wall in soft cool shade, left third (x 6 to 40%, y 10 to 60%). |
| **At 168 px** | A huge curved steel shape with a bright floor and one tiny upright figure. Reads as "giant machine, human scale". Whether it reads as fusion depends on the D-shaped coils being clear; the type can say so. |
| **Risks** | Midjourney may light it with glowing plasma, sparks or god rays (blocked), draw a sci-fi reactor, or hang a load over the person (blocked; check). The coil shapes must be D-shaped and evenly spaced. |

**Reality brief**
1. ITER at Cadarache, France (18 D-shaped toroidal field coils, each about 17 m tall, in stainless steel cases, around a doughnut vacuum vessel), and SPARC in Devens, Massachusetts (compact, high-temperature-superconducting magnets, first magnet installed January 2026).
2. The machine is assembled in a tall hall with overhead bridge cranes, scaffolding, copper busbars and silver cryogenic lines at its base; nothing is suspended over people.
3. Engineers wear hard hats, coveralls and safety boots; at most a few are near the machine at once, and no plasma is visible during construction.

**Prompt**
`documentary photograph inside the assembly hall of a fusion power plant under construction at dawn, a colossal ring of tall D-shaped superconducting magnet coils in polished stainless steel cases stands in a circle around a dark doughnut-shaped vacuum vessel, filling the centre and right of the frame and rising out of the top of the frame, copper busbars and neat bundles of silver cryogenic pipes at its base, scaffolding with orange handrails on one side, a tall roller door open on the right to the dawn lays a long patch of warm golden sunlight across the pale concrete floor and up the lower edge of the steel, the rest of the machine lit by cool white high-bay lights, one engineer in a white hard hat and coveralls stands small at the foot of the machine in the warm light, seen from behind, an overhead crane parked high with nothing hanging from it, the left third of the frame is a calm pale grey hall wall in soft cool shade, rich saturated natural colour, 24mm lens at eye level looking slightly up, sense of enormous scale, large-format documentary photograph like construction photographs of the ITER tokamak --ar 16:9 --style raw --s 100 --chaos 15 --no text, letters, words, numbers, logo, watermark, signage, glowing plasma, sparks, light rays, fog, haze, suspended loads, people under loads, faces, robots, sci-fi reactor`

**Variation (the plasma, in the film's own fusion violet)**
`scientific camera photograph from inside a tokamak fusion reactor during a plasma pulse, a wide-angle view along the inside of the doughnut-shaped chamber curving away to the right, a translucent glowing ring of vivid pink and violet plasma floating in the middle of the chamber and following its curve, brightest along its outer edge and where it meets the divertor at the floor, its light washing the neat rows of grey tungsten wall tiles and round diagnostic ports in soft pink and lavender, the left third of the frame is softly lit tiled wall, no people, like fast visible-light camera footage from the MAST Upgrade spherical tokamak, slight sensor noise, rich saturated natural colour --ar 16:9 --style raw --s 100 --chaos 15 --no text, letters, logos, watermark, lightning, sparks, fire, flames, energy beams, portal, people, glowing blue circuitry`
(Violet is the colour the film's fusion chart uses, and it is rare in the feed. Its edges are darker, so check it on the dark theme; I asked for the plasma light to wash the walls to lift them.)

---

### D. First light on the Moon (an industrial base at the lunar south pole) **(rank 6)**

| | |
|---|---|
| **Idea** | Through a long lens, a thin crescent Earth hangs over a crater rim where tall solar towers catch the horizontal sun and a small base glows with warm windows. |
| **In the film** | Part Five, L119: a permanent base near the lunar south pole; "machines extract oxygen and iron from the lunar soil" and the bases start an industry. |
| **Why it earns the click honestly** | The Moon base is a real, funded plan and the film's most adventurous build. Showing the industry (solar towers, an excavator) rather than astronauts keeps it to what the film says. |
| **Focal point** | The crescent Earth, upper right: centre about x 70%, y 26%, about 24% of frame width (telephoto compression). The towers and base on the rim below it, x 50 to 85%, y 46 to 64%. |
| **Scale** | Towers about 20 m tall look like matchsticks on the rim; a six-wheeled excavator in the near foreground right gives a second scale step. |
| **Light** | The sun skims the horizon just out of frame on the right: white, hard, extremely long black shadows to the left. The only warm notes are the habitat windows (people inside) and the lander's gold foil. Honest: no air means no golden dawn on the Moon. |
| **Colour** | Grey regolith, black sky, the blue and white Earth, small warm window lights. |
| **Type zone** | Black sky and a calm grey plain, upper left (x 6 to 42%, y 8 to 44%). |
| **At 168 px** | A bright blue-white crescent over a lit grey band. Reads as "Moon and Earth"; the base mostly disappears. The top and left edges are black, so it loses its outline in the dark theme. |
| **Risks** | Domes and sci-fi bases creep in; the Earth drawn full instead of a crescent, or lit from the wrong side; stars added; a hazy atmosphere. |

**Reality brief**
1. NASA's Artemis plans put a base near the Shackleton crater rim, where the sun stays within a few degrees of the horizon and the Earth hangs low near the horizon; seen with a long lens it is large, and with the sun nearby in the sky it is a crescent.
2. NASA's Vertical Solar Array Technology awards (Astrobotic, Honeybee Robotics, Lockheed Martin) are for masts about 10 to 20 m tall that hold solar panels above the long shadows; NASA's RASSOR digs with counter-rotating bucket drums; Blue Origin's "Blue Alchemist" and NASA's molten regolith electrolysis tests make oxygen and iron from simulated lunar soil.
3. No air: black sky, no haze, no stars in a sunlit exposure, crisp shadows; landers stand on four legs in gold and silver insulation.

**Prompt**
`telephoto photograph on the Moon at the lunar south pole, a thin bright crescent Earth in blue and white hangs low above a distant crater rim at the upper right, about a quarter of the frame wide, lit on its right side, on the rim below it a line of tall slender vertical solar array towers about twenty metres high catches the horizontal sunlight, beside them a squat lander on four legs wrapped in gold foil and two low white habitat modules half covered in grey soil with small warm lit windows, in the near foreground right a six-wheeled robotic excavator with a bucket drum leaves curving tracks in bright sunlit grey regolith, the sun just below the frame edge on the far right casting extremely long sharp black shadows to the left, black sky with no stars, no atmosphere and no haze, the upper left of the frame is empty black sky over a calm grey plain, 300mm lens, crisp realistic NASA mission photograph --ar 16:9 --style raw --s 100 --chaos 15 --no text, letters, logo, flags, watermark, astronauts, people, stars, domes, glass domes, sci-fi city, lens flare, dust clouds, rocket exhaust, full Earth`

**Variation (no Earth: the rim of eternal light)**
`photograph on the Moon at the lunar south pole, a crater rim lit by a sun skimming the horizon, a line of tall slender vertical solar array towers along the rim catching the sunlight while the crater floor below lies in deep black shadow, a small base of two white habitat modules half buried in grey soil with warm lit windows, a gold-foil lander on four legs, a six-wheeled robotic excavator with a bucket drum in the foreground, extremely long sharp shadows, the lower half of the frame is bright sunlit grey regolith, black sky with no stars at the top, the upper left of the frame is empty black sky, 85mm lens, crisp realistic NASA mission photograph --ar 16:9 --style raw --s 100 --chaos 15 --no text, letters, logo, flags, watermark, astronauts, people, stars, Earth, domes, sci-fi city, lens flare, dust clouds`

---

### E. The golden mirror at orbital sunrise (robots assemble a telescope) **(rank 4)**

| | |
|---|---|
| **Idea** | The first sunlight of an orbital sunrise sets a giant gold honeycomb mirror ablaze as a white robot arm fits the next segment; below, the Earth's day-night line. |
| **In the film** | The Ending, L143: "Robots assemble telescopes in orbit large enough to study the air of planets around other stars and look for the chemistry of life." |
| **Why it earns the click honestly** | The film's sense of wonder in one image: robots doing the work, people looking outward. The gold honeycomb is the most recognisable shape in science imagery. Round 1's version (concept 5) gains a dawn and a lit Earth to fix its dark edges. |
| **Focal point** | The gold honeycomb, right half: x 48 to 94%, y 8 to 66%, three-quarter view; the arm enters from the lower left to a gap at about x 52%, y 50%. |
| **Scale** | Each hexagon is the size of a car; the arm is 17 m long; the curve of the Earth below gives the planetary scale. |
| **Light** | Hard white sun rising over the limb at right; the gold turns warm and blazing; the arm white and cool; the atmosphere a thin orange-to-blue band. |
| **Colour** | Gold (warm, human ambition), white and steel (machine), the blue of the dayside, the orange dawn line. |
| **Type zone** | Black space upper left, x 6 to 42%, y 8 to 46%. |
| **At 168 px** | A warm, patterned gold shape over a blue curve, with a white diagonal. Holds up well. The top-left is black, but the Earth along the bottom and the gold on the right keep two edges lit. |
| **Risks** | Stars, astronauts or a spaceship added; the arm's joints implausible; the gold turned into a glowing sci-fi panel. Could read as "a NASA video" rather than AI; the type must carry the link. |

**Reality brief**
1. Webb's primary mirror is 18 gold-coated beryllium hexagons, each 1.32 m across, on a dark composite backplane; NASA's in-space assembly studies for larger telescopes (the Habitable Worlds Observatory and successors) assume robots fit segments onto a truss.
2. Real orbital robot arms (Canadarm2, 17 m, seven joints; Dextre) move slowly and hold parts by grapple fixtures, never by the mirror face.
3. From low orbit, sunrise comes as a thin layered band on the limb (deep orange, gold, white, blue) over a dark night side with city lights; sunlit hardware shows hard shadows and no stars.

**Prompt**
`realistic photograph in Earth orbit at the moment of orbital sunrise, a giant segmented space telescope mirror under construction, dozens of gold-coated hexagonal mirror segments fitted edge to edge into a huge honeycomb on a dark truss backplane, filling the right half of the frame in three-quarter view, the first hard sunlight striking it so the whole gold honeycomb blazes warm, a few empty hexagonal gaps along its lower left edge, a long white robotic arm with two booms, an elbow and a wrist reaches in from the lower left holding the next gold hexagon by a grapple fixture on its back and lining it up with a gap, across the bottom third the curved Earth at dawn, a thin glowing band of orange, gold and blue atmosphere along the limb, white clouds and blue ocean on the sunlit side to the right and the dark night side with scattered warm city lights to the left, black space with no stars in the upper left, crisp hard light and black shadows, sharp engineering detail like NASA photographs of the James Webb Space Telescope mirror and the space station robotic arm --ar 16:9 --style raw --s 100 --chaos 15 --no text, letters, logo, flags, watermark, stars, nebula, astronauts, people, lens flare, light beams, sci-fi spaceship, glowing edges`

**Variation (the mirror reflects the dawn Earth)**
`realistic photograph in Earth orbit looking across the face of a giant segmented space telescope mirror under construction, gold hexagonal segments fitted edge to edge into a huge honeycomb filling the right two thirds of the frame, the blue and white Earth and the orange line of an orbital sunrise reflected across the gold segments, a few hexagonal gaps where segments are missing, a long white robotic arm with two booms and a wrist holding the next segment by its grapple fixture above a gap, hard sunlight from the right, crisp shadows, the curved limb of the Earth glowing along the bottom edge, black space with no stars at the upper left, sharp engineering detail, rich saturated natural colour --ar 16:9 --style raw --s 100 --chaos 15 --no text, letters, logos, flags, watermark, stars, nebula, astronauts, lens flare, light beams`

---

### F. Still in the air, over the build-out (a solar farm at dawn, with the coin) **(rank 5; the coin concept)**

| | |
|---|---|
| **Idea** | Endless rows of solar trackers tilt toward the rising sun behind the camera, their glass full of gold; in the western sky ahead, the film's coin hangs, lit by the same sunrise. |
| **In the film** | Part Four, L95 ("the clean build-out comes fast, and solar leads it"), and the coin, the film's recurring image from the cold open to the last shot ("the coin is still in the air"). |
| **Why it earns the click honestly** | It shows both halves of the film in one frame: the best-case build-out on the ground and the open question in the sky. The coin shows heads (the hand offering the sphere of light), which is the side the film shows. |
| **Focal point** | The coin (composited): centre x 68%, y 30%, diameter 26% of frame height, tilted about 25 degrees so the milled edge catches light. Without the coin, the focal point is the glinting field converging on the horizon. |
| **Scale** | Rows run to a flat horizon at y 62%; a transmission line on lattice towers crosses the far distance. |
| **Light** | The sun is just up behind the camera: the panels face us and mirror the gold dawn, frames glint, shadows run away from us. Ahead, the western sky shows the real pre-sunrise colours: a soft pink band (the "Belt of Venus") over deep clear blue. The coin is lit warm from in front and below, with a cool sky fill from above. |
| **Colour** | Gold panels (warm light on machines that serve people), pink and blue sky, brushed-steel coin. |
| **Type zone** | Calm sky over the panel rows, left (x 6 to 46%, y 10 to 56%). |
| **At 168 px** | A bright disc on a blue-pink gradient over a band of gold. The cleanest read of the six, and mid-tone on every edge. |
| **Risks** | The crypto read (a big metal coin) remains the unknown from round 1; the steel finish, the solar landscape and the type must cancel it. Midjourney may put a sun disc, a moon or its own coin in the sky (blocked). |

**Reality brief**
1. Large single-axis tracker plants (Al Dhafra, Abu Dhabi, about 2 GW; Bhadla, Rajasthan): long north-south rows that turn east at dawn and west at dusk, on flat desert, with substations and high-voltage lines.
2. At sunrise with the sun behind the viewer, the panels face the viewer and reflect the warm eastern sky, while the western sky shows the pink anti-twilight arch above the dark blue band of the Earth's shadow.
3. The coin is the film's Blender asset (brushed steel, milled edge, heads up), rendered to the plate's sun direction and colour (low, from behind camera, about 3000 K) and composited in code; Midjourney never draws it.

**Prompt (plate; the coin is added afterwards)**
`documentary landscape photograph of a vast desert solar farm at sunrise, endless straight rows of solar panels on single-axis trackers run from the foreground to a flat horizon low in the frame, every panel tilted toward the camera and the rising sun behind it, their dark blue glass mirroring the warm gold of the dawn and their aluminium frames glinting, long shadows stretching away from the camera, a high-voltage transmission line on steel lattice towers crossing the far distance, the sky ahead clear with a soft pink band just above the horizon over deep clear blue at the top, the upper half of the frame is open empty sky, the left third is calm sky over the panel rows, warm light on the sand between the rows, rich saturated natural colour, 35mm lens at chest height, deep focus, quiet and still --ar 16:9 --style raw --s 100 --chaos 15 --no text, letters, words, logo, watermark, coin, moon, sun disc, planets, lens flare, clouds, birds, people, wind turbines`

**Variation (into the sunrise: the coin backlit)**
`documentary landscape photograph of a vast desert solar farm at the moment before sunrise, looking toward the dawn, endless straight rows of solar trackers run toward a flat horizon low in the frame, their dark edges catching thin lines of gold light, a bright band of warm amber and gold glowing along the horizon where the sun is about to rise at the right of centre, the sky graded from gold at the horizon to deep clear blue at the top, a high-voltage line on lattice towers in silhouette in the distance, the upper half of the frame is open empty sky, the left third is calm sky, rich saturated natural colour, 35mm lens at chest height, deep focus, quiet and still --ar 16:9 --style raw --s 100 --chaos 15 --no text, letters, words, logo, watermark, coin, moon, sun disc, planets, lens flare, clouds, birds, people, wind turbines`
(Here the coin takes a warm rim on its lower right edge and a cool top, as in round 1's concept 1. The plate is easier; the first version has the more unusual colour.)

---

## 4. Ranking and the top 3

Scores 1 to 5, my judgement. "168 px": how it reads in the sidebar. "Says AI": whether it signals the film's subject without the title. "Honest": how exactly the film delivers it. "Wonder": scale, optimism, the urge to click. "MJ ease": how likely Midjourney gets it right (5 = easy).

| Rank | Concept | 168 px | Says AI | Honest | Wonder | MJ ease | Total | Note |
|---|---|---|---|---|---|---|---|---|
| 1 | A. Robots build robots | 4 | 5 | 5 | 4 | 3 | 21 | The hook ("out-builds us") made literal and positive; no cliché robot |
| 2 | B. The desert blooms | 5 | 2 | 5 | 5 | 4 | 21 | The most surprising optimistic image; best colour and edges; needs the type to say AI |
| 3 | C. Building a star | 4 | 3 | 4 | 5 | 3 | 19 | Scale and excitement; honest because it shows construction, not power on the grid |
| 4 | E. The golden mirror at orbital sunrise | 4 | 3 | 5 | 5 | 3 | 20 | Strong, but reads as a space video; dark top-left |
| 5 | F. Still in the air, over the build-out | 5 | 3 | 5 | 4 | 5 | 22 | Easiest and cleanest; the coin is the film's own, but the crypto read is untested and it is the least "tech" |
| 6 | D. First light on the Moon | 3 | 3 | 4 | 4 | 2 | 16 | Beautiful at full size, weak small; black edges |

A ranks first over F's higher total because your note asks for technology, and A is the only image that shows the film's central claim (machines that build machines) in a form a viewer has not seen in every AI video. B ranks second because it is the clearest "positive" image and the most distinct in colour. If you want one coin slot in the test, add F as the fourth grid: its plate is the cheapest to make.

**Render first:** A, B, C, one prompt each with Thinking mode on, then "vary (subtle)" on the best of each grid. The three differ in subject (machines, water and food, energy) and colour (white and gold, ochre and green, steel and gold), which is what YouTube Test & Compare (three thumbnails, judged by watch-time share) needs to tell them apart.

**Considered and dropped:** a robotic biology lab for The Mind (medicine). At 168 px, racks of pipettes and well plates read as clutter, and a scientist would need to be large enough to show a face. The Mind is better carried by the type ("CURES" is not a word I'd put on the thumbnail anyway: forecasts stay forecasts).

---

## 5. Thumbnail text (2 to 4 words, added in code)

Bold = the one word set in human gold (#E8A64A); the rest in paper white (#F2F2EE). Archivo, width 112 to 125, weight 800 to 900, caps 12 to 14% of frame height, left zone only (round 1, section 6.3).

**The pairing rule.** The text adds what the title doesn't say.
- T1 "I Simulated the Next 15 Years of AI. Here's the Good Version", T3 "I Ran Our AI Future Thousands of Times. Here's the Good One." and T4 "The Next 15 Years, If Superintelligence Goes Right" already promise the good outcome, so the thumbnail names the concrete thing.
- T2 "AI Will Out-Think Us 12 Years Before It Out-Builds Us" is a striking, neutral forecast, so the thumbnail adds the optimism.

| Concept | Text option | Pairs best with | Why |
|---|---|---|---|
| A. Robots build robots | ROBOTS BUILD **ROBOTS** | T1, T3, T4 | Says exactly what the image shows and what the film claims (L107) |
| A | THE **BEST** CASE | T2 | The image already shows "out-builds"; the type says this is the hopeful version |
| A (homes variation) | **HOMES** BUILT BY ROBOTS | T1, T4 | The human payoff of L107 |
| B. The desert blooms | FOOD FROM **SEAWATER** | T1, T3, T4 | A concrete, surprising fact from L113 |
| B | THE DESERT **BLOOMS** | T3, T4 | The feeling of the image; honest to "bare sand today ... lined with greenhouses" |
| B | THE **BEST** CASE | T2 | As for A |
| C. Building a star | BUILDING A **STAR** | T1, T3, T4 | "Building" keeps it a forecast of construction, as the film says |
| C | THE **BEST** CASE | T2 | As for A |
| D. First light on the Moon | **MINING** THE MOON | T1, T3, T4 | L119: machines extract oxygen and iron |
| D | THE **BEST** CASE | T2 | |
| E. The golden mirror | LOOKING FOR **LIFE** | T1, T3, T4 | L143: "look for the chemistry of life"; a search, not a finding |
| E | WHAT WE COULD **BUILD** | T2 | Answers "out-builds" with wonder |
| F. Still in the air | IF IT LANDS **WELL** | T1, T3, T4 | The coin's open question, framed as the best case |
| F | STILL IN THE **AIR** | T2 | The film's last image; keeps the forecast honest |

Avoid on any of them: dates stated as events ("FUSION BY 2040"), odds ("50/50"), and any word the title already uses ("GOOD", "15 YEARS", "12 YEARS").

---

## 6. Before you run Midjourney

1. Settings: `--ar 16:9 --style raw --s 100 --chaos 15` as written; personalization off; Thinking mode on for A, B, C, E. If V9 rejects a parameter, check docs.midjourney.com (round 1, section 2.5).
2. One grid per prompt; then drop `--chaos` and "vary (subtle)" the best image twice. At most four grids per concept.
3. Check at full size before keeping: no text or logos anywhere (zoom 200% on fences, halls, hulls and roofs); no faces; people small and from behind; no hands in view; no load hanging over a person; straight lines straight (conveyors, rows, lattice); one sun and one shadow direction; the left type zone calm; nothing important bottom-right. For F: no coin, moon or sun disc in the sky.
4. Shrink each pick to 168 x 94 and squint (round 1, section 3.1) before upscaling. If you can't say what it is in one second, don't upscale it.
5. Upscale the pick with the 4K upscaler and send it to me. I crop to exactly 16:9 at 3840 x 2160, grade and grain it to the film, composite the Blender coin for F, set the type, and make 168 px and 360 px mockups on dark (#0F0F0F) and light themes for the test.

Sources for the research, settings and frame map are listed in round 1, section 8. New reality references in this round: FANUC Oshino (robots building robots), Weinmann and House of Design (robotic timber framing), Sundrop Farms (seawater greenhouses), Sorek and Taweelah (seawater reverse osmosis), ITER and SPARC (fusion magnets), NASA Vertical Solar Array Technology, RASSOR and Blue Origin's Blue Alchemist (lunar industry), Al Dhafra and Bhadla (solar trackers). I did not reopen web sources this round; check any reference photo against its source before relying on a detail.
