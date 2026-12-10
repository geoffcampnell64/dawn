import json, math, collections, sys
exec(open('sim.py').read().split('# graph')[0].split("SCALE=")[0])  # reuse THEME,W,HS,ENGY,interp,human,robot_mult
DUR={2:.25,3:.5,4:1,5:2,6:3,7:5,8:8,9:12}
PM={'D':0.5,'H':1.0,'F':1.3,'C':1.6}
SLOW=float(sys.argv[1]) if len(sys.argv)>1 else 1.0
RDFRAC=float(sys.argv[2]) if len(sys.argv)>2 else 0.10
TAG=sys.argv[3] if len(sys.argv)>3 else 'base'
gm=lambda r: math.sqrt(r[0]*r[1])
# capital: future-tech spend (round 3) $T/yr, share to frontier demos = RDFRAC
FT={2027:4e12,2028:5.3e12,2030:10.6e12,2032:19.5e12,2035:44e12,2038:71e12,2040:84e12}
CAPS={'US':0.27,'China':0.33,'Europe':0.14,'GulfGS':0.17,'Russia':0.04,'Taiwan':0.05}
def ftspend(y): return interp({k:{'x':v} for k,v in FT.items()},y,'x')
MIN={'Titan':8,'Europa':7,'Enceladus':8,'Triton':12,'Mercury':6.5,'Venus':1.5,'multidecade':25,'Interplanetary quarantine':4}
def mindur(k,n):
    m=0
    for w,v in MIN.items():
        if w in n['name'] or w in n['test']: m=max(m,v)
    if n['group']=='A54' and n['effort_class']>=5: m=max(m,5)
    if n['group']=='A54': m=max(m,2)
    if n['profile']=='C' and n['effort_class']>=4: m=max(m,2)
    if n['group'] in ('A29','A62','A63','EC') and n['profile']!='D': m=max(m,3)
    if n['group']=='A24' and n['profile']!='D': m=max(m,2)
    return m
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
def earliest(n): return {'2026-40':2027,'2041-65':2029,'2066-2100':2034,'Open':2030}[n['window']]
CSH={'US':0.5,'China':0.22,'Europe':0.07,'GulfGS':0.14,'Russia':0.01,'Taiwan':0.01}
SPEC={}
for g in ['NU','A13','A15','A14']: SPEC[('Russia',g)]=0.6
for g in ['AI','SD','A40','A42','A67','A49']: SPEC[('Taiwan',g)]=0.6
for g in ['CL','A24','A70','A25','HL']: SPEC[('Europe',g)]=0.3
for g in ['WA','A26','A27','A60','EN','A16','A59','FO']: SPEC[('GulfGS',g)]=0.3
for g in ['MF','MT','CH','EX','GR','A18','A23','A32','A34','A37']: SPEC[('China',g)]=0.3
for g in ['AI','SP','HE','A48','A87','A51','A54','A02','A12']: SPEC[('US',g)]=0.3
RIVAL={('US','China'),('China','US'),('US','Russia'),('Russia','US'),('Europe','Russia'),('Russia','Europe'),('Taiwan','China'),('China','Taiwan')}
ANCHOR={'SP01':(2028.5,'US'),'GR01':(2029.25,'China'),'A19-07':(2029.5,'China'),'GR03':(2029.5,'US'),'A50-07':(2029.75,'US'),
'EN01':(2030.0,'China'),'CL04':(2030.5,'US'),'NU01':(2030.5,'China'),'CL05':(2031.0,'Europe'),'MF08':(2031.75,'China'),'A32-07':(2031.75,'China'),
'CL07':(2032.5,'US'),'A19-08':(2033.75,'Europe')}
done={}; inprog={}  # k -> list of (actor,end,cost_per_yr)
cap_used=collections.Counter(); hum_used=collections.Counter(); hum_av=collections.Counter(); comp_used=collections.Counter()
dt=0.25; y=2027.0
while y<2041-1e-9:
    for k,lst in list(inprog.items()):
        fin=[e for e in lst if e[1]<=y+1e-9]
        if fin:
            a=min(fin,key=lambda e:e[1]); done[k]=(a[1],a[0]); del inprog[k]
    for k,(ya,aa) in ANCHOR.items():
        if y>=ya-1e-9 and k not in done:
            done[k]=(ya,aa); inprog.pop(k,None)
    post=y>=2031; lag=0.25 if post else 1.0
    capfree={a:ftspend(y)*RDFRAC*CAPS[a]*dt for a in HS}
    humfree={a:human(y)*HS[a]*dt for a in HS}
    for k,lst in inprog.items():
        for (a,e,cpy,hpy) in lst: capfree[a]-=cpy*dt; humfree[a]-=hpy*dt
    for a in HS: hum_av[int(y)]+=human(y)*HS[a]*dt
    def known(x,a):
        if x.startswith('F') and x[1:].isdigit(): return True
        if x not in done: return False
        yr,aa=done[x]; return aa==a or y-yr>=lag
    cands=[]
    for k,n in N.items():
        if k in done or y<earliest(n): continue
        th=TH.index(THEME[n['group']])
        for a in HS:
            if k in inprog:
                if post: continue
                holders=[e[0] for e in inprog[k]]
                if a in holders or not any((a,h) in RIVAL for h in holders): continue
                if THEME[n['group']] not in ('SEC','AI','ENERGY','SPACE'): continue
            if not all(any(known(x,a) for x in g) for g in n['requires_all_groups']): continue
            wv=W[a][1 if post else 0][th]
            score=wv*(1+0.15*min(DESC[k],40))*(0.3+CAPS[a]+0.5*CSH[a]+SPEC.get((a,n['group']),0))
            cands.append((score,k,a))
    cands.sort(reverse=True)
    big=collections.Counter(e[0] for lst in inprog.values() for e in lst if N[k]['effort_class']>=7)
    taken=set()
    for score,k,a in cands:
        if (k,a) in taken: continue
        n=N[k]
        if k in inprog and any(e[0]==a for e in inprog[k]): continue
        if post and k in inprog: continue
        legacy=(n['basis']=='legacy' and n['window']=='2026-40')
        dur=max(DUR[n['effort_class']]*PM[n['profile']]*(0.5 if legacy else (2.0 if y<2029 else 1.0))*(1.5 if n['window']=='Open' else 1.0), mindur(k,n))*SLOW
        cost=gm(n['ref_hours'])*150; hrs=gm(n['asi_hours'])*robot_mult(y)
        cpy,hpy=cost/dur,hrs/dur
        if cpy*dt>capfree[a] or hpy*dt>humfree[a]: continue
        capfree[a]-=cpy*dt; humfree[a]-=hpy*dt
        inprog.setdefault(k,[]).append((a,y+dur,cpy,hpy)); taken.add((k,a))
        cap_used[int(y)]+=cost; hum_used[int(y)]+=hrs; comp_used[int(y)]+=gm(n['ref_hours'])*10
    y+=dt
