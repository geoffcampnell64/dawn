"""Thumbnails round 3 (16 Dec): coin small or absent, plus a title-card thumbnail. Plates are frames from the v8 renders and the
packaging zip (review/packaging/thumbnail_images.zip); type is Archivo (the film's narrator face) set in HTML/CSS and rendered
with Playwright at 1280x720 (tools/packaging/shoot.js). Nothing generated. Usage: python3 -I tools/packaging/thumbs_v9.py PLATES_DIR OUT_DIR
PLATES_DIR holds dawn_clean.png, baby.png, night_open.png, hbomb.jpg, coin_heads.png (transparent)."""
import sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
P, OUT = pathlib.Path(sys.argv[1]).resolve(), pathlib.Path(sys.argv[2]).resolve()
OUT.mkdir(parents=True, exist_ok=True)
FONT = ROOT / 'motion/node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2'
GOLD, MINT, WHITE = '#E8B65A', '#3DDC97', '#F4F1EA'

BASE = f"""<style>
@font-face {{ font-family: A; src: url('file://{FONT}') format('woff2'); font-weight: 100 900; font-stretch: 62% 125%; }}
* {{ margin: 0; padding: 0; box-sizing: border-box; }}
body {{ width: 1280px; height: 720px; overflow: hidden; background: #000; font-family: A; color: {WHITE}; }}
.bg {{ position: absolute; inset: 0; background-size: cover; background-position: center; }}
.t {{ position: absolute; font-weight: 900; text-transform: uppercase; line-height: .9; letter-spacing: -.01em;
      text-shadow: 0 4px 24px rgba(0,0,0,.65); }}
.coin {{ position: absolute; filter: sepia(.9) saturate(1.5) hue-rotate(-6deg) brightness(1.02) contrast(1.15) drop-shadow(0 0 28px rgba(255,190,90,.75)) drop-shadow(0 0 70px rgba(255,150,60,.45)); }}
</style>"""

def img(name): return f"file://{P / name}"

THUMBS = {
    # 1. The title card, rebuilt for a phone: the film's dawn over the Earth, the title at poster size, and the coin as the
    #    rising sun (small). Gold only on DAWN, the word the image already says.
    't13_title_dawn': f"""
<div class="bg" style="background-image:url('{img('dawn_clean.png')}'); background-size: 135%; background-position: 50% 100%;"></div>
<div class="t" style="left:0; right:0; top:70px; text-align:center; font-size:50px; font-stretch:125%; font-weight:700; letter-spacing:.32em;">
  The <span style="color:{GOLD}">Dawn</span> of the</div>
<div class="t" style="left:0; right:0; top:140px; text-align:center; font-size:126px; font-stretch:78%;">Superintelligence</div>
<div class="t" style="left:0; right:0; top:262px; text-align:center; font-size:126px; font-stretch:125%; letter-spacing:.18em;">Era</div>
<img class="coin" src="{img('coin_heads.png')}" style="left:580px; top:418px; width:120px;">
""",
    # 2. Two futures, no big coin: the bomb against a sleeping baby, split down the middle, the coin tiny on the seam.
    't14_which_future': f"""
<div class="bg" style="right:640px; background-image:url('{img('hbomb.jpg')}'); background-position: 50% 45%;"></div>
<div class="bg" style="left:640px; background-image:url('{img('baby.png')}'); background-size: 190%; background-position: 38% 40%;"></div>
<div style="position:absolute; left:636px; top:0; bottom:0; width:8px; background:#000;"></div>
<div class="t" style="left:0; right:0; bottom:46px; text-align:center; font-size:112px; font-stretch:110%;">Which <span style="color:{GOLD}">one?</span></div>
<img class="coin" src="{img('coin_heads.png')}" style="left:590px; top:70px; width:100px;">
""",
    # 3. No coin: the baby and the year she grows up in. A face reads at any size; the number gives the stakes.
    't15_her_2040': f"""
<div class="bg" style="background-image:url('{img('baby.png')}'); background-size: 125%; background-position: 70% 45%;"></div>
<div style="position:absolute; inset:0; background:linear-gradient(90deg, rgba(0,0,0,.88) 0%, rgba(0,0,0,.55) 38%, rgba(0,0,0,0) 62%);"></div>
<div class="t" style="left:60px; top:150px; font-size:88px; font-stretch:115%;">Her world</div>
<div class="t" style="left:56px; top:238px; font-size:230px; font-stretch:100%; color:{GOLD};">2040</div>
""",
    # 4. No coin: the film's odds on the bomb. Fear-led; the darkest of the set.
    't16_one_in_four': f"""
<div class="bg" style="background-image:url('{img('hbomb.jpg')}'); background-position: 50% 40%;"></div>
<div style="position:absolute; inset:0; background:linear-gradient(0deg, rgba(0,0,0,.75) 0%, rgba(0,0,0,0) 55%);"></div>
<div class="t" style="left:0; right:0; bottom:60px; text-align:center; font-size:150px; font-stretch:112%;">Up to <span style="color:{GOLD}">1 in 4</span></div>
""",
    # 5. Coin tiny: the night side of the Earth at dawn, the coin as the sun, one hopeful line.
    't17_the_good_ending': f"""
<div class="bg" style="top:190px; bottom:-190px; background-image:url('{img('earth_p7.png')}'); background-size: 115%; background-position: 50% 0%;"></div>
<div class="t" style="left:70px; top:90px; font-size:118px; font-stretch:112%;">The good</div>
<div class="t" style="left:70px; top:196px; font-size:118px; font-stretch:112%; color:{GOLD};">ending</div>
<img class="coin" src="{img('coin_heads.png')}" style="left:1040px; top:330px; width:96px;">
""",
}


