import csv, sys, math
out=[]
for fn in sys.argv[1:]:
    t=[]; L=[]; X=[]; Y=[]
    for r in csv.DictReader(open(fn)):
        qx,qy=float(r['qx']),float(r['qy']); t.append(float(r['t'])); L.append(math.degrees(math.asin(max(-1,min(1,1-2*(qx*qx+qy*qy)))))); X.append(float(r['cx'])); Y.append(float(r['cy']))
    down=next((t[i] for i in range(len(t)) if t[i]>1 and abs(L[i])>55), None)
    if down is None or down < 3: continue
    w=[L[i] for i in range(len(t)) if down-1.2<t[i]<down-0.1]
    sym=min(max(w), -min(w))
    a=[i for i in range(len(t)) if t[i]>0.15]
    rng=max(max(X[i] for i in a)-min(X[i] for i in a), max(Y[i] for i in a)-min(Y[i] for i in a))*1000
    out.append((sym, down, rng, fn.split('/')[-1]))
for o in sorted(out, key=lambda o: -o[0])[:14]: print("sym %4.1f down %.2f range %4.0f mm  %s" % o)
