#!/usr/bin/env python3
"""Builds review/shots_needed/index.html: every shot still needed from Geoff, in film order (film times = master 12 Dec 0424)."""
import json, html, os
H = os.path.dirname(os.path.abspath(__file__))
MJ = {int(k): v for k, v in json.load(open(f'{H}/mj.json')).items()}
E = html.escape

# kind: ph = a placeholder card is in the film now; gen = an AI-generated still to replace; opt = optional upgrade
I = [
 dict(t=12.5, id='S16', th='office', kind='opt', title='Cold open: a vast modern office',
  line='(first thinking-work shot, before the port control room)',
  now='A small real office clip (Pixabay).',
  ask='A huge modern open-plan office or trading floor, hundreds of people at screens, slow camera move, 3–4 s.',
  where='Getty / Storyblocks previews to find it, then company press or B-roll kits; YouTube office-tour B-roll with permission. Search: "large open plan office interior", "modern trading floor wide shot".'),
 dict(t=14.8, id='S01 · MJ 1', th='port', kind='gen', mj=1, title='Port crane control room',
  line='"…than every person on Earth combined. A decade or so after that,"',
  now='AI-generated (Seedream) control room.',
  ask='Real first: a remote crane-control room at an automated container terminal (operators at joystick desks, cranes through the window, ideally night).',
  where='"APM Terminals Maasvlakte II remote control" (APMT press kit), "LBCT remote crane operators", "HHLA CTA control room", YouTube "remote crane operation room".'),
 dict(t=30.6, id='MJ 2', th='burst', kind='gen', mj=2, title='Opening burst: 7 of the 23 circles',
  line='"This film is about the version that goes well…" (burst starts on "well"; reversed at the end on "Humanity")',
  now='7 circles are AI stills: tokamak, quantum, steel ladle, solar tower, cooling tower, actuator, fibre.',
  ask='One centred real photo for each (2–7 frames each, cropped to a circle). Real photos first: JET/ITER/UKAEA, NASA, Commons.',
  where='Commons / ITER / UKAEA for the tokamak; IBM/Google press for the quantum fridge; NREL for the solar tower.',
  yours=[('g01', 'Your hollow-core fibre splice photo (Microsoft, 2022) would make a beautiful real "fibre" circle.')]),
 dict(t=150.5, id='S02', th='a14', kind='ph', title='Inside a working AI data centre',
  line='"…in data centres full of chips that already exist." (L11)',
  now='PLACEHOLDER card, 2–3 s.',
  ask='A long aisle of GPU racks (GB200/GB300 NVL72 class), neutral light, status LEDs, cable trays; a slow push.',
  where='Microsoft Azure GB300 NVL72 launch video (Oct 2025); NVIDIA / CoreWeave / Dell B-roll; LLNL El Capitan and NERSC Perlmutter photos (free).',
  yours=[('g15', 'Your NVL72 rack image is exactly what this card asks for. Find the original clip (it looks like Microsoft Azure\'s GB300 launch footage).'),
         ('g12', 'Your real data-centre campus photo could replace the AI-generated aerial just before (2:24).')]),
 dict(t=290, id='MJ 3', th='hall', kind='gen', mj=3, title='"A country of geniuses in a data centre": the hall',
  line='"Dario Amodei, who runs Anthropic, describes where this leads as a country of geniuses in a data centre."',
  now='AI-generated (Seedream) hall with glass cubes.',
  ask='A vast AI training hall, long straight rows of black liquid-cooled racks, seen from a mezzanine.',
  where='Real first: LLNL El Capitan, NERSC Perlmutter (DOE, free); Microsoft Fairwater press photos.'),
 dict(t=672, id='S15', th='sub', kind='opt', title='A real nuclear submarine',
  line='"…networks of sensors that find every submarine would weaken nuclear deterrence."',
  now='Code map; the contact card has a slot ready for a real clip.',
  ask='A ballistic-missile submarine at sea, surfacing or underway; US Navy public-domain film is ideal.',
  where='Internet Archive "MN11046NPrideRunsDeep1978" and "gov.dod.dimoc.804615" (blocked from my machine); Commons "Ohio-class submarines" videos.'),
 dict(t=1108, id='MJ 5', th='specimens', kind='gen', mj=5, title='The four early targets (materials)',
  line='"…batteries that store more energy, magnets without rare earths, membranes that filter water cheaply and alloys…"',
  now='AI-generated (Seedream) specimens on a bench.',
  ask='Four specimens on a lab mat: a cut-open battery cell, a magnet block, a cut-open water membrane, a tungsten tile.',
  where='Real first: LBNL A-Lab photos; ITER tungsten monoblock photos.'),
 dict(t=1297, id='MJ 6', th='bedside', kind='gen', mj=6, title='Three in the morning (lowest priority)',
  line='"They\'re also there at three in the morning, in any language, when a child\'s fever won\'t come down."',
  now='AI-generated (Seedream) bedside table. You said "OK for now".',
  ask='Only if you want it replaced. The phone screen is drawn in code, so keep it plain dark glass.'),
 dict(t=1534, id='S03', th='stack', kind='ph', title='Gas turbines beside a data centre: heat shimmer',
  line='"The fastest way to power a data centre today is to burn natural gas in turbines beside it…"',
  now='PLACEHOLDER card (turbine exhaust stack).',
  ask='A close shot of a gas-turbine exhaust stack with heat shimmer, from the ground with a long lens (no drone), 6–10 s.',
  where='"xAI Colossus turbines Memphis" (news, SELC media), "VoltaGrid mobile turbines", Solar Turbines / GE Vernova press kits.'),
 dict(t=1564, id='Blender', th='panel', kind='ph', title='Exploded, rotating solar panel (Blender, your PC)',
  line='Price of a solar panel chart, right-hand slot.',
  now='Grey PLACEHOLDER slot beside the price chart.',
  ask='Render the exploded panel as briefed in docs/blender_prompts.md (1120 × 1200, EEVEE, CPU).'),
 dict(t=1585, id='S04 · MJ 7', th='solar', kind='ph', mj=7, title='Robots install solar',
  line='"In the simulation, once robots take over the installation, the amount built each year grows more than tenfold by 2040."',
  now='PLACEHOLDER card.',
  ask='Real first: a solar-installation robot placing panels on tracker rows.',
  where='"AES Maximo robot" (aes.com newsroom video), "Terabase Terafab", "Sarcos solar module installation".'),
 dict(t=1605, id='(no request)', th='sodium', kind='opt', title='Cheap sodium batteries',
  line='"Cheap sodium batteries, built from one of the most abundant elements on Earth, carry the power through the night."',
  now='AI-generated battery yard: one of the three generated stills you chose to keep.',
  ask='Nothing needed. Your GM image could add 1.5 s of a real cell before the yard (optional).',
  yours=[('g03', 'Real sodium-ion cell (GM news, 9 Jun 2026, a press video still). Optional 1.5 s insert before the yard.')]),
 dict(t=1618, id='S05', th='humanoid', kind='ph', title='A humanoid robot working a shift',
  line='"…and robots that work a full shift"',
  now='PLACEHOLDER card.',
  ask='A humanoid doing real work in a factory or warehouse, several seconds, no logo card.',
  where='"Agility Digit GXO" (agilityrobotics.com media kit), "Figure 02 BMW Spartanburg", "Apptronik Apollo Mercedes".'),
 dict(t=1655.5, id='S06 · MJ 8', th='transformer', kind='ph', mj=8, title='A giant transformer on its way',
  line='"From around 2030, the giant custom-built transformers that take years to arrive"',
  now='PLACEHOLDER card.',
  ask='Real first: a superload transformer delivery (tractor pulling at the front, pusher at the rear), ideally a night convoy.',
  where='Commons "Category:Transport of transformers"; YouTube "superload transformer delivery" (Collett, ALE, Mammoet); National Grid press.'),
 dict(t=1660, id='S07 · MJ 9', th='sst', kind='ph', mj=9, title='Solid-state transformers on assembly lines',
  line='"…are replaced by solid-state versions, built from power electronics on ordinary assembly lines."',
  now='PLACEHOLDER card.',
  ask='A power-electronics production line: cabinets on a conveyor, technicians fitting modules and busbars.',
  where='"Amperesand solid state transformer", "SMA inverter factory Niestetal" (sma.de press video), "Hitachi Energy power electronics production".'),
 dict(t=1663, id='S08 · MJ 10', th='lines', kind='ph', mj=10, title='Robots string the lines',
  line='"Robots string the lines,"',
  now='PLACEHOLDER card.',
  ask='A heavy-lift helicopter setting a tower section or pulling pilot line; cranes erecting towers. No drones.',
  where='"Erickson Air-Crane transmission tower" (ericksoninc.com media), WAPA and BPA Flickr (CC BY / public domain) "line construction".'),
 dict(t=1672, id='MJ 11', th='wafer', kind='gen', mj=11, title='The wafer under "4,500×"',
  line='"By the end of 2040 there\'s roughly four and a half thousand times as much computing power in the world as there is today."',
  now='AI-generated (Seedream) wafer macro.',
  ask='A real 300 mm wafer, die grid catching rainbow light.',
  where='Commons "Category:Silicon wafers" (CC BY); Intel / TSMC press images.',
  yours=[('g14', 'Your die-grid macro fits this framing best: a straight swap.'), ('g10', 'Gloved hand version (looks like an Intel or TSMC press photo).'), ('g09', 'Wafer in a tool. Busier.')]),
 dict(t=1682, id='(new idea)', th='chip', kind='opt', title='Chips stacked into 3D blocks: a real micrograph',
  line='"…chips are stacked into three-dimensional blocks with coolant running through them…"',
  now='Code cross-section ("Chips, stacked").',
  ask='Optional 2–3 s real insert before the diagram: your TEM image of memory built on top of logic.',
  yours=[('g11', 'TSMC (Chiang et al., VLSI 2025): memory built directly on top of logic. Caveat: it\'s one chip built in layers, not separate chips stacked, so caption it that way.')]),
 dict(t=1790, id='MJ 12', th='sez', kind='ph', mj=12, title='The future special economic zone (from orbit)',
  line='"…where the rules are settled in advance, approvals take weeks and the zone brings its own power."',
  now='PLACEHOLDER card (after the real Jebel Ali ISS photo).',
  ask='Midjourney: satellite view of a new port-side factory zone (prompt below).'),
 dict(t=1802, id='S09', th='install', kind='opt', title='A machine really being installed',
  line='"It builds the machines, installs them, tests them and starts production"',
  now='Stand-in: a technician wiring a control cabinet (Pixabay).',
  ask='An industrial robot or machine tool lowered onto its base by a crane or forklift and bolted down, or a robot cell being commissioned.',
  where='YouTube "robot installation factory", "machine installation rigging" (KUKA, ABB, FANUC press).'),
 dict(t=1873, id='S10', th='furnace', kind='opt', title='Aluminium potroom (industrial electrolysis)',
  line='"…burning coal to strip the oxygen out of iron ore. A newer process runs electricity through molten ore…"',
  now='Real furnace clip, then a code diagram of molten oxide electrolysis.',
  ask='Photos of a long hall of aluminium smelting cells (the closest real look of electrolysis at scale). Commons blocks my machine, so I need you to download them.',
  where='Commons: "File:Alba\'s Potlines.jpg", "File:Alba\'s Reduction Lines.jpg", "File:Salle de cuves Alcan Shawinigan.jpg", "File:KurriKurri Aluminium Smelter PotLine 1.webm".',
  yours=[('g07', 'Your Linz blast furnaces photo is historic (steam train). We already have a modern steelworks at 31:05, so I\'d skip it.')]),
 dict(t=1910, id='MJ 13', th='chem', kind='ph', mj=13, title='Chemical plants built from standard units',
  line='"Chemical plants become modular too, built from standard units in a factory…"',
  now='PLACEHOLDER card, static for 12 s (the longest still stretch in the film).',
  ask='Midjourney (prompt below), square-on and symmetric; the shot mirrors it in code.'),
 dict(t=1959, id='S11', th='rail', kind='opt', title='Robots lay high-speed rail (longer take)',
  line='"Robots lay high-speed rail at thousands of kilometres a year,"',
  now='2.6 s of rails coming down, slowed to 4.1 s.',
  ask='Only if you want it longer: a ground-level track-laying shot of 6 s or more, no logo.',
  where='YouTube "Plasser SVM 1000", "CRCC track laying machine"; Commons "Track-Laying machine CPG500.jpg".'),
 dict(t=2046, id='MJ 14', th='launcher', kind='ph', mj=14, title='The lunar electromagnetic launcher',
  line='"…and electromagnetic launchers throw the material into space without rockets…"',
  now='PLACEHOLDER card.', ask='Midjourney (prompt below).'),
 dict(t=2053, id='MJ 15', th='tug', kind='ph', mj=15, title='A reusable tug at a propellant depot',
  line='"Reusable tugs, refuelled at depots in space, haul cargo from orbit to orbit,"',
  now='PLACEHOLDER card.', ask='Midjourney (prompt below).'),
 dict(t=2171, id='S13 · MJ 16', th='coral', kind='ph', mj=16, title='Coral grown in nurseries and replanted',
  line='"Coral bred to survive hotter water is grown in nurseries and replanted on damaged reefs."',
  now='PLACEHOLDER card.',
  ask='Real first: an underwater coral-tree nursery with a diver.',
  where='NOAA "coral nursery" (public domain), Coral Restoration Foundation media, Commons "Category:Coral restoration".'),
 dict(t=2252, id='MJ 18', th='fans', kind='opt', mj=18, title='"Long walls of giant fans" (optional)',
  line='"Some is pulled straight out of the air by long walls of giant fans,"',
  now='Code build.', ask='Only if you prefer a photo: a direct-air-capture plant.',
  where='Climeworks Mammoth press photos.'),
 dict(t=2318, id='S12 · MJ 17', th='operation', kind='ph', mj=17, title='The future rock-weathering operation',
  line='"…an industry comparable in size to all the mining humanity does today… robot-built industry…"',
  now='PLACEHOLDER card, with the caption near the subtitle band.',
  ask='Real first: driverless haul trucks on a pit road (they exist today), or the Midjourney still.',
  where='"Komatsu FrontRunner AHS" (komatsu.com media), "Caterpillar Command", "Rio Tinto autonomous trucks Pilbara".'),
 dict(t=2455, id='S17', th='whale', kind='opt', title='Sperm-whale clicks (audio)',
  line='"Researchers are already using AI to decode the clicks of sperm whales…"',
  now='The clip\'s own 3.9 s underwater sound.',
  ask='A 20–40 s freely licensed recording of sperm-whale codas.',
  where='Commons "Cachalot coda exchange.ogg" (CC BY-SA); Watkins Marine Mammal Sound Database (WHOI).'),
 dict(t=2504, id='S14 · MJ 19', th='probe', kind='opt', mj=19, title='The first interstellar probe (optional now)',
  line='"…before 2040 the first probe designed for interstellar space is on its way."',
  now='Now a code diagram of probes leaving the Solar System; no placeholder.',
  ask='Optional: an official concept render, captioned as a concept.',
  where='interstellarprobe.jhuapl.edu (APL images).'),
 dict(t=2522, id='S14 · MJ 20', th='ocean', kind='ph', mj=20, title="Another world's oceans",
  line='"…a telescope that first shows us another world\'s oceans can one day be followed by a probe that goes there."',
  now='PLACEHOLDER card.',
  ask='Midjourney (prompt below), or a NASA Habitable Worlds Observatory concept image, captioned as a concept.'),
]

