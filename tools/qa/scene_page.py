"""Builds the V11 scene-list page from review/v11/scenes/shots.json (tools/qa/scene_sheet.py), frames embedded so it is one file.
Usage: python3 -I tools/qa/scene_page.py SCENES_DIR"""
import sys, json, html, base64, pathlib
D = pathlib.Path(sys.argv[1]); S = json.load(open(D / 'shots.json'))
mmss = lambda t: f"{int(t // 60)}:{int(t % 60):02d}"
names = {0: 'Cold open', 1: 'Part One: The Two Crossovers', 2: 'Part Two: The Takeoff and the Pact', 3: 'Part Three: The Mind', 4: 'Part Four: The Engine',
         5: 'Part Five: The Hands', 6: 'Part Six: The Home', 7: 'Part Seven: The Ending'}
rows = ''; cur = None
for s in S:
    p = int(s['id'].split('-')[0])
    if p != cur: rows += f'<h2 id="p{p}">{names[p]}</h2>'; cur = p
    img = base64.b64encode(open(D / f"{s['id']}.jpg", 'rb').read()).decode()
    rows += (f'<div class="shot" data-t0="{s["t0"]}"><img src="data:image/jpeg;base64,{img}" alt="Frame from shot {s["id"]}"><div><div class="hd"><b>{s["id"]}</b>'
             f'<span>{mmss(s["t0"])} to {mmss(s["t1"])} · {s["t1"] - s["t0"]:.0f} s</span></div><p>{html.escape(s["text"]) or "<i>no narration</i>"}</p></div></div>')
nav = ' '.join(f'<a href="#p{p}">{"Open" if p == 0 else p}</a>' for p in range(8))
css = (':root{--bg:#faf7f2;--ink:#1d1a16;--mut:#6b6359;--line:#e4ddd2;--hl:#fff1d6}@media (prefers-color-scheme:dark){:root{--bg:#14120e;--ink:#eee8de;--mut:#a39a8c;--line:#302c26;--hl:#3a2f1c}}'
       'body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,sans-serif}.w{max-width:1000px;margin:0 auto;padding:0 18px 80px}'
       'header{position:sticky;top:0;background:var(--bg);border-bottom:1px solid var(--line);padding:10px 0;z-index:2}header h1{font-size:20px;margin:0 0 6px}'
       '.bar{display:flex;gap:14px;align-items:center;flex-wrap:wrap}.bar a{color:var(--ink);text-decoration:none;border:1px solid var(--line);border-radius:6px;padding:2px 9px}'
       'input{font:inherit;width:90px;padding:3px 8px;border:1px solid var(--line);border-radius:6px;background:transparent;color:var(--ink)}'
       'h2{margin:28px 0 8px;font-size:18px;scroll-margin-top:90px}.shot{display:grid;grid-template-columns:240px 1fr;gap:14px;padding:10px 0;border-bottom:1px solid var(--line);scroll-margin-top:90px}'
       '.shot img{width:240px;border-radius:5px;display:block}.hd b{font-size:22px;margin-right:12px}.hd span{color:var(--mut)}.shot p{margin:4px 0 0}.on{background:var(--hl)}'
       '@media (max-width:640px){.shot{grid-template-columns:1fr}.shot img{width:100%}}')
js = ("const sh=[...document.querySelectorAll('.shot')];document.getElementById('t').addEventListener('keydown',e=>{if(e.key!=='Enter')return;"
      "const m=e.target.value.trim().split(':').map(Number);const t=m.length>1?m[0]*60+m[1]:m[0];let best=sh[0];for(const s of sh)if(+s.dataset.t0<=t)best=s;"
      "sh.forEach(s=>s.classList.remove('on'));best.classList.add('on');best.scrollIntoView({behavior:'smooth'});});")
page = (f'<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dawn V11: scene list for notes</title><style>{css}</style></head>'
        f'<body><div class="w"><header><h1>Dawn V10, shot by shot: {len(S)} shots for your notes</h1><div class="bar"><span>Part:</span>{nav}<span>Jump to time</span>'
        f'<input id="t" placeholder="12:34" aria-label="Jump to film time"></div></header><p>Say the shot ID with each note (for example "3-07"). Times are V10\'s. Shots come from picture changes, '
        f'so a long graph can split where it changes a lot; flashes under 1.5 s are folded into the shot before. Narration is the subtitle text over each shot.</p>{rows}</div><script>{js}</script></body></html>')
open(D / 'page_embedded.html', 'w').write(page); print(len(page) // 1024, 'KB')
