# Sections of the round-2 decision page (exec'd by build2.py: put, fig, vid, choice, E, S, ROOT are in scope)
def aud(src, cap=''):
    return f'<figure><audio controls preload="none" src="{src}" style="width:100%"></audio><figcaption>{E(cap)}</figcaption></figure>'
def notes(cid, q, ph='Type here'):
    return f'<div class="ask"><p class="q">{E(q)}</p><textarea data-n="{cid}" placeholder="{E(ph)}"></textarea></div>'
R = ' (recommended)'

# ---- 1. narration ----
T5 = "The coin is already in the air. This film follows one path where it lands well. First, how fast it's happening and why the next few years are the dangerous part. Then the agreements that could keep it safe, and the world that gets built once they hold. Most of them have to be in place before 2030."
M2 = "This film is a scenario. It assumes that in 2027 an AI can do the work of the best researchers, and that within a year or two it becomes a superintelligence. That timing follows AI 2027, a scenario from the AI Futures Project, and if it slips, most of what follows still happens later. I built a simulation of the years to 2040, ran each set of policy choices ten thousand times, and follow one typical run that goes well. Dates for science, medicine and space come from expert forecasts. On screen, the simulation's numbers carry this mark and the forecasts carry this one."
L3 = "In an ordinary week, most of the world's adults go to work."
CB = "None of these cures arrives on its own. They come in the runs where the agreements were made before 2030."
rows = [('Thesis (T5), replaces the last sentence of L1', T5), ('L3, same words, re-recorded (the old take repeats L5\'s numbers)', L3),
        ('Method (M2), replaces L19 and L21, about 40 s shorter', M2), ('Coin callback (b), end of Part Three, after L87', CB)]
h = '<p class="lede">These are the lines you picked on the script pages. They need recording (ElevenLabs, the film\'s voice and settings, 4 lines). ' \
    'B1\'s new ruler visual is timed to the M2 recording, so it waits for this.</p>'
h += ''.join(f'<div class="item"><h3>{E(t)}</h3><blockquote>{E(x)}</blockquote></div>' for t, x in rows)
h += '<p class="small">Note: on the older script page thesis option D was also ticked; the newer thesis page has T5. I am taking T5.</p>'
h += choice('vo_record', 'Record these four lines now?', ['Yes, record all four' + R, 'Change a line first (say which)', 'Not yet'])
h += '<div class="item"><h3>L27: does the recording say "ours" or "hours"?</h3><p>The line should end "…an hour of their work is worth far more than an hour of <b>ours</b>." Listen to the end:</p>'
h += aud(put('vo/P1/L27.mp3', 'L27.mp3'), 'L27 as it is in the film now')
h += choice('l27', 'What do you hear at the end?', ['"ours": keep it', '"hours": re-record it'], note=False) + '</div>'
S.append(('narration', 'Narration to record', h))

# ---- 2. ending ----
h = '<p class="lede">The 1080p physics coin is rendered. This is it up to the cut (12.4 s), without the quote; the quote and the black after the cut are laid on next (COIN-END is queued).</p>'
h += vid(put('review/coin/COIN-LAND_v3b_1080p_render_960.mp4', 'coin_1080.mp4'), 'The final coin render, shown at 960 px')
h += choice('ending', 'The ending coin', ['Approve' + R, 'Change something (say what)'])
S.append(('ending', 'The ending', h))

