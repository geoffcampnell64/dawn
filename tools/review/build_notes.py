"""Build the notes/review page (review/notes/) from review/deck/slides.json + review/notes/questions.json."""
import json, os, re, shutil
R = '/home/user/Dawn/'
slides = json.load(open(R + 'review/deck/slides.json'))
qs = json.load(open(R + 'review/notes/questions.json'))
items = []
for i, q in enumerate(qs, 1):
    items.append(dict(kind='q', group='Q', qn=i, id=q['id'], title=q['title'], body=q['body'], options=q.get('options'), label='Question ' + str(i) + ': ' + q['title']))
os.makedirs(R + 'review/notes/media', exist_ok=True)
for s in slides:
    if s['kind'] != 'video': continue
    base = re.sub(r'_[0-9a-f]{6}\.mp4$', '', os.path.basename(s['src']))
    sid = f"{base}@{s['s']:.1f}"
    src = R + 'review/deck/' + s['src']; dst = R + 'review/notes/' + s['src']
    if not os.path.exists(dst): shutil.copy(src, dst)
    items.append(dict(kind='shot', group=s['part'], id=sid.replace('/', '_'), src=s['src'], s=s['s'], e=s['e'], t=s['t'], dur=s['dur'], sec=s['sec'],
                      lines=s['lines'], text=s['text'], label=f"{s['sec']} {s['t']}: {s['text'][:70]}"))
used = {os.path.basename(x['src']) for x in items if 'src' in x}
for f in os.listdir(R + 'review/notes/media'):
    if f not in used: os.remove(R + 'review/notes/media/' + f)
tpl = open(R + 'tools/review/notes_template.html').read()
open(R + 'review/notes/index.html', 'w').write(tpl.replace('/*ITEMS*/[]', json.dumps(items).replace('</', '<\\/')))
print(len(items), 'items')
