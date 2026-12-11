"""P6-014 (Review 5 N68) media: the USGS eruption-column photo and NASA SAGE II aerosol optical depth, redrawn on our map.

    python3 -I tools/edit/p6_pinatubo_media.py

In:  assets/broll/P6/pinatubo/Pinatubo91eruption_plume_USGS_Harlow.jpg  (USGS, Dave Harlow, 12 June 1991; public domain, via Wikimedia Commons)
     assets/broll/P6/pinatubo/sage_pinatubo_NASA_EO1510.jpg             (NASA Earth Observatory image 1510, SAGE II 1020 nm optical depth, 4 panels; public domain)
Out: motion/public/p6/pinatubo_plume.jpg (1920 wide, graded lightly)
     motion/public/p6/sage_aod.json  {panels: [...], grid: 2 deg equirect 180 x 90, values log10(AOD) or null}
The SAGE panels (Hammer-like ellipses, 266 x 191 px each) are read back to optical depth through the image's own colour bar
(log, 1e-3 .. 1e-1), the black coast and grid lines filled from their neighbours, then resampled to a 2-degree grid and smoothed.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageEnhance
from scipy import ndimage

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'assets/broll/P6/pinatubo')
OUT = os.path.join(ROOT, 'motion/public/p6')

im = Image.open(os.path.join(SRC, 'Pinatubo91eruption_plume_USGS_Harlow.jpg')).convert('RGB')
im = im.resize((1920, round(1920 * im.size[1] / im.size[0])), Image.LANCZOS)
im = ImageEnhance.Contrast(im).enhance(1.06)
im.save(os.path.join(OUT, 'pinatubo_plume.jpg'), quality=90)

a = np.asarray(Image.open(os.path.join(SRC, 'sage_pinatubo_NASA_EO1510.jpg')).convert('RGB')).astype(float)
bar = a[462:469, 100:441].mean(0)                                   # colour bar, log10 AOD -3 .. -1
barv = np.linspace(-3, -1, len(bar))
PANELS = [dict(name='Apr-May 1991', x0=0, x1=265, y0=17, y1=208), dict(name='Jun-Jul 1991', x0=275, x1=539, y0=17, y1=208),
          dict(name='Aug-Sep 1991', x0=0, x1=265, y0=233, y1=424), dict(name='Dec 1993-Jan 1994', x0=275, x1=539, y0=233, y1=424)]
lon = np.arange(-179, 180, 2.0); lat = np.arange(89, -90, -2.0)
LON, LAT = np.meshgrid(np.radians(lon), np.radians(lat))
den = np.sqrt(1 + np.cos(LAT) * np.cos(LON / 2))
hx = 2 * np.sqrt(2) * np.cos(LAT) * np.sin(LON / 2) / den / (2 * np.sqrt(2))     # -1..1
hy = np.sqrt(2) * np.sin(LAT) / den / np.sqrt(2)                                # -1..1
out = []
for p in PANELS:
    sub = a[p['y0']:p['y1'] + 1, p['x0']:p['x1'] + 1]
    d = ((sub[:, :, None, :] - bar[None, None, :, :]) ** 2).sum(-1)
    k = d.argmin(-1); dist = np.sqrt(d.min(-1))
    val = barv[k]; ok = (dist < 45) & (sub.sum(-1) > 200) & (sub.max(-1) - sub.min(-1) > 60)
    # fill coastlines/grid from the nearest valid pixel
    idx = ndimage.distance_transform_edt(~ok, return_distances=False, return_indices=True)
    val = val[tuple(idx)]
    white = ndimage.binary_closing(sub.sum(-1) > 700, structure=np.ones((7, 7)))   # no data (polar caps; their grid lines closed over)
    white = ndimage.binary_opening(white, structure=np.ones((3, 3)))
    H, Wd = val.shape
    px = ((hx + 1) / 2 * (Wd - 1)).round().astype(int); py = ((1 - (hy + 1) / 2) * (H - 1)).round().astype(int)
    g = val[py, px]; nod = white[py, px]
    g = ndimage.gaussian_filter(np.where(nod, -3.0, g), 1.0)
    g = np.where(nod, np.nan, g)
    out.append(dict(name=p['name'], v=[[None if np.isnan(v) else round(float(v), 2) for v in row] for row in g]))
json.dump(dict(source='NASA SAGE II 1020 nm aerosol optical depth (NASA Earth Observatory 1510), read back from the published map', grid='2deg equirect, rows 89N..89S, cols 179W..179E', unit='log10 AOD', panels=out),
          open(os.path.join(OUT, 'sage_aod.json'), 'w'), separators=(',', ':'))
print('ok', [p['name'] for p in out])
