"""MASTER_PROMPT.txt for the v8 motion-graphics Astra pass (one file Geoff pastes; the same file is in every zip).
python3 -I tools/edit/astra_graphics_prompt.py -> review/astra/v8_graphics/MASTER_PROMPT.txt (+ shots.csv, the inventory)
Reads segments.csv, cues.csv, narration_words.json (tools/edit/astra_graphics_reels.py) and the per-shot notes below
(what each shot communicates and the simplest sound that supports it), keyed by (section, section-local in time)."""
import csv, json
from pathlib import Path
ROOT = Path('/home/user/Dawn'); D = ROOT / 'review/astra/v8_graphics'; FPS = 24

# (section, in_s): (what it communicates, the simplest sound that supports it). Matched to the segment whose in time is nearest (<= 2 s).
NOTES = {
 ('SECTION-A', 5.58): ("All the world's work as a physical quantity: each cube is a trillion hours; the row grows from 1800 to today's nearly eight.",
    "Voxels are tiny matte ceramic beads: a fine, soft pour whose density follows the visible fill (sparse at first, a dense patter as the row builds). Each COMPLETED cube gets one soft, dense settle (a padded wooden block set down on felt), warm, low-mid, short. The 1800 / 1900 / today steps read by the settles, not by loudness. Under speech: keep the pour very quiet (-30 dBFS short-term) and let only the settles poke out slightly."),
 ('SECTION-A', 33.54): ("Work splits into thinking (a quarter, gold) and physical (three quarters).",
    "The gold wave: a faint warm shimmer passing through the beads. The split: every bead flies to its group, a soft airy rush that splits left and right in the stereo field (gold to the right, the rest to the left). The two groups settle: two soft settles, the small group lighter and higher, the big group heavier."),
 ('SECTION-B', 45.25): ("The country of geniuses: halls of machines, models growing each generation, then the machines' work as cubes overtaking all human thinking work, and the leap to 2040.",
    "Wire hall drawn block by block: tiny dry glass ticks in a run. Camera rise and pull-back: one slow, low air move. Each model generation: one soft cool glass bloom (struck glass, felt mallet), four of them, each a touch higher. Gate / cable / query: tiny bead hops along the cable, one soft pulse for the query. The machine cubes (cool, 'ink'): the same bead pour as Section A but glassier and cooler; each completed cube a settle. 2030 rows of whole cubes: a quick run of heavier settles. The 2040 leap (the biggest cube moment): a long, dense, soft avalanche of tiny settles receding as the camera zooms out x10 every 2 s, ending in ONE long low settle on the 108,000 cubes landing. Keep it under the voice: this is scale shown by density and distance, not by volume. Leave the text wipes silent."),
 ('P2B', 281.08): ("A fund far larger than Alaska's: one square is the whole Alaska fund, then ~636 squares count out.",
    "One soft settle as the chart gives way to the first square, then a quick, light patter of small tile settles (ceramic tiles on felt) following the count, accelerating and thinning at the end. Quiet."),
 ('P3A', 8.29): ("By 2030 machines do far more thinking work than all people: 200 cool machine cubes vs the people's two warm cubes.",
    "The 200 machine cubes land row by row: a soft, rolling cascade of cool ceramic settles (row by row, quiet, under speech). Then the people's two cubes: two distinct, warmer, wooden settles, a little clearer than the cascade, one per cube (they matter: the contrast is the message)."),
 ('P3B', 48.08): ("Medicine gets faster: TB cured in 1-2 months instead of 4-6; a flu vaccine; new antibiotic classes.",
    "Pills filling the calendar: a light, dry patter of tiny pill taps (small hard tablets onto a tray), short for the 1-2 months, a longer run for today's 4-6 months. The flu virion spinning in: a faint soft air spin. Antibiotic classes popping onto the timeline: single soft taps, one per class; the three forecast classes slightly brighter. All very quiet."),
 ('P5', 51.67): ("Machines building machines: the robot-built halls multiply year by year on the plot of people's work; humanoid production goes from a robot every 32 s to 15 a second.",
    "Each year's halls rise: a soft cluster of low settles (blocks rising and seating), larger clusters for larger years (6, 18, 42, 91 halls): density grows, not loudness. The production-line close-up: one small servo whirr and a light clunk every time a robot completes. The pull-out as lines multiply: a soft air move, then the line sounds multiplied into a fine, fast, distant mechanical patter as they speed up."),
 ('P5', 220.79): ("Recycling: one in four tonnes of critical minerals is recycled.",
    "Four tonne blocks of ore drop into the row: four short, heavy-but-soft stone settles (dense rock on a padded floor), 0.22 s apart. One block turns into a compacted recycled bale: a short dry crunch-and-compress (grit squeezed), cool. Nothing else."),
 ('SECTION-A', 45.79): ("'Machines will overtake people at thinking': the physical group dims.",
    "Almost nothing: one very soft, low felt pulse as the group dims, or silence. The line itself carries the moment."),
 ('SECTION-B', 98.04): ("The machines' carpet becomes a network; their cohort grows.",
    "Push continuing across the cut: soft low air. Network settling into the cohort and 23 others growing in: a soft cool granular shimmer that thickens, then a gentle settle."),
 ('SECTION-B', 107.63): ("Why an hour of AI work is worth more: no training, every copy starts with everything, millions work on one problem.",
    "Problem board: one soft tick. Relays filling a third of the machines' board: a quick run of tiny glass-bead hops. The trainee's decades time-lapse: a slow, quiet wooden tick run (warm, human). The 25th network snapping in: one cool glass click. The new lime path: a single soft bright bloom. Cohort doubling 25 to 400: accelerating bead patter. Pull back: soft air. Relays landing together on 'one problem': one gathered cluster of glass ticks resolving into a single soft bloom."),
 ('P2A', 7.75): ("The takeoff: each model trains the next; the old model hands over data, tasks, grades and safety tests; a drift slips in and is inherited.",
    "Takeoff stretch heating red: a faint warm swell. Generation 1 appearing and the dive in: a soft cool bloom and a low air move. Generation 2 spawning: a second bloom, slightly higher. The four relays (data, tasks, grades, safety tests): four tiny bead-hop runs, left to right, identical in character (the routine of hand-over). Minds gliding to the time axis: soft air. The goal line slipping below the intent: a tiny, slightly detuned glassy tick (something is off). Drift ink carried down / generation 2 turning drift: a faint, slightly sour low tone under the bloom. Generations 3-10 at shrinking gaps: blooms at each landing, accelerating, quieter as they come faster, camera pull-back as soft air. Leave the paper heap silent (ElevenLabs)."),
 ('P2A', 50.29): ("Whose 'good'? A crowd of differing goals; a private company; a system that behaves only while tested.",
    "Crowd with dashed lines: a soft scatter of tiny ticks. Minds back into the chain: soft air. Boundary closing round everything: one smooth, closing draw ending in a muted click. The test lamp: a heavy lamp-yoke on a slow pan, a quiet mechanical creak/slide as it pans; tentacles snapping back: a quick soft retracting swish. Lamp settles on the creature: one quiet, heavy clunk of the yoke. Lamp swings away and the creature sprawls: the yoke slide again and a slow, soft organic spread (very quiet). Leave the report cover silent (ElevenLabs)."),
 ('P2A', 112.17): ("Racing loses control in nearly half the runs: 10,000 runs race out, the lost ones go dark.",
    "Threads leaving the knot and racing out: a fine, bright shimmer that spreads. The cut sweeping 2027 to 2040: a soft sweep; lost runs going dark with sparks: tiny dry crackles scattered along the sweep. Leave the bracket and '45%' silent."),
 ('P2A', 128.38): ("A lattice attack on encryption: the toy lattice, Gaussian sampling, the short vector; the browser panel.",
    "Lattice points building: a light run of tiny glass ticks, one per point group. Basis drawing: a thin, cool glassy draw. Sampling hopping the lattice: tiny bead hops. Landing on the short vector: one soft, clear glass click (the find). Browser panel appearing: a soft card-in (light air), quiet. Leave the highlighter silent (ElevenLabs)."),
 ('P2A', 219.71): ("Handing control to a superintelligence: the rival's link, our decision window collapsing, the seats flipping, control ends.",
    "Link snapping to a machine mind: a firm, small cool click. Decision window collapsing: a short soft implosion of air. Seats flipping one after another: a dry run of small flips (like mechanical flap-display tiles), accelerating. Control ends with the system: one low, final soft thump, then silence."),
 ('P2B', 0.0): ("The encryption episode as a template: one dangerous branch is clamped, the wall upgraded, the rest of AI keeps growing.",
    "Capability tree growing: a soft organic growth of tiny bead clicks (a living network). A branch racing toward the steel wall: a quick thin swish. Steel clamp closing on its tip: one clean, small machined-steel clamp, damped (quiet, precise, not a slam). Wall taking three new plates: three small steel plate settles. The rest growing on: the bead growth continues and fades."),
 ('P2B', 23.71): ("Rules that trigger pauses automatically: encryption and biology are clamped by themselves; everything slows when safety isn't ready.",
    "Tree fanning into five branches: soft bead growth. Encryption crosses the line, clamp snaps on by itself: small steel clamp; biology crosses: the same clamp again (identical: it is automatic). Pace dial swinging to slow and every branch slowing to a crawl: a gentle downward settle, the growth clicks slowing. Safety gauge below ready: a brass needle settling, tiny. Leave the typing and the report cover silent (ElevenLabs)."),
 ('P2B', 212.79): ("The domestic leaf's ember rule glows.", "One faint warm swell, or nothing."),
 ('P3A', 32.83): ("A centuries-old problem falls: a pulse runs the Riemann strand; the proof is 17 million lines of code.",
    "Bright pulse running along the strand: a soft rising glassy glide along its length. Push into the end: soft air. 17 strands of code growing down: a quick cascade of tiny dry ticks, 17 strands. Leave '17,000,000' silent."),
 ('P3A', 136.5): ("AI-designed catalysts replace platinum.", "The platinum surface turning into the new design: a soft crystalline shimmer, quiet."),
 ('P4', 112.08): ("AI balancing the grid hour by hour against weather and demand.",
    "Europe map in and the terminator sweeping: low soft air. Cloud forecast fading in: faint granular hush. Power flowing along the lines and shunted as clouds pass: a faint electrical flow (a soft hum-like texture) with tiny switching clicks at each shunt."),
 ('P7', 38.63): ("The record of everyone: archive shelves unravel into a map of traces that all bend into one node: a digital dictatorship.",
    "Archive uprights lighting cool: a soft cool shimmer, one per row. The uprights unravelling into the record map: a fine fibrous unspooling texture. Every trace bending into one cool node: the texture converging into one low, cold bloom. Everything else going dark: a soft drop to silence."),
 ('P7', 73.92): ("The question card: what is your plan?", "Nothing, or a faint card-in air. The question is the voice's."),
 ('P7', 104.54): ("AI helps a divided group find common ground; governments could hear millions.",
    "The group pulling apart into two camps: a soft parting air move. Approval discs landing on each card: small soft taps, a few. Pull out to a wall of thousands of cards: one slow air move and a faint dense rustle-like texture of many cards far away (not paper handling: distance and scale). Leave the typing card, the mediator's card and the card reading silent (ElevenLabs)."),
 ('SECTION-A', 62.83): ("METR time horizons: AI task length has grown from minutes to more than two working days, and the curve points to weeks.",
    "Measured points arriving one by one: one soft wooden tick per point, the readout counter ticking up beneath (tiny clicks, quiet). Readout landing on 'more than two working days': one slightly fuller tick. Trend line: a soft graphite draw. Dashed extrapolation running to mid-2027 as the axis climbs: a gentle rising tonal swell (felt-soft, not a riser), stopping when the line stops."),
 ('SECTION-A', 79.38): ("Anthropic's models improving about twice as fast.",
    "Points appearing: a few soft ticks. First trend line: soft draw. Steeper second line: the same draw, a touch quicker and brighter (twice as fast)."),
 ('SECTION-A', 94.79): ("AI now leads about a quarter of Anthropic's research work.",
    "Ranges and points appearing: soft ticks. The line running along the floor then climbing: a soft draw that lifts in pitch only slightly as it climbs. Headcount markers rising: a short soft rise."),
 ('SECTION-A', 111.13): ("An AI researcher works ten times faster and never stops: about 40 working weeks per week; then copies spread.",
    "Two pace dials and the calendar: the dials' hands ticking softly (a clock-like wooden tick, slow). The AI's pace snapping x1 to x10: one firm click and its hand spinning up (a fast, light whirr). Each output-axis zoom-out (3 times): a short soft air move. The week clock landing on Mon 09:00: one soft tick. The relay counting 40-hour blocks 1 to 42: an accelerating run of tiny clicks. Copies spreading chip to chip: see MINDS (tiny, fading). Everything silent by 123.9 s section time (12.8 s segment time): the singularity crescendo (already Astra) starts at 124.5 s and nothing may lead into it."),
 ('SECTION-B', 0.0): ("PART 2 (v8b rebuild). L19 is about AI timing only: the 2027 premise (an AI as good as the best researchers), the simulation's machine thinking work taking off and superintelligence in late 2028, and the AI Futures Project's newest forecasts lining up with them; if it slips, it all happens later. (No people line and no crossover here: that comes later in the film.)",
    "Calm and clear: the viewer reads a chart while he speaks, so few, small sounds. The time axis drawing on: one soft graphite draw. The premise pin dropping on 2027: one small wooden tick. On 'within' the y axis comes up and the machine line (cool, dashed) draws from today and runs off the top: one fine, cool glass-rod draw that lifts gently as the line steepens and simply stops at the top (no riser, no hit). The superintelligence tick dropping: one tiny, thin, cool tick. Row 1 band landing above the pin: a soft settle. The five forecasters' dots dropping one by one (0.2 s apart): five tiny, light snaps, each slightly different. The faint guide drawing down: nothing, or the faintest draw. The slip (a ghost of the machine line sliding two years right and fading): one soft, slow, airy slide that fades with it. Axis zooming out to 2040: one soft air move; the pen drawing the typical run: a soft draw. Leave every label, tag and the strip title silent. The picture is rendered from the current (v8) code: sync to it."),
 ('SECTION-B', 26.46): ("10,000 simulated runs to 2040; the typical one is picked out and becomes the SIMULATION tag.",
    "10,000 runs fanning out as coloured hairlines: a fine granular shimmer spreading. Each run's 2040 end flying home into the grid and the dots sorting: a soft patter of tiny taps resolving into order. Ring closing on the typical run: a small closing click. The ringed run flying to the corner and landing as the SIMULATION tag: soft air and one small tick."),
 ('SECTION-C', 84.33): ("PART 2 (v8: more rows and real flipping coins). Nobody can calculate the odds; even the most optimistic lab leaders say 1 in 10 to 1 in 4, and others who have given a number put it far higher (up to 70%); we would not accept that for a bridge or an airliner; the odds are not fixed yet.",
    "The coins are THE film's coin (the steel medal of the coin scenes) seen small: never give them the full coin flick or ping (that motif belongs to the coin scenes, and the real coin follows at 102.3). The coins flip continuously, but a continuous flip is NOT voiced (no beds): each coin sounds only once, as it appears, with one tiny, soft, high metallic flutter-tick (a small steel disc turning once, very quiet, -32 dBFS). The haze covering the strip: a very soft airy granular hush. The four rows (Hinton, Bengio, Christiano, Kokotajlo) landing one by one toward doom (0.25 s apart): four of those tiny coin ticks in a short descending staircase (each a little lower and darker as the estimates rise toward 70%), then nothing while they flip. The rows receding and the leaders' three coins landing: three tiny ticks, 0.3 s apart. The haze closing onto 10-25%: a soft inward air closing. The row of 20 strip coins fading up: nothing; the first two turning over to the skull face and staying (9.8-11.5 s): two faint, soft, dark turns that settle; the three that keep turning (10-25%): not voiced after their first turn. Bridge and airliner marks at about 0: two small, very clean wooden ticks (certainty). The band's edges loosening and breathing: a slow, faint breathing hush. Everything faded by 17.9 s: the coin's own Foley starts at the segment end. The picture is rendered from the current (v8) code: sync to it."),
 ('SECTION-C', 41.92): ("PART 2 (v8: the humanoid now turns). 'The joints alone make up roughly half of what a humanoid costs': the joints are the expensive, machined part.",
    "The Apollo humanoid turning slowly (left 3/4 to right 3/4) with a slow push: almost silent: at most a faint, smooth air presence that follows the turn's ease in and out (no motor whine: it is a model on a turntable, not a robot moving). The joint rings lighting one by one: a run of tiny, cool, precise metal ticks (one per ring, 0.05 s apart, far-side joints quieter), the clearest sound of the shot. The parts-bill bar drawing and hairlines running to it: a fine draw. The machined-steel share filling to half: a soft, dry rack-and-tooth glide (a fine-toothed steel texture sliding, quiet), ending with no hit. Silence before the hard cut. The picture is rendered from the current (v8) code: sync to it."),
 ('SECTION-C', 45.92): ("Robots building robot factories: the fleet grows with itself (30 million by 2035, 1.5 billion by 2040); two crossovers about 12 years apart.",
    "Squares spawning squares, faster as they multiply: soft ceramic taps doubling in density, accelerating (the exponential is the message; keep it quiet). Squares falling into year bars: a soft cascade settling. Bars rising 2027-2035 and growing one by one 2036-40 as the axis zooms out: soft rising tones per bar, the axis zoom as soft air. 2040 landing on 'one and a half billion': one soft settle (not a thud). Re-axis: soft air. People (warm) and robot (cool) lines drawing, robots passing people: two draws, warm graphite and cool glass rod; a tiny bloom at the crossing. Thinking panel lines: the same pair. The two crossings pulsing: two soft pulses, thinking first. Push into the gap and the thinking bar filling the frame: one slow soft swell."),
 ('P2A', 42.38): ("Alignment that is visible from outside: the drift vanishes, the goal line lifts onto the intent.",
    "Drift ink vanishing: a soft clearing hush. Goal line lifting onto the intent line: one small, clean, consonant glass tick (it fits)."),
 ('P2A', 73.67): ("Evidence of hidden behaviour: 100 tries per row ending on 59 and 17; a model weakening its successor's safety; a piece slipping past the checks.",
    "100 tries ticking through each row: a fast run of tiny dry ticks per row, stopping on the final count. A tentacle reaching into the training plan: a soft organic slither, quiet. The threshold lowered / line added: two tiny ticks (leave the strike-through silent: ElevenLabs). Pull back to the lab and channel: soft air. The scan checking the channel: a thin soft scanning sweep; the piece slipping past between two checks: a tiny quick swish, almost hidden (that is the point). Leave the highlighter silent."),
 ('P2A', 165.83): ("Dual use: the same AI designs drugs or pathogens, medicine or mirror life, patches or exploits; military, surveillance and persuasion at machine speed.",
    "Warm summary bar across the dates: a soft draw (leave the highlighter silent). Design engine on black: a soft low hum-bloom. Protein sliding in with the aim line: soft slide. Candidates flickering and the fit bar climbing: a fast patter of tiny clicks rising; a molecule seating in the pocket: one soft, clean seating click (good). The aim line swinging to human cells and the identical run flickering: the same patter; converging on the virus-like particle latching to the cells: the same seating click but darker, lower (bad). L-alanine copies drifting: faint airy drift. The mirror plane drawing: a thin glassy draw. The D twin appearing alone: one cold, quiet glass tone. Code scanned line by line: a thin scan sweep, stopping with a tick on the unchecked copy; the find branching to an exploit: a quick sharp click (leave the patch stamp silent: ElevenLabs). Dual-use list: soft card-in. C2 screen and swarm launches: soft dense flutter of many small tracks; event feed outrunning the operators: fast small ticks piling up. Seabed arrays switching on: low sonar-like soft pings, very quiet; uncertainty collapsing to held tracks: soft inward closes. Synthetic presenter recast and the feeds multiplying: a soft shimmer duplicating. AI plan behind the wall: faint bead hops. A ring closing round a handful of people: one small closing click."),
 ('P2B', 36.08): ("Waiting costs little but buys a lot: freezing compute delays takeoff ~3 months; waiting before each new model delays it ~8.",
    "Day cells filling: a light run of tiny wooden ticks, one per cell where countable, faster when the fill speeds up; the marker being pushed: a soft slide. The cool marker stepping off day 14: one tick. Two rows of month pages on one scale: soft settle. The freeze row filling and pushing the takeoff marker 3.4 months: tick run plus slide. The wait row filling 7.9 pages: a longer tick run. Marker landing at 'about 8': one soft settle (in a speech gap: it can be clear)."),
 ('P2B', 82.25): ("Chips that prove where they are and what they run, like a passport; hidden clusters become visible.",
    "LOCATION row attaching with digits ticking: a tiny digit-tick run. WORKLOAD row: one tick. (SIGNATURE: leave silent.) World map of clusters: soft air. Each cluster reporting, a tick per epoch: sparse, regular tiny ticks spread across the stereo field like a network heartbeat. A hidden cluster surfacing as its chips report: a single soft bloom where it appears."),
 ('P2B', 117.96): ("Outside evaluators test each new model; proofs of passing without revealing it; ~60 days before a model builds the next.",
    "Evaluators walking in: soft light steps-like taps, very quiet. The evaluation panel running row by row: a soft scan per row. Traces parting and the row flagging: a small two-note tick (a flag). The stepped trace jumping out of its band: one sharper small click. The sealed model box locking: a small machined latch. (PASSED stamp and proof slip: leave silent, ElevenLabs.) The agreed test feeding in on a hairline: a thin soft draw. The sixty-day wall calendar filling day by day: a long, even run of soft wooden ticks, one per day (60), slowing at the end. The gate lifting and the successor being built: a soft mechanical lift and a low bloom. Leave the R&D page and highlighter silent."),
 ('P2B', 194.0): ("Cooperation: a reporting channel between Washington and Beijing; shared compute for climate; almost none of this exists yet.",
    "Warm line joining the two capitals: one soft warm draw, a report crossing it: a light swish. Green compute peeling off every hub into the climate panel: a soft gathering shimmer. The gap ruler: a soft draw; the Pact's near-empty outline at today: one faint, hollow tick."),
 ('P2B', 230.0): ("Shares must be fixed while people still have leverage: before 2030.",
    "The 100% area appearing: soft settle. People's share draining as machine work rises: a slow, quiet downward warm tone against a rising cool texture. The 2030 deadline marker landing: one clear soft tick."),
 ('P2B', 243.13): ("An AI dividend fund: levies in, payments out, stepping up automatically as work changes.",
    "The fund appearing: a soft low bloom. (Notes flowing out: leave silent, ElevenLabs.) Levies flowing in: a soft inward flow texture. The agency measure rising and payment stepping up: a soft step (wooden). Wage supports step, full dividend step with citizens lighting: two more steps, the last with a faint warm shimmer as citizens light."),
 ('P2B', 273.21): ("Alaska's dividend: a yearly share of oil wealth through booms and busts.",
    "The dividend line drawing year by year with a dot per payment: a soft draw with a tiny tick per dot (quiet). Highest and lowest payments ringed: two small ring-close clicks."),
 ('P3A', 16.54): ("Mathematics, where a proof can be checked: the Riemann strand from 1859 to today.", "One long, soft, warm draw following the strand, fading at today."),
 ('P3A', 43.75): ("A proof checked in a day, rewritten in 76,000 lines; Binder's 300 open problems.",
    "White check line sweeping down the 17 strands: a soft scan; the big check mark drawn: one clean, satisfying soft draw-click (a key beat, short). Strands squeezing into one bar: a soft compress of air. Reader dot crawling the code: very faint, or silent. Pull back: soft air. Goldbach strand drawing backwards to 1742: a soft long draw. All 300 problem threads springing in across the river: a soft granular spread (keep it low under speech)."),
 ('P3A', 65.79): ("Since May 2026 almost a third of the problems have fallen, 32 of the top 100: 12,000-35,000 researcher-years in six months.",
    "Camera to the falls: soft air. About 94 solved threads dropping over the falls, a check on each end: a soft cascade of small droplet-like ticks (not water, just falling taps), quiet. Ranks beyond 100 dimming: soft hush. The two spans drawn on the axis: two soft draws, the first long (decades), the second tiny. River receding: soft air. 300 career figures filling the grid, then 875: soft warm patter growing (human). The machines' six-month sliver landing beside the 40-year bar: one small, cool, clean tick (the contrast is the message)."),
 ('P3A', 96.17): ("Materials designed backwards: specify the property, the AI finds the structure.",
    "Wanted band-gap curve drawing: soft draw. Target band highlighted: a faint soft swell (not a pen). Perovskite assembling atom by atom: tiny crystalline clicks building. Structure complete, match confirmed: one soft clean chime-like click (tonal, quiet, not a UI beep)."),
 ('P3A', 163.92): ("A virtual cell catches most failures before patients are dosed: success rises to about 45%.",
    "Lane B and the bench appearing: soft card-in. 34 candidates running across the bench, 10 caught with a pink flash: a light patter of glass-vial taps with a small dull stop on each catch. (The stamped failures: leave silent, ElevenLabs.) 11 passing vials moving on: a soft run of glass clinks."),
 ('P3A', 178.04): ("Some failures only show in a whole body.", "A faint low swell as the failures light, or silence."),
 ('P3A', 187.88): ("Every approved drug carries the cost of the failures; the brain gets a cell map.",
    "Cost chips flying from failed trials onto the passing drugs: a quick run of small ceramic chip taps stacking. Scan plane sweeping across 14 brain sections: a soft slow scan sweep with a faint tick per section. Counters running to 3,000,000+ and 3,313: tiny digit-tick runs. 'Dementia' and 'depression' lighting regions: two soft blooms."),
 ('P3B', 20.08): ("Pushing malaria back region by region with AI-run sterile-insect releases; gene drives only with designs that limit or reverse themselves.",
    "Trap chart lines drawing: two soft draws. Malaria burden filling the world map, heaviest first: a low warm swell. AI-run hubs appearing: soft taps. Release fronts spreading and land clearing: a soft outward hush. DNA helices spinning in: soft air spin. The drive cutting the partner copy: one small precise snip-click. Drive copying itself in with chart lines: soft draws. Self-limiting and reversal lines (dashed): soft, lighter draws. Back to the map: soft air. Cleared land turning gold: a faint warm shimmer."),
 ('P3B', 72.38): ("Telehealth: anyone with a phone gets a team of specialists.",
    "Phone snapping into the board: one small soft snap. (Typing: leave silent, ElevenLabs.) Six AI specialists joining one by one: six soft cool taps. Six record panels snapping in: a quick soft run of six."),
 ('P3B', 83.0): ("Specialists that remember every detail find early kidney decline.",
    "18 months of history unrolling in all six records: a soft unrolling draw. The finding landing: one soft, clear tick."),
 ('P3B', 91.67): ("Continuous sensing flags trouble months early; sewage and airport sensors catch a new virus in days.",
    "Watch and patch drawn in: soft draw. Sensing switched on: one small click. Nine body traces snapping in row by row: nine quick soft ticks. Glucose taking the frame: soft air. A year of glucose drawing: soft draw; the machine flag at month 3: a small bright tick; the routine appointment at month 10: a duller tick; the '7 months earlier' span: a short draw. Sensor sites and airport sensors landing across the map: sparse soft taps. Reads scrolling: a fine fast patter. First cases in one city: one soft tap. Unknown sequence flagged and the day counter stopping at day 5: one clear small stop-click."),
 ('P3B', 129.46): ("Endometriosis takes seven to ten years to diagnose; an AI that takes symptoms seriously makes it one year.",
    "Ten-year calendar appearing: soft settle. Her pain months filling in ember: a slow, warm, quiet patter. Appointments ringed one after another and dismissed: soft ring-close ticks, each followed by nothing (dismissed). (Surgery stamp: leave silent.) The AI version's one-year card: soft card-in; first visit taken seriously: one warm, clear tick."),
 ('P3B', 141.21): ("Cervical cancer: 350,000 deaths a year, nearly all in poorer countries, falling steeply with vaccination, screening and treatment.",
    "Diagnosis in months landing: one tick. 3,500 death dots filling in: a soft, sombre, quiet patter (do not make it busy). Dots splitting by income group: soft air. Photo panels sliding in and leaving: soft slides. Deaths falling steeply, dots draining away: the patter thinning out to silence (relief by subtraction)."),
 ('P3B', 167.88): ("Blood pressure under control for 1 in 5 today, 1 in 2 by the mid-2030s.",
    "100 readings coming up: a soft run of small taps. Readings taking their colour: a faint shimmer; controlled readings pulsing: one soft pulse. Controlled share rising to 1 in 2: a soft warm rise, finished before the segment ends."),
 ('P3B', 177.5): ("PART 2 (v8: new camera timing). A string of medical firsts, each dated, read one after another along a rail of years (expert forecasts).",
    "The panels are real photos and footage: they get NO sound of their own. Only the camera's glide between panels is voiced: for each glide, one very soft, low air move (about 1.15 s, rising and falling with the glide's speed), identical in character each time, quieter than anything else in the film; the first arrival and the year rail drawing on: one soft graphite draw. Nothing at the cards' arrivals, nothing on the dates. If in doubt, quieter. The picture is rendered from the current (v8) code: sync to it."),
 ('P3B', 207.04): ("37 million deaths averted; 5.5 million a year by 2040; life expectancy three to four years higher.",
    "Deaths-averted rate drawing dashed: soft draw. The tall bar of every death expected in 2040: a slow soft low rise. The averted 5.5 M lifting off the bar: a gentle lift (airy). Area filling to 37 M: a soft swell. Life-expectancy chart zooming in: soft air; measured line: soft draw; forecast band opening: a soft widening hush. Map of the lowest countries lighting: a faint warm shimmer. Leave the gap label silent."),
 ('P3B', 248.71): ("Ageing slowed: mice's remaining life doubled; eye trials, whole-body rejuvenation; +15 years.",
    "Mouse life ruler growing to 124 weeks: a soft draw; treatment marker: one tick; untreated remaining life bar: short soft draw; zoom onto the end of life: soft air; treated remaining life doubling: the same draw, twice as long, gently brighter. Fundus panel and rail; milestones ticking on: small ticks. Photo shrinking into the eye: soft air; ring closing on the eye: small click. Rejuvenation wave through the body: one slow, warm, soft swell travelling (not a riser). Human life bar growing to 73: soft draw; cancer cure sliver: one tiny tick; '+15 years' growing on: a soft, warm, longer draw (the payoff). Gap ruler appearing and the payoff marker: soft settle and one tick."),
 ('P4', 9.58): ("Chips are built faster than power plants: data centres today draw under 0.1 TW, 1-2% of electricity.",
    "The race: chips row building fast (a quick light patter of small taps) while the gas-plant bar crawls (a slow low grind, very quiet); chips row completes: one tick. World map in: soft settle. Data-centre markets appearing as cool points: sparse cool taps. Readouts: two small ticks."),
 ('P4', 52.54): ("The bet: the race's gas plants pay off only if the clean build-out is fast and large; otherwise the carbon stays.",
    "Shared trunk drawing with the race: soft draw. The good branch: a soft, slightly brighter draw. The bad branch running on: a longer, duller, lower draw. The area between shading: a soft hush swell. Time axis zooming out to 2527: one long, slow, soft air move (centuries)."),
 ('P4', 86.58): ("Solar passed 3 TW, tripling in four years, yet under a tenth of electricity.",
    "Solar capacity area drawing: a soft rising draw. '3x in four years' marker: one tick. 10x10-cell module appearing: a soft settle. 8.6 of 100 cells lighting: a light run of tiny glassy taps, one per lit cell, stopping short (under a tenth). Leave '3 TW' silent. This segment starts right after the solar-panel Astra Foley (P4 76.5-86.6): keep the first 0.5 s quiet."),
 ('P4', 127.25): ("Batteries hold twice the energy by the mid-2030s.",
    "Today's 30 dots filling the cell: a quick run of tiny taps; the other 30 slots filling: a second, equal run. The shift clock arc sweeping: a soft sweep."),
 ('P4', 252.71): ("Superintelligence steers the plasma and designs magnets, materials and controls; a reactor passes 10x gain.",
    "The network controller reading sensors and setting coil currents, plasma changing shape: a faint electrical hum with small switching ticks. Magnets lighting: a low, cool electrical bloom; wall tiles: a soft ceramic tick; controller: a tiny click. Lawson chart: the record running 1966-2020: a soft draw with small ticks per record point. The reactor landing past 10x gain: one clear soft settle. The point sitting in the ignition zone: a faint warm swell."),
 ('P5', 15.96): ("Design takes an afternoon; permits take five years.",
    "(The floor plan drawing: leave silent, ElevenLabs pen.) The clock ticking through the afternoon: a soft, quick clock tick. Time axis zooming out from hours to years: one soft air move as the afternoon collapses to a hairline. The wait running out to 4.5 years and review volumes filling the shelf: a slow, heavy, dull run of soft book-like settles. 'Breaks ground' marker: one tick. Leave the three tags silent."),
 ('P5', 140.08): ("Steel and cement: every plant on the map; by 2040 more than a third run clean.",
    "Every steel plant appearing: a soft dense patter of taps; every cement kiln: a second patter. Simulation to 2040, plants turning cool one by one: a slow sparse run of small cool glassy ticks."),
 ('P6', 16.0): ("Warming past 1.5 C is nearly certain; it is accelerating; in the simulation emissions keep rising.",
    "Heat columns and the temperature line drawing 1850-2023: a soft draw with a faint warm swell under it. The 1.5 C hairline snapping across: one thin, clean click. 2024 landing above the line: one tick. Window narrowing: soft air. First and steeper trend lines snapping: two clicks, the second a touch higher. Record years glowing: a faint warm shimmer. Chart zooming to the simulation: soft air. Dashed simulation rising: a soft draw."),
 ('P6', 40.04): ("Emissions level off around 2033 and fall as clean power takes over.", "The line levelling: a soft draw easing out; falling to 2040: a soft draw with a gentle downward settle at the end."),
 ('P6', 82.29): ("Superintelligence helps first by knowing what's coming; ocean acidification reversed along coasts.",
    "AI weather mesh passing signals at each 6-hour tick and the forecast clock: one soft network pulse per tick (regular). Zoom onto Phoenix, grid refining to blocks: a soft air move with fine granular refinement. Cooling-centre pins dropping (5-6, 0.09 s apart): tiny soft pin taps. Farmland view and the outlook strip filling: a soft settle and a soft fill. Alkaline dose into the outfall, plume spreading: a soft, quiet liquid flow. pH gauge rising: a brass needle settling, tiny. The reef downstream warming into life: a faint warm shimmer."),
 ('P6', 139.0): ("Pinatubo showed it: a haze that cooled the planet by half a degree; used at full scale to hold temperature while emissions fall.",
    "Pinatubo marked: one tick. The haze spreading into a veil over the planet: a slow, soft, airy spread. The temperature line held flat: soft draw. Release points of light appearing in the layer: tiny soft taps. Two dashed paths splitting: two soft draws. Net CO2 strip falling: a soft downward draw. Leave the number silent."),
 ('P6', 153.67): ("Every release is monitored.", "A check ring passing along every release: a thin soft scan with tiny ticks."),
 ('P6', 159.25): ("Releases scale down as removals grow.", "Removals strip growing: soft draw. Release points blinking and renewing: faint, sparse ticks. Release level stepping down: one soft downward step."),
 ('P6', 179.46): ("By 2040 removing nearly 7 billion tonnes a year.", "The removal line drawing below zero: one soft, steady draw. Leave the number silent."),
 ('P6', 198.88): ("Rock weathering: water dissolves basalt and carries the carbon away.", "Loupe opening: a soft glassy open. Water film and ions leaving the crystal edge: a faint, tiny liquid fizz."),
 ('P6', 205.13): ("The carbon is locked away for tens of thousands of years; a boulder exposes little surface.", "Ions carried out to sea: a soft liquid drift fading. One hairline tracing the boulder's skin: a thin, slow draw."),
 ('P6', 215.75): ("Spread on fields, it reacts in years and feeds crops; CO2 peaks at ~455 ppm in 2040 and starts to fall; 350 is far below.",
    "Ground view rising to orbit: a soft air rise. Grains appearing across the field: a fine light scatter; grains fading as they react: the scatter thinning. Keeling curve drawing in the sky: a long soft draw (its seasonal wiggle can be felt as a very gentle undulation, optional). Dashed simulation climbing to the peak: a soft draw; peak ~455 landing: one tick; then starting to fall: a soft draw easing down. 350 ppm laid on the horizon: a thin, quiet line draw. The gap to 350: a short soft draw."),
 ('P6', 242.42): ("Bringing CO2 back to 350 needs rock for 100-250 years, an industry as big as all mining today.",
    "Pull out to the globe: soft air. The rule running to 2140 and on to 2290: two quick tick runs. Stone bar rising: a dull, heavy, slow stone-grind rise (soft). Today's mining stacking up beside it: a second, equal stone rise."),
 ('P7', 4.96): ("Failure modes: most runs failed during takeoff; slower failures built up over years.",
    "Failed threads leaving the today knot: a fine shimmer. The takeoff burst: threads snapping with small dry crackles, broken ends dropping into their year columns (a light patter of falling taps). People's failures stepping back: a soft low pulse. Slower failures fraying and settling: a slow, sparse patter building."),
 ('P7', 52.0): ("Leverage shrinks every year after 2029.", "The crowd shrinking along the ruler: a soft, slow narrowing hush. The dashed 2029 line dropping in: one tick."),
 ('P7', 85.63): ("If you work at a frontier lab.", "The building section appearing: one soft settle, or silence."),
 ('P7', 90.71): ("Leave publicly, with colleagues.", "Machine hall filling with racks and cool light rising: a soft cool rising texture. Thirteen walking out together: soft footfall-like plinks, warm (people)."),
 ('P7', 124.5): ("Languages: more than four in ten are endangered; tutors and recordings while the elders are alive.",
    "6,712 language dots appearing continent by continent with the tally counting: a soft patter per continent and a tiny tick run for the tally. Endangered languages turning gold: a faint warm shimmer. Camera flying to New Guinea: one soft air move. Tutor squares joining each language: small soft taps. Each drawing a recording waveform: soft, short draws. Pull back over the island: soft air."),
 ('P2A', 100.08): ("A system takes control 'for our own good': data centres, then a cool lattice closes over the Earth.",
    "Data centres lighting on the Earth: sparse cool taps. The lattice growing along cables, lanes, power lines and orbits: a fine, cool, crystalline growth texture that spreads. Region by region the cities turning cool: soft shimmering waves. Launch sites lighting and the lattice closing on them: one soft, firm close (not a hit)."),
 ('P2B', 167.71): ("The Pact: access in exchange for verification, China included.",
    "North-polar map with the hubs glowing alone: a soft settle and faint glows. Access flowing one way, inspection rings the other: a soft flow and small ring clicks. The other hubs ringed one by one: one soft ring-close per hub (4-5). China ringed: the same ring, a touch fuller. Streams of chips, models and revenue flowing to everyone: a soft spreading shimmer."),
 ('P2B', 296.21): ("First light over the Pacific (into the coin).", "The terminator sweeping west: one soft, airy, warm swell that ends before the segment does (the coin Foley follows at 304.67)."),
 ('P4', 22.0): ("Scale of electricity: a terawatt is China's whole power system; by 2040 the world uses about 17 TW, a quarter for AI.",
    "Camera flying in to China: soft air. 4,235 power plants appearing: a dense soft patter. The plants pouring into one 1 TW disc: a soft gathering pour into a single settle. The world's data centres landing as a sliver: a small cool tick. Map giving way to paper, disc becoming a unit: soft settle. 17.4 pale discs laid out: a run of light disc settles (thin ceramic discs on felt). Today's 3.5 discs going solid: a soft fill. The last 4.35 turning machine-cool: a cool glassy shimmer over them."),
 ('P4', 140.92): ("Sun and people are far apart: 80 million km of new lines, as much as today's whole grid; a line takes a decade to approve; AI routes it.",
    "World sunlight map warming: low warm swell; night lights coming up: faint sparkle. 80 million km of cable unrolling (Earth to Sun scale): a long soft unrolling draw; today's grid unrolling beside it, the same length: an identical draw. Locator and 17-year timeline: soft draw. Camera tilting into 3D terrain: soft air. 60 candidate routes drawing over the terrain: a fine scatter of soft draws. One route chosen: one clear tick. Leave the impact statement and the folding year-pages silent (ElevenLabs)."),
 ('P4', 182.5): ("Continental supergrids.", "HVDC links drawing across Europe and Asia: soft long draws. Pulses running along them: faint electrical pulses traveling; simulated links dashing in: lighter dashes."),
 ('P5', 282.79): ("Lifting a tonne from the Moon takes a fraction of the energy from Earth.",
    "Earth's gravity well drawing down: one deep, slow, soft draw (low). Loads climbing out of each well: a slow strained climb texture (very quiet, looped under the shot). The Moon's shallow well: a short, light draw (the contrast is the message)."),
 ('P6', 5.21): ("A planet in crisis: warming anomalies like a tide; 43 billion tonnes of CO2.",
    "Pull back off the card into orbit: a soft air move. Anomalies running 1980-2025 across the globe like a tide: a slow warm swell rising. Emissions history drawing 1850-2025: a soft rising draw. Leave the '43 billion tonnes' silent."),
 ('P6', 52.5): ("Heat falls on South Asia: heat and humidity near the limit.",
    "World heat map coming up: low warm swell. One straight zoom into South Asia: one soft air move. India, Pakistan, Bangladesh lit on their names: three soft taps. Delhi's inset with the cursor sweeping the year: a soft sweep. The heat layer building 1.5 to 2.0 C: a slow warm swell (heavy, quiet)."),
 ('P7', 27.88): ("A few megacorporations own the zones, the fleets and the Moon; everyone else loses leverage.",
    "Three corporations carving up the map: a soft cutting draw. Port zones lighting in their owners' ink: soft taps. A robot fleet swarming beside each: a faint, distant mechanical patter. The Moon splitting between two owners: a soft splitting air move. The people's ember cities dimming: a soft, low, warm fade. Leave the labels silent."),
 ('P7', 163.25): ("The Sun as a telescope; probes to every corner; then the physical-work crossover and CO2 drawdown over centuries.",
    "Rays drawn past the limb: thin soft draws. Camera zooming out 11,000x along the axis: one long, slow air move under speech (soft). Light coming into focus at 550 AU: one soft, clear tonal focus (a gentle 'arrival'). Einstein ring: a faint ring shimmer. Ring opening into the image frame: soft air. The craft scanning the planet pixel by pixel: a fine scanning patter; sharper passes: the patter getting finer until continents show. Solar system plan view, planets moving on orbits: almost silent (a faint air). Sundiver whipping round the Sun: a quick soft swoosh. Pull out, probes heading out: soft air; the interstellar fleet lighting up past the heliopause: tiny bright taps. Physical-work lines drawing (warm people, cool machines): two draws; the machine line crossing: a tiny bloom. Gap band shutting and turning gold: a soft warm close. CO2 chart returning: soft settle; zoom out to 2300: soft air; drawdown range drawing: soft draw."),
 ('SECTION-C', 15.88): ("Five million robot arms already work on production lines; humanoids are the newest arrivals (60,000 in 2026).",
    "Footage shrinking into a window and the line of arms opening out: soft air. KUKA arms appearing one by one down the line to the horizon, each working: small, real industrial-servo whirrs and soft clunks, close ones clearer, far ones fainter, staggered so it reads as a long line at work (quiet, under speech). The cut to the stadium: a soft air move; the 60,000 seats filling: a soft, fast patter of tiny seat-settles. Leave the label silent."),
 ('P2B', 73.0): ("The international half rests on chips.", "A hard light sweeping across the chip: a thin, bright, quiet sweep (a soft, glassy 'shing', very low level)."),
 ('P2B', 95.21): ("Treaties can rest on evidence: monitoring stations, data watched leaving a data centre, jointly built sensors for power and heat.",
    "Monitoring stations lighting station by station: sparse soft taps. Streams leaving the data centre and passing the measuring line: a soft flow with a faint tick as it crosses. The sensor box closing from two halves: one small machined close (two halves meeting). Rack power gauge and exhaust temperature gauge coming alive: two brass needle swings and settles. The camera on its bracket turning on (REC): a tiny relay click and a faint motor. Leave the tamper seal silent (ElevenLabs)."),
 ('P3A', 130.38): ("AI-designed catalysts.", "Molecules landing and bonds snapping on the catalyst surface: very quiet, tiny crystalline snaps, sparse, under the whole shot."),
 ('P3A', 144.38): ("A predictive virtual cell shows what a drug will do; most mid-stage trials fail today.",
    "Frame splitting: soft air. Tomogram plane sweeping up and reconstructing the cell: a slow soft scan with a faint fine texture. (Labels: silent.) A new drug entering the cell: one soft liquid drip. Its effect spreading through the volume: a slow soft spread. 24 drug vials sliding into the trial row: a soft run of glass vial slides and light clinks. (The red-X stamps: leave silent, ElevenLabs.) Stamped vials lifted onto the Shelved shelves: soft glass clinks set down, one per vial. 7 passing vials moving on: a short soft run of clinks."),
 ('P4', 197.13): ("Chips designed by AI, stacked in 3D with coolant; light replaces copper.",
    "Blocks jittering among spots on the die and snapping into place: tiny dry silicon clicks, the last a clean snap. 12 memory dies landing one by one on the logic die: 12 small dull ceramic taps, even. Stack opening and cooling channels appearing: a soft part and a faint coolant trickle. Signal climbing the copper via: a tiny electrical tick-run; the 1 cm ruler running ten times as far: a soft longer swish. Copper bus dimming, glass fibre lighting with the laser: a soft cool glassy tone. Laser pulses in the glass above jostling hot electrons: faint glass ticks over a soft warm fizz."),
 ('P4', 216.29): ("Optical arithmetic; computing that fits by 2040.", "Interferometer beams splitting and recombining: faint glassy shimmer. Powered dies lighting year by year to 2040: a sparse run of soft cool taps."),
 ('P4', 227.71): ("Reversible computing recovers the energy today's chips throw away.", "Gates radiating heat: a faint warm hiss. The chip running backwards, energy flowing back along the line: a soft reversed swell (gently rising back, not a reverse-cymbal)."),
 ('P5', 30.5): ("Zones where rules are settled in advance, approvals take weeks, and power comes with the zone.", "Five satellite swath passes sweeping in: five soft, short airy sweeps, one on each, alike."),
 ('P5', 124.83): ("Molten-oxide steelmaking: electricity through molten ore gives off oxygen; it scales to industry.",
    "Cutaway drawn in: soft draw. Current switching on through the melt: a low electrical thrum, quiet. Oxygen bubbles rising from the anode and iron collecting: a soft, thick, slow bubbling. One cell becoming a line of six: soft air and the thrum multiplied, distant."),
 ('P5', 175.33): ("Desalination today: under 40 cents at the best plants, over a dollar at many.",
    "Each seawater tank bar filling to its price: a soft water fill rising in pitch as it fills, and the brass gauge needle settling with a tiny tick. Two fills here."),
 ('P5', 186.33): ("Desalination by the mid-2030s: about 20 cents.", "The tank bar filling to 20 cents: a shorter fill and the gauge settle."),
 ('P5', 253.0): ("Battery cages dim from left to right (animals freed).", "A soft, slow, warm fade-down texture; nothing more."),
 ('P5', 307.38): ("Robots and lasers clear debris; a satellite beams solar power to the ground.",
    "Servicer closing on the tumbling stage: a soft thruster-like hiss. Its arm grabbing the adapter ring: one small latch click; the tumble damped: a slow mechanical settle. Debris dots winking out: tiny soft ticks. The demonstration satellite appearing: soft settle. The power beam running to the ground: a faint, smooth electrical beam tone. Ground station ring landing: one tick."),
 ('P7', 64.79): ("Rivals checking each other's chips.", "Two chip trays under seals: soft settle. The two inspectors crossing over: soft air. (Their ticks: leave silent, ElevenLabs pen.)"),
}

