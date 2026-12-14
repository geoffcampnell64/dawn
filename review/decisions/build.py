"""Build the 14 Dec decision page (review/decisions/site/, gitignored; images copied in). Publish with publish_files.
Every choice is saved to the artifact db (collection decisions_1214, doc picks) and to localStorage as a fallback."""
import html, json, os, shutil, subprocess
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SITE = os.path.join(ROOT, 'review', 'decisions', 'site'); IMG = os.path.join(SITE, 'img')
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

S = []   # (id, title, html)

# ---- 1. ending ----
coin_v = 'review/coin/COIN-LAND_v3_preview_lowres_ascut.mp4'
h = '<p class="lede">The coin is now moved by a real physics simulation (steel disk, real contact and friction), not hand animation. ' \
    'I picked this run from about 190 simulated drops because it stays undecided: after the bounce and the fast spin it rocks side to side ' \
    '<b>through upright</b>, heads side then tails side, each swing bigger. The last one nearly drops it tails (49°). ' \
    'The cut comes as it swings back up through upright, so even the physics has not settled which way it falls.</p>'
if os.path.exists(os.path.join(ROOT, coin_v)):
    h += vid(put(coin_v, 'coin_preview.mp4'), 'Low-res preview at full speed, ending on the cut (12.4 s). The 1080p render follows; the Haldane quote is laid over it in COIN-END.')
h += fig(put('review/coin/COIN-LAND_v3b_undecided_sheet.png', 'coin_sheet.jpg', 1600), 'One frame every 1/6 s. The cut is image 74.')
h += '<p class="small">Only the playback speed is a choice: quarter speed through the strike, about 0.6× through the spin, 0.3× under the quote, like the other coin shots.</p>'
h += choice('ending', 'The ending coin', ['Approve, render it at 1080p', 'Change something (say what)'])
S.append(('ending', 'The ending: undecided at the cut', h))

# ---- 2. J2 ----
h = '<p class="lede">You picked J2-B, the rim ignites, and asked for it to be better. v3 is being built now: the coin\'s dark face turns to the lens, ' \
    'backlit so only a thin crescent of rim glows, like Earth seen from its night side just before sunrise. The camera pushes in until the crescent ' \
    'becomes the planet\'s horizon, the sun breaks over it at one point, and the heat spreads from there across the card. ' \
    'It comes on its own page when it is rendered. The v2 versions are here for reference.</p><div class="two">'
h += vid(put('review/match_cuts/J2B_rim_into_P2_BEFORE_AFTER.mp4', 'j2b_v2.mp4'), 'J2-B v2 (current film | v2)')
h += vid(put('review/match_cuts/J2A_face_into_P2_BEFORE_AFTER.mp4', 'j2a_v2.mp4'), 'J2-A v2, the face becomes the planet (current film | v2)')
h += '</div>'
S.append(('j2', 'Match cut into Part Two', h))

# ---- 3. fonts ----
FON = [('current', 'Current: Archivo + IBM Plex Mono + Newsreader'), ('d1', 'D1: Archivo + Chivo Mono + Newsreader (same widths as now, zero reflow)'),
       ('d2', 'D2: Archivo + Atkinson Hyperlegible Mono + Source Serif 4 (legibility first)'),
       ('x1', 'X1: Archivo + B612 + Old Standard TT (machine in the Airbus cockpit face, the past in period print)'),
       ('x1lite', 'X1-lite: Archivo + B612 + Newsreader (X1 without the period serif)')]
FR = [('1_partcard', 'Part card'), ('2_chart_solarfleet', 'Chart'), ('3_bignumber_4500x', 'Big number'), ('4_label_footage', 'Label over footage'),
      ('5_archive_haldane', 'Archive quote (Haldane)'), ('6_wells_coldopen', 'Wells quote, opening'), ('7_busychart_price', 'Busy chart')]
h = '<p class="lede">The same seven frames in each trio, full size (click to open). The font review\'s ranking: X1 is the better film ' \
    '(it removes the "AI video" mono-on-every-caption habit, but captions get about 20% shorter, so one layout check pass); ' \
    'D1 is the safe pick (one font swap, nothing reflows). Middle path: D1 now, B612 at the next full re-render.</p>'
h += '<div class="tabs" role="tablist">' + ''.join(f'<button role="tab" data-t="{k}">{E(n.split(":")[0])}</button>' for k, n in FON) + '</div>'
for k, n in FON:
    g = ''.join(fig(put(f'review/fonts/full/{k}/{f}.jpg', f'font_{k}_{f}.jpg', 1600), c) for f, c in FR)
    h += f'<div class="tabp" data-p="{k}"><p class="sub">{E(n)}</p><div class="grid g2">{g}</div></div>'
