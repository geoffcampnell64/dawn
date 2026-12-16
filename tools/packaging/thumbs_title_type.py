"""Title-card thumbnail, round 2 (16 Dec): the coin flip between t13d (tails behind heads) and t13b (mid-flip arc), coins graded
so the reliefs read (tools/packaging/coin_grade.py), and four typographic treatments built from the film's three voices:
Archivo (narrator, width axis), Newsreader italic (the archive / history), IBM Plex Mono (the machine / data).
Writes HTML into OUT_DIR; screenshot with: node tools/packaging/shoot.js OUT_DIR
Usage: python3 -I tools/packaging/thumbs_title_type.py PLATES_DIR OUT_DIR"""
import sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[2]; NM = ROOT / 'motion/node_modules'
P, OUT = pathlib.Path(sys.argv[1]).resolve(), pathlib.Path(sys.argv[2]).resolve(); OUT.mkdir(parents=True, exist_ok=True)
img = lambda n: f'file://{P / n}'
GOLD, AMBER, CREAM, STEELC = '#E8B65A', '#FF9A3C', '#F6EFE2', '#8E9AB3'
CSS = f"""<style>
@font-face {{ font-family: A; src: url('file://{NM}/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2'); font-weight: 100 900; font-stretch: 62% 125%; }}
@font-face {{ font-family: N; src: url('file://{NM}/@fontsource-variable/newsreader/files/newsreader-latin-opsz-italic.woff2'); font-weight: 200 800; font-style: italic; }}
@font-face {{ font-family: M; src: url('file://{NM}/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2'); font-weight: 500; }}
* {{ margin: 0; padding: 0; box-sizing: border-box; }}
body {{ width: 1280px; height: 720px; overflow: hidden; background: #000; color: {CREAM}; font-family: A; }}
.abs {{ position: absolute; }} .c {{ left: 0; right: 0; text-align: center; }}
.plate {{ position: absolute; inset: 0; background: url('{img('dawn_clean.png')}') 50% 100% / 135% no-repeat; }}
.lit {{ background: linear-gradient(180deg, #FFF8EA 0%, #F7E3BE 52%, {AMBER} 100%); -webkit-background-clip: text; background-clip: text; color: transparent;
        filter: drop-shadow(0 6px 18px rgba(255,140,40,.28)) drop-shadow(0 2px 2px rgba(0,0,0,.6)); }}
</style>"""

def coins(cx=640, base=560, scale=1.0, arc=True):
    """Heads (3/4, big) in front, tails (3/4) tucked behind on the left, and a faint mid-flip coin plus a thin arc where it came
    from: both faces readable, and the eye reads it as a flip that is landing heads."""
    s = scale; H = 250 * s; T = 190 * s; E = 120 * s
    hx, hy = cx - H * .32, base - H - 4; tx, ty = hx - T * .62, hy + H * .18; ex, ey = tx - E * 1.15, ty + T * .52
    arc_svg = f"""<svg class="abs" style="left:0;top:0" width="1280" height="720"><path d="M {ex - 30} {ey + E * .45} Q {tx - 40} {ty - 70 * s} {hx + H * .5} {hy - 26 * s}"
      stroke="rgba(255,214,150,.35)" stroke-width="2.4" fill="none" stroke-dasharray="2 9" stroke-linecap="round"/></svg>""" if arc else ''
    return f"""{arc_svg}
<div class="abs" style="left:{hx - H * .45}px; top:{hy - H * .45}px; width:{H * 1.9}px; height:{H * 1.9}px; border-radius:50%;
  background: radial-gradient(closest-side, rgba(255,184,90,.42), rgba(255,140,50,.14) 55%, rgba(0,0,0,0) 100%);"></div>
{f'<img class="abs" src="{img("e_edge_on_midflip_g.png")}" style="left:{ex}px; top:{ey}px; width:{E}px; opacity:.55; filter: blur(.6px);">' if arc else ''}
<img class="abs" src="{img('d_tails_three_quarter_g.png')}" style="left:{tx}px; top:{ty}px; width:{T}px; filter: drop-shadow(0 6px 14px rgba(0,0,0,.7));">
<img class="abs" src="{img('c_heads_three_quarter_g.png')}" style="left:{hx}px; top:{hy}px; width:{H}px; filter: drop-shadow(0 10px 20px rgba(0,0,0,.55));">"""

