import json, math, collections, sys
d=json.load(open('../source_documents/technology-map.json'))
N=d['nodes']; F=d['families']
THEME={}
def setT(t,keys):
    for k in keys: THEME[k]=t
setT('SEC',['IN','CV','RS','CM','A50','A43','A44','A42'])
setT('AI',['AI','SD','A40','A48','A87','A49','A67'])
setT('ENERGY',['EN','GR','NU','ER','A12','A13','A14','A15','A16','A17','A18','A19','A73'])
setT('MFG',['MT','MF','RM','CH','EX','A20','A21','A22','A23','A31','A32','A33','A64','A65','A75','A89'])
setT('CLIMATE',['CL','WA','OC','EC','A24','A25','A26','A27','A28','A29','A63','A66'])
setT('FOOD',['FO','BI','A59','A60','A61','A62'])
setT('HEALTH',['HE','NE','HL','A51','A52','A53','A54','A55','A56','A57','A58','A68'])
setT('BUILT',['BL','TR','AV','A34','A35','A36','A37','A38','A39','A46','A47','A71','AR','ED','A86'])
setT('SPACE',['SP','LU','AS','A01','A02','A03','A04','A05','A06','A07','A08','A09','A10','A76','A77','A78','A79','A82','A83','A88','A30'])
setT('PHYS',['QT','MS','FR','A11','A45','A74','A84','A85','A80','A81','A70','A69','A72','SC','A41'])
missing=[k for k in F if k not in THEME]; assert not missing, missing
TH=['SEC','AI','ENERGY','MFG','CLIMATE','FOOD','HEALTH','BUILT','SPACE','PHYS']
# weights pre-2031 / post
W={
'US':     ([1.0,1.0,0.8,0.7,0.3,0.2,0.6,0.4,0.5,0.5],[0.7,0.9,0.8,0.8,0.6,0.4,0.9,0.6,0.8,0.7]),
'China':  ([0.9,1.0,1.0,1.0,0.4,0.6,0.5,0.8,0.6,0.4],[0.6,0.8,0.9,1.0,0.6,0.7,0.8,0.8,0.9,0.6]),
'Europe': ([0.9,0.5,1.0,0.6,0.8,0.5,0.8,0.6,0.4,0.7],[0.6,0.6,0.9,0.7,0.9,0.6,0.9,0.7,0.6,0.8]),
'GulfGS': ([0.4,0.6,0.9,0.5,1.0,1.0,0.9,0.8,0.2,0.2],[0.5,0.6,0.9,0.7,1.0,1.0,1.0,0.9,0.3,0.3]),
'Russia': ([1.0,0.4,0.9,0.4,0.2,0.4,0.3,0.3,0.6,0.5],[0.6,0.5,1.0,0.6,0.5,0.5,0.5,0.5,0.7,0.6]),
'Taiwan': ([1.0,1.0,0.7,0.9,0.3,0.3,0.4,0.4,0.2,0.5],[0.8,1.0,0.7,0.9,0.4,0.4,0.6,0.5,0.3,0.6]),
}
# share of human frontier workforce
HS={'US':0.25,'China':0.30,'Europe':0.15,'GulfGS':0.25,'Russia':0.03,'Taiwan':0.02}
# available engineer-equivalents (from round 3), interpolated geometrically
ENGY={2027:{'US':41e6,'China':19e6,'Europe':3e6,'GulfGS':9e6,'Russia':0.2e6,'Taiwan':0.8e6},
 2028:{'US':260e6,'China':170e6,'Europe':30e6,'GulfGS':90e6,'Russia':2.4e6,'Taiwan':6e6},
 2030:{'US':22e9,'China':9.5e9,'Europe':3.6e9,'GulfGS':7.8e9,'Russia':0.2e9,'Taiwan':0.4e9},
 2035:{'US':580e9,'China':270e9,'Europe':140e9,'GulfGS':220e9,'Russia':14e9,'Taiwan':8e9},
 2040:{'US':7.2e12,'China':3.4e12,'Europe':2.6e12,'GulfGS':3.9e12,'Russia':450e9,'Taiwan':90e9}}
def interp(tab,y,a):
    ks=sorted(tab)
    if y<=ks[0]: return tab[ks[0]][a]
    for i in range(len(ks)-1):
        if ks[i]<=y<=ks[i+1]:
            f=(y-ks[i])/(ks[i+1]-ks[i]); return math.exp(math.log(tab[ks[i]][a])*(1-f)+math.log(tab[ks[i+1]][a])*f)
    return tab[ks[-1]][a]
HUM={2027:1e9,2028:2e9,2029:4e9,2030:8e9,2032:1.6e10,2035:4e10,2040:1e11}
def human(y):
    return interp({k:{'x':v} for k,v in HUM.items()},y,'x')
