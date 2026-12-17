"""Builds review/v12/page/index.html (Geoff's per-note V12 check page) from review/v12/page/notes.json. Usage: python3 -I tools/qa/v12_page.py"""
import json, html, pathlib
P = pathlib.Path('/home/user/Dawn/review/v12/page'); notes = json.load(open(P / 'notes.json'))
e = lambda s: html.escape(str(s))
allc = json.load(open(P.parent / 'checks.json')); npass = sum(c['ok'] for c in allc)
CAVEAT = {'52': "Heads-up: V10's sound was made for the old steel shot. 31:25 to 31:38 is now your replacement footage, so give this one a listen against the picture.",
          '57': 'The new take is 3.47 s against the old 3.08 s; it starts 0.3 s earlier and still ends 0.4 s before the next words.'}
nfix = sum(1 for n in notes if n['checks'] and all(c['ok'] for c in n['checks']))
def row(n):
    ok = all(c['ok'] for c in n['checks']) if n['checks'] else None
    badge = '<b class="ok">Fixed</b>' if ok else ('<b class="no">Not yet</b>' if ok is False else '<b class="na">Listen</b>')
    checks = ''.join(f'<li class="{"p" if c["ok"] else "f"}"><span>{"✓" if c["ok"] else "✗"}</span> {e(c["check"])}: <em>{e(c["measured"])}</em></li>' for c in n['checks'])
    clips = ''.join(f'''<div class="clip"><small>{int(c["a"] // 60)}:{c["a"] % 60:05.2f} to {int(c["b"] // 60)}:{c["b"] % 60:05.2f}</small>
      <label>V11 <audio controls preload="none" src="{c["v11"]}"></audio></label><label>V12 <audio controls preload="none" src="{c["v12"]}"></audio></label></div>''' for c in n['clips'])
    img = f'<img loading="lazy" src="{n["still"]}" alt="V12 picture at this note">' if n['still'] else ''
    return f'''<article id="n{n["n"]}" class="{'' if ok is None else 'good' if ok else 'bad'}"><div class="num">{n["n"]}</div>
  <div class="body"><h3>{e(n["note"])} {badge}</h3><p class="fix"><strong>What changed:</strong> {e(n["fix"])}</p>{f'<p class="fix"><mark>{e(CAVEAT[n["n"]])}</mark></p>' if n["n"] in CAVEAT else ''}
  <ul class="checks">{checks or '<li class="n">No meter can judge this one: listen to the two clips.</li>'}</ul>{clips}</div>{img}</article>'''
page = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>V12 note check</title>
<meta name="claude:search" content="A check sheet for a film's sound and picture revision: each review note with what was changed, the measured check and whether it passed, a still of the moment, and before and after audio clips to compare. Looks like a clean architect's report with a yellow highlight.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;700&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#fff,#1a1a19);--ink:light-dark(#111,#eee);--mute:light-dark(#555,#aaa);--plane:light-dark(#d8d8d4,#2a2a28);--acc:#ffe600;--ok:light-dark(#0a6b2e,#5fd38a);--no:light-dark(#b3261e,#ff8a80)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 'Hanken Grotesk',system-ui,sans-serif;overflow-x:clip}}
header{{background:var(--plane);padding:40px 16px 28px}}.w{{max-width:1240px;margin:0 auto;padding:0 16px}}
h1{{font-size:clamp(32px,5vw,52px);line-height:1.05;font-weight:500;margin:0 0 12px}}h1 mark{{background:var(--acc);color:#111;padding:0 .15em}}
.lede{{max-width:70ch;color:var(--mute);margin:0 0 20px}}.figs{{display:flex;flex-wrap:wrap;gap:12px 32px}}.figs div{{font-size:14px;color:var(--mute)}}.figs b{{display:block;font-size:30px;color:var(--ink);font-weight:500}}
nav{{display:flex;gap:6px;flex-wrap:wrap;padding:14px 0}}nav a{{font-size:13px;padding:4px 8px;border-radius:4px;text-decoration:none;color:var(--ink);background:var(--plane)}}nav a.bad{{background:var(--no);color:#fff}}
article{{display:grid;grid-template-columns:56px minmax(0,1fr) 300px;gap:16px;padding:22px 0;border-top:1px solid var(--plane)}}
.num{{font-size:30px;font-weight:500}}article.bad .num{{color:var(--no)}}h3{{margin:0 0 6px;font-size:19px;font-weight:500}}
h3 b{{font-size:12px;font-weight:700;padding:2px 7px;border-radius:3px;margin-left:6px;vertical-align:2px}}.ok{{background:var(--acc);color:#111}}.no{{background:var(--no);color:#fff}}.na{{background:var(--plane)}}
.fix{{margin:0 0 8px}}.fix mark{{background:var(--acc);color:#111;padding:0 .2em}}.checks{{list-style:none;padding:0;margin:0 0 10px;font-size:15px}}.checks li{{padding:2px 0}}.checks span{{font-weight:700}}.checks .p span{{color:var(--ok)}}.checks .f span{{color:var(--no)}}.checks em{{font-style:normal;color:var(--mute)}}
.clip{{display:flex;flex-wrap:wrap;align-items:center;gap:6px 14px;margin:6px 0}}.clip small{{color:var(--mute);width:100%}}.clip label{{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700}}audio{{height:36px;max-width:240px}}
img{{width:100%;border-radius:3px;align-self:start}}
@media(max-width:820px){{article{{grid-template-columns:40px minmax(0,1fr)}}img{{grid-column:2}}}}
</style></head><body>
<header><div class="w"><h1>V12: <mark>{nfix} of {len(notes)}</mark> notes measured fixed</h1>
<p class="lede">Every note from your V11 review, numbered as in the fix plan. Each one has what I changed, the measurement that proves it, a still of that moment and a V11 and a V12 clip of the same seconds from the final mixes. For the music-mood notes a meter can only prove the new cue is in place: the clips are how you judge the mood.</p>
<div class="figs"><div><b>{npass}/{len(allc)}</b>checks pass</div>{{FIGS}}</div>
<nav>{''.join(f'<a href="#n{n["n"]}" class="{"bad" if n["checks"] and not all(c["ok"] for c in n["checks"]) else ""}">{n["n"]}</a>' for n in notes)}</nav></div></header>
<main class="w">{''.join(row(n) for n in notes)}</main></body></html>'''
figs = json.load(open(P / 'figs.json')) if (P / 'figs.json').exists() else []
page = page.replace('{FIGS}', ''.join(f'<div><b>{e(a)}</b>{e(b)}</div>' for a, b in figs))
open(P / 'index.html', 'w').write(page); print('page:', nfix, 'of', len(notes), 'notes fixed;', npass, '/', len(allc), 'checks')