EXTRA = [  # Geoff's images not tied to a shot above
 ('g13', 'Factory billboard, "Software that improves itself" (Union Square, SF)', 'Maybe, for L9 ("AI has also started to speed up its own development", around 1:32). A real street moment before the METR page. But it\'s a startup\'s advert, not evidence. Usable freely only if it\'s your own photo.'),
 ('g02', 'Hollow-core fibre loss chart (Petrovich et al., Nature Photonics 2025, open access)', 'Skip. It\'s about long-distance cable; our line is light between chips.'),
 ('g04', 'Sodium vs lithium, energy and power (Carter et al., Energies 2025, CC BY 4.0)', 'Skip. Log axes, and our "Energy packed into a kilogram" chart already makes the point.'),
 ('g05', 'Sodium-ion "30% cheaper" cost breakdown (Guotai Junan, 2021)', 'Skip. The article it comes from is headlined as a disputed claim ("industry insiders tear apart the broker\'s report").'),
 ('g06', 'Frost crystals (Unsplash)', 'Skip. No line it belongs to.'),
 ('g08', 'Black-and-white steel pour (source unknown)', 'Skip. The furnace clip already covers this, and black-and-white won\'t match.'),
]

KIND = {'ph': ('Placeholder in the film now', '#e46c26'), 'gen': ('AI still to replace', '#6fa8dc'), 'opt': ('Optional upgrade', '#8a8f98')}
fmt = lambda s: f'{int(s)//60}:{int(s)%60:02d}'