def robot_mult(y):  # share of asi_hours still needing humans
    if y<2031: return 1.0
    return max(0.3, 1.0-0.7*(y-2031)/9)
SCALE=float(sys.argv[1]) if len(sys.argv)>1 else 1.0  # human-hours sensitivity
DUR={2:.25,3:.5,4:1,5:2,6:3,7:5,8:8,9:12}
PM={'D':0.5,'H':1.0,'F':1.3,'C':1.6}
def gm(r): return math.sqrt(r[0]*r[1])
# graph
down=collections.defaultdict(set)
for k,n in N.items():
    for g in n['requires_all_groups']:
        for x in g:
            if x in N: down[x].add(k)
def desc(k,seen=None):
    seen=set() if seen is None else seen
    for c in down[k]:
        if c not in seen: seen.add(c); desc(c,seen)
    return seen
DESC={k:len(desc(k)) for k in N}
def earliest(n):
    w=n['window']
    return {'2026-40':2027,'2041-65':2029,'2066-2100':2034,'Open':2030}[w]
LAG_PRE,LAG_POST=1.0,0.25
done={}   # node -> (year, actor)
inprog={} # node -> (actor,end,hours_per_year)
comp_used=collections.Counter(); comp_avail=collections.Counter()
blocked=collections.Counter()
dt=0.25; y=2027.0
while y<2041-1e-9:
    # finish
    for k,(a,end,hpy) in list(inprog.items()):
        if end<=y+1e-9: done[k]=(end,a); del inprog[k]
    post = y>=2031
    lag = LAG_POST if post else LAG_PRE
    for a in HS:
        budget=human(y)*SCALE*HS[a]*dt
        spend=sum(hpy*dt for k,(aa,end,hpy) in inprog.items() if aa==a)
        free=budget-spend
        comp_avail[int(y)]+=interp(ENGY,y,a)*8760*dt
        wts=W[a][1 if post else 0]
        cands=[]
        for k,n in N.items():
            if k in done or k in inprog: continue
            if y<earliest(n): continue
            ok=True
            for g in n['requires_all_groups']:
                gok=False
                for x in g:
                    if x.startswith('F') and x[1:].isdigit(): gok=True;break
                    if x in done:
                        yr,aa=done[x]
                        if aa==a or y-yr>=lag: gok=True;break
                if not gok: ok=False;break
            if not ok: continue
            th=THEME[n['group']]; wv=wts[TH.index(th)]
            h=gm(n['asi_hours'])*robot_mult(y)
            score=wv*(1+0.15*min(DESC[k],40))/math.log10(h+10)
            cands.append((score,k,h))
        cands.sort(reverse=True)
        cap_big = (1 if a in('Russia','Taiwan','GulfGS') and y<2031 else 3 if a in ('US','China') else 2)*(2 if y>=2033 else 1)
        nbig=sum(1 for k,(aa,e,h) in inprog.items() if aa==a and N[k]['effort_class']>=7)
        for score,k,h in cands:
            n=N[k]
            pass
            dur=DUR[n['effort_class']]*PM[n['profile']]*(2.0 if y<2029 else 1.0)*(1.5 if n['window']=='Open' else 1.0)
            hpy=h/dur
            if n['effort_class']>=7 and nbig>=cap_big: continue
            if hpy*dt>free: continue
            free-=hpy*dt; inprog[k]=(a,y+dur,hpy); comp_used[int(y)]+=gm(n['ref_hours'])*10
            if n['effort_class']>=7: nbig+=1
    y+=dt
res={'done':done,'inprog':{k:(v[0],v[1]) for k,v in inprog.items()}}
json.dump(res,open(f'../results_round3b/res_{SCALE}.json','w'))
print('scale',SCALE,'done by end 2040:',len(done),'in progress:',len(inprog))
byw=collections.Counter(N[k]['window'] for k in done); print('by window',dict(byw))
byth=collections.Counter(THEME[N[k]['group']] for k in done); print('by theme',dict(byth))
bya=collections.Counter(v[1] for v in done.values()); print('by actor',dict(bya))
for yr in [2028,2030,2032,2035,2038,2040]:
    print(yr, sum(1 for v in done.values() if v[0]<=yr+1))
print('compute ratio used/avail', {k:'%.1e'%(comp_used[k]/comp_avail[k]) for k in sorted(comp_avail)})
# diagnose remaining
reason=collections.Counter()
for k,n in N.items():
    if k in done: continue
    if k in res['inprog']: reason['in progress']+=1; continue
    pre=all(any((x.startswith('F') and x[1:].isdigit()) or x in done for x in g) for g in n['requires_all_groups'])
    reason['prereq missing' if not pre else 'capacity']+=1
print(dict(reason))
