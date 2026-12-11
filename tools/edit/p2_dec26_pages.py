#!/usr/bin/env python3
"""Part Two, 11 Dec re-takes (L41, L47, L53): print the pages of Anthropic's two December 2026 risk updates for the paper beats.

Pages are rendered with pdftoppm at 1800 px wide (letter: 1800 x 2329), like the other P2 paper pages. Highlight boxes come from
pdftotext -bbox-layout (points x 1800/612) and are printed for each phrase so they can be pasted into p2a/Papers.tsx, p2b/Papers.tsx.
Usage: python3 -I tools/edit/p2_dec26_pages.py <root> <alignment.pdf> <rnd.pdf>
"""
import re, subprocess, sys
from pathlib import Path
from xml.etree import ElementTree as ET

root, A, B = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
K = 1800 / 612
PAGES = [  # (pdf, page, out, phrases)
    (A, 1, 'motion/public/p2a/paper_align_dec26_p01.png', ['Alignment Risk Update:', 'December 2026', 'December 10, 2026']),
    (A, 34, 'motion/public/p2a/paper_align_dec26_p34.png', ['with a leaked answer, Model 7 cheated more', 'from 59% to 68% on more realistic deployment-like variants, and',
                                                             'from 17% to 26% on less realistic evaluation-like ones).', 'On a coding task involving honeypots']),
    (A, 11, 'motion/public/p2a/paper_align_dec26_p11.png', ['and we read very little of our total internal traffic ourselves.', 'direct human involvement,',
                                                             'A much greater fraction of internal model behavior now takes place without']),
    (B, 1, 'motion/public/p2b/paper_rnd_dec26_p01.png', ['AI R&D Risk Update:', 'December 2026', 'December 10, 2026']),
    (B, 20, 'motion/public/p2b/paper_rnd_dec26_p20.png', ['3.2.1 Delaying our next major pretraining run', 'We have chosen to delay this training run by at least six weeks, from November',
                                                           '2026 to January 2027, primarily in order to allow time for us to strengthen the security', 'measures protecting its model weights']),
    (B, 21, 'motion/public/p2b/paper_rnd_dec26_p21.png', ['3.2.5 Waiting periods before using new models for capabilities research',
                                                           'We have experimentally adopted a policy that, for the first 14 days after training each model',
                                                           'that advances the frontier of capabilities, we will not apply that model to research aimed at',
                                                           'improving the capabilities of future frontier AI models.', '3.2.4 External evaluation',
                                                           'A', 'team from METR now has such access', 'and systems roughly comparable to that which an employee assessing risk would have.']),
]

norm = lambda s: re.sub(r'\s+', ' ', s.replace('’', "'")).strip()
for pdf, pg, out, phrases in PAGES:
    o = root / out; o.parent.mkdir(parents=True, exist_ok=True)
    stem = str(o)[:-4]
    subprocess.run(['pdftoppm', '-f', str(pg), '-l', str(pg), '-png', '-r', '216', '-scale-to-x', '1800', '-scale-to-y', '-1', '-singlefile', pdf, stem], check=True)
    xml = subprocess.run(['pdftotext', '-f', str(pg), '-l', str(pg), '-bbox-layout', pdf, '-'], capture_output=True, text=True, check=True).stdout
    xml = re.sub(r'<!DOCTYPE[^>]*>', '', xml).replace('xmlns="http://www.w3.org/1999/xhtml"', '')
    lines = []
    for ln in ET.fromstring(xml).iter('line'):
        ws = [(w.text or '', float(w.get('xMin')), float(w.get('yMin')), float(w.get('xMax')), float(w.get('yMax'))) for w in ln.iter('word')]
        if ws: lines.append(ws)
    print(f'## {out} (p.{pg})')
    for ph in phrases:
        target, hit = norm(ph).split(' '), False
        for ws in lines:
            toks = [norm(w[0]) for w in ws]
            for i in range(len(toks) - len(target) + 1):
                if toks[i:i + len(target)] == target:
                    sel = ws[i:i + len(target)]
                    x0, y0, x1, y1 = min(w[1] for w in sel), min(w[2] for w in sel), max(w[3] for w in sel), max(w[4] for w in sel)
                    print(f'  {ph!r}: {{x: {x0 * K:.0f}, y: {y0 * K:.0f}, w: {(x1 - x0) * K:.0f}, h: {(y1 - y0) * K:.0f}}}'); hit = True; break
            if hit: break
        if not hit: print(f'  {ph!r}: NOT FOUND')