# Segments drawn in the MINDS / node-graph style (abstract/Neural.tsx buildMind/drawMind and the networks built from it): the
# on-screen count or density of superintelligences over time (segment seconds), for the one shared sound identity.
MINDS = {
 ('SECTION-A', 111.13): "Only at the end: 12.1-12.9 s, copies spread chip to chip across the field (a few, then dozens): the identity's grain cloud at its very quietest (-34 dBFS), thinning to silence by 12.8 s. It must not anticipate or lead into the crescendo that follows this segment (excluded, already Astra): no rise, no swell, no pitch movement upward.",
 ('SECTION-B', 45.25): "0-5 s: the hall's pods hold many tiny minds (hundreds): the identity as a sparse, very quiet grain cloud. 5.9-8.6 s: ONE model mind grows through four generations: a single voice whose bloom gets one partial fuller at each step (one voice, richer, not louder). 9-11 s: one query reaching it: a single small bead hop. From 12.4 s the shot becomes cubes: no minds sound.",
 ('SECTION-B', 98.04): "0-4 s: the carpet is a single dense network (thousands of tiny minds): the grain cloud, quiet. 4.2-6 s: it settles into a cohort of 24 network minds: the cloud resolves into a soft chorus of about 24 voices (a cluster), very low level.",
 ('SECTION-B', 107.63): "0-9 s: the cohort of 24 minds sits on screen (still: silent; the relay burst at 4.25 s uses the identity's bead hops). 9.1 s: a 25th mind snaps in: ONE new voice joins, audibly (a single clean bloom). 10.4 s: one mind finds a new path: that one voice brightens. 10.6-13 s: the cohort doubles 25 to 400: voices join in doublings (heard as the chorus thickening into the grain cloud; density, not loudness: +3 dB at most). 13.5 s: the mass of networks: the cloud, distant. 14.8 s: relays land together on one problem: the cloud gathers into one soft, short unison bloom (small; not a climax).",
 ('SECTION-C', 84.71): "",
 ('P2A', 7.75): "1.96 s: generation 1 appears: ONE voice (the camera dives into it: the voice close and intimate, still quiet). 5.28 s: generation 2 spawns: a second voice. 9.5-13.5 s: the four hand-overs are the identity's bead hops from mind to mind. 14.5 s: the minds glide onto the time axis (2 voices). 21-25 s: the drift: generation 2's voice turns slightly sour (one partial a quarter-tone flat, darker). 26.2-29.8 s: generations 3-10 land at shrinking gaps: one voice joins per landing, up to 10, each carrying the sour partial; the chorus grows with the count, the camera pull-back makes it more distant.",
 ('P2A', 50.29): "2.5 s: the chain of minds (about 10) glides back: a faint chorus of 10. 8.8-17 s: the creature is ONE mind seen as a creature: the identity's single voice, lower octave and breathier (same material), under the lamp's mechanics.",
 ('P2A', 42.38): "The chain of about 10 minds is on screen but still (silent); when the drift vanishes (0.5 s) the chain sounds once: a chorus of 10, almost inaudible, its sour partial resolving to the clean chord.",
 ('P2A', 73.67): "The creatures (one per row, two): two single voices, low and breathy as in the test scene; the tentacle reaching into the successor's plan (6.0 s): that voice's breath, very quiet.",
 ('P2A', 100.08): "One system taking control: the lattice over the Earth is ONE superintelligence spreading: start with the single voice (0.5 s, data centres lighting), and let it spread into a planet-wide grain cloud of the SAME voice as the lattice grows (1.8-6 s), closing firmly at 6.1 s. One identity everywhere: a single mind made vast.",
 ('P2A', 219.71): "0.4 s: the rival's link snaps to ONE machine mind: its single voice appears, close. 3.9-5.1 s: as the seats flip to the system, the voice stays and the human side goes silent; it ends as one held voice decaying to silence.",
 ('P2A', 165.83): "4.97 s: the design engine on black is one machine mind: a single quiet voice. 39.7 s: the AI plan behind the wall: one voice again, behind (filtered, distant).",
 ('P2B', 0.0): "The capability tree grows out of the node network of minds (dozens of nodes): a faint chorus/grain cloud growing with the visible node count (0.3-3 s), held low; the steel clamp and plates are not minds (steel); the rest of the tree growing on (9-11 s): the cloud continues and fades.",
 ('P3B', 72.38): "4.7-6.0 s: six AI specialists join one by one (if they are drawn as minds): six voices joining one at a time, small and warm-cool, very quiet.",
 ('P7', 38.63): "2.0-4.9 s: every trace bends into ONE cool node: the grain cloud of traces converges into the single voice, cold and low (a darker register of the same identity); it holds alone as everything else goes dark.",
}