# ---- 3. match cuts ----
MC = [('j3', 'Into Part Three: the orb in the hand becomes the globe', 'review/match_cuts/J3_orb_into_P3_BEFORE_AFTER.mp4', None, 'The coin comes round to the hand-and-sun face; the camera dives at the orb the hand holds; the orb opens into the globe and descends onto the Part Three card. It rhymes with J2 and with the opening.'),
      ('j4', 'Into Part Four: the lifespan chart\'s year axis becomes the gap ruler', 'review/match_cuts/J4_axis_into_P4_BEFORE.mp4', 'review/match_cuts/J4_axis_into_P4.mp4', 'The last chart of Part Three keeps its year axis; the axis slides and becomes the ruler on the Part Four card.'),
      ('j5', 'Into Part Five: the ITER pit goes to heat vision and dissolves into the card', 'review/match_cuts/J5_heat_into_P5_BEFORE.mp4', 'review/match_cuts/J5_heat_into_P5.mp4', 'The fusion pit is re-seen through the cards\' thermal palette and melts into the Part Five card.'),
      ('j6', 'Into Part Six: the camera climbs off low orbit onto the card', 'review/match_cuts/J6_orbit_into_P6_BEFORE.mp4', 'review/match_cuts/J6_orbit_into_P6.mp4', 'The orbital limb at the end of Part Five keeps rising until it becomes the Part Six card\'s planet.'),
      ('x2', 'Out of the Part Two card: the gap ruler slides onto the first shot\'s year line', None, 'review/match_cuts/X2_ruler_out_of_P2.mp4', 'Instead of the type fading, the ruler on the card slides down and becomes the year line of the first chart.')]
h = '<p class="lede">J2 (the rim ignites) is approved and its coin is rendering. These are the other chapter joins, built and waiting for you. Each is about 2 to 2.6 s of picture; the narration does not move.</p>'
for cid, t, a, b, d in MC:
    m = ''
    if a and b: m = f'<div class="two">{vid(put(a, cid + "_before.mp4"), "Now")}{vid(put(b, cid + "_new.mp4"), "Proposed")}</div>'
    elif a: m = vid(put(a, cid + '_ba.mp4'), 'Now | proposed, side by side')
    else: m = vid(put(b, cid + '_new.mp4'), 'Proposed')
    h += f'<div class="item"><h3>{E(t)}</h3><p>{E(d)}</p>{m}{choice(cid, "Use it?", ["Yes" + R, "No, keep the current cut", "Change it (say how)"])}</div>'
S.append(('cuts', 'Chapter match cuts', h))

# ---- 4. charts ----
h = '<p class="lede">You asked for every chart to have its own touch tied to what its data physically is (like the solar panel, the robot gradient, the stone bars, the CO₂ curve over the photo). ' \
    'I am going through all 118 and will put a plan on its own page: per chart, keep as is or the specific upgrade, for you to approve before anything is built. Two calls first:</p>'
h += choice('ch_colour2', 'On charts, which wins: each chart\'s own colours, or the film-wide "steel instead of neon cyan" and machine-colour rule you approved?',
            ['Each chart keeps its own colours; steel and the colour rule apply only to non-chart glows' + R, 'Apply steel and the colour rule to charts too', 'Decide chart by chart on the plan page'])
h += '<div class="item"><h3>The math chart (Part Three, the 300 open problems)</h3><p>Now: the threads fan out in no order, and the green May-to-November band at the right edge doesn\'t say clearly which problems were solved. ' \
     'There are no published solve dates per problem, only "solved since May 2026".</p>'
h += fig(put('review/charts/current/040_P3A_River.jpg', 'river_now.jpg'), 'Now')
h += choice('river', 'How should it read?', ['Sort by age (oldest at top); on "since May 2026" every solved thread turns mint along its whole length, from the year it was posed to now' + R,
            'Sort by age; solved threads end in bright knots stacked in a labelled "solved May to Nov 2026" column', 'Sort by age; on "since May" the solved threads lift out and regroup as their own bundle above the open ones']) + '</div>'
S.append(('charts', 'Charts', h))

# ---- 5. text ----
TX = [('02', 'B6 the hall of AI researchers'), ('03', 'P2-003 the people who review'), ('04', 'P2-020 the campaign planner'),
      ('05', 'P2-030 "About sixty days"'), ('06', 'P2-033 the list'), ('07', 'P3B high blood pressure'), ('08', 'P7-008 your representative')]
