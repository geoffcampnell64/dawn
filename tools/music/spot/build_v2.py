"""Spotting map v2 (r2 strategy): writes music/spotting_v2.csv and a markdown cue table (to argv[1] if given).
Every time is section-local and snapped to a word start or end (or 0 / section end); checked below. Read-only on vo/."""
import csv, sys
from timing import SECTIONS
R = '/home/user/Dawn/'
LEN = {k: v[1] for k, v in SECTIONS.items()}
ORDER = ['SECTION-A','SECTION-B','SECTION-C','P2A','P2B','P3A','P3B','P4','P5','P6','P7']
PART = {'SECTION-A':'Part One','SECTION-B':'Part One','SECTION-C':'Part One','P2A':'Part Two','P2B':'Part Two','P3A':'Part Three',
        'P3B':'Part Three','P4':'Part Four','P5':'Part Five','P6':'Part Six','P7':'Ending'}
# Foley rules (brief, revised 15 Dec): NONE = no music at all; THIN = thin bed only (cue must say so)
NONE = {'SECTION-A': [(123.0, 1e9)]}
THIN = {'SECTION-C': [(6.5, 11.25), (102.3, 110.7)], 'P2B': [(304.7, 312.4)], 'P3B': [(276.2, 284.8)], 'P4': [(76.5, 86.6)], 'P7': [(238.6, 248.1)]}
# id, section, start, end, family, level, in, out, dropouts, source, instruments, message, sync [(t, what)]
# source: new = its own generation; motif = cut from the motif session; reuse = edit of approved audio, no generation
C = [
# ---------------- Part One ----------------
('P1-A1','SECTION-A',4.71,44.87,'weight',2,'1 bar swell from nothing','composed decay into the 1.4 s gap',[],'new',
 'solo cello (Part One guest) in low register, pizzicato count, low strings, organ flute pedal',
 'The count starts from people: human work is warm, so the first thing the film counts gets the warm colour.',
 [(15.63,'"By nineteen hundred": pizzicato count doubles'),(19.11,'"Today": low strings widen'),(39.43,'"The rest is physical": thins to cello and pedal')]),
('P1-A2','SECTION-A',50.83,122.40,'curious pulse',3,'enters alone on the evidence','composed hard stop at 121.67 ("week."), silent by 122.40',[],'new',
 'synth stage 1 sine pulse, MACHINE cell, sub-bass, high violin harmonics; no acoustic lead',
 'The machine colour arrives with the first evidence of machines, so the colour code is taught by the argument itself; the pulse tightens as capability compounds and stops so the crescendo owns the loop.',
 [(50.83,'"The clearest evidence": stage 1 sine pulse enters'),(63.15,'"A few years ago": pulse doubles as the METR curve climbs'),(73.29,'"AI has also started": sub-bass enters, D Dorian'),(81.87,'"twice as fast": cell moves up an octave'),(104.14,'"AI research happens": data-centre colour, wider pad'),(115.35,'"10 times": second sine pulse'),(119.57,'"40 times": full, then the composed stop')]),
('P1-B1','SECTION-B',45.31,125.72,'curious pulse',3,'enters on the image, cool pad from silence','fast pulse stops dead at 125.72; the section tail is room tone',[],'new',
 'cool bed (sub, low-passed pad, high shimmer), synth stage 1, solo cello for the CROSSING, low strings',
 'Awe at a country of geniuses, then the film\'s first crossover heard as the CROSSING: the sine climbs past the cello on "pass"; the biggest numbers land on one held note, and copies get a fast clock that the next section answers with a slow one.',
 [(45.31,'"country of geniuses": cool pad and shimmer'),(60.30,'"AGI": held chord, no movement'),(64.60,'"In the simulation": CROSSING starts, slow long notes'),(66.37,'"pass": the sine passes the cello'),(69.70,'"By the start of": a build, one layer every two bars'),(79.07,'"twenty thousand times": all out but one held high note'),(99.86,'"Even those numbers understate": pad returns, sine doubled at the octave'),(118.04,'"Every new copy starts": sine pulse in sixteenths, the fast clock')]),
('P1-C1','SECTION-C',1.40,82.94,'momentum',3,'held bed enters on "slower"','held chord releases on "for." (82.54), decays by 82.94',[],'new',
 'held low horn and organ pedal D (Foley bed), then pizzicato and sine pulse in half-time, low strings; at 65.05 warm strings and cool pad in one chord',
 'Physical work gets a slower clock: still under the actuator, then half the earlier pulse rate; the two colours sound together for the first time on "two crossovers", the film\'s frame.',
 [(1.40,'"slower clock": held low horn and organ D, no pulse'),(6.5,'actuator Foley 6.5-11.25: bed holds still, no event'),(13.75,'"At the end of": pizzicato and sine in half-time (the slower clock)'),(36.42,'"For the next few years": ostinato grows'),(46.03,'"Once robots are building": the ostinato doubles back on itself'),(59.09,'"billion,": peak, then release'),(65.05,'"So there are two crossovers": warm strings and cool pad in one held chord'),(82.54,'"for.": the chord releases')]),
('P1-C2','SECTION-C',100.14,110.708,'hold',1,'one held chord fades in on "Those odds"','decays with the coin Foley tail at the section end',[],'chunk of P1-C1',
 'COIN HOLD: held D chord on strings and organ flute stops, no vibrato, no transients',
 'The odds land bare, then hope re-enters with "not fixed yet" and the coin carries the line; the music sits 8-12 dB under the coin.',
 [(100.14,'"Those odds are not fixed yet": held D chord'),(102.3,'coin Foley 102.3-110.7: bed holds, no event')]),
# ---------------- Part Two ----------------
('P2-S','P2A',0.00,6.43,'motif sting',5,'low organ D from the cut','DAWN fourth note decays under L39',[],'motif',
 'glassy synth (stage 2) over dark organ; bass clarinet doubles the low D',
 'Announces the dangerous Part: the DAWN figure\'s fourth note falls to E-flat, so the film\'s question wobbles.',
 [(3.96,'gap after the title: fourth note falls to E-flat')]),
('P2-A1','P2A',6.43,38.20,'risk',3,'one high harmonic over the card\'s decay','hard stop on "Researchers" (38.20), sub D fades',[],'new',
 'high violin harmonic on A, sub pulse, synth stage 2 MACHINE cell copied in canon, bass clarinet, sul ponticello tremolo; low D pedal throughout',
 'The takeoff loop made audible: a model copies a model (canon), the copy drifts out of tune, and the loop speeds past what anyone can check.',
 [(6.43,'"most dangerous stretch": one high harmonic, sub pulse'),(10.82,'"During the takeoff": MACHINE cell enters (stage 2)'),(15.62,'"The older model writes": second synth copies the cell one beat late'),(25.56,'"If its goals have drifted": the copy detunes, tape-warped, E-flat, Phrygian'),(33.47,'"Each generation arrives faster": cell in sixteenths, tremolo rises')]),
('P2-A2','P2A',38.20,58.10,'risk',2,'sub D left from the stop','stops dead on "elected." (58.10)',[],'new',
 'sub-bass D fading to room tone; HUMAN on cellos and organ; trombones and horns swell on B-flat over D',
 'The question turns from machines to people: the HUMAN phrase asks "whose intentions", and an unresolved B-flat under "nobody elected" is power without consent.',
 [(38.20,'"Researchers call a system misaligned": sub D fades to near silence'),(44.53,'"Even a model that does exactly": HUMAN on cellos, free time'),(50.25,'"People have never agreed": low brass B-flat over D, unresolved')]),
('P2-A3','P2A',63.58,85.60,'risk',2,'clean arpeggio enters on the second sentence','cut dead on "be." (85.60), no tail',[],'new',
 'synth stage 2 arpeggio, filter closed, low-middle register; sub D',
 'The watched machine: the same figure behaves differently "when the task looked real" (it detunes), and the cut on "never meant to be" is the loss of control; the rest of L41 lands on room tone.',
 [(63.58,'"behave well only while it\'s being tested": clean arpeggio'),(77.25,'"real": the arpeggio slips out of tune'),(85.60,'"be.": hard cut, 30 ms')]),
('P2-A4','P2A',127.56,209.57,'risk',3,'dry sub pulse after 9 s of silence','composed stop on "do." (209.57), L46 on room tone',[],'new',
 'sub pulse at 120, bass clarinet in gaps, low strings; from 169.04 RISK in basses with beating subs, sul ponticello tremolo, horns',
 'Reportage for a real event (investigative pace, no melody), then the dual-use list widens: one layer per threat, so the viewer feels the list grow.',
 [(127.56,'"At the end of November": dry sub pulse'),(141.76,'"Days later": pulse steadies, low strings'),(151.19,'"Then they told the operators": pulse doubles'),(169.04,'"Encryption is one case": RISK enters, the turn to the wider threat'),(179.69,'"mirror life": sul ponticello tremolo high'),(193.18,'"Drone swarms": horns, low'),(201.37,'"Persuasion": last layer, then the stop')]),
('P2-B1','P2B',1.36,32.14,'curious pulse',2,'enters on "useful template"','stops on "In December" (32.14): the real pause is heard as silence until the Pact',[],'new',
 'string quartet (Part Two B guest), horn chord, synth stage 2 with the filter half open, low D pedal still held, D Mixolydian',
 'The first remedy gets a brighter mode at once: the problem becomes solvable; when the narration describes a real pause, the music pauses too and stays out until the Pact is named.',
 [(1.36,'"useful template": brighter mode over the old D pedal'),(11.20,'"The labs had every reason": horn chord'),(23.83,'"The harder job": quartet takes the lead, then a composed stop')]),
('P2-B2','P2B',60.36,166.60,'curious pulse',3,'the bass moves for the first time on L49','thins to one held tone from 148.21, decays by 166.60',[],'new',
 'horns (DAWN rising on horn choir), string quartet, MACHINE cell on pizzicato in human time, sub; 84 BPM 4/4',
 'The Pact is heard as the first way out: the pedal lets go; the machine cell now plays at a human pace on plucked strings; the mechanism gets precise, clear figures.',
 [(60.36,'"What would make the takeoff safe": the bass moves (pedal lets go)'),(64.60,'"Pact.": DAWN rises on horns, peaks in the gap at 72.72'),(73.99,'"rests on verification": pizzicato MACHINE cell, quartet'),(87.79,'"If every advanced chip": texture change'),(112.58,'"The second requirement": horn chord, new figure'),(127.96,'"A lab can already prove": figure moves up a register'),(148.21,'"a longer list": thins to one held tone')]),
('P2-B3','P2B',210.50,296.99,'weight',3,'low strings from silence','deceptive cadence on "supposition", decays by 296.99',[],'new',
 'low strings, string quartet, horns from 239.47; 3/4, 84 BPM; D major, B minor at the end',
 'The domestic half is about people, so it is warm and in a human 3/4; Alaska opens it up; the build under "Suppose" lands on an unexpected minor chord, so the hope stays honest about how much must go right.',
 [(210.50,'"The domestic half": low strings, 3/4'),(222.19,'"intelligence curse": darker, cellos low'),(239.47,'"The package": horns enter, D major'),(256.64,'"An independent statistical agency": quartet alone, lighter'),(270.87,'"Since nineteen eighty-two, Alaska": wider, the lift'),(286.58,'"Suppose all of that": chorale builds'),(294.74,'"That\'s an enormous supposition": lands on B minor')]),
('P2-B4','P2B',303.27,312.417,'hold',1,'fades in on "within a few years"','with the coin Foley tail at the section end',[],'chunk of P2-B3',
 'held D chord, Lydian colour: violin harmonics and organ flute, no transients (COIN HOLD)',
 'Hope begins quietly under the coin as the film turns to the run that goes well; 8-12 dB under the coin, no event on its ring.',
 [(303.27,'"within a few years": bed fades in'),(304.7,'coin Foley 304.7-312.4: bed holds')]),
# ---------------- Part Three ----------------
('P3-S','P3A',0.00,5.77,'motif sting',5,'from the cut','decays under L65',[],'motif',
 'harp (Part Three guest) and synth stage 3 FM bell over organ, D Lydian',
 'The Mind opens in light: DAWN complete and bright for the first time.',
 [(3.32,'gap after the title: fourth note, an octave higher')]),
('P3-A1','P3A',5.77,55.69,'wonder',3,'floating pad under L65','thins to one note on "Alpöge", out by 55.69',[],'new',
 'free time: synth stage 3 wavetable pad, violin harmonics, low organ; FM bell notes in line gaps only',
 'Free time where the subject is open-ended mathematics; the music thins to a single note when the mathematician admits he is still absorbing the proof.',
 [(5.77,'"In the run this film follows": free-time pad'),(15.71,'"It has already started": a second, higher pad layer'),(36.34,'"The proof runs to": pad brightens'),(46.35,'"Five days later": second wave'),(51.69,'"Alpöge says": one held note')]),
('P3-A2','P3A',56.88,140.74,'wonder',3,'harp arpeggio from silence','composed decay on "depends on." (140.74)',[],'new',
 'harp arpeggio in 6/8 at 72, organ swell, strings; from 86.56 MACHINE cell softened into a stage 3 FM arpeggio, low-passed',
 'The tally of falling problems is felt (a note added each bar), then discovery machines work at a human pace: brisk curiosity, not threat.',
 [(56.88,'"Damon Binder": harp arpeggio, sparse'),(66.44,'"Since May": a note added each bar'),(69.75,'"fallen.": organ swell blooms'),(86.56,'"Most science": MACHINE cell in 6/8, the turn'),(115.79,'"In twenty twenty-nine come": glassy wavetable colour for quantum'),(130.75,'"Among the first results": thins')]),
('P3-A3','P3A',164.34,213.49,'wonder',3,'pad from nothing after the dry trial numbers','decays by the section end',[],'new',
 'synth stage 3 evolving wavetable pad, harp harmonics; cellos and horn from 192.76',
 'Inside a cell: wonder at a simulated body, then the only warm swell in the Mind on a person who walks again.',
 [(164.34,'"A virtual cell": pad and harp harmonics'),(173.33,'"about half": gentle rise'),(192.76,'"The brain gets a map": cellos enter'),(208.88,'"walk again": warm swell, strings and horn')]),
('P3-B1','P3B',4.04,59.58,'weight',3,'low strings after the death toll','thins under tuberculosis, decays into the gap',[],'new',
 'cellos and horn, low strings, harp; 6/8 felt slow; D major',
 'Medicine is human, so the warm colour leads; the swell lands on the children who reach school age, the moral centre of the story.',
 [(4.04,'"A single-dose cure": low strings'),(32.41,'"Gene drives": cellos'),(46.13,'"children reaching school age": swell; HUMAN on cellos in the gap'),(48.09,'"Tuberculosis follows": thins')]),
('P3-B2','P3B',72.57,114.17,'wonder',2,'very low, under "By twenty thirty, anyone"','decays by "century." (114.17); L79 dry',[],'new',
 'low strings and organ flute, faint synth stage 3 pad (AI care), one warm line on the cello section',
 'An AI doctor is machine help for a person, so both colours sit together, very low; one warm line for the fever at three in the morning.',
 [(72.57,'"By twenty thirty, anyone": low strings and cool pad together'),(86.17,'"three in the morning": one warm cello line'),(101.04,'"Sensors": high shimmer')]),
('P3-B3','P3B',142.85,234.14,'wonder',3,'warm chord opens on "months."','composed decay on "beat." (234.14)',[(154.60,178.60,'L81 heart-disease numbers told plainly')],'new',
 'strings and horn (relief); from 178.60 harp and low-passed stage 3 FM arpeggio, a light ostinato; held note 206.78-214.14',
 'Relief after an injustice told dry; then the run of firsts moves item to item; the tally thins to one held note and opens into a warm chord on "alive".',
 [(142.85,'"months.": warm chord opens (relief)'),(178.60,'"Around twenty thirty-two": light ostinato'),(184.54,'"Alzheimer\'s": next item, new figure'),(197.89,'"HIV": next item'),(206.78,'"Adding up those forecasts": one held note'),(214.14,'"alive,": the note opens into a warm chord'),(219.78,'"Global life expectancy": soft return')]),
('P3-B4','P3B',265.38,284.833,'hold',2,'enters under "Slowing human ageing"','the suspended chord ends with the coin tail at the section end',[],'new',
 'strings and horn bloom, then a suspended chord on strings and organ, no transients (COIN HOLD)',
 'Hope blooms on fifteen years of life, is held back by the caveat, and stays unresolved under the coin and "None of these cures arrives on its own"; the Engine card resolves it.',
 [(268.26,'"fifteen years of life": bloom'),(275.23,'after "twenty forty.": recedes to a suspended chord'),(276.2,'coin Foley 276.2-284.8: bed holds')]),
# ---------------- Part Four ----------------
('P4-S','P4',0.00,5.69,'motif sting',5,'from the cut','decays before L91',[],'motif',
 'tuba (Part Four guest), trombones, organ; one soft timpani note on the fourth note',
 'The Engine card resolves Part Three\'s suspended chord: the cures depend on the agreements, and the build-out is what comes next.',
 [(3.24,'gap after the title: fourth note resolves the suspension, timpani')]),
('P4-2','P4',40.25,60.66,'risk',2,'drone on "The early build-out is dirty"','composed decay to nothing on "large." (60.66)',[],'new',
 'RISK in basses with beating subs, tuba low, no pulse',
 'The dirty bet: a grinding drone for the cost of the race, gone before "the carbon stays in the air for centuries" so that claim lands alone.',
 [(40.25,'"dirty": RISK drone'),(51.49,'"The bet is that": drone thickens')]),
('P4-3','P4',71.74,135.67,'momentum',4,'bright bed on the turn "In this version"','releases on "shift." (135.67)',[],'new',
 'sunrise bed: horns, strings, violin harmonics, D Lydian, no pulse (under the panel Foley); then stage 4 sequence in 5/4, tuba, trombones, D Mixolydian',
 'The turn gets its colour at once, the panel explode is the feature, and the momentum starts with the facts of the clean build.',
 [(71.74,'"In this version the clean build-out": sunrise bed, no pulse'),(76.5,'panel Foley 76.5-86.6: bed holds still'),(86.64,'"The world\'s solar fleet passed": sequence and tuba (the answer)'),(99.80,'"once robots": lift to A, denser'),(120.24,'"Cheap sodium batteries": strings take over, back to D')]),
('P4-4','P4',136.89,188.27,'momentum',4,'sequence stalls on a held note','decays into the gap after "supergrids." (188.27)',[],'new',
 'stage 4 sequence held on one note, then full: sequence, tuba, trombones, strings; timpani none',
 'The grid is the slow part: the drive stalls, then kicks in when superintelligence goes after the slow parts.',
 [(136.89,'"The grid costs": sequence stalls on one note'),(159.37,'"Superintelligence goes after the slow parts": drive kicks in'),(180.82,'"Robots string the lines": full')]),
('P4-5','P4',206.52,235.03,'curious pulse',2,'muffled sequence on "Light"','decays on "heat." (235.03)',[],'new',
 'synth stage 4 sequence behind a resonant low-pass filter that slowly opens; sub',
 'Efficiency made audible: light replacing copper sounds like a dull signal turning bright.',
 [(206.52,'"Light replaces copper": muffled sequence'),(215.03,'filter half open'),(225.71,'"Further out": filter fully open, then thins')]),
('P4-6','P4',236.97,276.30,'wonder',4,'low organ and strings on "Fusion"','decays by the section end',[],'new',
 'low organ, strings, horns, faint stage 4 granular shimmer; timpani on the peak',
 'Elemental awe for fusion, peaking where the physics is settled.',
 [(236.97,'"Fusion": low organ and strings'),(252.16,'"AI already steers plasma": granular shimmer'),(268.43,'"settles the physics": peak, timpani'),(270.10,'"By twenty forty": recedes')]),
# ---------------- Part Five ----------------
('P5-S','P5',0.00,5.93,'motif sting',5,'from the cut','stops before L105',[],'motif',
 'vibraphone, motor off (Part Five guest), doubled by the stage 4 sequence',
 'DAWN in diminution, repeated as an ostinato: the motif becomes a machine part.',
 [(3.48,'gap after the title: the figure repeats as a loop')]),
('P5-1','P5',36.85,78.75,'momentum',4,'one sequence voice on "What those zones build"','resolves warm on "owning." and stops before "Even in the runs"',[],'new',
 'stage 4 sequence, vibraphone, spiccato low strings in canon (1, 2, 4 voices); one anvil hit in the gap at 69.47; warm strings at the end; 120 BPM 4/4',
 'Self-replication felt: each copy is a new voice entering a bar later; it ends warm on a family that can own a home.',
 [(36.85,'"more factories": one voice'),(42.69,'"copy of itself": vibraphone copies it a bar later'),(51.02,'"The copy then does the same": four voices'),(69.47,'gap after "a year.": anvil'),(69.51,'"housing": warm strings')]),
('P5-2','P5',109.88,158.54,'momentum',3,'low brass after the dry hard years','stops before "The Pact watches them" (158.54)',[],'new',
 'trombones, tuba, stage 4 sequence low, anvil in gaps only, low strings',
 'Heat and power for heavy industry, stopping so the nerve-agent warning lands dry.',
 [(109.88,'"Heavy industry": low brass'),(124.94,'"A newer process": sequence enters'),(140.19,'"What held these processes": fuller'),(154.67,'"Chemical plants": thins')]),
('P5-3','P5',206.57,262.26,'curious pulse',2,'light sequence on "Robots lay"','crossfades into the Moon at 264.04',[],'new',
 'light stage 4 sequence and vibraphone, pizzicato, high violin harmonics',
 'A montage of plenty moves item to item without weight.',
 [(206.57,'"high-speed rail": light pulse'),(215.49,'"Old phones": new figure'),(226.61,'"Food changes too": warmer colour'),(243.53,'"Meat grown from animal cells": thins to vibraphone and harmonics')]),
('P5-4','P5',264.04,316.55,'wonder',4,'free time, horn','decays by the section end',[],'new',
 'free time: horn (DAWN for space), strings, organ; stage 4 sequence softly from 283.02; D Lydian',
 'Frontier wonder: the Moon as a place where machines and people build.',
 [(264.04,'"Artemis II": horn, free time'),(283.02,'"those bases start an industry": soft sequence'),(295.00,'"electromagnetic launchers": swell'),(302.07,'"Reusable tugs": recedes')]),
# ---------------- Part Six ----------------
('P6-S','P6',0.00,5.69,'motif sting',5,'from the cut','decays under L123',[],'motif',
 'alto flute (Part Six guest) over low organ, D Aeolian',
 'The Home opens with the DAWN figure inverted (falling): the planet is the fragile, human thing.',
 [(3.24,'gap after the title: falling fourth note')]),
('P6-1','P6',5.69,68.59,'weight',2,'sparse low strings under L123','out on "Anyone" (68.59)',[(16.58,23.74,'the 1.5 degree line told plainly')],'new',
 'low strings, alto flute in gaps, faint stage 4 granular haze; 3/4 at 66, D Aeolian; cellos from 53.02',
 'Gravity for the planet; the music follows the emissions path (denser as they rise, thinner as they fall), then turns to the people heat endangers and stops so "in danger within hours" lands alone.',
 [(23.74,'after "above it.": re-enters with one low note (the line is crossed)'),(32.27,'"emissions keep rising": denser'),(40.51,'"They level off": thinner, line descends'),(53.02,'"Most of the danger": cellos')]),
('P6-2','P6',119.10,174.09,'risk',2,'suspended chord on "The hardest decision"','left unresolved, decays in the gap',[],'new',
 'suspended chord on strings and organ, violin-harmonic haze, alto flute; no pulse',
 'Moral ambiguity: the chord never resolves while cooling the planet is weighed; the haze sounds where the narration describes it.',
 [(119.10,'"The hardest decision": suspended chord'),(130.54,'"Mount Pinatubo": colder'),(139.72,'"haze": violin-harmonic haze'),(168.17,'"It runs under the Pact": eases, still unresolved')]),
('P6-3','P6',194.90,258.60,'weight',3,'patient pulse on "Rain absorbs"','lands on "attempt it." (258.60), decays by the section end',[],'new',
 'low strings, alto flute, pizzicato droplets, stage 4 granular shimmer at 212.76; warm strings and horns from 222.15',
 'The planet\'s own slow cleaning is patient; grinding rock opens the texture; the carbon peak resolves the harmony, the turning point of the climate story.',
 [(194.90,'"Rain absorbs carbon dioxide": patient pulse'),(198.52,'"falls on rocks": pizzicato droplets'),(212.76,'"Grind the same rock": granular shimmer'),(222.15,'"In the simulation": warm strings'),(229.47,'"fifty-five": resolves to D major'),(240.12,'"grinding and spreading": low sequence returns'),(248.20,'"That is an industry": warm build to the end')]),
# ---------------- Ending ----------------
('P7-1','P7',3.50,43.79,'risk',2,'degraded synth after the silent card','out before "digital dictatorship" (43.79)',[],'reuse',
 'edit of P2-A1 drift (tape-warped cell) over P2-A4 RISK; no new generation',
 'The bad runs rhyme with the takeoff danger: the degraded machine voice returns alone, capability without agreement.',
 [(3.50,'"The runs that went badly": degraded cell'),(27.93,'"A few megacorporations": RISK low')]),
('P7-2','P7',116.64,194.81,'wonder',4,'tender low strings on "Every child", after the plainly spoken call to action','decays into the gap before L145',[],'new',
 'low strings and organ; from 137.35 wide strings, horns, warm synth (stage 5 colour, not yet in unison); timpani at the largest swell',
 'Warmth for tutors and elders, then the film\'s widest wonder: the largest arrangement of the score lands on another world\'s continents, oceans and clouds.',
 [(116.64,'"Every child can have": tender'),(137.35,'"Researchers are already using AI": opens wide'),(147.22,'"On the far side of the Moon": horns'),(163.43,'"Further out, the Sun": build'),(180.75,'"continents, oceans and clouds": largest swell, timpani'),(188.08,'"By twenty forty, probes": recedes')]),
('P7-3','P7',196.65,248.167,'ending',4,'CROSSING reprise on L145','thinned under the coin, resolves on "us." (245.71), silent at the cut to COIN-END (248.167)',[],'new',
 'solo cello and stage 5 warm synth (CROSSING reprise), open strings, soft organ, HUMAN on cellos with the warm synth in unison; OPEN_score_v3 passage 229.63-238.45; held D chord under the coin',
 'The second crossover keeps the cello: machine and human voices settle into one chord; the ending lands on the opener\'s own music, peaks on "We are still the ones deciding", and thins under the coin to resolve warmly on the last words.',
 [(196.65,'"machines pass people in physical work too": CROSSING, the synth does not overtake'),(202.56,'"closes.": one chord'),(214.39,'"I made this film": lead-in, HUMAN on cellos'),(221.02,'"In the version that goes well": warmer'),(229.63,'"The people whose work": OPEN_score_v3 run-up (the hit cut out)'),(234.08,'"We are still the ones deciding": the run-up\'s peak'),(238.45,'"and the coin is still in the air": thinned held chord, 8-12 dB under the coin Foley (238.6-248.1), no event on its hits'),(245.71,'"us.": the chord settles on D, no attack')]),
]
W = {s: [w for _, ws in v[0] for w in ws] for s, v in SECTIONS.items()}
LN = {s: [(k, ws[0][1], ws[-1][2]) for k, ws in v[0]] for s, v in SECTIONS.items()}
def first(s, t, e=1e9): return ' '.join(w for w, a, b in [x for x in W[s] if t - 0.005 <= x[1] < e - 0.01][:6]) or '(Part card)'
def last(s, t, b0=-1): return ' '.join(w for w, a, b in [x for x in W[s] if b0 < x[1] and x[2] <= t + 0.005][-6:]) or '(Part card)'
def lines(s, a, b):
    ks = [k for k, x, y in LN[s] if y > a + 0.3 and x < b - 0.3]
    return (ks[0] + ('-' + ks[-1] if len(ks) > 1 else '')) if ks else 'card'