h += choice('fonts', 'Fonts', ['X1', 'X1-lite', 'D1', 'D1 now, B612 at the next re-render', 'D2', 'Keep current'])
S.append(('fonts', 'Fonts, full size', h))

# ---- 4. visual tweaks ----
VT = [('vt_steel', 'Steel instead of neon cyan (the strongest single fix)', 'The machine glow #8FE3FF becomes steel-ice #A6CFDD, same lightness; the bloom drops from 0.7 to 0.28.',
       [('review/visual_tweaks/B_E_steel_cyan_and_receding_source_P2-011_racing.png', 'Before | after, P2-011 (also shows the receding source line)')]),
      ('vt_ink', 'The seven inks of the "minds" toned like print ink (violet becomes cobalt)', '15–25% less saturation; the same seven roles. This is an approved look, so it is your call.',
       [('review/visual_tweaks/A_print_inks_P2-003_takeoff_crop.png', 'Before | after, P2-003'), ('review/visual_tweaks/A_B_P2-007b_leaked_full.png', 'Before | after, P2-007b')]),
      ('vt_recede', 'Source lines fade to 45% after 4 seconds', 'Read once, then step back, so a held frame carries two levels of text instead of four. The position is unchanged.', []),
      ('vt_grain', 'One film grain pass at assembly', 'True black stays black; the grain lives in lines, fills and footage. Encoded at higher quality so YouTube keeps it.',
       [('review/visual_tweaks/D_grain_halation_footage_before_after.mp4', 'Footage, before | after'), ('review/visual_tweaks/D_grain_halation_co2chart_before_after.mp4', 'Chart, before | after')]),
      ('vt_twos', 'Drawn lines advance on twos (every other frame)', 'Chart pens and line diagrams read as drawn by hand; camera moves stay smooth.',
       [('review/visual_tweaks/C_motion_vocab_onTwos_P6-003a_before_after.mp4', 'P6-003a, before | after (titles there at the cut, label timed by the pen)')]),
      ('vt_hl', 'Hand-made highlighter on the paper pages', 'Chisel-tip ends, a slight wobble, darker where the pen lands and lifts.',
       [('review/visual_tweaks/F_hand_highlighter_P2-007b_crop.png', 'Before | after')]),
      ('vt_push', 'No added zoom on real footage; one in three photos held still', 'Real video already moves. Zoom only where it points at the named detail.', [])]
h = '<p class="lede">Slight changes that take out the "made by AI" look. Each one can be switched on alone.</p>'
for cid, t, d, media in VT:
    m = ''.join(vid(put(p, os.path.basename(p)), c) if p.endswith('.mp4') else fig(put(p, os.path.basename(p).replace('.png', '.jpg'), 1800), c) for p, c in media)
    h += f'<div class="item"><h3>{E(t)}</h3><p>{E(d)}</p>{m}{choice(cid, "Use it?", ["Yes", "No", "Show me more"], note=False)}</div>'
S.append(('tweaks', 'Visual tweaks, before and after', h))

# ---- 5. charts ----
idx = json.load(open(os.path.join(ROOT, 'review/charts/index.json')))
fixes = [x for x in idx if x['verdict'] != 'PASS']; passes = [x for x in idx if x['verdict'] == 'PASS']
h = f'<p class="lede">All {len(idx)} charts in the film. {len(fixes)} need a fix ({sum(x["verdict"] == "REWORK" for x in idx)} need rework); each is shown as it is now and as planned, ' \
    f'from the same frame. The other {len(passes)} pass as they are (at the bottom).</p>'
h += '<div class="item"><h3>Three calls inside these fixes</h3>'
h += choice('ch_colour', 'Machine colours: cyan for machine thinking, mint for robots, lime no longer used for data (the data-viz review\'s recommendation)', ['Yes', 'No'], note=False)
h += choice('ch_63', 'Deaths averted (#63): is this layer simulation, or summed expert forecasts?', ['Simulation (keep the SIMULATION mark)', 'Expert forecasts (FORECAST mark, source line changes)'], note=False)
h += '<p class="small">Also: the solar panel price chart keeps a grey box until the Blender panel arrives; the languages map only gets its ground fixed (lighting endangered languages needs data we don\'t have); open problems (#40) now shows each time span instead of an exact count.</p></div>'
rows = ''
for x in fixes:
    a = put('review/charts/current/' + x['file'], 'c_' + x['file']); b = put('review/charts/' + x['planned'], 'p_' + x['file'])
    rows += f'<div class="pair"><p class="ptitle"><b>#{x["n"]}</b> {E(x["chart"])} <span class="tag {x["verdict"].lower()}">{x["verdict"]}</span> <span class="small">{E(x["section"])} · {E(x["new_film_time"])}</span></p>' \
            f'<p class="small">{E(x["fix"])}</p><div class="two">{fig(a, "Now")}{fig(b, "Planned")}</div></div>'
