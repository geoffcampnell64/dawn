"""Build the 14 Dec decision page, round 2 (only what is still open) (review/decisions/site/, gitignored; images copied in). Publish with publish_files.
Every choice is saved to the artifact db (collection decisions_1214, doc picks) and to localStorage as a fallback."""
import html, json, os, shutil, subprocess
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SITE = os.path.join(ROOT, 'review', 'decisions', 'site_charts'); IMG = os.path.join(SITE, 'img')
shutil.rmtree(SITE, ignore_errors=True); os.makedirs(IMG)
E = html.escape

def put(src, name, width=None):
    """copy (or downscale to JPEG) a repo file into site/img; returns the served path"""
    s = os.path.join(ROOT, src); d = os.path.join(IMG, name)
    if width:
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', s, '-vf', f'scale={width}:-2', '-q:v', '4', d], check=True)
    else:
        shutil.copy(s, d)
    return 'img/' + name

def choice(cid, q, opts, note=True):
    o = ''.join(f'<label class="opt"><input type="radio" name="{cid}" value="{E(v)}"> <span>{E(v)}</span></label>' for v in opts)
    n = f'<textarea data-n="{cid}" placeholder="Notes (optional)"></textarea>' if note else ''
    return f'<div class="ask" id="ask-{cid}"><p class="q">{E(q)}</p><div class="opts">{o}</div>{n}</div>'

def fig(src, cap='', cls=''):
    return f'<figure class="{cls}"><img loading="lazy" src="{src}" alt="{E(cap)}"><figcaption>{E(cap)}</figcaption></figure>'

def vid(src, cap=''):
    return f'<figure><video controls preload="metadata" playsinline src="{src}"></video><figcaption>{E(cap)}</figcaption></figure>'

