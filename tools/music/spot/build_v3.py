"""Spotting map v3 (r3 strategy): writes music/spotting_v3.csv and a markdown cue table (to argv[1] if given).
A copy of build_v2.py with the r3 cue list and stricter checks. Every time is section-local and snapped to a word start or end
(or 0 / section end). Read-only on vo/. Nothing here makes sound.

Sync kinds:  H hard  = the editor places, splices or cuts audio here (entry, splice, cut); at most 3 per cue.
             S soft  = written into the chunk plan (a chunk boundary); lands within one bar of the word.
             G gap   = a soft chunk boundary at the start of a real gap (no speech for >= 1.65 s): a motif or synth statement
                       heard in the clear. May be combined with H (HG = the cue is placed in a real gap).
             F Foley = a Foley window marker inside a held bed: not a chunk boundary, no musical event.
             R       = a resolution without attack inside the P7 coin window (the brief allows the ending to resolve there).
Checks: snapping; no music in the crescendo; every cue overlapping a Foley window carries its F marker and has no H/S/G boundary
inside it (R only in P7); every generated chunk >= 3 s; at most 3 hard syncs per cue; every G sits in a real gap; no unexplained
gap of 0-3 s between consecutive cues; holds snap to word ends."""
import csv, sys
from timing import SECTIONS
R = '/home/user/Dawn/'
LEN = {k: v[1] for k, v in SECTIONS.items()}
ORDER = ['SECTION-A','SECTION-B','SECTION-C','P2A','P2B','P3A','P3B','P4','P5','P6','P7']
PART = {'SECTION-A':'Part One','SECTION-B':'Part One','SECTION-C':'Part One','P2A':'Part Two','P2B':'Part Two','P3A':'Part Three',
        'P3B':'Part Three','P4':'Part Four','P5':'Part Five','P6':'Part Six','P7':'Ending'}
