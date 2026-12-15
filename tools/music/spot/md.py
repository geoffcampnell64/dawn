import json
d = json.load(open('summary.json')); C, cov, parts, LEN = d['C'], d['cov'], d['parts'], d['LEN']
PART = {'SECTION-A':'Part One','SECTION-B':'Part One','SECTION-C':'Part One','P2A':'Part Two','P2B':'Part Two','P3A':'Part Three','P3B':'Part Three','P4':'Part Four','P5':'Part Five','P6':'Part Six','P7':'Ending'}
TITLE = {'Part One':'Part One: The Two Crossovers (OPENING keeps its score; Sections A, B, C)','Part Two':'Part Two: The Takeoff and the Pact','Part Three':'Part Three: The Mind',
 'Part Four':'Part Four: The Engine','Part Five':'Part Five: The Hands','Part Six':'Part Six: The Home','Ending':'The Ending (P7; COIN-END has no music)'}
SIL = {
 'Part One':['Section A, L7 (0:46-1:11): "Machines will overtake people at thinking work first, and quickly."','Section B, L19 (0:00-0:40): "This film is a scenario." Voice alone after the crescendo.','Section C, L35 (1:24-end): the odds of disaster, one in ten to one in four, then the coin.'],
 'Part Two':['P2A, L41 (0:59-1:58): the ways it goes wrong; "lost control nearly half the time".','P2A, L46 (3:30-end): machines that choose to kill.','P2B, L47 (0:00-0:58): the pause template, told plainly; music returns when the Pact is named.','P2B, L55 (2:47-3:28): "Almost none of this exists yet."','P2B, L61 (4:46-end): "That\'s an enormous supposition", then the coin.'],
 'Part Three':['P3A, L71-L73 (2:22-end): drug-trial numbers and the brain map.','P3B, L75 first sentence: "Malaria kills around six hundred thousand people a year."','P3B, L79-L81 (1:55-2:57): women\'s health and heart disease death tolls.','P3B, L87-L88 (3:56-end): ageing, and "None of these cures arrives on its own", then the coin.'],
 'Part Four':['L91-L93 (0:05-1:09): power is the limit; "the early build-out is dirty".','L95 start through the solar panel explode (1:11-1:27): the Foley carries the turn.','L99 (3:09-3:55): four and a half thousand times the computing.'],
 'Part Five':['L105 (0:05-0:35): five years of permits.','L109 (1:20-1:48): the hard years for people who work for a living.','L111 last sentence and L113 (2:38-3:25): a plant that can make a nerve agent; the price of water.'],
 'Part Six':['L125-L127 (0:53-1:57): heat the body cannot survive; the Gulf Stream; then the first fixes.'],
 'Ending':['L135-L139 (0:03-1:35): the failures, the digital dictatorship and the call to action, all in the plain voice.','L147 from "None of it is guaranteed" (3:57-end): the coin Foley only.']}
def mmss(t): m, s = divmod(int(t), 60); return f'{m}:{s:02d}'
o = ['# Music spotting map v1 (15 Dec 2026)', '',
 'Timed to the re-paced narration (vo/<P>/lines.json, words.json). Times are section-local, as m:ss. Full detail, with exact seconds, fades and drop-outs: music/spotting_v1.csv.', '',
 'How to read it: a cue is one piece of music for one passage. "Dry" means the voice alone on room tone. The Foley windows from docs/music_strategy/brief.md are kept clear: no cue sounds inside any of them.', '']
for p in ['Part One','Part Two','Part Three','Part Four','Part Five','Part Six','Ending']:
    o += [f'## {TITLE[p]}', '', '| Cue | Section | Time | What is said | Mood | What the music does |', '|---|---|---|---|---|---|']
    for c in C:
        if PART[c[1]] != p: continue
        dr = ''.join(f' Drops out {mmss(x)}-{mmss(y)}.' for x, y, _ in c[8])
        o.append(f'| {c[0]} | {c[1]} | {mmss(c[2])}-{mmss(c[3])} | {c[9]} | {c[4]} | {c[10]}{dr} |')
    o += ['', 'Dry on purpose: ' + ' '.join(SIL[p]), '']
o += ['## Totals', '', '| Part | Cues | Length | Music | Coverage |', '|---|---|---|---|---|']
tl = tm = tn = 0
for p, (l, m, n) in parts.items():
    tl += l; tm += m; tn += n
    o.append(f'| {p} | {n} | {mmss(l)} | {mmss(m)} | {100*m/l:.0f}% |')
o.append(f'| **Film** | **{tn}** | **{mmss(tl)}** | **{mmss(tm)}** | **{100*tm/tl:.0f}%** |')
o += ['', f'- New cues: {len(C)} (24 cues and 6 Part-card stings).',
 f'- Music to generate: {d["gen"]/60:.1f} minutes ({d["gen"]:.0f} s, the sum of cue lengths including crossfade overlaps and drop-outs). This sets the credit budget. The ending cue reuses a passage of OPEN_score_v3, so its last few seconds need no new music.',
 f'- New music actually heard: {sum(cov.values())/60:.1f} minutes, {100*sum(cov.values())/d["tot"]:.0f}% of the film. With the opener\'s score (about 43 s, an estimate) it is {100*tm/tl:.0f}%, inside the 55-65% target.',
 '- Part One counts the OPENING (49 s, already scored) and the Ending counts COIN-END (14 s, no music).', '',
 '## Choices to check', '',
 '- The ending: the strategy says the last cue stays open through "the coin is still in the air". Geoff\'s Foley window (P7 from 3:57) now wins, so the cue resolves on "We are still the ones deciding what comes next." and the last two sentences play over the coin Foley alone.',
 '- Which passage of OPEN_score_v3 the ending lands on is still open. Suggestion: the motif build before the title hit, without the hit, placed on "The people whose work the machines take over" (3:49).',
 '- Part Four leaves the turn to solar ("In this version the clean build-out comes fast") to the panel explode; the music starts after it, at 1:27.',
 '- Part Six runs the fullest (72%), as the weight Part. Part Four is the leanest (54%).', '']
open('/home/user/Dawn/docs/music_spotting_v1.md', 'w').write('\n'.join(o))
print('\n'.join(o)[-2200:])
