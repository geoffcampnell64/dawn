import json, glob, os, html
R = '/home/user/Dawn/review/v8'
SHOTS = [
 ('1', 'P7 · L147 · 4.4 s · new options', 'The people whose work the machines take over share in what the machines produce.', '1bA', 'You rejected the langar takes, so these are new ideas. 1bA shows farmers carrying home machine-harvested rice. 1bB is the most literal but needs blurring for Kubota marks and a hoodie print. 1bF is the Lumière workers leaving the factory in 1895; only a frame is here, and the film has to be fetched on the PC.'),
 ('2', 'P3B · L79, first half · 3.3 s', "Women were under-studied for most of modern medicine's history,", '2A', 'A 1931 lab for "most of modern medicine\'s history"; with 4A it makes a then-and-now pair.'),
 ('4', 'P3B · L79, second half · 3.3 s', 'and the conditions that mainly affect them were under-funded.', '4A', 'Avoid about 9 s in the source, where she glances at the camera. 2C is the same clip, if you want one image across both halves.'),
 ('3', 'P2B · L59 · 5.2 s', 'Anyone who wants a job is guaranteed one, because work gives people more than an income.', '3A', 'Real time, real crew, 27 s usable.'),
 ('5', 'P5 · L109 · 8.5 s', 'This is when the domestic half of the Pact is tested, because the dividend and the job guarantee have to grow as fast as the jobs disappear.', '5A', 'The weakest of the six. The line is about jobs disappearing, and none of these shows that. A crowded job centre would fit better if you want another search.'),
 ('6', 'Cold open · L1 · 2.4 s, real time', "By late 2028, machines will likely be doing more of the world's thinking work…", '6A', 'The closest match to the current office clip, at real speed.'),
]
esc = html.escape
GEOFF = {'2': {'2A', '2B'}, '4': {'4B'}, '3': {'3B'}, '5': {'5B'}, '6': {'6B'}}
cards = []
for n, where, line, pick, note in SHOTS:
    cs = []
    for f in sorted(glob.glob(f'{R}/candidates/{"1b" if n == "1" else n}/*.json')):
        j = json.load(open(f)); c = j['candidate']
        if j['kind'] == 'video' and j.get('file'):
            media = f'<video src="m/{c}.mp4" poster="m/{c}_poster.jpg" muted loop playsinline controls preload="metadata"></video>'
            dur = f"{(j.get('out_s') or 0) - (j.get('in_s') or 0):.1f} s usable"
        else:
            media = f'<img src="m/{c}.jpg" alt="{esc(j["title"])}" loading="lazy">'
            dur = 'photo' if j['kind'] != 'video' else 'frame only (video to fetch on the PC)'
        chosen = c in GEOFF[n] if n in GEOFF else c == pick
        lab = 'your pick · wired in' if n in GEOFF else 'my pick'
        cs.append(f'''<figure class="{'pick' if chosen else ''}">{media}<figcaption><b>{c}</b>{f' <span class="tag">{lab}</span>' if chosen else ''}
<span class="t">{esc(j['title'])}</span><span class="m">{esc(j['kind'])} · {dur} · {esc(j.get('licence',''))}</span>
<span class="a">{esc(j.get('attribution') or j.get('author',''))}</span></figcaption></figure>''')
    cards.append(f'''<section class="band" id="shot-{n}"><div class="head"><h2>Shot {n}</h2><p class="w">{esc(where)}</p></div>
<div class="row"><div class="now"><img src="m/now{n}.jpg" alt="current shot {n}"><p class="cap">Now in v7</p>
<blockquote>“{esc(line)}”</blockquote><p class="note">{esc(note)}</p></div>
<div class="grid">{''.join(cs)}</div></div></section>''')
nav = ''.join(f'<a href="#shot-{s[0]}">Shot {s[0]}</a>' for s in SHOTS)
page = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>v8 B-roll options</title>
<meta name="claude:search" content="A review board of documentary B-roll candidates for six shots of a narrated film. Each shot shows the current frame, the narration it plays under, and two to four candidate clips or photos with licence and credit, with one marked as the pick. Dark contact-sheet style, like an editor's selects reel.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:dark;--bg:#0e0d0c;--ink:#efe9df;--dim:#9b948a;--line:#2a2724;--acc:#f2b33d}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Archivo,system-ui,sans-serif;overflow-x:clip}}
.band{{padding:clamp(24px,4vw,48px) max(4vw,16px);border-top:1px solid var(--line)}}
header.band{{border:0;padding-bottom:12px}}
h1{{font-size:clamp(32px,5vw,48px);line-height:1.05;margin:0 0 10px;font-stretch:112%;font-weight:800}}
h2{{font-size:28px;margin:0;font-stretch:112%;font-weight:800}}
.lead{{max-width:70ch;color:var(--dim);margin:0}}
nav{{display:flex;gap:8px;flex-wrap:wrap;margin-top:18px}}
nav a{{color:var(--ink);text-decoration:none;border:1px solid var(--line);padding:10px 14px;border-radius:6px}}
nav a:hover,nav a:focus-visible{{border-color:var(--acc)}}
.head{{display:flex;gap:14px;align-items:baseline;flex-wrap:wrap;margin-bottom:16px}}.w{{margin:0;color:var(--dim)}}
.row{{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.6fr);gap:24px;max-width:1500px}}
@media(max-width:900px){{.row{{grid-template-columns:minmax(0,1fr)}}}}
.now img{{width:100%;border-radius:4px;opacity:.85}}.cap{{margin:6px 0 12px;color:var(--dim);font-size:14px}}
blockquote{{margin:0 0 12px;font-size:19px;line-height:1.4}}.note{{color:var(--dim);font-size:15px;margin:0}}
.grid{{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:18px;align-content:start}}
figure{{margin:0;background:#171513;border:1px solid var(--line);border-radius:6px;overflow:hidden}}
figure.pick{{border-color:var(--acc);box-shadow:0 0 0 1px var(--acc)}}
video,figure img{{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;background:#000}}
figcaption{{padding:10px 12px 12px;display:grid;gap:3px;font-size:14px}}
figcaption b{{font-size:18px}}.tag{{color:var(--bg);background:var(--acc);border-radius:3px;padding:1px 6px;font-size:13px;font-weight:700;justify-self:start}}
.t{{font-weight:600}}.m,.a{{color:var(--dim)}}
</style></head><body>
<header class="band"><h1>v8 B-roll options</h1>
<p class="lead">Documentary replacements for the five stock-feel shots and the cold-open office. Each shot shows the frame in v7 now, the words it plays under, and the candidates; shots 2 to 6 show your picks (now wired into the film); shot 1 has six new options, with my pick in gold. Videos play muted, trimmed to their usable span.</p>
<nav>{nav}</nav></header>
{''.join(cards)}
</body></html>'''
open('/home/user/Dawn/review/v8/broll_artifact/index.html', 'w').write(page)
print(len(page))