NONE = {'SECTION-A': [(123.0, 1e9)]}
THIN = {'SECTION-C': [(6.5, 11.25), (102.3, 110.7)], 'P2B': [(304.7, 312.4)], 'P3B': [(276.2, 284.8)], 'P4': [(76.5, 86.6)], 'P7': [(238.6, 248.1)]}
GAP_MIN, CHUNK_MIN, HARD_MAX = 1.65, 3.0, 3
# Edit holds (candidates, need Geoff's OK): id, section, after the word ending at t, words, length s, cue, what it adds
HOLDS = [
 ('HD1','SECTION-B',63.34,'"...call that point AGI, artificial general intelligence."',2.0,'P1-3','the Crossing starts in the clear, so the sine is heard passing the cello before "machines pass people"'),
 ('HD2','P2A',58.10,'"...whose leaders nobody elected."',2.0,'P2-1','the unresolved B-flat over D sounds alone: power without consent'),
 ('HD3','P2B',72.72,'"...a domestic half, which shares what the takeoff produces."',2.0,'P2-5','DAWN on horns finishes its fourth note in the clear: the Pact as the answer to the coin'),
 ('HD4','P2B',296.62,'"That\'s an enormous supposition."',2.0,'P2-6','the B minor chord rings alone, so the hope stays honest'),
 ('HD5','P3A',55.69,'"...still working to absorb the mathematics it draws on."',1.5,'P3-1','the stage 3 bells hang alone over the unfinished proof'),
 ('HD6','P3B',48.08,'"...as more children reaching school age."',2.5,'P3-4','the HUMAN phrase on cellos completes in the clear: the moral centre of the medicine story'),
 ('HD7','P3B',275.23,'"...arrive until after twenty forty."',1.5,'P3-7','the bloom recedes to the suspended chord before the coin, heard as a held breath'),
 ('HD8','P4',69.99,'"...the carbon stays in the air for centuries."',1.5,'P4-1','the claim lands, then the sunrise bed opens alone: the turn to the clean build-out'),
 ('HD9','P4',270.06,'"...which settles the physics."',2.0,'P4-2','the fusion peak in the clear'),
 ('HD10','P5',69.47,'"...nearly five hundred million a year."',2.5,'P5-1','the four-voice canon heard alone: self-replication felt'),
 ('HD11','P5',262.26,'"...cuts water use by about thirty percent."',1.5,'P5-3','the horn states DAWN complete before the Moon'),
 ('HD12','P6',233.41,'"...peak at around four hundred and fifty-five ... and then start to fall."',2.0,'P6-3','the granular cloud gathers into D major alone: the turning point of the climate story'),
 ('HD13','P7',183.26,'"...make out its continents, oceans and clouds."',2.5,'P7-2','the widest swell of the film in the clear, where a soft timpani could ring'),
 ('HD14','P7',203.41,'"...the gap this film has lived in closes."',2.0,'P7-3','the second Crossing\'s single chord rings alone: machine and human voices in agreement'),
]
# id, section, start, end, family, level, in, out, dropouts, source, instruments, message, syncs [(t, kind, what)], extra
# source: new = its own generation; chunk of X = cut from X's generation and placed separately; extra: tail = seconds generated
# beyond the placed end (faded by the editor), reuse = spans of reused audio (not generated), was = r2 ids
C = [
# ---------------- Part One ----------------
('P1-1','SECTION-A',4.71,44.87,'weight',2,'one bar swell from nothing on "Count"','written decay into the 1.42 s gap, gone before "Machines" (46.29)',[],'new',
 'warm bed [AUD-06 pick] with the solo cello low (Part One guest), pizzicato count, organ flute pedal',
 'The count starts from people: human work gets the warm colour first, so the machine colour that follows is learned by contrast.',
 [(4.71,'H','"Count that work in hours": warm bed and low cello'),(19.11,'S','"Today": low strings widen'),(39.43,'S','"The rest is physical": thins to cello and pedal')],{'was':'P1-A1'}),
('P1-2','SECTION-A',50.83,121.67,'curious pulse',3,'enters alone on the evidence','written stop on "week." (121.67), 30 ms fade, silent by 122.0 (crescendo rule: none from 123.0)',[],'new',
 'synth stage 1 (one voice: a single pure sine, from the AUD-02 pick) with the MACHINE cell, sub-bass, cool bed [AUD-07 pick]; no acoustic lead',
 'The machine colour arrives with the first evidence of machines; the cell is heard alone once, in the only real gap of L7-L11; the pulse stops so the crescendo owns the loop.',
 [(50.83,'H','"The clearest evidence": sine pulse enters'),(63.15,'S','"A few years ago": pulse doubles as the METR curve climbs'),(71.28,'G','gap after "soon means weeks.": the sine cell alone, then sub-bass under "AI has also started"'),(104.14,'S','"AI research happens": wider cool pad'),(118.03,'S','after "never stops.": full for the last sentence, then the written stop')],{'was':'P1-A2'}),
('P1-3','SECTION-B',22.50,125.72,'curious pulse',3,'one quiet sine tone and organ pedal on "I built a simulation"','fast pulse stops dead on "a person needs ... organisation." end (125.72); cut',[],'new',
 'synth stage 1 sine (very quiet at first), cool bed [AUD-07 pick], solo cello for the CROSSING, low strings, organ pedal',
 'The simulation is a machine, so its plainest voice enters when Geoff says he built it; awe at a country of geniuses; the CROSSING: the sine climbs from below the cello past it; the biggest numbers on one held low note; copies get a fast clock.',
 [(22.50,'H','"I built a simulation": one sine tone, organ pedal'),(45.31,'S','"country of geniuses": cool pad, air above the voice'),(58.94,'S','"Many people call that point": CROSSING, cello low, the sine below it, both rising one note per bar; the sine passes the cello within a bar of "pass" (66.37)'),(69.70,'S','"By the start of": a build, one layer every two bars'),(79.07,'S','"twenty thousand times": all out but one held low D'),(99.86,'S','"Even those numbers understate": pad returns, sine doubled at the octave'),(118.04,'S','"Every new copy starts": sine pulse in sixteenths, the fast clock, then stops dead'),(125.72,'H','cut on the last word')],{'was':'P1-B1 (entry moved from 45.31 to 22.50)'}),
('P1-4','SECTION-C',1.40,82.94,'momentum',3,'held low horn and organ D on "slower"','written decay from "for." (82.54), gone by 84.0, before L35',[],'new',
 'held low horn and organ pedal D (actuator bed), then pizzicato and the stage 1 sine in half-time, low strings; from 63.25 warm strings and cool pad in one chord',
 'Physical work gets a slower clock: still under the actuator, then half the earlier pulse; the slower clock is heard alone in a gap; the two colours sound together, first in the clear, on "two crossovers", the film\'s frame.',
 [(1.40,'H','"slower clock": held horn and organ D, no pulse'),(6.5,'F','actuator Foley 6.5-11.25: bed holds, no event'),(13.75,'S','"At the end of": pizzicato and sine in half-time, the answer after the actuator'),(34.65,'G','gap after "make more robots.": the half-time sine alone, then the ostinato grows'),(46.03,'S','"Once robots are building": the ostinato doubles back on itself'),(59.09,'S','"billion,": peak, then release'),(63.25,'G','gap after "work than people.": warm strings and cool pad in one chord, alone, held under "So there are two crossovers"')],{'was':'P1-C1'}),
('P1-5','SECTION-C',100.14,110.708,'hold',1,'one held chord fades in on "Those odds"','decays with the coin Foley tail at the section end',[],'chunk of COIN',
 'COIN HOLD: held D major chord on strings and organ flute stops, no vibrato, no transients',
 'The odds land bare, then hope re-enters with "not fixed yet" and the coin carries the line; the bed sits 8-12 dB under the coin.',
 [(100.14,'H','"Those odds are not fixed yet": held D chord'),(102.3,'F','coin Foley 102.3-110.7: bed holds, no event')],{'was':'P1-C2'}),
# ---------------- Part Two ----------------
('P2-1','P2A',0.00,59.30,'risk',3,'card sting from the cut: DAWN on the stage 2 synth over dark organ','the low brass B-flat over D holds into "The ways this goes" and hands over to P2-2 (pedal handoff, 1.2 s overlap)',[],'new',
 'card: DAWN [AUD-01 pick] on the stage 2 analog synth, bass clarinet on the low D, one soft timpani note; then the Part Two A palette [AUD-08 pick]: sub pulse, synth stage 2 (a copy: the analog arpeggio copied in canon, the copy drifts), RISK colour; HUMAN [AUD-04 pick] on low cellos; low brass',
 'The PILOT. The dangerous Part opens with the coin\'s question wobbling (fourth note to E-flat, in the card gap); the takeoff loop is heard as a copy of a copy that drifts; then the question turns to people: HUMAN asks "whose intentions", and an unresolved B-flat sits under "nobody elected".',
 [(0.00,'H','card from the cut: DAWN, three notes'),(3.96,'G','gap after the title: the fourth note falls to E-flat, one soft timpani note, then a sub pulse settles under "It\'s twenty twenty-seven"'),(10.82,'S','"During the takeoff": MACHINE cell enters on the stage 2 synth, low-middle register'),(15.62,'S','"The older model writes": a second synth copies the cell one beat late'),(25.56,'S','"If its goals have drifted": the copy detunes, tape-warped, E-flat'),(33.47,'S','"Each generation arrives faster": cell in sixteenths, the sub quickens'),(38.20,'S','"Researchers call a system": written stop, only a sub D remains'),(44.53,'S','"Even a model that does exactly": HUMAN on low cellos, free time'),(50.25,'S','"People have never agreed": low brass B-flat over D, unresolved, held')],{'was':'P2-S, P2-A1, P2-A2'}),
('P2-2','P2A',58.10,85.60,'risk',2,'enters under P2-1\'s held B-flat chord (pedal handoff)','cut dead on "be." (85.60), 30 ms, no tail',[],'new',
 'low brass B-flat over D thinning to a sub D; synth stage 2 arpeggio, filter closed, low-middle register',
 'The watched machine: the same figure behaves differently "when the task looked real" (it slips out of tune); the cut on "never meant to be" is the loss of control, and the darkest number lands on room tone.',
 [(58.10,'H','handoff on "elected.": the held chord thins under "The ways this goes wrong"'),(63.58,'S','"A system can learn": clean arpeggio'),(77.25,'S','"real": the arpeggio slips out of tune'),(85.60,'H','cut dead on "be."')],{'was':'P2-A3'}),
('P2-3','P2A',127.56,209.57,'risk',3,'dry sub pulse after 9 s of silence','written stop on "do." (209.57), L46 on room tone',[],'new',
 'sub pulse at 120 with a low bed (no sub-only layers), bass clarinet, low strings; from 169.04 RISK [AUD-05 pick]: basses and cellos in their middle register on D against E-flat, with a thin high glassy pair beating above the voice; horns low',
 'Reportage for a real event (investigative pace, no melody); then the dual-use list widens one layer per threat, so the viewer feels the list grow.',
 [(127.56,'H','"At the end of November": dry sub pulse'),(141.76,'S','"Days later": pulse steadies, low strings'),(151.19,'S','"Then they told the operators": pulse doubles'),(169.04,'S','"Encryption is one case": RISK enters'),(193.18,'S','"Drone swarms": horns, low'),(201.37,'S','"Persuasion": last layer, then the written stop')],{'was':'P2-A4'}),
('P2-4','P2B',1.36,32.14,'curious pulse',2,'enters on "useful template"','written stop on "In December" (32.14), editor trims; the real pause is heard as a pause',[],'new',
 'Part Two B palette [AUD-09 pick] (string quartet), horn chord, synth stage 2 with the filter half open, low D pedal, D Mixolydian',
 'Rule for the whole film: a remedy gets a brighter colour when it is named. The first one is a template, so the brighter mode arrives at once and stops when the narration describes a real pause.',
 [(1.36,'H','"useful template": brighter mode over a low D pedal'),(11.20,'S','"The labs had every reason": horn chord'),(23.83,'S','"The harder job": the quartet leads, then the written stop'),(32.14,'H','stop on "In December"')],{'was':'P2-B1'}),
('P2-5','P2B',58.26,166.60,'curious pulse',3,'the stage 2 arpeggio alone in the gap before "What would make the takeoff safe"','thins to one held tone from 148.21, decays by 166.60',[],'new',
 'synth stage 2 arpeggio, then horns (DAWN [AUD-01 pick] in the low horns), string quartet [AUD-09 pick], MACHINE cell on pizzicato in human time, low bed; 84 BPM 4/4',
 'The Pact is the first way out: the machine voice is heard alone in the clear as the question is asked; DAWN rises in the low horns as the Pact is named; the machine cell now plays at a human pace on plucked strings.',
 [(58.26,'HG','gap after "by about eight.": the stage 2 arpeggio alone, then the bass starts to move under the question'),(64.60,'S','"Pact.": DAWN in the low horns under the line (low register)'),(73.99,'S','"rests on verification": pizzicato MACHINE cell, quartet'),(112.58,'S','"The second requirement": horn chord, a new figure'),(148.21,'S','"Most people in the": thins to one held tone')],{'was':'P2-B2'}),
('P2-6','P2B',208.72,298.11,'weight',3,'low strings in 3/4 enter in the gap before "The domestic half"','the B minor chord decays under "China would have to decide", gone by 298.11; no new event',[],'new',
 'warm bed [AUD-06 pick], string quartet [AUD-09 pick], horns from 239.47; 3/4, 84 BPM; D major, B minor at the end',
 'The domestic half is about people, so it is warm and in a human 3/4; Alaska opens it up; the build under "Suppose" starts in the clear and lands on an unexpected minor chord, so the hope stays honest about how much must go right.',
 [(208.72,'HG','gap after "the technology arrives.": low strings in 3/4 from silence'),(222.19,'S','"intelligence curse": darker, cellos low'),(239.47,'S','"The package": horns, D major'),(256.64,'S','"An independent statistical agency": quartet alone, lighter'),(270.87,'S','"Since nineteen eighty-two, Alaska": wider, the lift'),(284.83,'G','gap after "than Alaska\'s oil.": the chorale build starts in the clear'),(294.74,'S','"That\'s an enormous supposition": lands on B minor, held, decays')],{'was':'P2-B3'}),
('P2-7','P2B',303.27,312.417,'hold',1,'fades in on "within a few years"','with the coin Foley tail at the section end',[],'chunk of COIN',
 'COIN HOLD in Lydian colour: held D chord, organ flute and soft high strings, no transients',
 'Hope begins quietly under the coin as the film turns to the run that goes well; 8-12 dB under the coin, no event on its ring.',
 [(303.27,'H','"within a few years": bed fades in'),(304.7,'F','coin Foley 304.7-312.4: bed holds')],{'was':'P2-B4'}),
# ---------------- Part Three ----------------
('P3-1','P3A',0.00,56.88,'wonder',3,'card sting from the cut: DAWN on harp and FM bells','one held D hands over to P3-2 under "The researcher" (pedal handoff)',[],'new',
 'card: DAWN [AUD-01 pick] on harp [AUD-10 pick] and stage 3 FM bells over organ, D Lydian; then free time: synth stage 3 (interlocking voices: FM bells and an evolving wavetable pad, AUD-02 pick), air above the voice, low organ',
 'The Mind opens in light: DAWN complete and an octave higher, its bells rung only in the card gap; then free time for open-ended mathematics, thinning to one note when the mathematician admits he is still absorbing the proof.',
 [(0.00,'H','card from the cut: DAWN, three notes'),(3.32,'G','gap after the title: the fourth note an octave higher, bells ring out inside the gap; the free-time pad settles under L65'),(15.71,'S','"It has already started": a second, higher pad layer'),(36.34,'S','"The proof runs to": pad brightens'),(46.35,'S','"Five days later": second wave'),(51.69,'S','"Alpöge says": one held D')],{'was':'P3-S, P3-A1'}),
('P3-2','P3A',56.88,140.74,'wonder',3,'harp arpeggio enters under P3-1\'s held D (pedal handoff)','written decay on "depends on." (140.74), gone before "Biology"',[],'new',
 'Part Three palette [AUD-10 pick]: harp arpeggio in 6/8 at 72, organ, strings; from 86.56 the MACHINE cell as a low-passed stage 3 FM arpeggio, interlocking with the harp',
 'Falling problems are counted with a bloom on "fallen."; then discovery machines work at a human pace: brisk curiosity, not threat.',
 [(56.88,'H','"Damon Binder": harp arpeggio, sparse'),(69.75,'S','"fallen.": organ swell blooms'),(86.56,'S','"Most science": the cell on the FM arpeggio, interlocking with the harp (the turn)'),(115.79,'S','"In twenty twenty-nine come": glassy wavetable colour'),(130.75,'S','"Among the first results": thins')],{'was':'P3-A2'}),
('P3-3','P3A',164.34,215.21,'wonder',3,'pad from nothing after the dry trial numbers','decays by the section end, before "Malaria"',[],'new',
 'synth stage 3 wavetable pad, harp harmonics; cellos and horn from 192.76',
 'Inside a cell: wonder at a simulated body, then the only warm swell in the Mind on a person who walks again.',
 [(164.34,'H','"A virtual cell": pad and harp harmonics'),(173.33,'S','"That means about half": gentle rise'),(192.76,'S','"The brain gets a": cellos enter'),(208.88,'S','"walk again": warm swell, strings and horn')],{'was':'P3-A3'}),
('P3-4','P3B',4.04,59.58,'weight',3,'low strings after the death toll','thins under tuberculosis, written decay into the gap before L77',[],'new',
 'warm bed [AUD-06 pick], cellos and horn, harp; 6/8 felt slow; D major; HUMAN [AUD-04 pick] on low cellos',
 'Medicine is human, so the warm colour leads; HUMAN sounds low under the children who reach school age, the moral centre of the story.',
 [(4.04,'H','"A single-dose cure": low strings'),(32.41,'S','"Gene drives": cellos'),(40.45,'S','"Because most of those": HUMAN on low cellos under the line'),(48.09,'S','"Tuberculosis follows": thins')],{'was':'P3-B1'}),
('P3-5','P3B',72.57,154.60,'wonder',2,'very low, under "By twenty thirty, anyone"','the relief chord decays into the gap before L81 (heart disease told plainly)',[],'new',
 'low strings and organ flute with a faint stage 3 pad (AI care: both colours, very low), one warm line on the cello section; one held low D under L79; a warm open chord on "months."',
 'An AI doctor is machine help for a person, so both colours sit together; the injustice to women is told over one neutral held note (no sentiment); relief opens on "months.".',
 [(72.57,'H','"By twenty thirty, anyone": low strings and cool pad together'),(86.17,'S','"They\'re also there at three in the morning": one warm cello line'),(114.17,'S','after "century.": one held low D, nothing else'),(142.85,'S','"months.": the D opens into a warm chord (relief)')],{'was':'P3-B2 + the relief of P3-B3'}),
('P3-6','P3B',178.60,234.14,'wonder',3,'light ostinato on "Around twenty thirty-two"','written decay on "beat." (234.14): the FM arpeggio alone, gone by 235.8, before "Ageing"',[],'new',
 'harp and low-passed stage 3 FM arpeggio (light ostinato), strings and horn; one held note 206.78-214.14; a warm chord on "alive,"',
 'The run of firsts moves item to item; the tally thins to one held note and opens into a warm chord on "alive", the payoff of the medicine story.',
 [(178.60,'H','"Around twenty thirty-two": light ostinato'),(206.78,'S','"Adding up those forecasts": one held note'),(214.14,'S','"alive,": the note opens into a warm chord'),(219.78,'S','"Global life expectancy": the ostinato returns softly')],{'was':'P3-B3'}),
('P3-7','P3B',265.38,284.833,'hold',2,'warm bloom under "Slowing human ageing"','the suspended chord ends with the coin tail at the section end; the Engine card resolves it',[],'new',
 'strings and horn bloom, then COIN HOLD as a suspended chord on strings and organ, no transients',
 'Hope blooms on fifteen years of life, is held back by the caveat, and stays unresolved under the coin and "None of these cures arrives on its own".',
 [(265.38,'H','"Slowing human ageing": warm bloom through "fifteen years of life"'),(275.23,'S','after "twenty forty.": recedes to a suspended chord'),(276.2,'F','coin Foley 276.2-284.8: bed holds')],{'was':'P3-B4'}),
# ---------------- Part Four ----------------
('P4-S','P4',0.00,5.69,'motif sting',5,'from the cut','the fourth note decays under the first word "Through", faded by 6.3',[],'chunk of P4-1',
 'DAWN [AUD-01 pick] on tuba [AUD-11 pick], trombones and organ with the stage 4 modular sequence ticking softly underneath (no clock tick: a pitched sequence); one soft timpani note on the fourth note',
 'The Engine card resolves Part Three\'s suspended chord: the cures depend on the agreements, and the build-out is what comes next; the sequence says the engine is a machine.',
 [(0.00,'H','card from the cut: DAWN, three notes'),(3.24,'G','gap after the title: the fourth note resolves the suspension, one soft timpani note, gone by 5.5')],{'tail':0.6}),
('P4-1','P4',40.25,188.27,'momentum',4,'RISK drone on "The early build-out is dirty"','written decay into the gap after "supergrids." (188.27)',[(60.66,69.99,'"If it isn\'t, the carbon stays in the air for centuries" lands alone')],'new',
 'RISK [AUD-05 pick] with tuba low; then a sunrise bed (horns, strings, air above the voice, D Lydian, no pulse) under the panel Foley; then the Part Four palette [AUD-11 pick]: synth stage 4 as a modular sequence in 5/4 (a self-organising cloud that locks into a driving sequence), tuba, trombones, strings',
 'The bet in one movement: a grinding drone for the dirty build-out, gone so the cost lands alone; the clean turn opens in the clear; the panel explode is the feature; the build-out then gathers momentum, stalls at the grid and kicks in when superintelligence goes after the slow parts.',
 [(40.25,'H','"The early build-out is dirty": RISK drone'),(51.49,'S','"The bet is that": drone thickens, then the written decay to nothing by 60.66'),(69.99,'HG','gap after "for centuries.": sunrise bed opens alone (splice)'),(76.5,'F','panel Foley 76.5-86.6: bed holds still, no event'),(86.64,'S','after the panel: the bed swells warmly, no attack (the answer)'),(94.72,'S','"Even so, it supplied": stage 4 sequence and tuba fade in over two bars'),(120.24,'S','"Cheap sodium batteries": strings take over, back to D'),(136.89,'S','"The grid costs": sequence stalls on one note'),(159.37,'S','"Superintelligence goes after the slow parts": the drive kicks in'),(180.82,'S','"Robots string the lines": full')],{'was':'P4-2 + P4-3 + P4-4'}),
('P4-2','P4',225.71,278.33,'wonder',4,'a faint granular cloud and low organ on "Further out"','decays by the section end, into the Part Five card',[],'new',
 'low organ, strings, horns, stage 4 granular cloud; no timpani under words',
 'From the far horizon of efficiency to the far horizon of energy: the fusion bed opens in the clear before "Fusion", and the peak is written where the physics is settled.',
 [(225.71,'H','"Further out": faint granular cloud, low organ'),(235.03,'G','gap after "away as heat.": low organ and strings bloom alone'),(252.16,'S','"AI already steers plasma": the cloud thickens'),(262.19,'S','"In the early twenty": build'),(270.10,'S','"By twenty forty": recedes after the written peak on "settles the physics"')],{'was':'P4-6 (entry moved from 236.97 to 225.71)'}),
# ---------------- Part Five ----------------
('P5-S','P5',0.00,5.93,'motif sting',5,'from the cut','the loop stops; the anvil has rung out by 5.0; faded by 6.5',[],'chunk of P5-1',
 'DAWN [AUD-01 pick] on vibraphone, motor off [AUD-12 pick], doubled by the stage 4 sequence; one anvil strike in the gap',
 'The Hands: DAWN in diminution, repeated as an ostinato, so the motif becomes a machine part; one anvil strike for making things, in the clear.',
 [(0.00,'H','card from the cut: DAWN in diminution'),(3.48,'G','gap after the title: the figure loops, one anvil strike, rung out by 5.0')],{'tail':0.6}),
('P5-1','P5',36.85,78.75,'momentum',4,'one sequence voice on "What those zones build"','resolves warm on "owning.", written decay gone by 80.3, before L109',[],'new',
 'Part Five palette [AUD-12 pick]: synth stage 4 (the sequence copies itself: 1, 2, 4 voices), vibraphone, spiccato low strings in canon; warm strings at the end; 120 BPM 4/4',
 'Self-replication felt: each copy is a new voice a bar later; it ends warm on a family that can own a home.',
 [(36.85,'H','"What those zones build": one voice'),(42.69,'S','"copy of itself": the vibraphone copies it a bar later'),(51.02,'S','"The copy then does the same": four voices'),(69.51,'S','"By the mid-twenty thirties": warm strings')],{'was':'P5-1'}),
('P5-2','P5',109.88,262.26,'momentum',3,'low brass after the dry hard years','crossfades into P5-3\'s horn in the gap before the Moon (262.26)',[(158.54,166.77,'"The Pact watches them closely ... nerve agent" lands dry')],'new',
 'trombones, tuba, stage 4 sequence low, low strings; then a quiet low bed opening into a brighter mode (water); a light stage 4 pulse with vibraphone and pizzicato for rail, recycling and food',
 'Heat and power for heavy industry, stopping so the nerve-agent warning lands dry; then the water remedy gets its brighter colour (the film\'s remedy rule); a montage of plenty moves item to item without weight.',
 [(109.88,'H','"Heavy industry": low brass'),(124.94,'S','"A newer process": sequence enters'),(140.19,'S','"What held these processes": fuller'),(154.67,'S','"Chemical plants": thins, then the written stop before "The Pact"'),(166.77,'H','"About two billion people": quiet low bed (splice)'),(173.06,'S','"Turning seawater into fresh": brighter mode, the remedy'),(206.57,'S','"Robots lay high-speed rail": light pulse'),(226.61,'S','"Food changes too": warmer colour')],{'was':'P5-2 + P5-3 (extended back to 166.77)'}),
('P5-3','P5',262.26,318.58,'wonder',4,'horn DAWN alone in the gap before "In April"','decays by the section end, into the Part Six card',[],'new',
 'free time: horn (DAWN [AUD-01 pick] for space), strings, organ; stage 4 sequence softly from 283.02; D Lydian',
 'Frontier wonder: DAWN, the film\'s question, is stated in the clear as the film reaches the Moon, a place machines and people build together.',
 [(262.26,'HG','gap after "thirty percent.": horn states DAWN, free time'),(283.02,'S','"In this version those": soft sequence'),(295.00,'S','"electromagnetic launchers": swell'),(302.07,'S','"Reusable tugs": recedes')],{'was':'P5-4'}),
# ---------------- Part Six ----------------
('P6-1','P6',0.00,68.59,'weight',2,'card sting from the cut: DAWN on alto flute over low organ','written stop on "Anyone" (68.59), cut, so "in danger within hours" lands alone',[],'new',
 'card: DAWN [AUD-01 pick] inverted on alto flute [AUD-13 pick] over low organ, with a stage 4 granular cloud; then low strings, alto flute in the clear only, granular cloud wide and slow; 3/4 at 66, D Aeolian; cellos from 53.02',
 'The Home opens with DAWN falling: the planet is the fragile, human thing; the music follows the emissions path (one held note as the 1.5 degree line is crossed, denser as emissions rise, thinner as they fall), then turns to the people heat endangers.',
 [(0.00,'H','card from the cut: DAWN inverted, three notes'),(3.24,'G','gap after the title: the falling fourth note; sparse low strings settle under L123'),(16.58,'S','"Overshooting one and a half": thins to one low held note'),(32.27,'S','"In the simulation, emissions": denser'),(40.51,'S','"They level off": thinner'),(53.02,'S','"Most of the danger": cellos'),(68.59,'H','cut on "Anyone"')],{'was':'P6-S, P6-1 (drop-out replaced by one held note)'}),
('P6-2','P6',80.73,174.09,'risk',2,'granular cloud and alto flute alone in the gap before "Superintelligence helps first"','left unresolved; the chord decays in the gap after "switch it off.", gone by 175.8',[],'new',
 'stage 4 granular cloud (the machine help), alto flute, low strings in a brighter mode; then a suspended chord on strings and organ, no pulse',
 'The remedies get their brighter colour as they are named (the film\'s remedy rule); then moral ambiguity: the chord never resolves while cooling the planet is weighed.',
 [(80.73,'HG','gap after "already be weakening.": granular cloud and alto flute alone, then a brighter low bed under L127'),(119.10,'S','"The hardest decision": suspended chord'),(130.54,'S','"Mount Pinatubo": colder'),(168.17,'S','"It runs under the": eases, still unresolved')],{'was':'new bed for L127 + P6-2'}),
('P6-3','P6',194.90,260.62,'weight',3,'patient low strings on "Rain absorbs"','lands on "attempt it." (258.60), decays by the section end into the Ending card',[],'new',
 'low strings, alto flute [AUD-13 pick], stage 4 granular cloud from 212.76 (its widest form: it gathers into a chord at the carbon peak); warm strings and horns from 222.15',
 'The planet\'s own slow cleaning is patient; the machines grinding rock bring the cloud in; the cloud gathers into D major at the carbon peak, the turning point of the climate story.',
 [(194.90,'H','"Rain absorbs carbon dioxide": patient low strings'),(212.76,'S','"Grind the same rock": the granular cloud enters'),(222.15,'S','"In the simulation, together": warm strings'),(229.47,'S','"fifty-five": the cloud gathers into D major'),(248.20,'S','"That is an industry": warm build to the end')],{'was':'P6-3'}),
# ---------------- Ending ----------------
('P7-1','P7',0.00,43.79,'risk',2,'Ending card from the cut: DAWN, three notes, no fourth','cut before "digital dictatorship" (43.79)',[],'new',
 'card: DAWN [AUD-01 pick], first three notes only; then the degraded stage 2 cell (tape-warped, AUD-03 pick), conditioned on P2-1; RISK [AUD-05 pick] low',
 'The question is asked and left open (no fourth note) before the recap of failure; the bad runs rhyme with the takeoff: the degraded machine voice returns alone, capability without agreement.',
 [(0.00,'HG','Ending card: DAWN, three notes, no fourth, in the clear'),(3.50,'S','"The runs that went badly": degraded cell'),(27.93,'S','"A few megacorporations": RISK low'),(43.79,'H','cut before "digital dictatorship"')],{'was':'P7-1 (now a new 44 s generation)'}),
('P7-2','P7',95.33,194.81,'wonder',4,'tender low strings and organ alone in the gap before "Beyond all of that"','the last chord holds under P7-3\'s entry in the gap (pedal handoff)',[],'new',
 'warm bed [AUD-06 pick], low strings and organ; from 116.64 the stage 5 warm synth joins low (not yet in unison); from 137.35 wide strings and horns',
 'The argument turns from what to do to what life can be: warmth for tutors and elders, then the film\'s widest wonder, written to peak on another world\'s continents, oceans and clouds.',
 [(95.33,'HG','gap after "with colleagues.": tender low strings and organ'),(116.64,'S','"Every child can have": the warm synth joins, low'),(137.35,'S','"Researchers are already using": opens wide'),(147.22,'S','"On the far side": horns'),(163.43,'S','"Further out, the Sun": build'),(180.75,'S','"continents,": the widest swell, written, no timpani'),(188.08,'S','"By twenty forty, probes": recedes')],{'was':'P7-2 (entry moved from 116.64 to 95.33)'}),
('P7-3','P7',194.81,248.167,'ending',4,'CROSSING reprise alone in the gap before "Around twenty forty"','thinned under the coin, settles on the tonic by "us." (245.71), silent at the cut to COIN-END (248.167)',[],'new',
 'Ending palette [AUD-14 pick]: solo cello and the stage 5 warm synth [AUD-04 B or the ondes Martenot add-on] (CROSSING), open strings, soft organ, HUMAN on low cellos with the warm synth in unison; in the opener\'s measured tempo and key from 214.39; OPEN_score_v3 passage 229.63-238.45 (reused, not generated); COIN HOLD under the coin',
 'The second crossover keeps the cello: machine and human voices settle into one chord; the machine voice plays the human phrase with the cellos; the ending lands on the opener\'s own music, peaks on "We are still the ones deciding", and thins under the coin to resolve on the last words.',
 [(194.81,'HG','gap after "interstellar space.": cello and warm synth alone, rising together; the synth does not overtake'),(202.56,'S','"closes.": the two lines settle into one chord'),(214.39,'S','"I made this film": HUMAN on low cellos, the warm synth in unison'),(221.02,'S','"In the version that goes well": warmer, thinning to the chord the opener\'s passage starts on'),(229.63,'H','"The people whose work": OPEN_score_v3 run-up (splice, 1-2 s crossfade on a held chord)'),(238.45,'H','"and the coin is still in the air": the cue\'s COIN HOLD takes over where the opener\'s hit was (splice)'),(238.6,'F','coin Foley 238.6-248.1: thinned bed 8-12 dB under the coin, no event on its hits'),(244.91,'R','"people closest to us.": settles onto the tonic, no attack, resolved by "us." (245.71), silent by 248.1')],{'reuse':[(229.63,238.45,'OPEN_score_v3')],'was':'P7-3'}),
]
W = {s: [w for _, ws in v[0] for w in ws] for s, v in SECTIONS.items()}
LN = {s: [(k, ws[0][1], ws[-1][2]) for k, ws in v[0]] for s, v in SECTIONS.items()}
def first(s, t, e=1e9): return ' '.join(w for w, a, b in [x for x in W[s] if t - 0.005 <= x[1] < e - 0.01][:6]) or '(Part card)'
def last(s, t, b0=-1): return ' '.join(w for w, a, b in [x for x in W[s] if b0 < x[1] and x[2] <= t + 0.005][-6:]) or '(Part card)'
def lines(s, a, b):
    ks = [k for k, x, y in LN[s] if y > a + 0.3 and x < b - 0.3]
    return (ks[0] + ('-' + ks[-1] if len(ks) > 1 else '')) if ks else 'card'