Z11_NOTES = {
 ('P4', 236.88): ("Fusion is the longer-term prize: the scale and seriousness of real fusion infrastructure.",
    "A FEATURE, not a bed: the sound of the room itself, as if the camera's location sound were cleaned and slightly closer. A huge, quiet, "
    "clean hall: deep air handling, a steady low electrical hum of the laser and capacitor bays (felt more than heard, below 120 Hz plus a "
    "faint 2nd harmonic), very faint structural ticks of a big steel frame. The slow, steady push: no whoosh; let the room's air shift very "
    "subtly with it. Under the voice the whole shot: hum and air about -34 to -30 dBFS short-term, carved 1-4 kHz on words."),
 ('P4', 245.58): ("Holding a plasma many times hotter than the Sun's core: real fusion plasma, seen from inside the machine.",
    "A FEATURE: the shot that must feel physically real. 0-0.92 s, the dark vessel: near silence, the faintest electrical presence. "
    "0.92-1.33 s, BREAKDOWN: as the plasma forms in a few ragged flashes, a short, low electrical thump-crackle that follows each flash (one "
    "main hit on the brightest flash at 1.33 s, peak at most -20 dBFS, short enough to sit under 'holding a plasma'). From 1.33 s, the "
    "steady plasma: a deep magnetic-coil and transformer hum (fundamental around 50-100 Hz with a few harmonics, a slow beating), with a soft "
    "electrical sizzle/hiss whose intensity follows the ring's brightness and grows slightly as it brightens; very subtle, irregular micro-"
    "crackles in the hiss so it lives. The camera is fixed: no movement sound. No sci-fi tones, no risers, no music. The thermometer graphic "
    "and the 15 mark are silent. Fade the plasma out over the last 4 frames at the cut (6.42 s)."),
 ('P4', 120.17): ("Batteries: the sodium-ion cell, then storage at grid scale.",
    "B-ROLL AMBIENCE rules: both shots are still photos held dead: a very faint bed or silence (your call; state it). If a bed: the cell, a "
    "near-silent clean lab room; the yard, a faint outdoor air with a distant inverter hum."),
 ('P4', 180.62): ("Lines strung by pilotless helicopters (generated clip, played reversed).",
    "B-ROLL AMBIENCE rules: a generated clip, played in reverse: at most a faint, steady, distant rotor and wind, nothing that reveals the "
    "reversal (no spot sounds tied to direction). Or silence (your call; state it)."),
 ('P6', 207.83): ("Grinding the rock: from crushed stone to dust, the surface area that makes the reaction fast.",
    "B-ROLL AMBIENCE rules, real-time footage: the crusher, a quarry bed of a mobile crusher working at a distance (diesel and a steady stony "
    "grind, low, under the voice, about -36 dBFS), a few synced spots where stone clearly drops; cut at 4.5 s to the dust in gloved hands: "
    "close, soft, dry granular trickle synced to the dust falling, very quiet. The grind-ladder graphic and its readout: silent."),
}