def prompt_block(n):
    s = MJ.get(n)
    if not s: return ''
    out = []
    if s['prompt']: out.append(('', s['prompt']))
    for name, p in s['sub']: out.append((name, p + ' --ar 16:9 --style raw --s 50'))
    h = ''.join(f'<div class="pr"><div class="prh">Midjourney{(" · " + E(nm)) if nm else ""}<button class="cp" data-p="{E(p)}">Copy</button></div><code>{E(p)}</code></div>' for nm, p in out)
    if s['avoid']: h += f'<div class="av">Avoid: {E(s["avoid"])}</div>'
    return h

cards = []
for k, it in enumerate(I):
    lab, col = KIND[it['kind']]
    key = it['id'] + '|' + it['th']
    yours = ''.join(f'<div class="y"><img src="yours/{g}.jpg" loading="lazy"><p><b>From your images:</b> {E(n)}</p></div>' for g, n in it.get('yours', []))
    cards.append(f'''<article class="card k-{it["kind"]}" data-k="{E(key)}">
<div class="thumb"><img src="thumbs/{it["th"]}.jpg" loading="lazy"><span class="tc">{fmt(it["t"])}</span></div>
<div class="body"><div class="top"><span class="tag" style="background:{col}">{lab}</span><span class="id">{E(it["id"])}</span>
<label class="done"><input type="checkbox"> Got it</label></div>
<h2>{E(it["title"])}</h2><p class="line">{E(it["line"])}</p>
<p><b>Now:</b> {E(it["now"])}</p><p><b>Need:</b> {E(it["ask"])}</p>
{f'<p class="wh"><b>Where:</b> {E(it["where"])}</p>' if it.get("where") else ''}
{prompt_block(it["mj"]) if it.get("mj") else ''}{yours}
<textarea placeholder="Notes (file name, link, decision)…"></textarea></div></article>''')