bounds = {s: set([round(w[1], 2) for w in W[s]] + [round(w[2], 2) for w in W[s]] + [0.0, round(LEN[s], 2)]) for s in W}
ends = {s: {round(w[2], 2): (W[s][i + 1][1] if i + 1 < len(W[s]) else None) for i, w in enumerate(W[s])} for s in W}
FOLEY = {(s, round(a, 2)) for s, v in THIN.items() for a, b in v}
def real_gap(s, t):
    """t is a word end (or 0 / the last word end) followed by >= GAP_MIN s without speech (across the section join if needed)."""
    t = round(t, 2)
    if t == 0.0: return W[s][0][1] >= GAP_MIN
    if t not in ends[s]: return False
    nx = ends[s][t]
    if nx is None:
        i = ORDER.index(s); nxt = W[ORDER[i + 1]][0][1] if i + 1 < len(ORDER) else 99
        return LEN[s] - t + nxt >= GAP_MIN
    return nx - t >= GAP_MIN
err, rows = [], []
KIND = {'H': 'hard', 'S': 'soft', 'G': 'soft, real gap', 'HG': 'hard, real gap', 'F': 'Foley (no event)', 'R': 'soft resolution, no attack'}
for c in C:
    cid, s, a, b, fam, lv, fi, fo, dr, src, ins, msg, sy, ex = c
    for x in [a, b] + [v for d in dr for v in d[:2]] + [t for t, _, _ in sy]:
        if round(x, 2) not in bounds[s] and (s, round(x, 2)) not in FOLEY: err.append((cid, 'unsnapped', x))
    for wa, wb in NONE.get(s, []):
        if a < wb and b > wa: err.append((cid, 'music in a no-music window', wa))
    for wa, wb in THIN.get(s, []):
        if a < wb and b > wa:
            if not any(k == 'F' and abs(t - wa) < 0.01 for t, k, _ in sy): err.append((cid, 'overlaps a Foley window without its F marker', wa, wb))
            for t, k, _ in sy:
                if wa < t < wb and k != 'F' and not (k == 'R' and s == 'P7'): err.append((cid, 'event inside a Foley window', t, k))
    # chunk boundaries: every H/S/G/R sync, drop-out edges, reuse edges; chunks between them must be >= 3 s
    cuts = sorted(set([a, b] + [t for t, k, _ in sy if k != 'F'] + [v for d in dr for v in d[:2]] + [v for d in ex.get('reuse', []) for v in d[:2]]))
    for x, y in zip(cuts, cuts[1:]):
        if any(d[0] <= x and y <= d[1] for d in dr): continue          # inside a drop-out: nothing generated
        L = y - x + (ex.get('tail', 0) if abs(y - b) < 1e-6 else 0)
        if L < CHUNK_MIN - 1e-6: err.append((cid, 'chunk under 3 s', round(x, 2), round(y, 2)))
    nh = sum('H' in k for _, k, _ in sy)
    if nh > HARD_MAX: err.append((cid, 'more than 3 hard syncs', nh))
    for t, k, _ in sy:
        if 'G' in k and not real_gap(s, t): err.append((cid, 'G not in a real gap', t))
    hs = '; '.join(f'{t:.2f} {KIND[k]}' for t, k, _ in sy)
    hd = '; '.join(f'{h[0]} +{h[4]:.1f} s after {h[2]:.2f}' for h in HOLDS if h[5] == cid)
    sync = '; '.join(f'{t:.2f} {w}' for t, k, w in sy)
    rows.append(dict(cue_id=cid, section=s, start_s=f'{a:.2f}', end_s=f'{b:.2f}', first_words=first(s, a, b), last_words=last(s, b, a - 0.005), lines=lines(s, a, b),
        family=fam, intensity=lv, **{'in': fi, 'out': fo}, dropouts='; '.join(f'{x:.2f}-{y:.2f}: {r}' for x, y, r in dr),
        notes=f'source: {src}' + (f' (was {ex["was"]})' if 'was' in ex else '') + (f'; reused: ' + '; '.join(f'{x:.2f}-{y:.2f} {r}' for x, y, r in ex['reuse']) if 'reuse' in ex else '') + f'. sync: {sync}',
        instruments=ins, message=msg, hard_soft=hs, holds=hd))