h = '<p class="lede">The text audit: of 680 pieces of on-screen text, 222 get rewritten and 57 cut. Seven of the busiest scenes, before and after (B1 is left out: it is being rebuilt as the ruler).</p>'
for n, t in TX:
    h += f'<div class="pair"><p class="ptitle">{E(t)}</p><div class="two">{fig(put(f"review/text_examples/{n}_before.jpg", f"t{n}_b.jpg"), "Before")}{fig(put(f"review/text_examples/{n}_after.jpg", f"t{n}_a.jpg"), "After")}</div></div>'
h += choice('text', 'The on-screen text edits', ['Apply all' + R, 'Apply, except the ones in my notes'])
S.append(('text', 'On-screen text', h))

# ---- 6. marks ----
h = '''<p class="lede">Two marks, placed by where a number comes from.</p>
<div class="rule"><h3>SIMULATION</h3><p>Numbers from your model (the typical run that goes well): computing power, electricity, solar and batteries, robots and factories, emissions and CO₂, work hours and the two crossovers, the dividend and leverage, and any count or odds taken from runs. (Deaths averted keeps SIMULATION: your pick.)</p></div>
<div class="rule"><h3>EXPERT FORECAST (new mark)</h3><p>Dates and outcomes taken from expert forecasts read against the timeline: science milestones, medicine (malaria, gene edits, Alzheimer's, HIV, cancer, life expectancy), fusion, and space. The M2 method line introduces it ("the forecasts carry this one").</p></div>
<div class="rule"><h3>No mark</h3><p>Measured history and today's facts, each with its source line. Scenario assumptions (like 20¢ desalination) say "this film's scenario" in the source line.</p></div>'''
h += choice('marks', 'The forecast / simulation rule', ['Yes' + R, 'No'])
S.append(('marks', 'Forecast or simulation', h))

# ---- 7. clips ----
jobs = json.load(open(os.path.join(ROOT, 'gen/ambient/jobs.json')))
NM = {'hwprime_quarry': 'Quarry trucks with dust', 'hwprime_dac': 'Air-capture fans, worker walking', 'hwprime_lunar': 'Lunar launcher getting ready',
      'hwprime_chem': 'Chemical plant activity, slow orbit', 'hwprime_coral': 'Coral: bubbles and shimmer'}
tot = sum(j['est_usd'] for j in jobs)
h = f'<p class="lede">The fal credits are in. Each clip starts from your Midjourney still; HappyWan Prime, 1080p, about ${tot:.2f} for all five, one take each. I show each result before it goes in.</p>'
for j in jobs:
    st = j['input']['start_image_url'].replace('@file:', '')
    h += f'<div class="item"><h3>{E(NM.get(j["tag"], j["tag"]))} <span class="small">{E(j["shot"])} · {j["input"]["duration"]} s · ${j["est_usd"]:.2f}</span></h3>' \
         f'<div class="two">{fig(put(st, j["tag"] + ".jpg", 1200), "Start still")}<div><p class="small">Motion prompt</p><blockquote>{E(j["input"]["prompt"])}</blockquote></div></div>' \
         f'{choice("clip_" + j["tag"], "Generate it?", ["Yes, as written", "Change the prompt (say how)", "Skip"])}</div>'
S.append(('clips', 'Ambient clips', h))

# ---- 8. credits ----
h = '<p class="lede">Footage credits go in the description. For your supplied clips I need where each came from and its licence (a link or a name is enough).</p>'
for cid, t in [('cred_F31', 'PBS Terra turbines (thermal), Part Four'), ('cred_F32', 'Quincy server aisle, Section A'), ('cred_F34', 'Submarine in Arctic ice, Part Two card'),
               ('cred_F35', 'Open-plan office, Part Five'), ('cred_F36', 'Robot unloading a shipping container, Part Five'),
               ('cred_F37', 'Cultured meat in a pan, Part Five (the clip carries a brand mark, cropped on screen)'), ('cred_F38', 'Humanoid carrying a tote in a warehouse, Part Four (logistics company title card and logo, left out on screen)')]:
    h += notes(cid, t, 'Source and licence')
S.append(('credits', 'Credits for your clips', h))
