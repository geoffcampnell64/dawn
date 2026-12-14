plan = {e['n']: e for e in json.load(open(os.path.join(ROOT, 'review/charts/sparkle_plan.json')))}
idx = {e['n']: e for e in json.load(open(os.path.join(ROOT, 'review/charts/index.json')))}
built = sorted(os.listdir(os.path.join(ROOT, 'review/charts/built')))
notes = open(os.path.join(ROOT, 'review/charts/sparkle_build_notes.md')).read()
def note(n):
    for ln in notes.split('\n'):
        if ln.startswith(f'| #{n} ') or ln.startswith(f'| {n} ') or ln.startswith(f'- #{n} ') or ln.startswith(f'- **#{n}'):
            return _re.sub(r'[*`|]', '', ln).strip()
    return ''
import re as _re
h = '<p class="lede">Two things need your word: the languages key (the narration says "more than 4 in 10"; Glottolog\'s count is about 6 in 10, so the map lights more than half gold), and whether the subtle ones (#110 night lights, #17, #46 mosquitoes) should be stronger.</p>'
h += choice('q112', 'Languages: how to square the narrated "more than 4 in 10" with the gold dots?', ['Light only the most endangered levels so it matches about 4 in 10 (recommended)', 'Keep all endangered gold, show the 6 in 10 key', 'Keep all endangered gold, no key'])
S.append(('asks', 'Two questions', h))
h = ''
for f in built:
    m = _re.match(r'(\d{3})_', f)
    if not m: continue
    n = int(m.group(1)); cur = idx.get(n)
    if not cur: continue
    a = put('review/charts/current/' + cur['file'], 'c_' + cur['file']); b = put('review/charts/built/' + f, 'b_' + f)
    extra = ' (an extra frame)' if f.count('_') > 2 and not f.endswith(cur['file'].split('_', 1)[1]) else ''
    h += f'<div class="pair"><p class="ptitle"><b>#{n}</b> {E(cur["chart"])} <span class="small">{E(cur["section"])}{E(extra)}</span></p><p class="small">{E(note(n))}</p><div class="two">{fig(a, "Now")}{fig(b, "Built")}</div>{choice("k" + f[:-4], "OK?", ["Yes", "Another pass (say how)"])}</div>'
S.append(('built', 'All built charts', h))