for h in HOLDS:
    if round(h[2], 2) not in ends[h[1]]: err.append((h[0], 'hold not at a word end', h[2]))
    if not 1.5 <= h[4] <= 3.0: err.append((h[0], 'hold length', h[4]))
# film order: no unexplained gap of 0-3 s between consecutive cues (a tail into the section end counts as reaching it)
off, t = {}, 0.0
for s in ORDER: off[s] = t; t += LEN[s]
seq = sorted(C, key=lambda c: off[c[1]] + c[2])
for p, q in zip(seq, seq[1:]):
    g = off[q[1]] + q[2] - (off[p[1]] + p[3])
    if 0.05 < g < 3.0: err.append((p[0], q[0], 'gap between cues', round(g, 2)))
print('ERRORS', err)
with open(R + 'music/spotting_v3.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
# dry spans of 8 s or more (film order), for the strategy's silence table
mus = sorted((off[c[1]] + c[2], off[c[1]] + c[3]) for c in C)
mus = [m for c in C for m in ([(off[c[1]] + c[2], off[c[1]] + c[3])] if not c[8] else
       [(off[c[1]] + c[2], off[c[1]] + c[8][0][0]), (off[c[1]] + c[8][0][1], off[c[1]] + c[3])])]
mus.sort(); cur = 0.0; secof = lambda x: max((s for s in ORDER if off[s] <= x + 1e-9), key=lambda s: off[s])
print('dry spans >= 8 s (section-local start .. end):')
for a, b in mus + [(t, t)]:
    if a - cur >= 8: s0, s1 = secof(cur), secof(a); print(f'  {s0} {cur - off[s0]:7.2f} .. {s1} {a - off[s1]:7.2f}  ({a - cur:5.1f} s)')
    cur = max(cur, b)
# coverage (net of drop-outs), per Part; OPENING keeps its score (about 43 s), COIN-END none
def net(c): return c[3] - c[2] - sum(y - x for x, y, _ in c[8])
OPEN_MUSIC, LEN_OPEN, LEN_COIN = 43.0, 48.96, 14.25
parts = {}
for c in C: p = PART[c[1]]; parts.setdefault(p, [0.0, 0]); parts[p][0] += net(c); parts[p][1] += 1
plen = {}
for s in ORDER: plen[PART[s]] = plen.get(PART[s], 0) + LEN[s]
plen['Part One'] += LEN_OPEN; parts['Part One'][0] += OPEN_MUSIC; plen['Ending'] += LEN_COIN
tot = sum(plen.values()); musT = sum(v[0] for v in parts.values())
for p in plen: print(f'{p:10s} cues {parts[p][1]:2d} len {plen[p]:7.1f} music {parts[p][0]:6.1f} {100*parts[p][0]/plen[p]:5.1f}%')
print(f'film {tot:.1f} s, music {musT:.1f} s = {100*musT/tot:.1f}%')
# generated seconds: placed net minus reused audio, + head 2.5 s (none for a card start), + tail 4 s (a cut: 1 s), + 2 s per internal splice
def gen(c):
    ex = c[13]; reuse = sum(y - x for x, y, _ in ex.get('reuse', []))
    head = 0 if c[2] == 0.0 else 2.5
    tail = ex.get('tail', 1.0 if 'cut' in c[7] or 'stop' in c[7] else 4.0)
    splices = max(0, sum('H' in k for t, k, _ in c[12] if c[2] < t < c[3]))
    return net(c) - reuse + head + tail + 2 * splices
G = {}
for c in C:
    key = c[0] if c[9] == 'new' else ('COIN' if c[9] == 'chunk of COIN' else c[9].split()[-1])
    G[key] = G.get(key, 0) + gen(c)
G['COIN'] += 4.0     # the coin session's own head and tail
print('generations', len(G), 'generated s', round(sum(G.values())), 'min', round(sum(G.values()) / 60, 1))
for p in ['Part One','Part Two','Part Three','Part Four','Part Five','Part Six','Ending']:
    ks = sorted({(c[0] if c[9] == 'new' else ('COIN' if c[9] == 'chunk of COIN' else c[9].split()[-1])) for c in C if PART[c[1]] == p})
    print(f'  {p:10s}', ', '.join(f'{k} {G[k]:.0f}s' for k in ks if k != 'COIN' or p == 'Part One'))
print('pilot P2-1 generated s', round(G['P2-1']))
if len(sys.argv) > 1:
    o = []
    for p in ['Part One','Part Two','Part Three','Part Four','Part Five','Part Six','Ending']:
        o += [f'### {p}', '', '| Cue | Section | Start-end (s) | Words | Family | Instruments | For the message | Sync points (H hard, S soft, G real gap, F Foley, R resolution) | In / out |', '|---|---|---|---|---|---|---|---|---|']
        for c, r in zip(C, rows):
            if PART[c[1]] != p: continue
            sy = '; '.join(f'{t:.2f} {k} {w}' for t, k, w in c[12])
            dr = (' Drop-out ' + r['dropouts'] + '.') if r['dropouts'] else ''
            o.append(f"| {c[0]} | {c[1]} | {c[2]:.2f}-{c[3]:.2f} | \"{r['first_words']} ... {r['last_words']}\" ({r['lines']}) | {c[4]} {c[5]} | {c[10]} | {c[11]}{dr} | {sy} | {c[6]} / {c[7]} |")
        o.append('')
    open(sys.argv[1], 'w').write('\n'.join(o))