json.dump({'done':done,'inprog':{k:[(e[0],e[1]) for e in v] for k,v in inprog.items()}},open(f'../results_round3b/res2_{TAG}.json','w'))
# expected physics haircut
def p(k):
    n=N[k]
    if n['window']!='Open': return 1.0
    return 0.8 if n['profile']=='D' else 0.3
print(TAG,'done',len(done),'expected after physics haircut %.0f'%sum(p(k) for k in done),'inprog',len(inprog))
print(' by window',dict(collections.Counter(N[k]['window'] for k in done)))
print(' by theme',dict(sorted(collections.Counter(THEME[N[k]['group']] for k in done).items())))
print(' by actor',dict(collections.Counter(v[1] for v in done.values())))
print(' cumulative',[ (yr,sum(1 for v in done.values() if v[0]<=yr+1)) for yr in [2028,2030,2032,2035,2038,2040]])
rem=collections.Counter()
for k,n in N.items():
    if k in done: continue
    if k in inprog: rem['in progress']+=1
    elif not all(any((x.startswith('F') and x[1:].isdigit()) or x in done for x in g) for g in n['requires_all_groups']): rem['blocked by prerequisites']+=1
    else: rem['not started: capital/human/priority']+=1
print(' remaining',dict(rem))
print(' human util',{yr:'%.2f'%(hum_used[yr]/hum_av[yr]) for yr in sorted(hum_av) if yr%3==0})