extra = ''.join(f'<div class="ex"><img src="yours/{g}.jpg" loading="lazy"><div><b>{E(t)}</b><p>{E(v)}</p></div></div>' for g, t, v in EXTRA)
n_ph = sum(1 for i in I if i['kind'] == 'ph'); n_gen = sum(1 for i in I if i['kind'] == 'gen'); n_opt = sum(1 for i in I if i['kind'] == 'opt')

page = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Shots I need from you</title><style>
:root{{--bg:#111316;--fg:#e8eaed;--mut:#9aa0a6;--card:#1b1e23;--ln:#2c3038}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--fg);font:15px/1.45 system-ui,-apple-system,Segoe UI,sans-serif}}
header{{padding:24px 20px 8px;max-width:1100px;margin:auto}}h1{{margin:0 0 6px;font-size:26px}}header p{{color:var(--mut);margin:4px 0}}
.bar{{position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--ln);padding:10px 20px}}
.bar div{{max-width:1100px;margin:auto;display:flex;gap:8px;flex-wrap:wrap;align-items:center}}
.bar button{{background:var(--card);color:var(--fg);border:1px solid var(--ln);border-radius:16px;padding:6px 12px;cursor:pointer;font:inherit;font-size:13px}}
.bar button.on{{background:#e8eaed;color:#111}}#cnt{{margin-left:auto;color:var(--mut);font-size:13px}}
main{{max-width:1100px;margin:auto;padding:12px 20px 60px}}
.card{{display:grid;grid-template-columns:320px 1fr;gap:16px;background:var(--card);border:1px solid var(--ln);border-radius:10px;padding:14px;margin:14px 0}}
.card.got{{opacity:.45}}.thumb{{position:relative}}.thumb img{{width:100%;border-radius:6px;display:block}}
.tc{{position:absolute;left:6px;top:6px;background:#000c;padding:1px 7px;border-radius:4px;font:600 13px ui-monospace,monospace}}
.top{{display:flex;gap:10px;align-items:center;flex-wrap:wrap}}.tag{{color:#111;font-weight:600;font-size:12px;padding:2px 8px;border-radius:10px}}
.id{{color:var(--mut);font:12px ui-monospace,monospace}}.done{{margin-left:auto;font-size:14px;cursor:pointer;user-select:none}}
h2{{margin:6px 0 4px;font-size:18px}}.line{{color:#cfc6b8;font-style:italic;margin:2px 0 8px}}.body p{{margin:4px 0}}.wh{{color:#c8ccd2}}
.pr{{margin:8px 0 2px;background:#0d0f12;border:1px solid var(--ln);border-radius:6px;padding:8px}}
.prh{{display:flex;justify-content:space-between;align-items:center;color:var(--mut);font-size:12px;margin-bottom:4px}}
code{{display:block;white-space:pre-wrap;font:12.5px/1.45 ui-monospace,monospace;color:#d7dde4}}
.cp{{background:#2b6cb0;color:#fff;border:0;border-radius:4px;padding:3px 10px;cursor:pointer;font-size:12px}}.av{{color:var(--mut);font-size:12.5px;margin-top:2px}}
.y{{display:flex;gap:10px;align-items:flex-start;margin-top:10px;background:#1f2a1f;border:1px solid #33513a;border-radius:6px;padding:8px}}
.y img{{width:150px;border-radius:4px}}.y p{{margin:0;font-size:14px}}
textarea{{width:100%;margin-top:10px;min-height:38px;background:#0d0f12;color:var(--fg);border:1px solid var(--ln);border-radius:6px;padding:6px;font:inherit;font-size:14px;resize:vertical}}
h3{{margin:34px 0 6px}}.ex{{display:flex;gap:12px;background:var(--card);border:1px solid var(--ln);border-radius:8px;padding:10px;margin:10px 0}}
.ex img{{width:200px;border-radius:4px}}.ex p{{margin:4px 0;color:#c8ccd2}}#st{{color:var(--mut);font-size:12px}}
@media(max-width:760px){{.card{{grid-template-columns:1fr}}.y img,.ex img{{width:110px}}}}
</style></head><body>
<header><h1>Shots I need from you</h1>
<p>Everything still missing from the film, in film order. Times and frames come from the full cut of 12 Dec (42:44).</p>
<p>{n_ph} placeholders in the film now · {n_gen} AI-generated stills to replace · {n_opt} optional upgrades. Real footage or photos come first; the Midjourney prompt is the fallback. Your 15 images are matched in where they fit, and the rest are at the bottom.</p>
<p>Rules for footage: free licence (public domain, CC0, CC BY, CC BY-SA), or your fair-use call; 1080p or larger, 8–10 s usable, no watermark or burned-in text, no drone moves. Name files <code style="display:inline">ID_anything.ext</code> and paste the page URL in the notes.</p></header>
<div class="bar"><div><button data-f="all" class="on">All</button><button data-f="ph">Placeholders</button><button data-f="gen">AI stills</button><button data-f="opt">Optional</button><button data-f="todo">Not got yet</button><span id="cnt"></span><span id="st"></span></div></div>
<main>{''.join(cards)}
<h3>Your other images</h3><p style="color:var(--mut)">Not tied to a shot above. My verdict on each:</p>{extra}</main>
<script>
const KEY="shots_needed_v1";let st={{}};try{{st=JSON.parse(localStorage.getItem(KEY)||"{{}}")}}catch(e){{}}
let db=null,tm=null;const S=document.getElementById("st");
function apply(){{document.querySelectorAll(".card").forEach(c=>{{const s=st[c.dataset.k]||{{}};c.querySelector("input").checked=!!s.got;c.classList.toggle("got",!!s.got);c.querySelector("textarea").value=s.note||""}});count()}}
function count(){{const cs=[...document.querySelectorAll(".card")];document.getElementById("cnt").textContent=cs.filter(c=>(st[c.dataset.k]||{{}}).got).length+" of "+cs.length+" got"}}
function save(){{clearTimeout(tm);tm=setTimeout(async()=>{{try{{localStorage.setItem(KEY,JSON.stringify(st))}}catch(e){{}}if(db){{try{{await db.doc("shots/list").set({{st,at:new Date().toString()}});S.textContent="Saved"}}catch(e){{S.textContent="Saved on this device only"}}}}}},400)}}
document.querySelectorAll(".card").forEach(c=>{{const k=c.dataset.k;c.querySelector("input").addEventListener("change",e=>{{st[k]={{...(st[k]||{{}}),got:e.target.checked}};c.classList.toggle("got",e.target.checked);count();save()}});
c.querySelector("textarea").addEventListener("input",e=>{{st[k]={{...(st[k]||{{}}),note:e.target.value}};save()}})}});
document.querySelectorAll(".cp").forEach(b=>b.addEventListener("click",async()=>{{try{{await navigator.clipboard.writeText(b.dataset.p);b.textContent="Copied"}}catch(e){{const t=document.createElement("textarea");t.value=b.dataset.p;document.body.appendChild(t);t.select();document.execCommand("copy");t.remove();b.textContent="Copied"}}setTimeout(()=>b.textContent="Copy",1500)}}));
document.querySelectorAll(".bar button").forEach(b=>b.addEventListener("click",()=>{{document.querySelectorAll(".bar button").forEach(x=>x.classList.remove("on"));b.classList.add("on");const f=b.dataset.f;
document.querySelectorAll(".card").forEach(c=>{{const got=(st[c.dataset.k]||{{}}).got;c.style.display=(f==="all"||c.classList.contains("k-"+f)||(f==="todo"&&!got))?"":"none"}})}}));
apply();
(async()=>{{try{{const c=window.claude;if(!c||!c.use)return;const d=await c.use("db");if(!d)return;db=d;const snap=await db.collection("shots").get();for(const s of snap.docs){{if(s.id==="list"){{const x=s.data();if(x&&x.st){{st=x.st;apply()}}}}}}}}catch(e){{}}}})();
</script></body></html>'''
open(f'{H}/index.html', 'w').write(page)
print(len(I), 'cards', n_ph, n_gen, n_opt)