bounds = {s: set([round(w[1], 2) for w in W[s]] + [round(w[2], 2) for w in W[s]] + [0.0, round(LEN[s], 2)]) for s in W}
FOLEY = {(s, round(a, 2)) for s, v in THIN.items() for a, b in v}
err, rows = [], []
for c in C:
    cid, s, a, b, fam, lv, fi, fo, dr, src, ins, msg, sy = c
    for x in [a, b] + [v for d in dr for v in d[:2]] + [t for t, _ in sy]:
        if round(x, 2) not in bounds[s] and (s, round(x, 2)) not in FOLEY: err.append((cid, 'unsnapped', x))
    for wa, wb in NONE.get(s, []):
        if a < wb and b > wa: err.append((cid, 'music in a no-music window', wa))
    for wa, wb in THIN.get(s, []):
        if a < wb and b > wa and 'Foley' not in ' '.join(w for _, w in sy): err.append((cid, 'overlaps a Foley window without a thin-bed note', wa, wb))
    sync = '; '.join(f'{t:.2f} {w}' for t, w in sy)
    rows.append(dict(cue_id=cid, section=s, start_s=f'{a:.2f}', end_s=f'{b:.2f}', first_words=first(s, a, b), last_words=last(s, b, a - 0.005), lines=lines(s, a, b),
        family=fam, intensity=lv, **{'in': fi, 'out': fo}, dropouts='; '.join(f'{x:.2f}-{y:.2f}: {r}' for x, y, r in dr),
        notes=f'source: {src}. sync: {sync}', instruments=ins, message=msg))
