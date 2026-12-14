import json, sys
sys.path.insert(0,'.')
from edits import check
O=[
 ("T1 · Coin bookend (≈11 s)","Echoes the film's last line, “the coin is still in the air”, so the motif opens and closes the film. Short, direct, ends on the deadline.",
  "The coin is already in the air. This film follows one path where it lands well, and shows you the few agreements that make that path possible. Most of them have to be made before 2030, while your work still keeps the economy running."),
 ("T2 · Question + payoff tease (≈15 s)","A YouTube-style open loop: ask the question, promise the payoff with concrete images viewers will want to see, then land the deadline.",
  "So what would that take? In this film you'll see one simulated path to 2040 where it goes well, with diseases cured, cheap clean power and robots building the world's factories. You'll also see the agreements that make it possible, and why most of them have to be in place before 2030."),
 ("T3 · Stakes for one child (≈14 s)","Leads with a human payoff from the ending (L147), so the promise is personal, then the deadline.",
  "In the next few years, a handful of decisions will set those odds. Get them right, and a child born in the poorest parts of the world can expect a far longer life than their parents. This film follows that version and the agreements that have to be in place before 2030."),
 ("T4 · Spoken roadmap (≈13 s)","The thesis as a plain roadmap, written to be said aloud, with short beats a viewer can follow, then the deadline.",
  "Here's where this goes. First, how fast it's happening and why the next few years are the dangerous part. Then the agreements that could keep it safe, and the world that gets built once they hold. Most of those agreements have to be in place before 2030."),
 ("T5 · Coin + roadmap (recommended, ≈16 s)","Combines T1's hook with T4's roadmap, so viewers get the motif, a map of the film and the deadline in about 16 seconds.",
  "The coin is already in the air. This film follows one path where it lands well. First, how fast it's happening and why the next few years are the dangerous part. Then the agreements that could keep it safe, and the world that gets built once they hold. Most of them have to be in place before 2030."),
]
out=[{'label':l,'note':n,'text':t,'check':check(t)} for l,n,t in O]
json.dump(out,open('thesis_v2.json','w'),indent=1,ensure_ascii=False)
for o in out: print(o['label'][:28], 'PASS' if all(c['ok'] for c in o['check']) else 'FAIL', [(c['words'],c['nums']) for c in o['check']])