h += rows
h += choice('charts', 'The chart fixes', ['Apply all', 'Apply, except the ones in my notes'])
pg = ''.join(fig(put('review/charts/current/' + x['file'], 'c_' + x['file']), f'#{x["n"]} {x["chart"]}', 'th') for x in passes)
h += f'<details><summary>The {len(passes)} charts that pass as they are</summary><div class="grid g4">{pg}</div></details>'
S.append(('charts', 'Every chart: now and planned', h))

# ---- 6. text ----
TX = [('01', 'B1 "This film is a scenario"'), ('02', 'B6 the hall of AI researchers'), ('03', 'P2-003 the people who review'), ('04', 'P2-020 the campaign planner'),
      ('05', 'P2-030 "About sixty days"'), ('06', 'P2-033 the list'), ('07', 'P3B high blood pressure'), ('08', 'P7-008 your representative')]
h = '<p class="lede">The text audit found 680 pieces of on-screen text: 386 stay, 222 get rewritten, 57 are cut. These are the eight busiest scenes, before and after (text changes only).</p>'
for n, t in TX:
    h += f'<div class="pair"><p class="ptitle">{E(t)}</p><div class="two">{fig(put(f"review/text_examples/{n}_before.jpg", f"t{n}_b.jpg"), "Before")}{fig(put(f"review/text_examples/{n}_after.jpg", f"t{n}_a.jpg"), "After")}</div></div>'
h += choice('text', 'The on-screen text edits', ['Apply all', 'Apply, except the ones in my notes'])
S.append(('text', 'Text on the busiest scenes', h))

# ---- 7. forecast vs simulation ----
h = '''<p class="lede">Two marks, placed by where a number comes from.</p>
<div class="rule"><h3>SIMULATION</h3><p>Numbers from your model (the typical run that goes well): computing power, electricity, solar and batteries, robots and factories, emissions and CO₂, work hours and the two crossovers, the dividend and leverage, and any count or odds taken from runs.</p></div>
<div class="rule"><h3>EXPERT FORECAST (new mark)</h3><p>Dates and outcomes taken from expert forecasts read against the timeline: science milestones, medicine (malaria, gene edits, Alzheimer's, HIV, cancer, life expectancy), fusion, and space.</p></div>
<div class="rule"><h3>No mark</h3><p>Measured history and today's facts, each with its source line. Scenario assumptions that are neither carry "this film's scenario" in the source line.</p></div>
<p class="small">Effect: most health claims in Part Three switch from SIMULATION to FORECAST; Parts Five and Six gain SIMULATION marks where they were missing. The method line explains both marks once.</p>'''
h += choice('marks', 'The forecast / simulation rule', ['Yes', 'No'])
S.append(('marks', 'Forecast or simulation', h))

# ---- 8. clips ----
jobs = json.load(open(os.path.join(ROOT, 'gen/ambient/jobs.json')))
NM = {'hwprime_quarry': 'Quarry trucks with dust', 'hwprime_dac': 'Air-capture fans, worker walking', 'hwprime_lunar': 'Lunar launcher getting ready',
      'hwprime_chem': 'Chemical plant activity, slow orbit', 'hwprime_coral': 'Coral: bubbles and shimmer'}
tot = sum(j['est_usd'] for j in jobs)
h = f'<p class="lede">The five small-movement clips you asked for, each from your Midjourney still, with the exact prompt. HappyWan Prime, 1080p, about ${tot:.2f} for all five. ' \
    'They can\'t run yet: the fal balance is used up, so it needs a top-up first.</p>'
for j in jobs:
    st = j['input']['start_image_url'].replace('@file:', '')
    h += f'<div class="item"><h3>{E(NM.get(j["tag"], j["tag"]))} <span class="small">{E(j["shot"])} · {j["input"]["duration"]} s · ${j["est_usd"]:.2f}</span></h3>' \
         f'<div class="two">{fig(put(st, j["tag"] + ".jpg", 1200), "Start still")}<div><p class="small">Motion prompt</p><blockquote>{E(j["input"]["prompt"])}</blockquote></div></div>' \
         f'{choice("clip_" + j["tag"], NM.get(j["tag"], j["tag"]), ["Generate after the top-up", "Change the prompt (say how)", "Skip"])}</div>'
