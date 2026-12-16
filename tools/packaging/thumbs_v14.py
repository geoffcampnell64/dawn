"""Thumbnail round 8: THE DAWN OF THE and ERA in Space Grotesk (Geoff's pick), SUPERINTELLIGENCE in ten alternative faces. Was round 6 (16 Dec): background collage v3 (tools/packaging/collage_v3.py), the real coin toss CENTRED in the frame with
the coins small at the top of the arc (far away) and large at both ends (near), so both faces read; THE DAWN OF THE set larger;
the same layout in ten modern geometric typefaces (futuristic, not cyberpunk; all SIL OFL via @fontsource). The big word is fitted
to 1180 px in each face, so every option is compared at the same width.
Usage: python3 -I tools/packaging/thumbs_v12.py PLATES_DIR FONTS_NODE_MODULES OUT_DIR BG.png ; then node tools/packaging/shoot.js OUT_DIR"""
import sys, pathlib
P, FN, OUT = (pathlib.Path(a).resolve() for a in sys.argv[1:4]); BG = sys.argv[4]; OUT.mkdir(parents=True, exist_ok=True)
img = lambda n: f'file://{P / n}'
CREAM, GOLD = '#FBF3E4', '#F2C27A'
#        key, family, file (variable unless noted), heavy, light, tracking of the big word
FONTS = [('sora', 'Sora', '@fontsource-variable/sora/files/sora-latin-wght-normal.woff2', 800, 300, -.02),
         ('outfit', 'Outfit', '@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2', 800, 300, -.01),
         ('unbounded', 'Unbounded', '@fontsource/unbounded/files/unbounded-latin-700-normal.woff2', 700, 700, -.01),
         ('syne', 'Syne', '@fontsource-variable/syne/files/syne-latin-wght-normal.woff2', 800, 500, -.01),
         ('manrope', 'Manrope', '@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2', 800, 400, -.02),
         ('redhat', 'Red Hat Display', '@fontsource-variable/red-hat-display/files/red-hat-display-latin-wght-normal.woff2', 900, 400, -.02),
         ('lexend', 'Lexend', '@fontsource-variable/lexend/files/lexend-latin-wght-normal.woff2', 700, 300, -.02),
         ('intertight', 'Inter Tight', '@fontsource-variable/inter-tight/files/inter-tight-latin-wght-normal.woff2', 800, 400, -.03),
         ('figtree', 'Figtree', '@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2', 900, 400, -.02),
         ('montserrat', 'Montserrat', '@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2', 800, 400, -.02)]

def toss():
    """Seven real frames of one half turn on an arc centred on x = 640: tails at the left end, heads at the right end, both
    large and low (near); the mid-turn frames small and high (far)."""
    frames = [12, 14, 16, 18, 20, 22, 24]; n = len(frames); big, small = 165, 88
    sizes = [small + (big - small) * abs(2 * k / (n - 1) - 1) ** 1.6 for k in range(n)]
    gaps = [0] + [0.5 * (sizes[k - 1] + sizes[k]) * 0.92 for k in range(1, n)]
    cum = [sum(gaps[:k + 1]) for k in range(n)]; span = cum[-1]; x0 = 640 - span / 2; out = []
    for k, fr in enumerate(frames):
        u = cum[k] / span; x = x0 + cum[k]; y = (1 - u) ** 2 * 500 + 2 * (1 - u) * u * 310 + u ** 2 * 500; s = sizes[k]
        glow = 'rgba(150,175,255,.4)' if fr < 18 else 'rgba(255,190,110,.6)'
        out.append(f'<img class="abs" src="{img(f"toss_{fr}_g.png")}" style="left:{x - s / 2:.0f}px; top:{y - s / 2:.0f}px; width:{s:.0f}px; '
                   f'filter: drop-shadow(0 0 16px {glow}) drop-shadow(0 12px 20px rgba(0,0,0,.75));">')
    return '\n'.join(out)

for key, fam, f, hv, lt, tr in FONTS:
    css = f"""<style>
@font-face {{ font-family: F; src: url('file://{FN}/{f}'); font-weight: 100 900; }}
@font-face {{ font-family: SG; src: url('file://{FN}/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2'); font-weight: 300 700; }}
* {{ margin: 0; padding: 0; box-sizing: border-box; }}
body {{ width: 1280px; height: 720px; overflow: hidden; background: #000 url('{img(BG)}') center / cover; color: {CREAM}; font-family: F; }}
.abs {{ position: absolute; }} .c {{ left: 0; right: 0; text-align: center; white-space: nowrap; }}
.lit {{ background: linear-gradient(180deg, #FFFFFF 0%, #FFF4DE 45%, {GOLD} 100%); -webkit-background-clip: text; background-clip: text; color: transparent;
        filter: drop-shadow(0 3px 0 rgba(0,0,0,.35)) drop-shadow(0 10px 28px rgba(0,0,0,.7)); }}
.soft {{ text-shadow: 0 2px 14px rgba(0,0,0,.8); }}
.rule {{ height: 1.5px; background: linear-gradient(90deg, transparent, rgba(255,214,160,.85), transparent); }}
.tag {{ position:absolute; right:14px; bottom:10px; font: 500 15px/1 F; color: rgba(255,255,255,.55); }}
</style>"""
    body = f"""
<div class="abs c soft" style="top:24px; font-family:SG; font-weight:500; font-size:42px; letter-spacing:.48em; padding-left:.48em;">THE DAWN OF THE</div>
<div class="abs c" style="top:80px;"><span id="big" class="lit" style="display:inline-block; font-weight:{hv}; font-size:112px; letter-spacing:{tr}em; line-height:1;">SUPERINTELLIGENCE</span></div>
<div class="abs" style="left:395px; right:395px; top:218px;"><div class="rule"></div></div>
<div class="abs c soft" style="top:230px; font-family:SG; font-weight:500; font-size:36px; letter-spacing:1.1em; padding-left:1.1em;">ERA</div>
{toss()}
<div class="tag">{fam}</div>
<script>document.fonts.ready.then(() => {{ const b = document.getElementById('big'); const w = b.getBoundingClientRect().width;
  b.style.fontSize = (112 * 1180 / w).toFixed(1) + 'px'; }});</script>"""
    (OUT / f'r8_{key}.html').write_text(f'<html><head>{css}</head><body>{body}</body></html>')
print(len(FONTS), 'pages')