S = []
exec(open(os.path.join(ROOT, 'review/decisions/sections_charts.py')).read())
nav = ''.join(f'<a href="#{i}">{E(t.split(":")[0].split(",")[0])}</a>' for i, t, _ in S)
body = ''.join(f'<section id="{i}"><h2>{E(t)}</h2>{h}</section>' for i, t, h in S)
page = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Dawn: chart looks</title>
<meta name="claude:search" content="A review page for a documentary film's charts: the shared style rules, before and after images of restyled charts, prototypes of new material looks, and proposals for every plain chart, each with an approve or change choice that is saved. Each section shows previews and lets the reviewer pick an option and leave notes, which are saved.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,300..800&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#f2f1ee,#0c0d0f);--card:light-dark(#fff,#16181b);--ink:light-dark(#141518,#e9e7e2);--mute:light-dark(#5d6168,#9aa0a8);--line:light-dark(#d9d8d3,#2a2d32);--warm:#e07a2f;--cool:light-dark(#2f7f99,#a6cfdd)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}html{{scroll-padding-top:64px}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Archivo,system-ui,sans-serif;overflow-x:clip}}
header{{padding:40px 16px 20px;max-width:1240px;margin:auto}}h1{{font-size:clamp(32px,5vw,50px);line-height:1.05;margin:0 0 10px;font-stretch:115%;font-weight:700}}
header p{{max-width:70ch;color:var(--mute);margin:0}}#st{{color:var(--warm);font-weight:600}}
nav{{position:sticky;top:0;z-index:5;background:var(--bg);border-bottom:1px solid var(--line);display:flex;gap:4px;overflow-x:auto;padding:8px 16px}}
nav a{{flex:none;color:var(--ink);text-decoration:none;padding:8px 12px;border-radius:6px;font-size:14px}}nav a:hover{{background:var(--card)}}
section{{max-width:1240px;margin:auto;padding:36px 16px;border-bottom:1px solid var(--line)}}h2{{font-size:clamp(26px,3.4vw,38px);line-height:1.1;margin:0 0 14px;font-stretch:110%}}
h3{{font-size:19px;margin:0 0 6px}}.lede{{font-size:17px;max-width:75ch}}.small{{font-size:14px;color:var(--mute)}}.sub{{font-weight:600}}
figure{{margin:0 0 12px}}img,video{{width:100%;display:block;border-radius:6px;background:#000}}figcaption{{font-size:13px;color:var(--mute);padding-top:4px}}
.two{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:12px}}.grid{{display:grid;gap:12px}}.g2{{grid-template-columns:repeat(auto-fit,minmax(min(100%,480px),1fr))}}.g4{{grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}}
.item,.pair,.rule{{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px;margin:14px 0}}.ptitle{{margin:0 0 4px}}
.tag{{font-size:12px;padding:2px 7px;border-radius:4px;background:var(--cool);color:#0c0d0f;font-weight:700}}.tag.rework{{background:var(--warm)}}
.ask{{border-left:4px solid var(--warm);padding:10px 14px;margin:14px 0;background:color-mix(in srgb,var(--warm) 8%,transparent);border-radius:0 8px 8px 0}}.q{{margin:0 0 8px;font-weight:600}}
.opts{{display:flex;flex-wrap:wrap;gap:8px}}.opt{{display:flex;align-items:center;gap:8px;min-height:44px;padding:6px 14px;border:1px solid var(--line);border-radius:22px;background:var(--card);cursor:pointer}}
.opt:has(input:checked){{border-color:var(--warm);box-shadow:0 0 0 2px var(--warm)}}input[type=radio]{{accent-color:var(--warm);width:18px;height:18px}}
textarea{{width:100%;margin-top:8px;font:16px/1.4 inherit;padding:8px;border:1px solid var(--line);border-radius:6px;background:var(--card);color:var(--ink);min-height:44px}}
.tabs{{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}}.tabs button{{font:600 15px Archivo,sans-serif;min-height:44px;padding:0 16px;border-radius:22px;border:1px solid var(--line);background:var(--card);color:var(--ink);cursor:pointer}}
.tabs button[aria-selected=true]{{background:var(--ink);color:var(--bg)}}.tabp{{display:none}}.tabp.on{{display:block}}
blockquote{{margin:0;padding:10px 14px;border-left:3px solid var(--cool);font-size:15px}}details summary{{cursor:pointer;min-height:44px;font-weight:600;padding:10px 0}}
.links li{{margin:6px 0}}a{{color:var(--cool)}}:focus-visible{{outline:3px solid var(--warm);outline-offset:2px}}
#lb{{position:fixed;inset:0;background:#000d;display:none;align-items:center;justify-content:center;z-index:9;padding:12px}}#lb.on{{display:flex}}#lb img{{max-height:96vh;width:auto;max-width:100%}}
</style></head><body>
<header><h1>Dawn: every chart its own look</h1><p>One family, one material per chart, taken from what the data physically is. Approve, reject or redirect each; nothing goes into the film until you say so. Pick an option where you see one; notes are optional. Choices save as you go. <span id="st"></span></p></header>
<nav class="scroll">{nav}</nav>{body}
<div id="lb" role="dialog" aria-label="Image"><img alt=""></div>
<script>
{{
const KEY='dawn_charts_1214';let st={{}};try{{st=JSON.parse(localStorage.getItem(KEY)||'{{}}')}}catch(e){{}}
let db=null,tm=null;const msg=t=>document.getElementById('st').textContent=t;
function apply(){{for(const[k,v]of Object.entries(st)){{if(k.endsWith('__n')){{const t=document.querySelector(`textarea[data-n="${{k.slice(0,-3)}}"]`);if(t)t.value=v}}else{{for(const r of document.querySelectorAll(`input[name="${{k}}"]`))r.checked=r.value===v}}}}}}
function save(){{clearTimeout(tm);msg('Saving…');tm=setTimeout(async()=>{{try{{localStorage.setItem(KEY,JSON.stringify(st))}}catch(e){{}}
if(db){{try{{await db.doc('charts_1214/picks').set({{st,at:new Date().toString()}});msg('Saved')}}catch(e){{msg('Saved on this device only')}}}}else msg('Saved on this device only')}},400)}}
document.addEventListener('change',e=>{{const t=e.target;if(t.type==='radio'){{st[t.name]=t.value;save()}}}});
document.addEventListener('input',e=>{{const t=e.target;if(t.dataset&&t.dataset.n){{st[t.dataset.n+'__n']=t.value;save()}}}});
const tabs=[...document.querySelectorAll('.tabs button')];function tab(k){{for(const b of tabs)b.setAttribute('aria-selected',b.dataset.t===k);for(const p of document.querySelectorAll('.tabp'))p.classList.toggle('on',p.dataset.p===k)}}
for(const b of tabs)b.addEventListener('click',()=>tab(b.dataset.t));if(tabs.length)tab(tabs[0].dataset.t);
const lb=document.getElementById('lb');document.addEventListener('click',e=>{{const i=e.target;if(i.tagName==='IMG'&&i.closest('figure')){{lb.querySelector('img').src=i.src;lb.classList.add('on')}}else if(i===lb||i.closest('#lb'))lb.classList.remove('on')}});
document.addEventListener('keydown',e=>{{if(e.key==='Escape')lb.classList.remove('on')}});
apply();(async()=>{{try{{const c=window.claude;if(!c||!c.use)return;const d=await c.use('db');if(!d)return;db=d;const s=await db.collection('charts_1214').get();for(const x of s.docs)if(x.id==='picks'){{const v=x.data();if(v&&v.st){{st=Object.assign(v.st,st);apply()}}}}}}catch(e){{}}}})();
}}
</script></body></html>'''
open(os.path.join(SITE, 'index.html'), 'w').write(page)
n = len(os.listdir(IMG)); sz = sum(os.path.getsize(os.path.join(IMG, f)) for f in os.listdir(IMG))
print(f'{n} media files, {sz / 1e6:.1f} MB, page {len(page) / 1e3:.0f} KB')
