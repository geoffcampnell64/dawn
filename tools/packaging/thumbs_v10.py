"""Thumbnail round 4 (16 Dec): the graded best/worst collage background (tools/packaging/collage_bg.py), the real coin toss
(renders/coin/TOSS_thumb graded by tools/packaging/toss_grade.py) crossing from the bad side (tails) to the good side (heads),
more dawn, and modern type that is futuristic without being cyberpunk: clean geometric sans faces (Sora, Space Grotesk, Outfit,
Unbounded; SIL Open Font License, via @fontsource), wide tracking, light/heavy weight contrast, warm light on the letters, no
neon, no glitch, no outlines.
Usage: python3 -I tools/packaging/thumbs_v10.py PLATES_DIR FONTS_NODE_MODULES OUT_DIR ; then node tools/packaging/shoot.js OUT_DIR"""
import sys, pathlib
P, FN, OUT = (pathlib.Path(a).resolve() for a in sys.argv[1:4]); OUT.mkdir(parents=True, exist_ok=True)
img = lambda n: f'file://{P / n}'
CREAM, GOLD = '#FBF3E4', '#F2C27A'
CSS = f"""<style>
@font-face {{ font-family: Sora; src: url('file://{FN}/@fontsource-variable/sora/files/sora-latin-wght-normal.woff2'); font-weight: 100 800; }}
@font-face {{ font-family: SG; src: url('file://{FN}/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2'); font-weight: 300 700; }}
@font-face {{ font-family: Outfit; src: url('file://{FN}/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2'); font-weight: 100 900; }}
@font-face {{ font-family: Unb; src: url('file://{FN}/@fontsource/unbounded/files/unbounded-latin-700-normal.woff2'); font-weight: 700; }}
@font-face {{ font-family: Unb; src: url('file://{FN}/@fontsource/unbounded/files/unbounded-latin-300-normal.woff2'); font-weight: 300; }}
* {{ margin: 0; padding: 0; box-sizing: border-box; }}
body {{ width: 1280px; height: 720px; overflow: hidden; background: #000 url('{img(__import__('os').environ.get('BG', 'collage_a.png'))}') center / cover; color: {CREAM}; }}
.abs {{ position: absolute; }} .c {{ left: 0; right: 0; text-align: center; }}
.lit {{ background: linear-gradient(180deg, #FFFFFF 0%, #FFF4DE 45%, {GOLD} 100%); -webkit-background-clip: text; background-clip: text; color: transparent;
        filter: drop-shadow(0 3px 0 rgba(0,0,0,.35)) drop-shadow(0 10px 28px rgba(0,0,0,.65)); }}
.soft {{ text-shadow: 0 2px 12px rgba(0,0,0,.7); }}
.rule {{ height: 1.5px; background: linear-gradient(90deg, transparent, rgba(255,214,160,.85), transparent); }}
</style>"""

def toss(x0=int(__import__('os').environ.get('TX0', 120)), y0=540, x1=int(__import__('os').environ.get('TX1', 1070)), y1=470, apex=350, s0=132, s1=176):
    """Seven real frames of one half turn along one arc: tails (left, over the bad collage) to heads (right, over the good)."""
    frames = [12, 14, 16, 18, 20, 22, 24]; n = len(frames)
    sizes = [s0 + (s1 - s0) * (k / (n - 1)) for k in range(n)]
    gaps = [0] + [0.5 * (sizes[k - 1] + sizes[k]) * 0.9 for k in range(1, n)]
    cum = [sum(gaps[:k + 1]) for k in range(n)]; span = cum[-1]; out = []
    for k, fr in enumerate(frames):
        u = cum[k] / span; x = x0 + (x1 - x0) * u; y = (1 - u) ** 2 * y0 + 2 * (1 - u) * u * apex + u ** 2 * y1; s = sizes[k]
        glow = ('rgba(140,170,255,.35)' if fr < 18 else 'rgba(255,190,110,.55)')
        out.append(f'<img class="abs" src="{img(f"toss_{fr}_g.png")}" style="left:{x - s / 2:.0f}px; top:{y - s / 2:.0f}px; width:{s:.0f}px; '
                   f'filter: drop-shadow(0 0 14px {glow}) drop-shadow(0 10px 18px rgba(0,0,0,.7));">')
    return '\n'.join(out)

T = {}
# A. SORA: geometric, calm, very current. Light tracked frame words, one heavy word lit warm from below by the dawn.
T['v10a_sora'] = f"""
<div class="abs c soft" style="top:34px; font-family:Sora; font-weight:300; font-size:30px; letter-spacing:.62em; padding-left:.62em;">THE DAWN OF THE</div>
<div class="abs c lit" style="top:78px; font-family:Sora; font-weight:800; font-size:112px; letter-spacing:-.02em; line-height:1;">SUPERINTELLIGENCE</div>
<div class="abs" style="left:395px; right:395px; top:212px;" ><div class="rule"></div></div>
<div class="abs c soft" style="top:226px; font-family:Sora; font-weight:300; font-size:34px; letter-spacing:1.1em; padding-left:1.1em;">ERA</div>
{toss()}"""
# B. SPACE GROTESK: engineered, slightly technical (the film is a simulation), set tight; small tracked caps above.
T['v10b_grotesk'] = f"""
<div class="abs c soft" style="top:38px; font-family:SG; font-weight:500; font-size:28px; letter-spacing:.5em; padding-left:.5em; color:{GOLD};">THE DAWN OF THE</div>
<div class="abs c lit" style="top:76px; font-family:SG; font-weight:700; font-size:122px; letter-spacing:-.035em; line-height:1;">SUPERINTELLIGENCE</div>
<div class="abs c soft" style="top:212px; font-family:SG; font-weight:400; font-size:40px; letter-spacing:.9em; padding-left:.9em;">ERA</div>
{toss()}"""
# C. OUTFIT: soft geometry; the word split by weight (SUPER light, INTELLIGENCE heavy) so it reads as two ideas.
T['v10c_outfit'] = f"""
<div class="abs c soft" style="top:36px; font-family:Outfit; font-weight:300; font-size:32px; letter-spacing:.55em; padding-left:.55em;">THE DAWN OF THE</div>
<div class="abs c" style="top:80px; font-family:Outfit; font-size:120px; line-height:1; letter-spacing:-.01em; white-space:nowrap;">
  <span class="soft" style="font-weight:200;">SUPER</span><span class="lit" style="font-weight:800;">INTELLIGENCE</span></div>
<div class="abs c soft" style="top:214px; font-family:Outfit; font-weight:300; font-size:36px; letter-spacing:1em; padding-left:1em;">ERA</div>
{toss()}"""
# D. UNBOUNDED: wide and confident, a future-facing display face; the long word set smaller and wider, ERA heavy.
T['v10d_unbounded'] = f"""
<div class="abs c soft" style="top:40px; font-family:Unb; font-weight:300; font-size:26px; letter-spacing:.45em; padding-left:.45em;">THE DAWN OF THE</div>
<div class="abs c lit" style="top:86px; font-family:Unb; font-weight:700; font-size:72px; letter-spacing:-.01em; line-height:1.1;">SUPERINTELLIGENCE</div>
<div class="abs c lit" style="top:168px; font-family:Unb; font-weight:700; font-size:72px; letter-spacing:.3em; padding-left:.3em; line-height:1.1;">ERA</div>
{toss()}"""
for n, b in T.items(): (OUT / f'{n}.html').write_text(f'<html><head>{CSS}</head><body>{b}</body></html>')
print(len(T), 'pages')
