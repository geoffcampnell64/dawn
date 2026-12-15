from timing import SECTIONS
import sys
for sec in sys.argv[1:]:
    ls, D = SECTIONS[sec]
    print('==', sec, round(D, 2))
    for k, ws in ls:
        out = []; st = 0
        for i, (w, s, e) in enumerate(ws):
            if i == 0 or ws[i-1][0][-1] in '.?!':
                out.append(f'[{s:.2f}] ' + ' '.join(x[0] for x in ws[i:i+4]))
        print(f' {k}: ' + ' | '.join(out) + f' | END {ws[-1][2]:.2f}')