T = {}
# A. DAWNLIGHT: the history voice (Newsreader italic) introduces the machine word; the big word is lit from below by the
#    sunrise it sits above; ERA is a hairline, wide and quiet, so SUPERINTELLIGENCE does the shouting.
T['tt1_dawnlight'] = f"""<div class="plate" style="top:80px; bottom:-80px"></div>
<div class="abs c" style="top:26px; font-family:N; font-style:italic; font-weight:420; font-size:58px; color:#F2D9AE; letter-spacing:.01em;">the dawn of the</div>
<div class="abs c lit" style="top:92px; font-weight:900; font-stretch:70%; font-size:138px; line-height:1; letter-spacing:-.005em;">SUPERINTELLIGENCE</div>
<div class="abs c" style="top:236px; font-weight:250; font-stretch:125%; font-size:46px; letter-spacing:.78em; padding-left:.78em; color:{CREAM};">ERA</div>
{coins(640, 600)}"""
# B. RISING: the word itself is the sunrise, sitting on the Earth's limb and lit from below by it; the coins are
#    in the sky above it, the archive voice carries the rest of the title.
T['tt2_rising'] = f"""<div class="plate" style="top:160px; bottom:-160px;"></div>
<div class="abs c lit" style="top:468px; font-weight:900; font-stretch:64%; font-size:156px; line-height:1;">SUPERINTELLIGENCE</div>
<div class="abs" style="left:58px; top:46px; font-family:N; font-style:italic; font-weight:400; font-size:50px; color:#F2D9AE; line-height:1.05;">the dawn<br>of the</div>
<div class="abs" style="right:62px; top:58px; font-weight:300; font-stretch:125%; font-size:58px; letter-spacing:.5em; color:{CREAM};">ERA</div>
{coins(700, 440, .9)}"""
# C. READOUT: the machine voice. Light vs black weight inside one word (SUPER thin and wide, INTELLIGENCE black and condensed),
#    ERA as an outline, and two monospace data marks, the film's simulation window and the open question of the flip.
T['tt3_readout'] = f"""<div class="plate" style="top:90px; bottom:-90px"></div>
<div class="abs" style="left:60px; top:40px; font-family:M; font-size:22px; letter-spacing:.14em; color:#9FE7C6;">SIMULATION · 2027–2040</div>
<div class="abs" style="right:60px; top:40px; font-family:M; font-size:22px; letter-spacing:.14em; color:{GOLD};">P(HEADS) = ?</div>
<div class="abs c" style="top:84px; font-weight:800; font-stretch:125%; font-size:30px; letter-spacing:.62em; padding-left:.62em;">THE DAWN OF THE</div>
<div class="abs c" style="top:122px; font-size:118px; line-height:1; white-space:nowrap;"><span style="font-weight:200; font-stretch:125%; letter-spacing:.02em;">SUPER</span><span class="lit" style="font-weight:900; font-stretch:66%;">INTELLIGENCE</span></div>
<div class="abs c" style="top:240px; font-weight:900; font-stretch:125%; font-size:72px; letter-spacing:.42em; padding-left:.42em; color:transparent; -webkit-text-stroke: 2px {CREAM};">ERA</div>
{coins(640, 610)}"""
# D. EDITORIAL: the big word in the historian's italic serif, the frame words small and tracked in the narrator's sans, a gold
#    hairline rule between them. Reads as a serious documentary, not a tech explainer.
T['tt4_editorial'] = f"""<div class="plate" style="top:90px; bottom:-90px"></div>
<div class="abs c" style="top:40px; font-weight:700; font-stretch:125%; font-size:30px; letter-spacing:.55em; padding-left:.55em; color:#EBD3A6;">THE DAWN OF THE</div>
<div class="abs" style="left:440px; right:440px; top:88px; height:1.5px; background:linear-gradient(90deg, transparent, {GOLD}, transparent);"></div>
<div class="abs c" style="top:84px; font-family:N; font-style:italic; font-weight:640; font-size:150px; line-height:1.05; letter-spacing:-.015em; color:{CREAM};
  text-shadow: 0 6px 30px rgba(255,150,60,.25);">Superintelligence</div>
<div class="abs c" style="top:262px; font-weight:700; font-stretch:125%; font-size:30px; letter-spacing:.9em; padding-left:.9em; color:#EBD3A6;">ERA</div>
{coins(640, 612)}"""

for n, body in T.items(): (OUT / f'{n}.html').write_text(f'<html><head>{CSS}</head><body>{body}</body></html>')
print(len(T), 'pages')