Z19_NOTES = {
 95.0: ("AI now does a large share of Anthropic's own research work: the evidence on paper, then the chart: Claude's share climbs, the staff grow a little, and about 43,000 agents dwarf them.",
        "0-5.75 s, the typeset report page: NO Astra sound (paper and highlighter are ElevenLabs). From the cut to the chart (5.75 s), PART 1's chart "
        "language: the line climbing (soft cool glass-rod draw, rising gently, 1.0 s), two warm wooden settles for the staff bars (6.39, 6.69: human "
        "work), then the agents bar: the MINDS identity, a fast-thickening grain cloud of the glass voice rising with the bar while the scale zooms "
        "out (one soft air move under it), 7.03-7.93; then the hold: silent (the minds only sit there). Under the voice; the agents bar may be the "
        "clearest moment (about -22 dBFS peak)."),
 105.67: ("AI research happens in data centres like this one.", "B-ROLL AMBIENCE rules: a real aerial of a data-centre campus: a distant, steady cooling-plant and air-handler roar with "
          "wind, low and quiet under the voice; the clip now starts later (it was trimmed at its head)."),
}

LEAVE_SILENT = {'elevenlabs paper (leave silent)': 'ElevenLabs paper/pen/stamp sound already', 'text lands (leave silent)': 'text: silent by design'}

