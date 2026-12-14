#!/usr/bin/env python3
"""Markdown table of before/after per _s24 clip (from data/before_after.json)."""
import json
rows = json.load(open('/home/user/Dawn/review/stutter/data/before_after.json'))
print('| clip (motion/public) | source rate | old use | fix | speed now | before (model, per 10 s at 24 fps) | before (old file, measured) | after (_s24, measured) | frames src→out |')
print('|---|---|---|---|---|---|---|---|---|')
for w in rows:
    F = w['F']; src = f"{F:g} fps" + (' (baked: file is 24 fps, made with fps=24)' if w['baked'] else '')
    rep, drp = w['model_rep_per240'], w['model_drop_per240']
    mb = (f"{rep} repeats" if rep else '') + (', ' if rep and drp else '') + (f"{drp} drops" if drp else '') or 'clean'
    fb = w['file_before']; fa = w['after']
    fbs = f"rep {fb[1]} / drop {fb[2]} / dup {fb[3]} in {fb[0]} fr" if fb else 'n/a'
    fas = f"rep {fa[1]} / drop {fa[2]} / dup {fa[3]} in {fa[0]} fr, cv {fa[5]}" if fa else 'pending'
    fix = w['mode'] + (f" (+{w['inserts']} mci frames)" if w['inserts'] not in ('', 0) else '')
    print(f"| {w['clip']} | {src} | rate {w['rate_before']:g} | {fix} | {w['speed_after']:g}x | {mb} | {fbs} | {fas} | {w['n_src']}→{w['out_frames']} |")
