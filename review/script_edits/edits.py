import json, re, html
NUMW=set('one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion trillion half quarter percent'.split())
BAN=[r'\bnot\b[^.]{0,40}\bbut\b', r'this matters', r'—', r'\bdelve', r'load-bearing', r'quietly', r'the shape of', r'serves as', r'this (month|year)|last (month|year)']
def check(t):
    sents=[s for s in re.split(r'(?<=[.?!])\s+', t.strip()) if s]
    out=[]
    for s in sents:
        w=len(s.split()); toks=[re.sub(r'[^a-z]','',x.lower()) for x in s.split()]
        n=0; prev=False
        for x in toks:
            isn = x in NUMW or re.fullmatch(r'(19|20)\d\d', x or '') is not None
            if isn and not prev: n+=1
            prev=isn
        digits=bool(re.search(r'\d', re.sub(r'\b(19|20)\d\d\b','',s)))
        bans=[b for b in BAN if re.search(b, s, re.I)]
        out.append({'s':s,'words':w,'nums':n,'ok': w<=35 and n<=2 and not digits and not bans,'bans':bans,'digits':digits})
    return out
E=[
 {'id':'E1','where':'NEW line after L1 (cold open), before L3','status':'Recommended: B','why':"Family: put the why up front, like a thesis. Viewers: the first minute drains by 0:45. It also plants the leverage idea Part Seven pays off.",
  'current':"(nothing: L1 ends “…This film is about the version that goes well, and what it would take to get there.”)",
  'options':[('A · short: stakes + window (≈9 s)',"Those odds are set by choices made over the next few years. Most of them have to be made before 2030, while the economy still depends on ordinary people's work."),
             ('B · roadmap + window (≈16 s)',"It starts with how fast this is happening and why the next few years carry most of the danger. Then it follows the agreements that could keep it safe, and what gets built once they hold. Those agreements have to be in place before 2030, while the economy still depends on ordinary people's work."),
             ('C · roadmap only (≈11 s)',"It starts with how fast this is happening and why the next few years carry most of the danger. Then it follows the agreements that could make it go well, and the world they would build by 2040."),
             ('D · direct, leans on the coin (≈10 s)',"Most of the choices that decide which way it lands will be made before 2030. They will be made by governments, by a handful of companies, and by the people who vote for one and work for the other.")],
  'cost':'1 new ElevenLabs line (with the L3 re-record).'},
 {'id':'E2','where':'L3 (cold open)','status':'Required: re-record only','why':'The audio in the film is an old, longer take. It says the 3.5 billion / 40 hours / 8 trillion figures that L5 repeats 15 s later. The script text is already right.',
  'current':"In an ordinary week, most of the world's adults go to work.",'options':[('Keep text, re-record',"In an ordinary week, most of the world's adults go to work.")],'cost':'1 short ElevenLabs line; opening re-timed.'},
 {'id':'E3','where':'L19 + L21 (method, ≈80 s now)','status':'Recommended: M2','why':"Viewers mark 3:30–5:10 as a likely exit. Keeps: scenario, timing assumption, “if it slips”, the simulation, forecast vs simulation, the marks. Drops: the Anthropic economists' odds (a third odds figure; more Anthropic sourcing), the list of what the model covers (moves to screen), and repeated years.",
  'current':"L19: This film is a scenario, built on one assumption about timing. In 2027 there is an automated AI researcher: an AI that can do the work of the best people in the field. By 2028 or 2029 it has become a superintelligence, far more capable than the best people at almost every kind of thinking work. That first step follows AI 2027, a detailed scenario from the forecasters at the AI Futures Project, in which AI research is automated within that year. In December 2026, economists at Anthropic put better than even odds on AI being far more capable than the best humans at most thinking work by the end of 2028, unless progress is deliberately slowed. If the dates slip, most of what follows still happens, only later.\nL21: From that starting point I built a simulation of the years to 2040. I ran each set of policy choices ten thousand times, with different random shocks each time. The simulation covers computing power, electricity, robots, factories and emissions. Dates for science, medicine and space come from expert forecasts read against this timeline. This film follows one typical run among the ones that go well. We'll come back to the runs that go badly. On screen, every number from the simulation carries this mark.",
  'options':[('M1 · light trim (≈ −20 s), two lines kept',"This film is a scenario built on one assumption about timing. In 2027 there is an automated AI researcher, an AI that can do the work of the best people in the field. Within a year or two it becomes a superintelligence, far more capable than the best people at almost every kind of thinking work. That first step follows AI 2027, a detailed scenario from the forecasters at the AI Futures Project. If the dates slip, most of what follows still happens, only later. From there I built a simulation of the years to 2040, and ran each set of policy choices ten thousand times with different random shocks. Dates for science, medicine and space come from expert forecasts read against this timeline. This film follows one typical run among those that go well, and we'll come back to the runs that go badly. On screen, numbers from the simulation carry this mark, and expert forecasts carry this one."),
             ('M2 · firm trim (≈ −40 s), one line',"This film is a scenario. It assumes that in 2027 an AI can do the work of the best researchers, and that within a year or two it becomes a superintelligence. That timing follows AI 2027, a scenario from the AI Futures Project, and if it slips, most of what follows still happens later. I built a simulation of the years to 2040, ran each set of policy choices ten thousand times, and follow one typical run that goes well. Dates for science, medicine and space come from expert forecasts. On screen, the simulation's numbers carry this mark and the forecasts carry this one."),
             ('M3 · minimal (≈ −55 s), risky',"This film is a scenario built on one assumption: that AI research is automated in 2027, as in the AI 2027 scenario, and superintelligence follows within a year or two. The numbers on screen come from a simulation I ran ten thousand times, or from expert forecasts, and each is marked.")],
  'cost':'Re-record L19/L21 (or one merged line); picture simplified (one fan of runs; the two marks shown as they are named).'},
 {'id':'E4','where':'L27 (Part One)','status':'Check by ear','why':'The script says “…far more than an hour of ours.” The recording\'s word timings read “hours”. If the audio really says “hours”, re-record.',
  'current':"Once these systems think better than we do, an hour of their work is worth far more than an hour of ours.",'options':[('Keep text; re-record only if it says “hours”',"Once these systems think better than we do, an hour of their work is worth far more than an hour of ours.")],'cost':'Possibly 1 line.'},
 {'id':'E5','where':'NEW mantra callback, end of Part Three (after L87, before the Part Four card)','status':'Recommended: a','why':'Approved mantra: mostly visual (the coin at the chapter cards) plus at most two spoken callbacks where the “before 2030” thread goes silent (story editor: quiet for about 23 min).',
  'current':'(nothing)','options':[('a',"Every one of these dates assumes the takeoff went safely. In this version it did, because the agreements were in place before 2030."),
             ('b',"None of these cures arrives on its own. They come in the runs where the agreements were made before 2030.")],'cost':'1 new line.'},
 {'id':'E6','where':'NEW mantra callback, end of Part Five (after L119, before the Part Six card)','status':'Recommended: b','why':'The second callback. Option b also ties to L135 (megacorporations own the zones, fleets and Moon) and to L137 (leverage).',
  'current':'(nothing)','options':[('a',"All of this building happens in the runs where the agreements made before 2030 held."),
             ('b',"Who owns these zones, fleets and launchers was settled earlier, in the years before 2030, while ordinary people still had leverage.")],'cost':'1 new line.'},
 {'id':'E7','where':'L109 (the hard years), optional','status':'Optional: needs a fact check against the simulation','why':'Story editor: the dividend scene is the weakest beat. Policy viewer: no amounts or mechanism. One factual sentence on how the dividend keeps pace. The automatic steps are already shown in Part Two B.',
  'current':"…This is when the domestic half of the Pact is tested, because the dividend and the job guarantee have to grow as fast as the jobs disappear.",
  'options':[('Add one sentence at the end',"In the runs that go well, the dividend rises in automatic steps each time machines take over a further share of paid work, so no new vote is needed.")],'cost':'1 line re-recorded (L109 with the sentence added).'},
]
for e in E:
    e['opts']=[{'label':l,'text':t,'check':check(t)} for l,t in e['options']]
json.dump(E,open('edits.json','w'),indent=1,ensure_ascii=False)
for e in E:
    for o in e['opts']:
        bad=[c for c in o['check'] if not c['ok']]
        print(e['id'],o['label'][:20],'PASS' if not bad else 'FAIL', [ (c['words'],c['nums'],c['bans'],c['digits'],c['s'][:50]) for c in bad])
