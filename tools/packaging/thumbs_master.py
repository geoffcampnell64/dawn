"""Final thumbnail page (master 2, Geoff 16 Dec): round 11 E (Syne, weight falling letter by letter) with the T2 finish: steel on
SUPER turning to gold on INTELLIGENCE, a lit top, a hairline dark edge. Takes the r9_e page thumbs_v15.py wrote, drops the option
label and swaps the title finish. Usage: python3 -I tools/packaging/thumbs_master.py IN_r9_e.html OUT.html"""
import re, sys
src, out = sys.argv[1:3]; h = open(src).read()
h = re.sub(r'<div class="tag">[^<]*</div>', '', h)
h = re.sub(r'\.lit \{[^}]*\}', '.lit { background: linear-gradient(180deg, rgba(255,255,255,.55) 0%, rgba(255,255,255,0) 45%, rgba(40,20,0,.18) 100%), '
           'linear-gradient(90deg, #BFCBDD 0%, #E9EEF5 30%, #FFF3DC 52%, #F8CE86 75%, #E9A24E 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }', h)
h = re.sub(r'\.wrap \{[^}]*\}', '.wrap { filter: drop-shadow(0 0 1.2px rgba(0,0,0,.9)) drop-shadow(0 3px 0 rgba(0,0,0,.5)) drop-shadow(0 12px 30px rgba(0,0,0,.85)); }', h)
h = h.replace('style="top:24px; font-family:SG', 'style="top:52px; font-family:SG', 1).replace('<div class="abs c" style="top:80px;">', '<div class="abs c" style="top:106px;">', 1)   # master 3: closer to the rule and ERA
assert 'top:52px' in h and 'top:106px' in h
assert 'class="tag"' not in h and '#BFCBDD' in h
open(out, 'w').write(h); print(out)