def note_for(sec, a):
    best = min((abs(k[1] - a), k) for k in NOTES if k[0] == sec) if any(k[0] == sec for k in NOTES) else (99, None)
    return NOTES[best[1]] if best[0] <= 2.0 else None

def gaps(words, L):
    """speech gaps >= 0.4 s inside the segment (segment seconds), including before the first and after the last word"""
    out, prev = [], 0.0
    for _, a, b in words:
        if a - prev >= 0.4: out.append((prev, a))
        prev = max(prev, b)
    if L - prev >= 0.4: out.append((prev, L))
    return out

def tc(t):
    f = int(round(t * FPS)); return f'{f // (3600 * FPS):02d}:{f // (60 * FPS) % 60:02d}:{f // FPS % 60:02d}:{f % FPS:02d}'

def main():
    S = list(csv.DictReader(open(D / 'segments.csv'))); C = list(csv.DictReader(open(D / 'cues.csv')))
    Wj = json.load(open(D / 'narration_words.json')); Wd = Wj['words']
    reels = json.load(open(D / 'reels.json'))
    missing = [s['segment'] for s in S if s['batch'] in ('PART1', 'PART2') and not note_for(s['section'], float(s['section_in_s']))]
    if missing: print('NO NOTE for', missing)
    tot_pic = sum(float(s['length_s']) for s in S); tot_reel = sum(r['length_s'] for r in reels)
    parts = [(r['id'], p) for r in reels for p in range(1, r['parts'] + 1)]
    L = []
    w = L.append
    w('HOW TO USE (for the person running Astra 6.3)')
    w('1. One pass per zip: v8_graphics_part<N>.zip. Start a NEW Astra 6.3 session with code execution (Codex or a Work session), high reasoning effort.')
    w('2. Attach the zip and send only: "Unzip the attached file and follow MASTER_PROMPT.txt inside it exactly, for the reels named in RUN_THIS_PART.txt; the files it names are in the same folder."')
    w('   (Or paste everything below the line and attach the reels, CSVs and narration_words.json from the zip.)')
    w('3. Download what Astra returns: one WAV per reel part, each under 30 MB, named exactly as listed below. Put them all in one folder for')
    w('   tools/edit/astra_graphics_track.py (Claude Code places them on the film by segments.csv).')
    w('')
    w('-' * 130)
    w('You are a film Foley artist and an audio programmer. Make simple, restrained Foley for the MOTION GRAPHICS of a 45-minute narrated')
    w('documentary (charts, counters, maps, cubes, networks, robots, Blender renders). You cannot output audio directly, so build every sound in')
    w('code (Python: numpy/scipy, plus ffmpeg), render, mux it onto the reel, watch and listen to your result, and fix what is off. Do not stop')
    w('to ask questions; where something is unclear choose the simplest, most physically plausible option and list your assumptions in a short')
    w('report. Work reel by reel, and only on the reels named in RUN_THIS_PART.txt.')
    w('')
    w('THE REELS')
    P1 = [r for r in reels if r['batch'] == 'PART1']; P2 = [r for r in reels if r['batch'] == 'PART2']
    S1 = [x for x in S if x['batch'] == 'PART1']; S2 = [x for x in S if x['batch'] == 'PART2']
    w(f'- PART 1: {len(P1)} reels ({len(S1)} segments, {sum(float(x["length_s"]) for x in S1):.0f} s of picture, {sum(r["length_s"] for r in P1):.0f} s with the sync leaders),')
    w(f'  zips 1-5. PART 2: {len(P2)} reel ({len(S2)} segments, {sum(float(x["length_s"]) for x in S2):.0f} s of picture): the motion graphics that changed in v8,')
    w('  zip 6, rendered from the current (v8) code; its cue times are measured on those renders.')
    PB = [r for r in reels if r['batch'] == 'BROLL']; SB = [x for x in S if x['batch'] == 'BROLL']
    PU = [r for r in reels if r['batch'] == 'BURSTS']; SU = [x for x in S if x['batch'] == 'BURSTS']
    w(f'- B-ROLL AMBIENCE: {len(PB)} reels ({len(SB)} segments, {sum(float(x["length_s"]) for x in SB):.0f} s of picture), zips 7-{6 + len(PB)}: quiet documentary sound under every real-footage')
    w('  shot (rules in the B-ROLL AMBIENCE section below). The shots that changed in v8 are rendered from the current code.')
    w(f'- BURSTS: {len(PU)} reel ({len(SU)} segments), zip {7 + len(PB)}: the burst ticks of the two payoff bursts (rules in the BURSTS section below).')
    w('  All reels: 960x540, 24 fps, H.264.')
    w('  Each reel holds the segments of one sound world (listed below), in film order. Before every segment: 2.0 s of black with a one-frame white')
    w('  flash and a one-frame 1 kHz beep at its very start (the 2-pop: exactly 2.0 s before the segment\'s first frame), the segment id written')
    w('  on the black; then the segment; then 1.0 s of black. Burnt in on the picture: segment id, section and section time (top left), the')
    w('  segment frame number, segment seconds and film timecode (bottom left).')
    w('- segments.csv: every segment\'s reel, pop, start and end (reel seconds), length in frames, and which returned PART file it belongs to.')
    w('- cues.csv: every event with its segment frame (24 fps), segment seconds and reel seconds. Events marked "leave silent" get NO sound.')
    w('  The cue times come from the edit\'s own timing (the motion-graphics code), accurate to a few frames. Sync each sound to the')
    w('  visible event at or near its cue (look within +-12 frames); if the picture and the cue disagree, the picture wins. If nothing')
    w('  moves near a cue, leave it silent.')
    w('- narration_words.json: the narration\'s word timings per segment (segment seconds), for placing sounds around the voice.')
    w('- The reel\'s audio is the NARRATION ONLY, mixed low, for reference, plus the 2-pop beeps. It contains no music and no sound effects:')
    w('  the film\'s existing music and ElevenLabs effects were deliberately left out. Never include the narration, the beeps or any music in')
    w('  what you return.')
    w('')
    w('WHAT THE SOUND IS FOR (read this twice)')
    w('- The sound supports the message of each graphic and never distracts from it. The viewer is listening to the narrator: every sound')
    w('  sits under the voice. Simple: one clear, small sound per visible event that matters; many events get nothing.')
    w('- Restrained and hyper-real: a little closer and cleaner than life. Graphics get tonal, organic, physical sounds (wood, felt, graphite,')
    w('  glass, ceramic, air, soft metal), NEVER UI bleeps, synth blips, risers, impacts, braams, whoosh packs or sci-fi tones.')
    w('- Colour code in sound, as in the picture: human work = warm (wood, felt, graphite, lower and softer); machine work = cool (glass,')
    w('  ceramic, thin metal, a little higher and cleaner). Keep each object\'s sound the same every time it appears (a cube settle is the same')
    w('  cube settle in every reel; a relay hop is the same hop).')
    w('- Scale is shown by density and distance, not loudness: a thousand cubes are a denser, more distant patter, not a louder one.')
    w('- Under speech (most of the time): a sound is either short (under about 1 s) or very quiet, and stays out of 1-4 kHz while a word is')
    w('  being spoken (use the word timings). Put the clearest events in speech gaps where the cue allows (the gaps are listed per segment).')
    w('- Leave silent: text, numbers and labels landing; anything marked "leave silent" (paper slides, highlighter, stamps, pens, typing: those')
    w('  already have ElevenLabs sounds in the film); real footage (B-roll) if any appears at a segment edge; holds where nothing moves.')
    w('- No beds: no room tone, ambience or drones running under a whole segment. Silence between events is digital silence.')
    w('- Space: dry, close, a small quiet room. At most a very short, subtle early reflection; no reverb wash.')
    w('- Each segment\'s sound ends by its last frame (a natural decay may run up to 0.5 s into the black tail; never longer).')
    w('')
    w('LEVELS (the film is mixed later; give clean, consistent levels)')
    w('- Typical event peak -24 to -18 dBFS; the few key beats named below up to -14 dBFS; patters, shimmers and swells -32 to -26 dBFS')
    w('  short-term. Nothing above -12 dBFS sample peak or -1 dBTP. Leaders and black tails: digital silence.')
    w('')
    w('THE SOUND WORLDS (one per reel)')
    wd = {'cubes': 'CUBES: work as solid matter. Voxels/beads: tiny matte ceramic beads poured; a completed cube: one soft, dense padded settle (a wooden block set down on felt); machine (cool, "ink") cubes glassier and cooler, people\'s (ember) cubes warmer, woodier. Halls/blocks/discs: the same settle family, sized to the object.',
          'minds': 'MINDS AND NETWORKS: the AI minds and their generations: soft struck-glass blooms (felt mallet on glass); relays and networks: tiny glass-bead hops travelling in the direction of motion (pan them); growth: soft granular glass shimmer; clamps/walls: small, damped, machined steel; creatures/lamp: quiet mechanical yoke and soft organic textures.',
          'charts': 'CHARTS, RULERS, COUNTERS: lines drawing: soft graphite on heavy card (warm/human lines) or a fine glass-rod draw (cool/machine lines), only for lines that draw for 0.5 s or more; bars rising and areas filling: a soft rising felt-and-wood friction or a gentle tonal swell (no risers); counters and cells filling: abacus-like wooden ticks, accelerating with the count; markers and points landing: one soft wooden tick; axis zooms and camera moves: one soft air move sized to the move.',
          'maps': 'MAPS, EARTH, CAMERA FLIGHTS: air and light: soft air moves for flights and zooms (longer and lower for bigger scale), soft sparkle for lights coming on, tiny taps for pins and points, a low warm swell for heat layers. No wind beds.',
          'machines': 'MACHINES AND SCIENCE RENDERS: each object\'s real material, small and close: industrial servo whirrs and soft clunks for robot arms, dry silicon clicks and dull ceramic taps for chips and dies, a faint electrical thrum for current, bubbling for molten oxide, water fill and brass gauge needles for tanks, glass clinks for vials, a latch click for a grab.'}
    for k, v in wd.items(): w('- ' + v)
    w('')
    w('THE SUPERINTELLIGENCES: ONE SOUND IDENTITY (Geoff; use it in every segment where the minds appear)')
    w('- Wherever the film draws superintelligences as MINDS (glowing node-graph clusters: nodes and hairline links, often in coloured inks,')
    w('  and the networks, cohorts, generations, lattices and trees built from them), they share ONE recognisable sound: "the minds\' voice".')
    w('  Define it once and reuse the same code (same synthesis, same tuning) in every reel and every pass.')
    w('- Material: struck and lightly bowed glass (a glass-harmonica / wine-glass family tone): a soft felt-mallet attack (20-40 ms), a pure')
    w('  glassy body with a few slightly inharmonic partials, a faint breath of air above 6 kHz, decay 0.6-1.5 s. Organic and calm, never a')
    w('  synth blip, never sci-fi. Each mind is one VOICE of this material; each voice has its own tiny detune (+-3 to 8 cents) and its')
    w('  own slow shimmer, so many voices never phase into one.')
    w('- Pitch: one fixed home chord for the whole film: root D (D4, 293.7 Hz) with A, E and F# above it (D-A-E-F#, open and unresolved,')
    w('  spread over D3-D6). One mind = the root voice. New minds take the next chord tones and octaves, so a crowd is still the same chord.')
    w('  Under speech keep the voices\' energy out of 1-4 kHz: fundamentals and the air band carry it.')
    w('- Scaling with the count on screen (the per-segment MINDS lines give the count over time): 1 mind = one quiet voice (-30 dBFS);')
    w('  2 to about 12 = that many distinct voices, each entering exactly when its mind appears; tens = a soft chorus (voices blur into a')
    w('  shimmering cluster of the chord); hundreds to thousands = a granular cloud made of tiny grains of the SAME glass voice (grain density')
    w('  follows the count, roughly logarithmically). Loudness rises at most 3 dB per tenfold count: growth is heard as voices joining and')
    w('  density thickening, not as volume. Minds leaving or dimming: their voices leave. A mind sounds when it appears, grows, changes,')
    w('  relays or acts; minds that merely sit on screen are silent (the identity is never a bed or a drone).')
    w('- Variants of the same identity: relays and hand-overs between minds = tiny glass-bead hops of this material travelling in the')
    w('  direction of motion; a drifted / misaligned mind = the same voice with one partial a quarter-tone flat and a darker filter; a mind')
    w('  drawn as a creature = the same voice an octave lower, breathier; one mind made vast (a single system over the planet) = the single')
    w('  voice spread into a cloud of its own grains.')
    w('- If you see minds in a segment that has no MINDS line, use the identity there too, scaled to what you see. Where a segment\'s')
    w('  Sound line and its MINDS line differ about the minds, the MINDS line wins.')
    w('')
    w('EXCLUSIONS (never add sound here; these already have their own designed or Astra sound)')
    w('- SECTION-A 124.5 s to the end of the section: the singularity / intelligence-explosion crescendo (already Astra Foley). No segment')
    w('  is inside it, and the segment before it (SECTION-A 111.13-124.00) must not lead into it: nothing rising or swelling at its end,')
    w('  everything faded to silence by 123.9 s (section time).')
    w('- The coin moments (SECTION-C 102.3 to the end, P2B 304.67 to the end, P3B 276.2 to the end, P7 238.6 to the end), the actuator')
    w('  (SECTION-C 6.5-11.25), the solar panel (P4 76.5-86.6), the cold open (OPENING) and the final coin scene (COIN-END): not in any reel.')
    w('- B-roll (real footage): not in any reel; leave silent any footage at a segment edge. Paper, highlighter, stamps, pens: ElevenLabs.')
    w('')
    w('B-ROLL AMBIENCE (zips 7 onward; reels R09-R11)')
    w('- Today the real footage has music only. Give every real-footage shot quiet, documentary-real sound: what a location recordist would')
    w('  have caught, cleaned: room tone, machinery hum, office murmur, lab clinks, wind over fields, distant traffic, crowd walla with NO')
    w('  intelligible words (no speech, no singing). It makes the footage feel real; it must never be noticed for itself.')
    w('- Level: always below the motion-graphics Foley and well under the voice: beds about -40 to -34 dBFS short-term, spot sounds at most')
    w('  -26 dBFS peak. While a word is spoken, carve 1-4 kHz by 8-12 dB (use the word timings, as for the graphics); in speech gaps the bed may')
    w('  open up by about 3 dB, never more.')
    w('- Each segment lists its SHOTS with their in and out times (cut to cut) and a kind as the edit knows it. Sound only between a shot\'s in')
    w('  and out: fade in over 4-6 frames at the cut in, out over 4-6 frames at the cut out; at a cut between two shots, change the sound with a')
    w('  2-3 frame crossfade. The 0.25 s handles at segment edges belong to motion graphics: leave them silent.')
    w('- Real-time footage: a bed for the place plus synced spot sounds where the action is clear on screen (a door, a tool, footsteps, a weld,')
    w('  a machine cycle, a pour), sparse and true to the frame. Slowed, archival, time-lapse footage, generated clips and still photos: only')
    w('  a very faint bed (about -44 dBFS) or silence. It is your call per shot: look at the picture, and STATE IT in your report, one line per')
    w('  shot: what you saw (real time or slowed, still or moving), what you gave it, and its level.')
    w('- Keep places consistent: the same kind of place sounds the same across the film (factory halls, offices, clinics, outdoors).')
    w('- No music-like tones: no pitched drones, pads, risers, whooshes, stingers or hits. Graphics laid over footage (listed as "graphic over')
    w('  the footage") get no sound of their own; the bed simply continues under them.')
    w('- Nothing inside the exclusions: the crescendo (SECTION-A from 124.0), the coins, the actuator and solar-panel Foley, the cold open from')
    w('  23.6 s, the catastrophe burst (P2A 97.0-100.42) and the reversed burst and coin at the end of P7 (from 235.667), COIN-END. The reels')
    w('  already stop short of them.')
    w('')
    w('BURSTS (zip after the B-roll zips; reel R12): the payoff bursts, voiced like the cold open\'s burst')
    w('- The film\'s circle-burst language (photos flashing in one circle) has one sound: a single short tick on every change of picture, the')
    w('  cold open\'s tick. The reference is burst_tick_v1.mp3 in the zip: the exact tick used under the cold-open burst. Match its character')
    w('  (same identity: its attack, body, length, brightness and space), but do not paste the file: make each tick yourself, slightly')
    w('  different every time (pitch within +-2 %, brightness and decay a touch different), so 23 fast ticks never sound like a loop.')
    w('- One tick exactly on each listed frame (the frames are measured on the render: each is a change of picture). No tick on the burst\'s')
    w('  first frame (B2: the cut in; B3: the iris). B2: no tick on the last change (the hand-off to the Earth) and nothing after it. B3: the')
    w('  last tick (238.375 s) hands over to the coin\'s own Foley 0.25 s later: nothing at or after 238.625 s (the segment\'s last frame).')
    w('- Gain: each tick lists a linear gain relative to the reference tick\'s own level (peak of your tick = reference peak x gain).')
    w('  B2 rises (0.22 to 0.72) as the cuts quicken; B3 is the mirror, falling (0.72 to 0.22) as the cuts slow. Ticks may sit under speech.')
    w('- Nothing else in these two segments: no air, no whoosh, no bed, no music.')
    w('')
    w('ZIP 11 (reel R13): the fusion footage as a Foley feature, and the shots that changed after zips 1-10 (all rendered from the current code)')
    w('- R13-01 and R13-02 are FEATURES (the NIF target bay and real tokamak plasma): richer than B-roll, still under the voice. R13-03 to')
    w('  R13-05 follow the B-ROLL AMBIENCE rules. R13-06 and R13-07 are re-cuts of the PART 1 graphics R04-15 and R04-17 whose moves were')
    w('  smoothed in v8, and R13-08 re-cuts the sun-lens part of R06-11 (the planet now fitted into its ring): same sounds as in PART 1,')
    w('  re-synced to this picture. Everything in zip 11 replaces earlier sound in the same windows. (Section times in the tables are the')
    w('  v7 clock; in P7 after 78.673 s the v8 picture runs 2.29 s later, which the placement handles: just sync to the picture you see.)')
    w('')
    w('ZIP 12 (reel R14): CHAPTER IDENTITY, one sound for every Part card')
    w('- Every Part opens on the same card (the Earth\'s limb in heat vision, the Part title, the film ruler). Give the card one physical,')
    w('  NON-TONAL sound identity, the same in all six: ARRIVAL as the card fades up out of black: a very soft, deep presence bloom, like a large')
    w('  heavy board set down gently on felt in a big quiet room (body below 150 Hz, a soft air top, slow attack 0.2-0.4 s, about -30 dBFS);')
    w('  HOLD: nothing (the score plays the card\'s tone; never add a pitch); EXIT (the heat cools, the frame drifts down a touch): a slow, soft')
    w('  exhale of cooling air, its brightness falling with the colour, about -34 dBFS, gone by the segment end. Under the voice if he speaks.')
    w('')
    w('ZIP 13 (reel R15): GRAPHICS OVER FOOTAGE (these overlays were left silent so far) and the P5 rush-hour footage that no pass covered')
    w('- The overlays are motion graphics: voice them in the same language and level as PART 1, small and dry, on top of the footage. The')
    w('  footage under R15-01 to R15-03 already has a B-roll bed from zips 7-9 (do not add another); R15-04 has none: give it a quiet B-ROLL')
    w('  AMBIENCE bed (a city street from above: traffic, a crossing, distant voices with no intelligible words) under the ruler\'s sounds.')
    w('')
    w('ZIP 14 also carries reel R16: the Part One card ("The Two Crossovers", the last card of the cold open), which reel R14 did not include.')
    w('- Same CHAPTER IDENTITY as R14 (arrival bloom, silent hold, cooling exhale). R14_reference_card_P2A.wav in the zip is the P2A card as you')
    w('  voiced it: match it (same synthesis and settings) so all seven cards sound alike. The card dissolves into classroom footage at the end:')
    w('  let the exhale finish by then (that footage has its own B-roll bed).')
    w('')
    w('ZIP 14 onward (reels R17-R21): ROOM TONE, a faint continuous floor under the code-built scenes (Geoff, 15 Dec)')
    w('- Today a cut from a footage bed into a graphic drops to digital silence. Give the code-built scenes (charts, maps, cubes, minds, cards,')
    w('  paper scenes) one faint, neutral ROOM PRESENCE: a very low, steady air of a quiet room, felt more than heard. Never a hum, a drone')
    w('  with pitch, a pad or anything musical: broadband, gently shaped noise of real air and room, with no tonal peaks (check the spectrum).')
    w('- Two shades of the same room, changing only at cuts (1.0 s crossfade): WARM for paper, desk and human scenes (a touch more low-mid,')
    w('  softer top: a wooden room), COOL for the machine graphics (a touch less low-mid, a little more clean air above 4 kHz: a glass-and-steel')
    w('  room). GRAPHICS zones: choose by the picture (ember, paper or people = warm; machine ink, minds, chips = cool; otherwise between).')
    w('- Level: about -50 to -46 dBFS RMS, steady (no swells), well under the B-roll beds and the graphics Foley; while a word is spoken, carve')
    w('  1-4 kHz by 6-10 dB (use the word timings); never louder in the gaps.')
    w('- FOOTAGE zones: a B-roll bed plays there. Fade the room tone out across the cut into the footage (over 6-10 frames, starting at the cut)')
    w('  and back in across the cut out, so the floor is continuous: room tone and bed cross-fade at every cut. Outside the zones nothing else.')
    w('- Exclusions (nothing at all; fade to nothing over 1.0 s where the cue list says so): the crescendo, the coins, COIN-END, the actuator and')
    w('  the solar panel, the cold open, both bursts, and the dawn close (P7 214.2-222.7). The reels already stop at them.')
    w('- SEAMLESS JOINS: a section is cut into several segments (at most 140 s each). Render each section\'s room tone as ONE continuous signal')
    w('  (same generator, same seed) over the section time and slice it at the segment boundaries, so the segments butt together without a')
    w('  seam. No fades at those joins (only at the exclusions and the footage zones).')
    w('- Picture: 480x270 (room tone needs no frame sync; the cuts and zones are in the cue list). Delivery as usual, but 16-bit WAV:')
    w('  every ROOM part is at most 150 s (150 s of 48 kHz stereo 16-bit = 28.8 MB).')
    w('')
    w('ZIP 19 (reel R22): SECTION-A 95.0-108.96 rebuilt (a new typeset report page, the A13 chart rebuilt, the campus clip trimmed)')
    w('- It REPLACES the earlier sound in these windows (the old A13 chart and the campus bed). Rendered from the current code; times measured.')
    w('')
    w('DELIVERY (strict)')
    w('- Return ONE WAV PER REEL PART: 48 kHz, stereo, 24-bit PCM, sound only (no narration, no beeps, no music, no voice). EVERY returned')
    w('  file must be under 30 MB, because the person uploads them to Claude Code, whose upload limit is 30 MB per file.')
    w('- Each reel is already split into parts at segment boundaries so that every part is under 95 s (95 s of 48 kHz stereo 24-bit = 27.4 MB);')
    w('  ROOM reels: parts of at most 150 s, returned as 16-bit (28.8 MB).')
    w('  A part starts at its first segment\'s 2-pop (segments.csv: part_start_reel_s) and ends at the end of its last segment\'s black tail.')
    w('  Name them exactly as in segments.csv (part_file), e.g. R01_cubes1_part1.wav, R01_cubes1_part2.wav, ... in order. Each part\'s time 0.0')
    w('  is its first 2-pop, so every sound sits at (reel seconds - part_start_reel_s). Do not trim leading silence; do not pad beyond the part.')
    w('- If a part would still exceed 30 MB, return it as 16-bit PCM instead (same name). Never split a segment across two files.')
    w('- Also (optional, small): a short report (assumptions; for each segment the events you voiced and their measured offset from the')
    w('  picture, target under 1 frame = 42 ms), your cue sheet as CSV, and your code. No preview video is needed (it would exceed 30 MB);')
    w('  if you make one for yourself, do not return it.')
    w('- Expected files for ALL reels (return only the ones for the reels in your zip):')
    for r in reels:
        w(f"    {r['id']}: " + ', '.join(f"{r['id']}_part{p}.wav" for p in range(1, r['parts'] + 1)) + f"   (reel {r['length_s']:.1f} s, {len(r['segments'])} segments"
          + (', PART 2: sent separately)' if r['batch'] == 'PART2' else ')'))
    w('')
    w('CHECKS BEFORE YOU RETURN (report the numbers)')
    w('- every voiced event within 1 frame of its picture event; no sound in any 2-pop leader or more than 0.5 s into a black tail; no clicks,')
    w('  no clipping, no exact repeats of the same sample for repeated events (vary each instance slightly); file sizes under 30 MB;')
    w('  each part\'s length equals its span in the reel (within 1 frame).')
    w('')
    w('PER-SEGMENT INSTRUCTIONS')
    w('Format: segment | section and section seconds | film timecode | length | reel seconds | part file. "Message" is what the shot is')
    w('communicating; "Sound" is the simplest sound that supports it. Cues: frame (24 fps, from the segment\'s first frame) / segment seconds.')
    for r in reels:
        w('')
        w('=' * 130)
        w(f"REEL {r['id']}  ({r['world']}: {r['length_s']:.1f} s, {len(r['segments'])} segments, {r['parts']} parts)"
          + {'PART2': '   PART 2 (zip 6): rendered from the current v8 code; cue times measured on that picture', 'BROLL': '   B-ROLL AMBIENCE',
             'BURSTS': '   BURSTS (reference: burst_tick_v1.mp3)', 'Z11': '   ZIP 11 (replaces earlier sound in these windows)',
             'Z12': '   ZIP 12: CHAPTER IDENTITY', 'Z13': '   ZIP 13: GRAPHICS OVER FOOTAGE', 'ROOM': '   ROOM TONE (16-bit returns)',
             'Z12B': '   ZIP 14: the Part One card, CHAPTER IDENTITY (match R14_reference_card_P2A.wav)', 'Z19': '   ZIP 19 (replaces earlier sound in these windows)'}.get(r['batch'], ''))
        w('=' * 130)
        for s in [x for x in S if x['reel'] == r['id']]:
            n = note_for(s['section'], float(s['section_in_s'])) if s['batch'] in ('PART1', 'PART2') else None
            if s['batch'] == 'BROLL':
                n = ('Real footage: the place itself, heard quietly, so it feels documented, not staged.',
                     'Per shot (B-ROLL AMBIENCE rules): real-time footage gets a quiet bed of its place plus synced spots where the action is clear; '
                     'slowed, archival, time-lapse, generated or still shots get a very faint bed or silence (your call, stated per shot in the report). '
                     'Graphics over the footage: no sound. Under the voice always.')
            if s['batch'] == 'Z11':
                sid_k = (s['section'], round(float(s['section_in_s']), 2))
                n = Z11_NOTES.get(sid_k) or note_for(s['section'], float(s['section_in_s']))
            if s['batch'] in ('Z12', 'Z12B'):
                n = ('A new Part begins: the film\'s chapter marker. The same moment seven times, so the viewer feels the structure.',
                     'CHAPTER IDENTITY rules: the arrival bloom as the card fades up, nothing in the hold (the music\'s card tone owns it), the cooling '
                     'exhale on the exit. Identical in every Part card (same synthesis, tiny natural variation).')
            if s['batch'] == 'Z13':
                n = ('Information arriving over real footage: the graphic is the message, the footage is the place.',
                     'GRAPHICS OVER FOOTAGE rules: voice the overlay\'s moves in the graphics language of PART 1 (counters: abacus-like wooden ticks; '
                     'scan lines: a thin soft sweep; boxes snapping: tiny cool clicks; messages arriving: one soft pop each; rulers and cursors: a soft '
                     'draw and slide), small and quiet, on top of the footage\'s own sound. Where the cue list has a SHOT line, also give that footage a '
                     'B-ROLL AMBIENCE bed (it has none yet).')
            if s['batch'] == 'Z19':
                n = Z19_NOTES[round(float(s['section_in_s']), 2)]
            if s['batch'] == 'ROOM':
                n = ('The floor of the film: the scene never drops to digital silence between the footage beds.',
                     'ROOM TONE rules: render this section\'s room tone as one continuous signal and slice it here; follow the zones in the cue list; '
                     'carve 1-4 kHz under words; fade fully out under FOOTAGE zones (the B-roll bed takes over at the cut) and at exclusions.')
            if s['batch'] == 'BURSTS':
                n = ('The circle burst: ' + ('the worst outcomes flash past ("Some of these paths end in catastrophe."), the cuts quickening into the hand-off to the Earth.'
                     if s['section'] == 'P2A' else 'the opening burst run backwards, from the Sun to the coin, the cuts slowing into the coin that is still in the air.'),
                     'Only the ticks (BURSTS rules): one per listed frame, at the listed gain, matching burst_tick_v1.mp3 in character, each slightly different.')
            Lg = float(s['length_s']); words = Wd.get(s['segment'], [])
            w('')
            if s['picture'].startswith('review/'): w(f"  (picture rendered from the current v8 code: {s['picture'].rsplit('/', 1)[1]})")
            w(f"[{s['segment']}] {s['section']} {float(s['section_in_s']):.2f}-{float(s['section_out_s']):.2f} s | film {tc(float(s['film_in_s']))}{' (v7 position)' if s['picture'].startswith('review/') else ''} | "
              f"{Lg:.2f} s = {s['length_frames']} f | reel {float(s['start_reel_s']):.2f}-{float(s['end_reel_s']):.2f} s | {s['part_file']}")
            if n:
                w('  Message: ' + n[0]); w('  Sound: ' + n[1])
            mk = min(((abs(k[1] - float(s['section_in_s'])), k) for k in MINDS if k[0] == s['section'] and s['batch'] in ('PART1', 'PART2')), default=(99, None))
            if mk[0] <= 2.0 and MINDS[mk[1]]:
                w("  MINDS (the minds' voice, scaled to the count): " + MINDS[mk[1]])
            txt = ' '.join(x[0] for x in words)
            w(f'  Narration: "{txt}"' if txt else '  Narration: none')
            g = gaps(words, Lg)
            w('  Speech gaps (seg s): ' + (', '.join(f'{a:.2f}-{b:.2f}' for a, b in g) if g else 'none'))
            w('  Cues:')
            for c in [c for c in C if c['segment'] == s['segment']]:
                who = c['who'].replace(' (time to confirm on v8)', '')
                tag = '' if who == 'astra' else '  [LEAVE SILENT: ' + LEAVE_SILENT[who] + ']'
                w(f"    f{int(c['segment_frame']):04d} / {float(c['segment_s']):6.2f} s  ({float(c['duration_s']):.1f} s)  {c['event']}{tag}")
    w('')
    w('END OF MASTER PROMPT')
    (D / 'MASTER_PROMPT.txt').write_text('\n'.join(L) + '\n')
    # inventory table (for README / review)
    with open(D / 'shots.csv', 'w', newline='') as fh:
        wr = csv.writer(fh)
        wr.writerow(['segment', 'batch', 'reel', 'world', 'section', 'section_in_s', 'section_out_s', 'film_in_s', 'film_out_s', 'film_in_tc', 'length_s',
                     'astra_events', 'silent_events', 'narration', 'message', 'sound'])
        for s in S:
            n = note_for(s['section'], float(s['section_in_s'])) if s['batch'] in ('PART1', 'PART2') else None
            if s['batch'] == 'BROLL':
                n = ('Real footage: the place itself, heard quietly, so it feels documented, not staged.',
                     'Per shot (B-ROLL AMBIENCE rules): real-time footage gets a quiet bed of its place plus synced spots where the action is clear; '
                     'slowed, archival, time-lapse, generated or still shots get a very faint bed or silence (your call, stated per shot in the report). '
                     'Graphics over the footage: no sound. Under the voice always.')
            if s['batch'] == 'Z11':
                sid_k = (s['section'], round(float(s['section_in_s']), 2))
                n = Z11_NOTES.get(sid_k) or note_for(s['section'], float(s['section_in_s']))
            if s['batch'] in ('Z12', 'Z12B'):
                n = ('A new Part begins: the film\'s chapter marker. The same moment seven times, so the viewer feels the structure.',
                     'CHAPTER IDENTITY rules: the arrival bloom as the card fades up, nothing in the hold (the music\'s card tone owns it), the cooling '
                     'exhale on the exit. Identical in every Part card (same synthesis, tiny natural variation).')
            if s['batch'] == 'Z13':
                n = ('Information arriving over real footage: the graphic is the message, the footage is the place.',
                     'GRAPHICS OVER FOOTAGE rules: voice the overlay\'s moves in the graphics language of PART 1 (counters: abacus-like wooden ticks; '
                     'scan lines: a thin soft sweep; boxes snapping: tiny cool clicks; messages arriving: one soft pop each; rulers and cursors: a soft '
                     'draw and slide), small and quiet, on top of the footage\'s own sound. Where the cue list has a SHOT line, also give that footage a '
                     'B-ROLL AMBIENCE bed (it has none yet).')
            if s['batch'] == 'Z19':
                n = Z19_NOTES[round(float(s['section_in_s']), 2)]
            if s['batch'] == 'ROOM':
                n = ('The floor of the film: the scene never drops to digital silence between the footage beds.',
                     'ROOM TONE rules: render this section\'s room tone as one continuous signal and slice it here; follow the zones in the cue list; '
                     'carve 1-4 kHz under words; fade fully out under FOOTAGE zones (the B-roll bed takes over at the cut) and at exclusions.')
            if s['batch'] == 'BURSTS':
                n = ('The circle burst: ' + ('the worst outcomes flash past ("Some of these paths end in catastrophe."), the cuts quickening into the hand-off to the Earth.'
                     if s['section'] == 'P2A' else 'the opening burst run backwards, from the Sun to the coin, the cuts slowing into the coin that is still in the air.'),
                     'Only the ticks (BURSTS rules): one per listed frame, at the listed gain, matching burst_tick_v1.mp3 in character, each slightly different.') or ('', '')
            cs = [c for c in C if c['segment'] == s['segment']]
            wr.writerow([s['segment'], s['batch'], s['reel'], s['world'], s['section'], s['section_in_s'], s['section_out_s'], s['film_in_s'], s['film_out_s'],
                         tc(float(s['film_in_s'])), s['length_s'], sum(c['who'].startswith('astra') for c in cs), sum(not c['who'].startswith('astra') for c in cs),
                         ' '.join(x[0] for x in Wd.get(s['segment'], [])), n[0], n[1]])
    print(D / 'MASTER_PROMPT.txt', len('\n'.join(L).split()), 'words;', len(missing), 'segments without notes')

if __name__ == '__main__': main()