S.append(('clips', 'Ambient clips', h))

# ---- 9. links ----
h = '''<p class="lede">These are on their own pages, unchanged.</p><ul class="links">
<li><a href="https://claude.ai/artifact/Bsw73GFNMp8CYCRQPZ5rWk">Thesis options v2</a>: five thesis drafts; my pick is T5.</li>
<li><a href="https://claude.ai/artifact/1djWrWbc2EamZNdUcqpCYd">Script edits for review</a>: the method section (pick M2), the two coin callbacks, L3 re-record, the L27 listen check.</li></ul>
<p class="small">Still with you: the replacement office clip.</p>'''
S.append(('links', 'Script decisions', h))

nav = ''.join(f'<a href="#{i}">{E(t.split(":")[0].split(",")[0])}</a>' for i, t, _ in S)
body = ''.join(f'<section id="{i}"><h2>{E(t)}</h2>{h}</section>' for i, t, h in S)
page = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Dawn: decisions, 14 Dec</title>
<meta name="claude:search" content="A review page for a documentary film's open decisions: the ending shot, a match cut, typefaces, visual tweaks, every chart before and after, on-screen text edits, data marks and generated clips. Each section shows previews and lets the reviewer pick an option and leave notes, which are saved.">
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
<header><h1>Dawn: decisions, 14 Dec</h1><p>Everything that needs your call, with before and after. Pick an option where you see one; notes are optional. Choices save as you go. <span id="st"></span></p></header>
<nav class="scroll">{nav}</nav>{body}
<div id="lb" role="dialog" aria-label="Image"><img alt=""></div>
<script>
{{
const KEY='dawn_decisions_1214';let st={{}};try{{st=JSON.parse(localStorage.getItem(KEY)||'{{}}')}}catch(e){{}}
let db=null,tm=null;const msg=t=>document.getElementById('st').textContent=t;
function apply(){{for(const[k,v]of Object.entries(st)){{if(k.endsWith('__n')){{const t=document.querySelector(`textarea[data-n="${{k.slice(0,-3)}}"]`);if(t)t.value=v}}else{{for(const r of document.querySelectorAll(`input[name="${{k}}"]`))r.checked=r.value===v}}}}}}
function save(){{clearTimeout(tm);msg('Saving…');tm=setTimeout(async()=>{{try{{localStorage.setItem(KEY,JSON.stringify(st))}}catch(e){{}}
if(db){{try{{await db.doc('decisions_1214/picks').set({{st,at:new Date().toString()}});msg('Saved')}}catch(e){{msg('Saved on this device only')}}}}else msg('Saved on this device only')}},400)}}
document.addEventListener('change',e=>{{const t=e.target;if(t.type==='radio'){{st[t.name]=t.value;save()}}}});
document.addEventListener('input',e=>{{const t=e.target;if(t.dataset&&t.dataset.n){{st[t.dataset.n+'__n']=t.value;save()}}}});
const tabs=[...document.querySelectorAll('.tabs button')];function tab(k){{for(const b of tabs)b.setAttribute('aria-selected',b.dataset.t===k);for(const p of document.querySelectorAll('.tabp'))p.classList.toggle('on',p.dataset.p===k)}}
for(const b of tabs)b.addEventListener('click',()=>tab(b.dataset.t));if(tabs.length)tab(tabs[0].dataset.t);
const lb=document.getElementById('lb');document.addEventListener('click',e=>{{const i=e.target;if(i.tagName==='IMG'&&i.closest('figure')){{lb.querySelector('img').src=i.src;lb.classList.add('on')}}else if(i===lb||i.closest('#lb'))lb.classList.remove('on')}});
document.addEventListener('keydown',e=>{{if(e.key==='Escape')lb.classList.remove('on')}});
apply();(async()=>{{try{{const c=window.claude;if(!c||!c.use)return;const d=await c.use('db');if(!d)return;db=d;const s=await db.collection('decisions_1214').get();for(const x of s.docs)if(x.id==='picks'){{const v=x.data();if(v&&v.st){{st=Object.assign(v.st,st);apply()}}}}}}catch(e){{}}}})();
}}
</script></body></html>'''
open(os.path.join(SITE, 'index.html'), 'w').write(page)
n = len(os.listdir(IMG)); sz = sum(os.path.getsize(os.path.join(IMG, f)) for f in os.listdir(IMG))
print(f'{n} media files, {sz / 1e6:.1f} MB, page {len(page) / 1e3:.0f} KB')
