"""Find real reference photos (Creative Commons / public domain) on Openverse (indexes Wikimedia Commons, Flickr and more).
Saves a numbered contact sheet + a JSON of candidates (licence, creator, page) so a pick can be credited or used as a reference.
Usage: python3 -I tools/source/openverse.py ROOT SHOT "query one" ["query two" ...]  ->  gen/refsearch/<SHOT>/sheet.jpg, cands.json"""
import io, json, subprocess, sys, urllib.parse
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
ROOT, SHOT, QS = Path(sys.argv[1]), sys.argv[2], sys.argv[3:]
OUT = ROOT / 'gen/refsearch' / SHOT; OUT.mkdir(parents=True, exist_ok=True)
get = lambda u: subprocess.run(['curl', '-sS', '-m', '40', '-A', 'dawn-film-research', u], capture_output=True).stdout
cands, seen = [], set()
for q in QS:
    u = 'https://api.openverse.org/v1/images/?' + urllib.parse.urlencode({'q': q, 'page_size': 20, 'license_type': 'commercial,modification', 'aspect_ratio': 'wide'})
    for r in json.loads(get(u) or b'{}').get('results', []):
        if r['id'] in seen: continue
        seen.add(r['id']); cands.append({'q': q, 'title': r['title'], 'license': f"{r['license']} {r.get('license_version') or ''}".strip(), 'creator': r.get('creator'),
                                         'page': r.get('foreign_landing_url'), 'url': r['url'], 'thumb': r.get('thumbnail'), 'w': r.get('width'), 'h': r.get('height'), 'source': r['source']})
F = ImageFont.truetype(str(ROOT / 'edit/fonts/IBMPlexMono-Regular.ttf'), 16)
tiles = []
for i, c in enumerate(cands[:48]):
    try: im = Image.open(io.BytesIO(get(c['thumb'] or c['url']))).convert('RGB')
    except Exception: continue
    im.thumbnail((320, 200)); t = Image.new('RGB', (320, 220), (12, 12, 12)); t.paste(im, ((320 - im.width) // 2, 0))
    ImageDraw.Draw(t).text((4, 202), f"{i:02d} {c['source']} {c['license']}"[:38], fill=(255, 220, 0), font=F); tiles.append(t)
cols = 6; sheet = Image.new('RGB', (cols * 320, ((len(tiles) + cols - 1) // cols) * 220), (0, 0, 0))
for k, t in enumerate(tiles): sheet.paste(t, ((k % cols) * 320, (k // cols) * 220))
sheet.save(OUT / 'sheet.jpg', quality=85); json.dump(cands, open(OUT / 'cands.json', 'w'), indent=1)
print(OUT / 'sheet.jpg', len(cands), 'candidates')
