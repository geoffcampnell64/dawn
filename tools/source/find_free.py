"""Find free real images for shots: NASA Image Library (public domain) + Wikimedia Commons (PD / CC0 / CC BY only).
Writes sourcing/candidates.json (shot -> candidates with url, licence, author, page) and sourcing/sheets/<shot>.jpg.
CC BY-SA is recorded but marked 'sa' (share-alike: avoid for the film unless nothing else fits).
Usage: python3 -I tools/source/find_free.py /path/to/Dawn [shot ...]"""
import io, json, re, sys, urllib.error, urllib.parse, urllib.request
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(sys.argv[1]); OUT = ROOT / 'sourcing'; (OUT / 'sheets').mkdir(parents=True, exist_ok=True)
UA = {'User-Agent': 'DawnFilmSourcing/0.1 (research; contact via repository)'}
Q = {  # shot: (nasa queries, commons queries)
 'P1-014': ([], ['server room aisle data center', 'data centre server racks corridor']),
 'P1-018': ([], ['data center cooling tower', 'data centre campus aerial']),
 'P1-021': ([], ['data center aerial fog', 'data centre aerial view']),
 'P1-039': ([], ['container terminal empty cranes dusk', 'port cranes dusk']),
 'P1-025': ([], ['data center at night', 'data centre night lights']),
 'P1-032': ([], ['industrial robots production line', 'car factory robots welding']),
 'P1-005': ([], ['container terminal aerial', 'container port aerial view']),
 'P1-009a': ([], ['combine harvester field sunrise', 'combine harvester wheat field']),
 'P1-040a': ([], ['suspension bridge fog', 'bridge in fog']),
 'P2-010': ([], ['parliament chamber empty', 'empty debating chamber']),
 'P2-014': ([], ['grid control room', 'electricity control center operators']),
 'P2-039': ([], ['pumpjack sunset', 'oil pumpjacks silhouette']),
 'P2-044': ([], ['Alaska town mountains dusk', 'Alaska town winter evening']),
 'P3-007': ([], ['empty lecture hall blackboard', 'lecture hall chalkboard']),
 'P3-010': ([], ['laboratory automation robot', 'robotic laboratory liquid handling']),
 'P3-015': ([], ['cell fluorescence microscopy', 'confocal microscopy cell organelles']),
 'P3-021': ([], ['Plasmodium red blood cell scanning electron', 'malaria infected red blood cell SEM']),
 'P3-025': ([], ['Mycobacterium tuberculosis scanning electron micrograph', 'bacteria scanning electron micrograph']),
 'P3-037': ([], ['cardiomyocytes fluorescence', 'heart muscle cells microscopy']),
 'P3-040': ([], ['rural health clinic solar panel', 'health centre Africa solar']),
 'P4-002': ([], ['transmission towers fog', 'power lines mist morning']),
 'P4-005': ([], ['gas turbine power plant', 'gas fired power station dusk']),
 'P4-008': (['solar array sunrise'], ['solar farm sunrise', 'solar park rows sunset']),
 'P4-025': ([], ['sea horizon dawn moon', 'ocean horizon dawn']),
 'P4-026': ([], ['tokamak plasma', 'JET tokamak interior']),
 'P4-028': ([], ['ITER construction', 'fusion reactor construction site']),
 'P5-015': ([], ['blast furnace tapping', 'molten iron steel plant']),
 'P5-019': ([], ['coastal town desert sea', 'dry coastal town']),
 'P5-021': (['Almeria greenhouses'], ['Almeria greenhouses aerial', 'sea of plastic Almeria']),
 'P5-022': ([], ['track laying machine', 'railway track renewal train']),
 'P5-024': ([], ['fermentation tanks stainless steel', 'brewery fermentation tanks']),
 'P5-026': ([], ['drip irrigation field', 'drip irrigation sunrise']),
 'P5-028': (['lunar south pole', 'Shackleton crater'], ['lunar south pole']),
 'P6-005': ([], ['city heat haze sunset', 'smog city sunset']),
 'P6-010': ([], ['coral reef sunlight underwater', 'coral reef NOAA']),
 'P6-011': ([], ['coral nursery trees', 'coral restoration nursery']),
 'P6-012': ([], ['forest mist morning', 'misty forest layers']),
 'P6-013': (['ER-2 high altitude', 'WB-57 high altitude'], []),
 'P6-020': ([], ['basalt columns rain', 'basalt columns mist']),
 'P6-021': (['braided river delta', 'braided river'], ['braided river aerial']),
 'P6-023': ([], ['fertilizer spreader field', 'spreading lime field']),
 'P6-026': (['open pit mine'], ['open pit mine aerial', 'open-pit mine haul trucks']),
 'P7-015': ([], ['sperm whale underwater', 'sperm whale NOAA']),
 'P7-016': (['far side moon crater', 'Daedalus crater'], []),
}
LIC_OK = re.compile(r'public domain|^pd|cc0|cc[- ]by(?![- ]?sa)|cc by \d', re.I)

