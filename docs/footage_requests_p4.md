# Part Four: placeholders and footage requests (Review 6, 11 Dec)

Each placeholder in P4 v07 is a grey frame reading "PLACEHOLDER · <shot>". Its direct label (and the SIMULATION tag where the
claim is simulated) already sits over it, so the replacement only has to fill the picture. Midjourney V9 is Geoff's (G6: no more
Seedream); prompts below are for him to run. After a still lands: 2.5D in code (kit `Still25`), our grade.

| Shot | Narration (Part s) | Placeholder | Route |
|---|---|---|---|
| P4-004 | L93 "The fastest way to power a data centre today is to burn natural gas in turbines beside it, and much of the American build-out is doing exactly that." (38.8–49.9) | a real data centre with gas turbines beside it, exhaust heat shimmer | **Real footage first.** Pixabay (gas turbine / power plant exhaust / gas power station: 52 clips, none a data centre with turbines) and Wikimedia Commons (429 here; no matching file found) came up empty. Wanted: xAI Colossus (Memphis) mobile turbines, or the Stargate campus at Abilene with its on-site gas plant; aerial or long-lens, exhaust heat shimmer visible above the stacks. If only a still exists, we add the shimmer in code (a displacement field over the stack exhausts). |
| P4-009 | L95 "In the simulation, once robots take over the installation, the amount built each year grows more than tenfold by 2040." (97.1–104.6) | robots installing solar panels | Midjourney V9 (prompt A) |
| P4-017 | L97 "From around 2030, the giant custom-built transformers that take years to arrive" (166.7–171.7) | giant transformer on a heavy-haul trailer, driving forward | Midjourney V9 (prompt B) or real heavy-haul footage (Commons "transformer transport", 429 here) |
| P4-018 | L97 "are replaced by solid-state versions, built from power electronics on ordinary assembly lines." (171.7–176.9) | solid-state transformers on an assembly line | Midjourney V9 (prompt C) or real power-electronics production footage |
| P4-019 | L97 "Robots string the lines," (176.9–178.5) | heavy-lift helicopter or crane stringing conductor | Midjourney V9 (prompt D); no drones (G3) |
| P4-007 (inset) | L95 "A solar panel is a factory product ..." (74.0–84.0) | right-hand slot: exploded rotating solar panel | Blender, Geoff's local session: docs/blender_prompts.md |

## Midjourney V9 prompts (Geoff runs; reality brief in each)

**A · P4-009 robots installing solar (2030s).** Real operation: utility-scale PV construction (e.g. a 1 GW site in the Atacama or
West Texas). Equipment: a tracked autonomous installer vehicle carrying a pallet of modules, a robotic arm with a vacuum gripper
lifting one module onto a single-axis tracker torque tube; rows of installed trackers running to the horizon. People: one
supervisor in hi-vis, hard hat, gloves, standing outside the machine's marked exclusion zone with a tablet. Only real site
objects: module pallets, torque tubes, piles, a pickup truck.
`photograph, utility-scale solar farm under construction at golden hour, a tracked autonomous installation vehicle with a robotic arm and vacuum gripper placing a solar module onto a single-axis tracker, long straight rows of installed modules to the horizon, desert ground, one supervisor in hi-vis vest and hard hat standing well clear with a tablet, module pallets on the ground, documentary photography, 35mm, natural light, realistic engineering detail --ar 16:9 --style raw`

**B · P4-017 the giant transformer.** Real operation: a large power transformer (≈300–400 t) moved by road on a multi-axle
hydraulic modular trailer, pulled and pushed by two heavy tractor units, police escort, at walking pace. The load faces forward
in the direction of travel; the convoy drives forward.
`photograph, a giant power transformer on a multi-axle hydraulic modular trailer driving forward along a rural highway, one heavy tractor unit pulling at the front and one pushing at the rear, escort vehicles with amber lights, wide shot from the roadside, overcast daylight, documentary, realistic scale, 35mm --ar 16:9 --style raw`

**C · P4-018 solid-state transformers on an assembly line.** Real operation: power-electronics module assembly (as in inverter
or drive factories): cabinets on a conveyor, technicians in ESD smocks fitting silicon-carbide power modules and busbars, test
bay at the end. Clean, bright factory; no pallets of finished transformers.
`photograph, bright modern factory assembly line building solid-state transformer cabinets, rows of identical grey power-electronics cabinets moving on a conveyor, technicians in blue ESD smocks fitting power modules and copper busbars, test bay with cables at the end of the line, documentary industrial photography, 35mm, realistic --ar 16:9 --style raw`

**D · P4-019 stringing the lines.** Real operation: conductor stringing on a new high-voltage line: a heavy-lift helicopter
(Sikorsky S-64 Skycrane class) pulling a pilot line through stringing blocks on lattice towers, or a crane setting a tower
section. Crew on the ground far outside the drop zone; no one under the load.
`photograph, a heavy-lift helicopter (Sikorsky S-64 Skycrane type) pulling a conductor pilot line through stringing blocks on tall steel lattice transmission towers across open hills, ground crew far away at a tensioner truck, clear morning light, documentary, telephoto, realistic scale --ar 16:9 --style raw`
