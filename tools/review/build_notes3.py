"""Build the notes/review page (review/notes3/) from review/deck/slides.json + review/notes3/questions.json."""
import json, os, re, shutil, subprocess
R = '/home/user/Dawn/'
slides = json.load(open(R + 'review/deck/slides.json'))
qs = json.load(open(R + 'review/notes3/questions.json'))
items = []
os.makedirs(R + 'review/notes3/media', exist_ok=True)
vids = [x for x in slides if x['kind'] == 'video']
def clips_for(spec):
    out = []
    for sub, n in spec:
        hit = next((i for i, x in enumerate(vids) if sub.lower() in x['text'].lower()), None)
        if hit is None: continue
        grp = vids[hit:hit + n]; grp = [g for g in grp if g['src'] == vids[hit]['src']]
        out.append(dict(src=grp[0]['src'], s=grp[0]['s'], e=grp[-1]['e'], cap=f"{grp[0]['sec']} · {grp[0]['t'].split('–')[0]}–{grp[-1]['t'].split('–')[1]}",
                        text=' '.join(g['text'] for g in grp)))
    return out
for i, q in enumerate(qs, 1):
    cl = clips_for(q.get('clips', []))
    if q.get('file') and os.path.exists(R + q['file']):
        prox = 'media/' + os.path.basename(q['file'])
        if not os.path.exists(R + 'review/notes3/' + prox):
            import subprocess
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', R + q['file'], '-vf', 'scale=640:-2', '-c:v', 'libx264', '-crf', '30', '-preset', 'veryfast', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', R + 'review/notes3/' + prox], check=True)
        d = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', R + 'review/notes3/' + prox]).decode()) if True else 0
        cl = [dict(src=prox, s=0, e=round(d, 2), cap=q.get('filecap', ''), text='')] + cl
    items.append(dict(kind='q', group='Q', qn=i, id=q['id'] if q['id'].startswith('r3-') else 'r3-' + q['id'], title=q['title'], body=q['body'], options=q.get('options'), clips=cl,
                      label='Question ' + str(i) + ': ' + q['title']))
os.makedirs(R + 'review/notes3/media', exist_ok=True)
for s in slides:
    if s['kind'] != 'video': continue
    base = re.sub(r'_v\d+$', '', re.sub(r'_[0-9a-f]{6}\.mp4$', '', os.path.basename(s['src'])))
    sid = f"{base}@{s['s']:.1f}"
    src = R + 'review/deck/' + s['src']; dst = R + 'review/notes3/' + s['src']
    if not os.path.exists(dst): shutil.copy(src, dst)
    items.append(dict(kind='shot', group=s['part'], id='r3-' + sid.replace('/', '_'), src=s['src'], s=s['s'], e=s['e'], t=s['t'], dur=s['dur'], sec=s['sec'],
                      lines=s['lines'], text=s['text'], label=f"{s['sec']} {s['t']}: {s['text'][:70]}"))
used = {os.path.basename(x['src']) for x in items if 'src' in x} | {os.path.basename(c['src']) for x in items for c in x.get('clips', [])}
for f in os.listdir(R + 'review/notes3/media'):
    if f not in used: os.remove(R + 'review/notes3/media/' + f)
tpl = open(R + 'tools/review/notes3_template.html').read()
open(R + 'review/notes3/index.html', 'w').write(tpl.replace('/*ITEMS*/[]', json.dumps(items).replace('</', '<\\/')))
print(len(items), 'items')
