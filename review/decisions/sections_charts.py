# Sections of the chart-look page (exec'd by build_charts.py)
import re as _re
plan = json.load(open(os.path.join(ROOT, 'review/charts/sparkle_plan.json')))
by = {e['n']: e for e in plan}
idx = {e['n']: e for e in json.load(open(os.path.join(ROOT, 'review/charts/index.json')))}
md = open(os.path.join(ROOT, 'review/charts/sparkle_plan.md')).read()
fam = md[md.index('**Shared by every chart'):md.index('## All 118 charts')]
def mdh(t):  # tiny markdown -> html for the family rules
    t = E(t); t = _re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    out = []
    for ln in t.split('\n'):
        if ln.startswith('- '): out.append(f'<li>{ln[2:]}</li>')
        elif ln.strip(): out.append(f'<p>{ln}</p>')
    return ''.join(out).replace('</p><li>', '</p><ul><li>').replace('</li><p>', '</li></ul><p>') + ('</ul>' if out and out[-1].startswith('<li>') else '')
def f(n): return idx[n]['file']
OK = ['Yes', 'No, keep it as it is now', 'Change it (say how)']

h = '<p class="lede">You picked out the solar panel, the robot gradient, the stone bars and the CO₂ curve over the photo. Of the 118 charts, 79 already have a material of their own like that; 39 are plain lines, bars or colours. These are the rules all of them share, and what may vary.</p>'
h += f'<div class="item">{mdh(fam)}</div>'
S.append(('family', 'The chart family', h))

h = '<p class="lede">The six you gave notes on, now and as built. Seawater, minerals and the CO₂ haze are the second pass.</p>'
for n, extra in [(76, '076_P4_Charts_end.jpg'), (92, None), (93, None), (99, None), (108, None), (112, None)]:
    a = put('review/charts/current/' + f(n), 'c_' + f(n)); b = put('review/charts/fixed/' + (extra or f(n)), 'x_' + (extra or f(n)))
    h += f'<div class="pair"><p class="ptitle"><b>#{n}</b> {E(idx[n]["chart"])}</p><div class="two">{fig(a, "Now")}{fig(b, "New")}</div>{choice("a" + str(n), "Use the new look?", OK)}</div>'
S.append(('approved', 'Your six, built', h))

protos = [e for e in plan if e.get('prototype')]
h = f'<p class="lede">{len(protos)} plain charts built as prototypes, to the solar panel\'s standard. Stills at half size; each material moves slowly in the film.</p>'
for e in protos:
    n = e['n']; a = put('review/charts/current/' + f(n), 'c_' + f(n)); b = put(e['prototype'] if e['prototype'].startswith('review/') else 'review/charts/' + e['prototype'], 'p_' + os.path.basename(e['prototype']))
    h += f'<div class="pair"><p class="ptitle"><b>#{n}</b> {E(e["chart"])} <span class="small">{E(e["section"])}</span></p><p class="small">{E(e["proposal"] or "")}</p><div class="two">{fig(a, "Now")}{fig(b, "Prototype")}</div>{choice("p" + str(n), "Use it?", OK)}</div>'
S.append(('protos', 'Prototypes', h))

rest = [e for e in plan if e['class'] == 'B' and not e.get('prototype') and e['n'] != 8]
h = f'<p class="lede">The other {len(rest)} plain charts, as they are now, with the material proposed for each. Say yes and they get built like the prototypes.</p>'
for e in rest:
    n = e['n']; a = put('review/charts/current/' + f(n), 'c_' + f(n))
    h += f'<div class="pair"><p class="ptitle"><b>#{n}</b> {E(e["chart"])} <span class="small">{E(e["section"])}</span></p><div class="two">{fig(a, "Now")}<div><p class="small">Proposed</p><blockquote>{E(e["proposal"] or "")}</blockquote></div></div>{choice("b" + str(n), "Build it?", ["Yes", "No, keep it plain", "Different idea (say what)"])}</div>'
h += choice('b_all', 'Or, for all of these at once', ['Build every proposal', 'Only the ones I said yes to'])
S.append(('plain', 'The other plain charts', h))

lifts = [e for e in plan if e['class'] == 'A' and e.get('proposal')]
h = f'<p class="lede">{len(lifts)} charts that already have their own look, where a small lift is possible. Optional.</p>'
for e in lifts:
    n = e['n']; a = put('review/charts/current/' + f(n), 'c_' + f(n))
    h += f'<div class="pair"><p class="ptitle"><b>#{n}</b> {E(e["chart"])} <span class="small">{E(e["section"])}</span></p><div class="two">{fig(a, "Now")}<div><p class="small">Has now</p><p>{E(e.get("sparkle_now") or "")}</p><p class="small">Small lift</p><blockquote>{E(e["proposal"])}</blockquote></div></div>{choice("l" + str(n), "Do the lift?", ["Yes", "No"], note=False)}</div>'
S.append(('lifts', 'Small lifts', h))