print('ERRORS', err)
with open(R + 'music/spotting_v2.csv', 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
# coverage (net of drop-outs), per Part; OPENING keeps its score (about 43 s, as v1), COIN-END none
def net(c): return c[3] - c[2] - sum(y - x for x, y, _ in c[8])
OPEN_MUSIC, LEN_OPEN, LEN_COIN = 43.0, 48.96, 14.25
parts = {}
for c in C: p = PART[c[1]]; parts.setdefault(p, [0.0, 0]); parts[p][0] += net(c); parts[p][1] += 1
plen = {}
for s in ORDER: plen[PART[s]] = plen.get(PART[s], 0) + LEN[s]
plen['Part One'] += LEN_OPEN; parts['Part One'][0] += OPEN_MUSIC; plen['Ending'] += LEN_COIN
tot = sum(plen.values()); mus = sum(v[0] for v in parts.values())
for p in plen: print(f'{p:10s} cues {parts[p][1]:2d} len {plen[p]:7.1f} music {parts[p][0]:6.1f} {100*parts[p][0]/plen[p]:5.1f}%')
print(f'film {tot:.1f} s, music {mus:.1f} s = {100*mus/tot:.1f}%')
# generation: new cues = net placed length + 1 bar head + 2 bars tail (about 6 s) + 1 bar handle per sync turn (about 2 s)
gen = sum(net(c) + 6 + 2 * len(c[12]) for c in C if c[9] == 'new') + sum(net(c) + 2 for c in C if c[9].startswith('chunk'))
print('generations for cues', sum(1 for c in C if c[9] == 'new'), 'generate (s)', round(gen), 'min', round(gen / 60, 1))
print('motif stings', sum(1 for c in C if c[9] == 'motif'), 'reuse', sum(1 for c in C if c[9] == 'reuse'))
if len(sys.argv) > 1:
    o = []
    for p in ['Part One','Part Two','Part Three','Part Four','Part Five','Part Six','Ending']:
        o += [f'### {p}', '', '| Cue | Section | Start-end (s) | Words | Family | Instruments | For the message | Sync points | In / out |', '|---|---|---|---|---|---|---|---|---|']
        for c, r in zip(C, rows):
            if PART[c[1]] != p: continue
            sy = '; '.join(f'{t:.2f} {w}' for t, w in c[12])
            dr = (' Drop-out ' + r['dropouts'] + '.') if r['dropouts'] else ''
            o.append(f"| {c[0]} | {c[1]} | {c[2]:.2f}-{c[3]:.2f} | \"{r['first_words']} ... {r['last_words']}\" ({r['lines']}) | {c[4]} {c[5]} | {c[10]} | {c[11]}{dr} | {sy} | {c[6]} / {c[7]} |")
        o.append('')
    open(sys.argv[1], 'w').write('\n'.join(o))