# --- t13 variants (Geoff, 16 Dec): the coin about twice the size, and both faces visible without the split.
TITLE = f"""
<div class="bg" style="background-image:url('{img('dawn_clean.png')}'); background-size: 135%; background-position: 50% 100%; top:70px; bottom:-70px;"></div>
<div class="t" style="left:0; right:0; top:34px; text-align:center; font-size:42px; font-stretch:125%; font-weight:700; letter-spacing:.32em;">
  The <span style="color:{GOLD}">Dawn</span> of the</div>
<div class="t" style="left:0; right:0; top:88px; text-align:center; font-size:116px; font-stretch:78%;">Superintelligence</div>
<div class="t" style="left:0; right:0; top:196px; text-align:center; font-size:104px; font-stretch:125%; letter-spacing:.18em;">Era</div>
"""
TAILS = "filter: grayscale(1) brightness(.42) contrast(1.5) sepia(.35) drop-shadow(0 0 18px rgba(140,170,255,.28));"
HEADS = "filter: sepia(.9) saturate(1.5) hue-rotate(-6deg) brightness(1.02) contrast(1.15) drop-shadow(0 0 30px rgba(255,190,90,.8)) drop-shadow(0 0 80px rgba(255,150,60,.5));"
THUMBS['t13b_title_flip_arc'] = TITLE + f"""
<img src="{img('b_tails_face_on.png')}" style="position:absolute; left:250px; top:470px; width:120px; opacity:.85; {TAILS}">
<img src="{img('e_edge_on_midflip.png')}" style="position:absolute; left:410px; top:418px; width:150px; opacity:.9; {HEADS}">
<img src="{img('a_heads_face_on.png')}" style="position:absolute; left:545px; top:300px; width:240px; {HEADS}">
"""
THUMBS['t13c_title_two_faces'] = TITLE + f"""
<img src="{img('g_tails_45.png')}" style="position:absolute; left:360px; top:318px; width:190px; {TAILS}">
<img src="{img('g_heads_45.png')}" style="position:absolute; left:730px; top:318px; width:190px; {HEADS}">
"""
THUMBS['t13d_title_tails_behind'] = TITLE + f"""
<img src="{img('d_tails_three_quarter.png')}" style="position:absolute; left:470px; top:320px; width:210px; opacity:.9; {TAILS}">
<img src="{img('c_heads_three_quarter.png')}" style="position:absolute; left:610px; top:290px; width:240px; {HEADS}">
"""

for name, body in THUMBS.items():
    (OUT / f'{name}.html').write_text(f"<html><head>{BASE}</head><body>{body}</body></html>")
# screenshots: node tools/packaging/shoot.js OUT_DIR (Playwright, 1280x720)