import time
def get(url, tries=5):
    for k in range(tries):
        try:
            time.sleep(3.0)  # be gentle with the APIs (Commons throttles)
            return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()
        except urllib.error.HTTPError as e:
            if e.code != 429 or k == tries - 1: raise
            time.sleep(30 * (k + 1))

def nasa(q):
    d = json.loads(get('https://images-api.nasa.gov/search?' + urllib.parse.urlencode({'q': q, 'media_type': 'image', 'page_size': 6})))
    out = []
    for it in d['collection']['items'][:5]:
        m = it['data'][0]; th = next((l['href'] for l in it.get('links', []) if l.get('rel') == 'preview'), None)
        if th: out.append({'src': 'NASA', 'id': m['nasa_id'], 'title': m.get('title', '')[:90], 'thumb': th.replace('http:', 'https:'),
                           'page': f"https://images.nasa.gov/details/{m['nasa_id']}", 'licence': 'Public domain (NASA)', 'author': m.get('photographer') or m.get('center', 'NASA'), 'ok': True})
    return out

def commons(q):
    p = {'action': 'query', 'format': 'json', 'generator': 'search', 'gsrsearch': q + ' filetype:bitmap', 'gsrnamespace': 6, 'gsrlimit': 12,
         'prop': 'imageinfo', 'iiprop': 'url|extmetadata|size', 'iiurlwidth': 480}
    d = json.loads(get('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(p)))
    out = []
    for pg in sorted(d.get('query', {}).get('pages', {}).values(), key=lambda x: x.get('index', 99)):
        ii = pg['imageinfo'][0]; md = ii.get('extmetadata', {})
        lic = re.sub('<[^>]+>', '', md.get('LicenseShortName', {}).get('value', '')); art = re.sub('<[^>]+>', '', md.get('Artist', {}).get('value', ''))[:60]
        if ii.get('width', 0) < 1600: continue  # too small for 1080p
        sa = bool(re.search(r'sa', lic, re.I) and 'cc' in lic.lower())
        if not (LIC_OK.search(lic) or sa): continue
        out.append({'src': 'Commons', 'id': pg['title'], 'title': pg['title'][5:95], 'thumb': ii['thumburl'], 'full': ii['url'], 'w': ii['width'], 'h': ii['height'],
                    'page': ii['descriptionurl'], 'licence': lic, 'author': art, 'ok': not sa, 'sa': sa})
    return out

def sheet(shot, cands):
    f = ImageFont.truetype(str(ROOT / 'edit/fonts/IBMPlexMono-Regular.ttf'), 13)
    tiles = []
    for k, c in enumerate(cands[:8]):
        try: im = Image.open(io.BytesIO(get(c['thumb']))).convert('RGB')
        except Exception: continue
        im.thumbnail((360, 240)); t = Image.new('RGB', (360, 280), (20, 16, 14)); t.paste(im, ((360 - im.width) // 2, 0))
        d = ImageDraw.Draw(t); tag = f"{k}  {c['src']}  {'SA ' if c.get('sa') else ''}{c['licence'][:28]}"
        d.text((6, 246), tag, font=f, fill=(245, 230, 222) if c['ok'] else (200, 120, 90)); d.text((6, 262), c['title'][:44], font=f, fill=(168, 137, 92))
        tiles.append(t)
    if not tiles: return
    s = Image.new('RGB', (4 * 364, 40 + ((len(tiles) + 3) // 4) * 284), (10, 8, 7)); ImageDraw.Draw(s).text((8, 10), shot, font=ImageFont.truetype(str(ROOT / 'edit/fonts/IBMPlexMono-Regular.ttf'), 22), fill=(245, 230, 222))
    for k, t in enumerate(tiles): s.paste(t, ((k % 4) * 364, 40 + (k // 4) * 284))
    s.save(OUT / 'sheets' / f'{shot}.jpg', quality=85)

prev = json.loads((OUT / 'candidates.json').read_text()) if (OUT / 'candidates.json').exists() else {}
shots = sys.argv[2:] or [k for k in Q if k not in prev]
for shot in shots:
    nq, cq = Q[shot]; cands, seen = [], set()
    for q in nq:
        for c in nasa(q):
            if c['id'] not in seen: seen.add(c['id']); cands.append(c)
    for q in cq:
        for c in commons(q):
            if c['id'] not in seen: seen.add(c['id']); cands.append(c)
    cands.sort(key=lambda c: not c['ok'])
    prev[shot] = cands[:8]; sheet(shot, cands)
    (OUT / 'candidates.json').write_text(json.dumps(prev, indent=1))  # save as we go
    print(shot, len(cands), 'candidates', sum(c['ok'] for c in cands[:8]), 'clean', flush=True)
